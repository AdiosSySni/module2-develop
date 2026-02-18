require('dotenv').config()
const app = require('./app')
const prisma = require('./db')

const PORT = process.env.PORT || 8000

async function main() {
  await prisma.$connect()
  console.log('Database connected')
  app.listen(PORT, () => {
    console.log(`Server: http://localhost:${PORT}`)
    console.log(`API:    http://localhost:${PORT}/school-api`)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
