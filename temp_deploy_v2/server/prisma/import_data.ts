import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const EXPORT_FILE = 'C:\\Users\\Dovan\\Downloads\\export_complet_2026-04-19.json';

async function main() {
  console.log('Starting data migration...');
  
  if (!fs.existsSync(EXPORT_FILE)) {
    console.error(`Export file not found at ${EXPORT_FILE}`);
    return;
  }

  const rawData = fs.readFileSync(EXPORT_FILE, 'utf8');
  const data = JSON.parse(rawData);

  // 1. Import Employees
  console.log(`Importing ${data.Employee?.length || 0} employees...`);
  if (data.Employee) {
    for (const emp of data.Employee) {
      try {
        const names = emp.full_name?.split(' ') || ['Inconnu', ''];
        const firstName = names[0];
        const lastName = names.slice(1).join(' ') || 'Inconnu';

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email: emp.email || `emp_${emp.id}@sa24care.ch` } });
        
        if (!existingUser && emp.email) {
          await prisma.user.create({
            data: {
              email: emp.email,
              name: emp.full_name || 'Inconnu',
              password: '$2a$10$YourHashedDefaultPassword', // default hash for 'password123'
              role: (emp.role || 'NURSE').toUpperCase(),
            }
          });
        }

        await prisma.staff.upsert({
          where: { id: emp.id },
          update: {},
          create: {
            id: emp.id,
            firstName,
            lastName,
            role: emp.custom_role_name || emp.role || 'Staff',
            contractType: emp.type_remuneration === 'mensuel' ? 'CDI' : 'CDD',
            entryDate: emp.hire_date ? new Date(emp.hire_date) : new Date(),
            status: emp.status === 'active' ? 'ACTIVE' : 'INACTIVE',
            bankInfo: emp.iban || '',
          }
        });
      } catch (err: any) {
        console.error(`Failed to import employee ${emp.full_name}:`, err.message);
      }
    }
  }

  // 2. Import Patients
  console.log(`Importing ${data.Patient?.length || 0} patients...`);
  if (data.Patient) {
    for (const pat of data.Patient) {
      try {
        const names = pat.full_name?.split(' ') || ['Inconnu', ''];
        const firstName = names[0];
        const lastName = names.slice(1).join(' ') || 'Inconnu';

        let dob = new Date(1950, 0, 1);
        if (pat.date_of_birth) {
          const d = new Date(pat.date_of_birth);
          if (!isNaN(d.getTime())) dob = d;
        }

        await prisma.patient.upsert({
          where: { id: pat.id },
          update: {},
          create: {
            id: pat.id,
            firstName,
            lastName,
            dob,
            gender: (pat.gender || 'UNKNOWN').toUpperCase(),
            address: pat.address || 'Non renseignée',
            phone: pat.phone || '',
            email: pat.email || '',
            insuranceName: pat.health_insurance || '',
            insuranceNumber: pat.avs_number || '',
            status: pat.status === 'active' ? 'ACTIVE' : 'INACTIVE',
          }
        });

        // Import Medications
        if (pat.medications && Array.isArray(pat.medications)) {
          for (const med of pat.medications) {
            await prisma.medication.create({
              data: {
                name: med.name || 'Médicament inconnu',
                dosage: med.dosage || '',
                notes: med.instructions || '',
                patientId: pat.id
              }
            }).catch(() => {}); // Skip duplicates or errors
          }
        }

        // Import Observations
        if (pat.medical_opinions && Array.isArray(pat.medical_opinions)) {
          for (const op of pat.medical_opinions) {
            await prisma.observation.create({
              data: {
                content: op.opinion || op.recommendations || 'Observation importée',
                author: op.doctor_name || 'Système',
                date: op.date ? new Date(op.date) : new Date(),
                patientId: pat.id
              }
            }).catch(() => {});
          }
        }
      } catch (err: any) {
        console.error(`Failed to import patient ${pat.full_name}:`, err.message);
      }
    }
  }

  console.log('Migration completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
