import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Démarrage de la synchronisation globale...");

  // 1. Sync Employees (User & Staff)
  const staffToSync = [
    { firstName: "Van", lastName: "Hieu", role: "ADMIN", email: "vanhieu@sa24.ch" },
    { firstName: "Emmanuela", lastName: "Joyce", role: "STAFF", email: "emmanuela@sa24.ch" },
    { firstName: "Alain", lastName: "Rémy", role: "STAFF", email: "alain@sa24.ch" }
  ];

  for (const emp of staffToSync) {
    // Create App User
    await prisma.user.upsert({
      where: { email: emp.email },
      update: {
        name: `${emp.firstName} ${emp.lastName}`,
        role: emp.role
      },
      create: {
        email: emp.email,
        name: `${emp.firstName} ${emp.lastName}`,
        role: emp.role,
        password: "secure_password_123"
      }
    });

    // Create Staff Entity
    await prisma.staff.create({
      data: {
        firstName: emp.firstName,
        lastName: emp.lastName,
        role: emp.role === 'ADMIN' ? 'Direction' : 'Infirmière',
        status: 'ACTIVE',
        contractType: 'CDI'
      }
    }).catch(() => console.log(`Staff ${emp.firstName} existe déjà.`));
  }
  console.log("✅ Employés et Staff synchronisés.");

  // 2. Sync Invoices (Last 10 Production Records)
  const invoicesData = [
    { patientName: "Françoise Gerber", amount: 214.90, num: "FAC-2026-001" },
    { patientName: "Iolanda ZUERCHER", amount: 46.05, num: "FAC-2026-002" },
    { patientName: "Gisèle Favre", amount: 199.55, num: "FAC-2026-003" },
    { patientName: "Denis Linder", amount: 199.55, num: "FAC-2026-004" },
    { patientName: "Domenico Di Vito", amount: 30.70, num: "FAC-2026-005" },
    { patientName: "Violette Liengme", amount: 15.35, num: "FAC-2026-006" },
    { patientName: "Elvira Hardy", amount: 214.90, num: "FAC-2026-007" },
    { patientName: "Enriqué Cuadros", amount: 61.40, num: "FAC-2026-008" },
    { patientName: "Franco Sandrini", amount: 107.45, num: "FAC-2026-009" },
    { patientName: "Eliane Waechter", amount: 46.05, num: "FAC-2026-010" }
  ];

  for (const inv of invoicesData) {
    const patient = await prisma.patient.findFirst({
      where: {
        OR: [
          { lastName: inv.patientName.split(' ').pop() },
          { firstName: inv.patientName.split(' ')[0] }
        ]
      }
    });

    if (patient) {
      await prisma.invoice.upsert({
        where: { invoiceNum: inv.num },
        update: { amount: inv.amount },
        create: {
          invoiceNum: inv.num,
          amount: inv.amount,
          patientId: patient.id,
          type: "LAMal",
          periodStart: new Date('2026-03-01'),
          periodEnd: new Date('2026-03-31'),
          status: "PENDING"
        }
      });
    }
  }

  console.log("✅ Factures synchronisées avec liens patients.");
  console.log("🌟 Synchronisation Globale Terminée.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
