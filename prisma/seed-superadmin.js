const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const password = process.env.SUPER_ADMIN_PASSWORD
  if (!password) {
    throw new Error('SUPER_ADMIN_PASSWORD is required')
  }
  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.upsert({
    where: { email: 'cedric@ced-it.be' },
    update: { password: hashedPassword, role: 'SUPER_ADMIN' },
    create: {
      email: 'cedric@ced-it.be',
      name: 'Cédric Deroanne',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      active: true,
    },
  })

  console.log('✅ Super-admin user created:', user.email, '— role:', user.role)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
