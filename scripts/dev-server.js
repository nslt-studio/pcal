import * as esbuild from 'esbuild'
import { mkdirSync, readFileSync, existsSync } from 'fs'
import { createServer } from 'http'
import { join } from 'path'

const PORT = 5173
const DIST = 'dist'

mkdirSync(DIST, { recursive: true })

// esbuild watch mode — rebuilds on every src change
const ctx = await esbuild.context({
  entryPoints: ['src/main.js'],
  bundle: true,
  outfile: `${DIST}/main.js`,
  sourcemap: true,
})

await ctx.watch()
console.log(' Watching src/ for changes...')

// Simple HTTP server with CORS (needed for cloudflare tunnel)
createServer((req, res) => {
  const file = req.url === '/' ? '/main.js' : req.url
  const filePath = join(process.cwd(), DIST, file)

  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Cache-Control', 'no-cache')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }

  if (!existsSync(filePath)) {
    res.writeHead(404)
    return res.end('Not found')
  }

  const ext = filePath.split('.').pop()
  const types = { js: 'application/javascript', map: 'application/json' }
  res.setHeader('Content-Type', types[ext] || 'text/plain')
  res.writeHead(200)
  res.end(readFileSync(filePath))
}).listen(PORT, () => {
  console.log(` Dev server: http://localhost:${PORT}/main.js`)
  console.log(` Tunnel:     ./cloudflared tunnel --url http://localhost:${PORT} --no-autoupdate\n`)
})
