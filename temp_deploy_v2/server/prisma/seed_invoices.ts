import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const patients = await prisma.patient.findMany({ take: 5 });
  
  if (patients.length === 0) {
    console.log('No patients found to link invoices to.');
    return;
  }

  const invoiceData = [
    {
      invoiceNum: '2026-0001',
      date: new Date(),
      periodStart: new Date(2026, 2, 1),
      periodEnd: new Date(2026, 2, 31),
      amount: 1250.75,
      status: 'PENDING',
      type: 'LAMAL',
      patientId: patients[0].id
    },
    {
      invoiceNum: '2026-0002',
      date: new Date(),
      periodStart: new Date(2026, 2, 1),
      periodEnd: new Date(2026, 2, 31),
      amount: 450.00,
      status: 'PAID',
      type: 'PRIVATE',
      patientId: patients[1].id
    },
    {
      invoiceNum: '2026-0003',
      date: new Date(),
      periodStart: new Date(2026, 2, 1),
      periodEnd: new Date(2026, 2, 31),
      amount: 2100.30,
      status: 'PENDING',
      type: 'LAMAL',
      patientId: patients[2].id
    }
  ];

  for (const inv of invoiceData) {
    await prisma.invoice.upsert({
      where: { invoiceNum: inv.invoiceNum },
      update: inv,
      create: inv
    });
  }

  console.log('Seeded 3 invoices.');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
