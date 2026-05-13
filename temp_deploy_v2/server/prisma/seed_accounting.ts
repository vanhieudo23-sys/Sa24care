import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Accounting Data...');

  // 1. Chart of Accounts (Plan Comptable Suisse)
  const accounts = [
    // Classe 1: Actifs circulants
    { accountNumber: '1000', name: 'Caisse', type: 'actif', class: '1', segment: 'tous' },
    { accountNumber: '1020', name: 'Compte bancaire UBS', type: 'actif', class: '1', segment: 'tous' },
    { accountNumber: '1100', name: 'Créances clients', type: 'actif', class: '1', segment: 'tous' },
    { accountNumber: '1170', name: 'TVA récupérable', type: 'actif', class: '1', segment: 'tous' },
    
    // Classe 2: Actifs immobilisés
    { accountNumber: '2000', name: 'Mobilier et équipements', type: 'actif', class: '2', segment: 'tous' },
    { accountNumber: '2300', name: 'Matériel informatique', type: 'actif', class: '2', segment: 'tous' },
    
    // Classe 3: Produits (Income)
    { accountNumber: '3000', name: 'Recettes soins OPAS', type: 'produit', class: '3', segment: 'spitex' },
    { accountNumber: '3010', name: 'Participation aux soins (65+)', type: 'produit', class: '3', segment: 'spitex' },
    { accountNumber: '3020', name: 'Recettes ménages', type: 'produit', class: '3', segment: 'spitex' },
    { accountNumber: '3040', name: 'Recettes repas / livraison', type: 'produit', class: '3', segment: 'commun' },
    { accountNumber: '3200', name: 'Recettes Foyer de jour (CAT)', type: 'produit', class: '3', segment: 'foyer' },
    
    // Classe 4: Charges matières & marchandises
    { accountNumber: '4000', name: 'Fournitures médicales', type: 'charge', class: '4', segment: 'spitex' },
    { accountNumber: '4010', name: 'Matériel de soins consommable', type: 'charge', class: '4', segment: 'spitex' },
    
    // Classe 5: Charges de personnel
    { accountNumber: '5000', name: 'Salaires bruts', type: 'charge', class: '5', segment: 'tous' },
    { accountNumber: '5010', name: 'AVS/AI/APG (part employeur)', type: 'charge', class: '5', segment: 'tous' },
    { accountNumber: '5070', name: 'LPP (prévoyance professionnelle)', type: 'charge', class: '5', segment: 'tous' },
    
    // Classe 6: Autres charges
    { accountNumber: '6000', name: 'Loyer / charges locatives', type: 'charge', class: '6', segment: 'tous' },
    { accountNumber: '6100', name: 'Assurance RC professionnelle', type: 'charge', class: '6', segment: 'tous' },
    { accountNumber: '6200', name: 'Téléphone / Internet', type: 'charge', class: '6', segment: 'tous' },
  ];

  for (const acc of accounts) {
    await prisma.accountChart.upsert({
      where: { accountNumber: acc.accountNumber },
      update: acc,
      create: acc,
    });
  }

  // 2. Budget for 2026
  const budgets = [
    { year: 2026, category: 'Recettes soins', budgetedAmount: 500000, type: 'income', segment: 'spitex' },
    { year: 2026, category: 'Salaires', budgetedAmount: 350000, type: 'expense', segment: 'tous' },
    { year: 2026, category: 'Loyer', budgetedAmount: 24000, type: 'expense', segment: 'commun' },
  ];

  for (const b of budgets) {
    await prisma.budget.create({ data: b });
  }

  // 3. Salary Slips (Dummy data for P&L)
  const staff = await prisma.staff.findMany();
  if (staff.length > 0) {
    for (let i = 0; i < 5; i++) {
      const s = staff[i % staff.length];
      await prisma.salarySlip.create({
        data: {
          employeeId: s.id,
          employeeName: `${s.firstName} ${s.lastName}`,
          periodMonth: 'Mars 2026',
          periodStart: new Date('2026-03-01'),
          periodEnd: new Date('2026-03-31'),
          salaryBase: 5000,
          hoursWorked: 160,
          grossSalary: 5000,
          netSalary: 4200,
          status: 'paid',
          paymentDate: new Date('2026-03-25'),
        }
      });
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
