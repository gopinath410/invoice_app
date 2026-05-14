const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.quotation.deleteMany()
  await prisma.customer.deleteMany()
  console.log('Cleared customers and quotations to allow unique constraint')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
