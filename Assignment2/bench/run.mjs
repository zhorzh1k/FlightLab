import puppeteer from 'puppeteer-core'
import lighthouse from 'lighthouse'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const root=path.resolve('dist')
fs.mkdirSync('evidence',{recursive:true})
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'))
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[path.extname(file)]||'text/plain')
  res.end(fs.readFileSync(file))
}).listen(0,'127.0.0.1')
await new Promise(resolve=>server.once('listening',resolve))
const base='http://127.0.0.1:'+server.address().port+'/'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,defaultViewport:{width:1280,height:850}})
try{
const results={browser:await browser.version()}
for(let round=0;round<3;round++)for(const v of round===1?['optimized','initial']:['initial','optimized']){
  const dir=root+'/'+v+'/assets/'
  const chunks=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>{
    const bytes=fs.readFileSync(dir+f)
    return {f,size:bytes.length,gzip:gzipSync(bytes).length}
  })
  const list=results[v]??=[]
  const p=await browser.newPage()
  await p.setCacheEnabled(false)
  const client=await p.createCDPSession()
  await client.send('Performance.enable')
  await p.goto(base+v+'-profile/')
  await p.waitForSelector('.viewport input')
  const get=()=>p.evaluate(()=>({commits:window.commits,rows:document.querySelectorAll('.viewport .line').length,nodes:document.querySelectorAll('*').length}))
  const mount=await get()
  const metrics=await client.send('Performance.getMetrics')
  await p.type('.viewport input','X')
  const edit=await get()
  assert.equal(edit.commits.length,2)
  await p.evaluate(()=>{const view=document.querySelector('.viewport');view.scrollTop=view.scrollHeight})
  await p.waitForSelector('[aria-label="Note F3000"]',{visible:true})
  await p.click('nav button:nth-child(2)')
  await p.waitForFunction(()=>document.querySelector('strong').innerText==='1,000')
  assert.equal(await p.$eval('.viewport input',e=>e.value),'X')
  await p.close()
  const prod=await browser.newPage()
  await prod.setCacheEnabled(false)
  await prod.goto(base+v+'/')
  const js=()=>prod.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.js')).map(e=>e.name.split('/').pop()))
  const startup=await js()
  if(!round)await prod.screenshot({path:'evidence/'+v+'-dashboard.png'})
  await prod.click('.compare')
  await prod.waitForSelector('canvas')
  const after=await js()
  await prod.close()
  const {lhr,report}=await lighthouse(base+v+'/',{port:Number(new URL(browser.wsEndpoint()).port),output:'html',onlyCategories:['performance'],logLevel:'error',formFactor:'desktop',screenEmulation:{mobile:false,width:1280,height:850,deviceScaleFactor:1,disabled:false},throttlingMethod:'provided'})
  const audit={score:lhr.categories.performance.score*100}
  for(const key of ['first-contentful-paint','largest-contentful-paint','total-blocking-time','dom-size','interactive'])audit[key]=lhr.audits[key]?.numericValue
  list.push({round,chunks,mount,edit,metrics,startup,after,audit})
  console.log(v,round,mount,edit.commits[1],audit)
  fs.writeFileSync('evidence/results.json',JSON.stringify(results,null,2))
  if(!round){
    fs.writeFileSync('evidence/'+v+'-lighthouse.html',report)
    const page=await browser.newPage()
    await page.setContent(report,{waitUntil:'domcontentloaded'})
    await new Promise(resolve=>setTimeout(resolve,800))
    await page.screenshot({path:'evidence/'+v+'-lighthouse.png'})
    await page.close()
  }
}
}finally{await browser.close();server.close()}
