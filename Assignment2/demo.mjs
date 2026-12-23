import http from 'node:http'
import fs from 'node:fs'
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0]
  if (
    !/^\/(initial|optimized|window)(-profile)?\/(index\.html|assets\/[\w-]+\.(js|css))?$/.test(
      url,
    )
  ) {
    res.writeHead(404)
    return res.end()
  }
  const file = 'dist' + url.replace(/\/$/, '/index.html')
  if (!fs.existsSync(file)) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader(
    'Content-Type',
    file.endsWith('.js')
      ? 'text/javascript'
      : file.endsWith('.css')
        ? 'text/css'
        : 'text/html',
  )
  fs.createReadStream(file).pipe(res)
})
server.listen(4173, '127.0.0.1', () =>
  console.log(
    'http://127.0.0.1:4173/initial/\nhttp://127.0.0.1:4173/optimized/',
  ),
)
