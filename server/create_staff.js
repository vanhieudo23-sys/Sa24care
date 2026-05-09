const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
(async () => {
  const pw = await bcrypt.hash('staff123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'staff1@careflow.ch' },
    update: { password: pw },
    create: { email: 'staff1@careflow.ch', password: pw, name: 'Van Hieu', role: 'STAFF' }
  });
  console.log('Staff user ready:', user.email, user.role);
  await prisma.$disconnect();
})();
