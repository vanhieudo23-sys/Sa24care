import express from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const patients = await prisma.patient.findMany({
    skip: 0,
    take: 50,
    orderBy: { createdAt: 'desc' }
  });
  console.log(JSON.stringify(patients[0], null, 2));
  await prisma.$disconnect();
}
main();
