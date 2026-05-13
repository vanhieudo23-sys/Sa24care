import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  await prisma.availability.deleteMany({});
  console.log('Deleted all availabilities');
}
main().catch(console.error).finally(() => prisma.$disconnect());
