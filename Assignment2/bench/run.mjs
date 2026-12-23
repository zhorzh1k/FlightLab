import puppeteer from 'puppeteer-core'
import lighthouse from 'lighthouse'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
const root = path.resolve('dist')
fs.mkdirSync('evidence', { recursive: true })
const server = http
  .createServer((req, res) => {
    const file = path.resolve(
      root,
      '.' +
        new URL(req.url, 'http://localhost').pathname.replace(
          /\/$/,
          '/index.html',
        ),
    )
    if (
      !file.startsWith(root + path.sep) ||
      !fs.existsSync(file) ||
      !fs.statSync(file).isFile()
    ) {
      res.writeHead(404)
      res.end()
      return
    }
    res.setHeader(
      'Content-Type',
      { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[
        path.extname(file)
      ] || 'text/plain',
    )
    res.end(fs.readFileSync(file))
  })
  .listen(0, '127.0.0.1')
await new Promise((resolve) => server.once('listening', resolve))
const base = 'http://127.0.0.1:' + server.address().port + '/'
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  defaultViewport: { width: 1280, height: 850 },
})
try {
  const results = { browser: await browser.version() }
  for (let round = 0; round < 3; round++)
    for (const v of round === 1
      ? ['optimized', 'window', 'initial']
      : ['initial', 'window', 'optimized']) {
      const dir = root + '/' + v + '/assets/'
      const chunks =
        v === 'window'
          ? []
          : fs
              .readdirSync(dir)
              .filter((f) => f.endsWith('.js'))
              .map((f) => {
                const bytes = fs.readFileSync(dir + f)
                return { f, size: bytes.length, gzip: gzipSync(bytes).length }
              })
      const list = (results[v] ??= [])
      const p = await browser.newPage()
      await p.setCacheEnabled(false)
      const client = await p.createCDPSession()
      await client.send('Performance.enable')
      await p.goto(base + v + '-profile/')
      await p.waitForSelector('.viewport input')
      const get = () =>
        p.evaluate(() => ({
          commits: window.commits,
          rows: document.querySelectorAll('.viewport .line').length,
          nodes: document.querySelectorAll('*').length,
        }))
      const mount = await get()
      const metrics = await client.send('Performance.getMetrics')
      await p.type('.viewport input', 'X')
      const edit = await get()
      assert.equal(edit.commits.length, 2)
      assert.equal(
        edit.commits[1].rows,
        { initial: 3000, window: 13, optimized: 1 }[v],
      )
      const visible = (id) =>
        p.waitForFunction(
          (id) => {
            const box = document
              .querySelector('.viewport')
              .getBoundingClientRect()
            const row = document
              .querySelector('[aria-label="Note ' + id + '"]')
              ?.getBoundingClientRect()
            return row && row.top >= box.top && row.bottom <= box.bottom
          },
          {},
          id,
        )
      await p.evaluate(() => {
        const view = document.querySelector('.viewport')
        view.scrollTop = view.scrollHeight
      })
      await visible('F3000')
      await p.click('nav button:nth-child(2)')
      await p.waitForFunction(
        () => document.querySelector('strong').innerText === '1,000',
      )
      await visible('F0001')
      assert.equal(await p.$eval('.viewport input', (e) => e.value), 'X')
      await p.type('nav input', 'F0002')
      await p.waitForFunction(
        () => document.querySelector('strong').innerText === '1',
      )
      await visible('F0002')
      await p.type('nav input', 'Z')
      await p.waitForSelector('[role=table] p')
      await p.close()
      if (v === 'window') {
        list.push({ round, mount, edit, metrics })
        console.log('Window only', mount, edit.commits[1])
        continue
      }
      const prod = await browser.newPage()
      await prod.setCacheEnabled(false)
      await prod.goto(base + v + '/')
      const js = () =>
        prod.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .filter((e) => e.name.endsWith('.js'))
            .map((e) => e.name.split('/').pop()),
        )
      await prod.waitForSelector('.viewport input')
      const startup = await js()
      if (!round)
        await prod.screenshot({ path: 'evidence/' + v + '-dashboard.png' })
      const chartMs = await prod.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const timer = setTimeout(
              () => reject(Error('Chart timed out')),
              10000,
            )
            const observer = new MutationObserver(() => {
              if (!document.querySelector('canvas[data-rates]')) return
              observer.disconnect()
              clearTimeout(timer)
              resolve(performance.now() - start)
            })
            observer.observe(document.body, {
              attributes: true,
              subtree: true,
              childList: true,
            })
            const start = performance.now()
            document.querySelector('.compare').click()
          }),
      )
      const rates = await prod.$eval('canvas', (el) =>
        JSON.parse(el.dataset.rates),
      )
      assert.ok(rates[0] === 50 && Math.abs(rates[1] - 200 / 3) < 0.001)
      if (!round)
        await prod.screenshot({
          path: 'evidence/' + v + '-chart.png',
          fullPage: true,
        })
      const after = await js()
      assert.equal(startup.length, 1)
      assert.equal(after.length, v === 'optimized' ? 2 : 1)
      assert.ok(after.every((file) => chunks.some((c) => c.f === file)))
      await prod.close()
      const { lhr, report } = await lighthouse(base + v + '/', {
        port: Number(new URL(browser.wsEndpoint()).port),
        output: 'html',
        onlyCategories: ['performance'],
        logLevel: 'error',
        formFactor: 'desktop',
        screenEmulation: {
          mobile: false,
          width: 1280,
          height: 850,
          deviceScaleFactor: 1,
          disabled: false,
        },
        throttlingMethod: 'provided',
      })
      const audit = { score: lhr.categories.performance.score * 100 }
      for (const key of [
        'first-contentful-paint',
        'largest-contentful-paint',
        'total-blocking-time',
        'dom-size',
        'interactive',
      ])
        audit[key] = lhr.audits[key]?.numericValue
      list.push({
        round,
        chunks,
        mount,
        edit,
        metrics,
        startup,
        after,
        chartMs,
        rates,
        audit,
      })
      console.log(v, round, mount, edit.commits[1], audit)
      fs.writeFileSync(
        'evidence/results.json',
        JSON.stringify(results, null, 2),
      )
      if (!round) {
        fs.writeFileSync('evidence/' + v + '-lighthouse.html', report)
        const page = await browser.newPage()
        await page.setContent(report, { waitUntil: 'domcontentloaded' })
        await new Promise((resolve) => setTimeout(resolve, 800))
        await page.screenshot({ path: 'evidence/' + v + '-lighthouse.png' })
        await page.close()
      }
    }
} finally {
  await browser.close()
  server.close()
}
