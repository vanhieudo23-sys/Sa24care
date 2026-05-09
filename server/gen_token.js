const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst();
  if (user) {
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      'sa24-careflow-secret-key-2026-production-change-me',
      { expiresIn: '7d' }
    );
    console.log('TOKEN:', token);
  } else {
    console.log('No user found');
  }
  await prisma.$disconnect();
}
main();
