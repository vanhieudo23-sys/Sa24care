import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Additional Billing Data...');

  // 1. Get sample patients and staff
  const patients = await prisma.patient.findMany({ take: 5 });
  const staff = await prisma.staff.findMany({ take: 5 });

  if (patients.length === 0 || staff.length === 0) {
    console.log('No patients or staff found. Please seed them first.');
    return;
  }

  // 2. Avances Argent Patients
  for (let i = 0; i < 3; i++) {
    const p = patients[i % patients.length];
    const s = staff[i % staff.length];
    await prisma.avanceArgentPatient.create({
      data: {
        patientId: p.id,
        employeeId: s.id,
        date: new Date('2026-04-15'),
        categorie: 'achats_alimentaires',
        montant: 25.50 + i * 10,
        commentaires: 'Achat de fruits et légumes',
        status: 'en_attente'
      }
    });
  }

  // 3. Daycare Attendance (Foyer de Jour)
  for (let i = 0; i < 10; i++) {
    const p = patients[i % patients.length];
    await prisma.daycareAttendance.create({
      data: {
        patientId: p.id,
        date: new Date(`2026-04-${10 + i}`),
        meal: true
      }
    });
  }

  console.log('Additional Billing Seeding completed!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
