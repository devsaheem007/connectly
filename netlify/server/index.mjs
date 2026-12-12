process.env.SERVE_CLIENT = 'true'

const [{ server }, { connectDB }] = await Promise.all([
  import('../../server/app.js'),
  import('../../server/config/db.js'),
])

await connectDB()

const port = Number(process.env.PORT)

if (!Number.isInteger(port) || port <= 0) {
  throw new Error('Netlify did not provide a valid PORT.')
}

server.listen(port)

export const config = {
  scale: { max: 1 },
  includedFiles: ['../../client/dist/**'],
}
