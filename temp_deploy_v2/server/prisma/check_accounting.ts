import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const accountChart = await prisma.accountChart.count();
  const budget = await prisma.budget.count();
  const invoices = await prisma.invoice.findMany({ include: { patient: true } });
  const salarySlips = await prisma.salarySlip.count();
  
  console.log('--- Accounting Status ---');
  console.log('AccountChart entries:', accountChart);
  console.log('Budget entries:', budget);
  console.log('Invoices:', invoices.length);
  console.log('Salary Slips:', salarySlips);
  
  if (accountChart > 0) {
    const samples = await prisma.accountChart.findMany({ take: 5 });
    console.log('Sample Accounts:', samples.map(s => `${s.accountNumber} - ${s.name}`));
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
