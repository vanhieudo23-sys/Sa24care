import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const patients = await prisma.patient.count();
  const staff = await prisma.staff.count();
  const tours = await prisma.tour.count();
  const shifts = await prisma.shift.count();
  const invoices = await prisma.invoice.count();
  const medications = await prisma.medication.count();
  const observations = await prisma.observation.count();
  
  console.log('--- DB Status ---');
  console.log('Patients:', patients);
  console.log('Staff:', staff);
  console.log('Tours:', tours);
  console.log('Shifts:', shifts);
  console.log('Invoices:', invoices);
  console.log('Medications:', medications);
  console.log('Observations:', observations);
  
  if (tours > 0) {
    const sampleTours = await prisma.tour.findMany({ take: 3 });
    console.log('Sample Tours:', sampleTours.map(t => t.name));
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
