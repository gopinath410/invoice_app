const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const customers = await prisma.customer.findMany()
  console.log('Current customers:', customers)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
