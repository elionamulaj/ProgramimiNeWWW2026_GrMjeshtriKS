import express from 'express'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { Server } from 'socket.io'
import { connect, closeDB } from './db.js'
import { seed } from '../database/seed.js'
import { createAPI } from './api.js'

process.env.TZ = 'Europe/Belgrade'
await connect()
await seed()
mkdirSync('.local/uploads', { recursive: true })
const app = express()
const server = createServer(app)
const io = new Server(server, { serveClient: false })
app.disable('x-powered-by')
app.use(
  '/uploads',
  express.static('.local/uploads', {
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
)
app.use('/api', express.json({ limit: '3mb' }), createAPI(io))
let vite
if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite')
  vite = await createServer({ server: { middlewareMode: true, hmr: { server } } })
  app.use(vite.middlewares)
} else {
  app.use(express.static('frontend/dist'))
  app.get('/{*path}', (_, res) => res.sendFile(resolve('frontend/dist/index.html')))
}
const port = Number(process.env.PORT || 5173)
server.listen(port, '127.0.0.1', () => console.log('MjeshtriKS  http://127.0.0.1:' + port))
async function stop() {
  await vite?.close()
  io.close()
  await closeDB()
  process.exit()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
