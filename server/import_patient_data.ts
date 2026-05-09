import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface PatientImport {
  firstName: string;
  lastName: string;
  dob?: string;
  gender?: string;
  address?: string;
  phone?: string | null;
  email?: string;
  insuranceName?: string;
  insuranceNumber?: string;
  status?: string;
  avsNumber?: string;
  buildingAccess?: string;
  geographicZone?: string;
  insuranceType?: string;
  physicianName?: string;
  physicianSpecialty?: string;
  physicianPhone?: string;
  pharmacyName?: string;
  pharmacyPhone?: string;
  diagnostics?: string;
  allergies?: string;
  observations?: any[];
  vitalSigns?: any[];
}

async function main() {
  const dataPath = path.join(__dirname, 'data', 'test_patients.json');
  
  if (!fs.existsSync(dataPath)) {
    console.error(`Erreur: Le fichier de données ${dataPath} est introuvable.`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(dataPath, 'utf-8');
  const patientsToImport: PatientImport[] = JSON.parse(rawData);

  console.log(`Importation de ${patientsToImport.length} patients...`);

  for (const patientData of patientsToImport) {
    const { observations, vitalSigns, dob, ...rest } = patientData;
    
    const formattedDob = dob ? new Date(dob) : undefined;

    // Check if patient already exists
    const existing = await prisma.patient.findFirst({
      where: { 
        firstName: rest.firstName,
        lastName: rest.lastName
      }
    });

    if (existing) {
      console.log(`Patient ${rest.firstName} ${rest.lastName} existe déjà, mise à jour...`);
      await prisma.patient.update({
        where: { id: existing.id },
        data: {
          ...rest,
          dob: formattedDob
        } as any
      });
    } else {
      await prisma.patient.create({
        data: {
          ...(rest as any),
          dob: formattedDob,
          observations: observations ? { create: observations } : undefined,
          vitalSigns: vitalSigns ? { create: vitalSigns } : undefined,
        }
      });
      console.log(`Patient ${rest.firstName} ${rest.lastName} créé avec succès.`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
