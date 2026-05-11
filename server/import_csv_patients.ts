import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

const CSV_PATH = 'C:\\Users\\Dovan\\Downloads\\Patient_export (1).csv';

interface CsvRow {
  allergies: string;
  notes: string;
  gender: string;
  avs_number: string;
  insurance_history: string;
  date_of_birth: string;
  latitude: string;
  primary_employee_id: string;
  medical_opinions: string;
  cat_tarif: string;
  insulin_protocol: string;
  assurance_lca_id: string;
  building_access: string;
  medications: string;
  primary_employee_name: string;
  assigned_employees: string;
  email: string;
  end_date_care: string;
  longitude: string;
  assurance_lamal_id: string;
  address: string;
  medical_files: string;
  care_protocols: string;
  change_history: string;
  medication_change_history: string;
  financial_contact: string;
  alerts: string;
  full_name: string;
  zone_geographique: string;
  start_date_care: string;
  specific_cares: string;
  phone: string;
  doctors: string;
  assurance_laa_id: string;
  pharmacy: string;
  insurance_info: string;
  age: string;
  status: string;
  id: string;
  created_date: string;
  updated_date: string;
  created_by_id: string;
  created_by: string;
  is_sample: string;
}

function safeJsonParse(val: string): any {
  if (!val || val === '' || val === 'null') return null;
  try {
    return JSON.parse(val);
  } catch {
    return null;
  }
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  if (!fullName) return { firstName: '', lastName: '' };
  const trimmed = fullName.trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };

  // If the last word is all-caps (and not just a short word), it's likely the last name
  const last = parts[parts.length - 1];
  if (last === last.toUpperCase() && last.length >= 2 && /^[A-Z'\-]+$/.test(last)) {
    return {
      firstName: parts.slice(0, -1).join(' '),
      lastName: parts[parts.length - 1]
    };
  }

  // Default: first word = firstName, rest = lastName
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' ')
  };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  console.log(dryRun ? '🔍 DRY RUN MODE - No changes will be made' : '🚀 IMPORT MODE - Changes will be applied');
  console.log('');

  const csvContent = fs.readFileSync(CSV_PATH, 'utf-8');
  const records: CsvRow[] = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    relax_quotes: true,
    trim: true,
  });

  console.log(`📄 Found ${records.length} rows in CSV\n`);

  let created = 0;
  let updated = 0;
  let skipped = 0;
  let errors = 0;

  for (const row of records) {
    try {
      // Skip test/sample patients and empty names
      if (!row.full_name || row.full_name === 'Test Patient' || row.full_name === 'Test Patient ' || row.full_name.startsWith('Test Patient') || row.full_name === 'CAT-OASE' || row.full_name === 'CAT-OASE ') {
        console.log(`⏭️  Skipping test/empty patient: "${row.full_name}"`);
        skipped++;
        continue;
      }

      if (row.is_sample === 'true' || row.is_sample?.toLowerCase?.() === 'true') {
        console.log(`⏭️  Skipping sample patient: ${row.full_name}`);
        skipped++;
        continue;
      }

      const { firstName, lastName } = splitFullName(row.full_name);

      if (!firstName && !lastName) {
        console.log(`⏭️  Skipping empty name row`);
        skipped++;
        continue;
      }

      // Parse JSON fields
      const parsedDoctors = safeJsonParse(row.doctors) || [];
      const parsedAllergies = safeJsonParse(row.allergies) || [];
      const parsedMedications = safeJsonParse(row.medications) || [];
      const parsedMedicalOpinions = safeJsonParse(row.medical_opinions) || [];
      const parsedChangeHistory = safeJsonParse(row.change_history) || [];
      const parsedMedicationChangeHistory = safeJsonParse(row.medication_change_history) || [];
      const parsedInsuranceHistory = safeJsonParse(row.insurance_history) || [];
      const parsedAlerts = safeJsonParse(row.alerts) || [];
      const parsedFinancialContact = safeJsonParse(row.financial_contact);
      const parsedInsuranceInfo = safeJsonParse(row.insurance_info);
      const parsedPharmacy = safeJsonParse(row.pharmacy) || {};
      const parsedSpecificCares = safeJsonParse(row.specific_cares) || [];
      const parsedCareProtocols = safeJsonParse(row.care_protocols) || [];
      const parsedMedicalFiles = safeJsonParse(row.medical_files) || [];
      const parsedAssignedEmployees = safeJsonParse(row.assigned_employees) || [];

      // Parse date safely
      const parsedDob = row.date_of_birth ? new Date(row.date_of_birth) : null;
      const isValidDate = parsedDob && !isNaN(parsedDob.getTime());

      // Build patient data
      const patientData = {
        firstName,
        lastName,
        dob: isValidDate ? parsedDob : null,
        gender: row.gender || null,
        address: row.address || null,
        phone: row.phone || null,
        email: row.email || null,
        avsNumber: row.avs_number || null,
        status: row.status?.toUpperCase() || 'ACTIVE',
        notes: row.notes || null,
        geographicZone: row.zone_geographique || null,
        buildingAccess: row.building_access || null,
        latitude: row.latitude ? parseFloat(row.latitude) : null,
        longitude: row.longitude ? parseFloat(row.longitude) : null,
        startDateCare: row.start_date_care ? new Date(row.start_date_care) : null,
        endDateCare: row.end_date_care ? new Date(row.end_date_care) : null,
        primaryEmployeeId: row.primary_employee_id || null,
        primaryEmployeeName: row.primary_employee_name || null,
        catTarif: row.cat_tarif ? parseFloat(row.cat_tarif) : null,
        insulinProtocol: row.insulin_protocol || null,
        isSample: row.is_sample === 'true',
        createdById: row.created_by_id || null,
        insuranceInfo: parsedInsuranceInfo ? JSON.stringify(parsedInsuranceInfo) : null,
        financialContact: parsedFinancialContact ? JSON.stringify(parsedFinancialContact) : null,
        // Pharmacy info
        pharmacyName: parsedPharmacy?.name || null,
        pharmacyPhone: parsedPharmacy?.phone || null,
        pharmacyEmail: parsedPharmacy?.email || null,
        pharmacyAddress: parsedPharmacy?.address || null,
        // Insurance from insurance_info
        insuranceNumber: parsedInsuranceInfo?.lamal?.policy_number || null,
        insuranceName: parsedInsuranceInfo?.lamal?.company || null,
      };

      // Find existing patient - try multiple strategies
      let existing = null;

      // Strategy 1: Match by CSV original ID (ObjectId -> might be the same in DB)
      if (row.id) {
        existing = await prisma.patient.findUnique({
          where: { id: row.id }
        });
      }

      // Strategy 2: Match by AVS number (most reliable)
      if (!existing && row.avs_number && row.avs_number.trim() && row.avs_number !== '756...') {
        existing = await prisma.patient.findFirst({
          where: {
            avsNumber: { equals: row.avs_number }
          }
        });
      }

      // Strategy 3: Match by first name + last name + date of birth
      if (!existing && isValidDate) {
        existing = await prisma.patient.findFirst({
          where: {
            firstName: { equals: firstName },
            lastName: { equals: lastName },
            dob: parsedDob as Date
          }
        });
      }

      // Strategy 4: Try alternate name splits (compound first names)
      // e.g. "Achille Philippe Miche" -> firstName "Achille Philippe", lastName "Miche"
      if (!existing && row.full_name && row.full_name.includes(' ')) {
        const parts = row.full_name.trim().split(/\s+/);
        for (let i = 1; i < parts.length; i++) {
          const altFirstName = parts.slice(0, i + 1).join(' ');
          const altLastName = parts.slice(i + 1).join(' ');
          if (altFirstName && altLastName) {
            const where: any = {
              firstName: { equals: altFirstName },
              lastName: { equals: altLastName },
            };
            if (isValidDate) where.dob = parsedDob;
            existing = await prisma.patient.findFirst({ where });
            if (existing) {
              console.log(`   🔍 Matched via alternate name split: "${altFirstName}" / "${altLastName}"`);
              break;
            }
          }
        }
      }

      // Strategy 5: Match by first name + last name + address
      if (!existing && row.address && row.address.trim()) {
        existing = await prisma.patient.findFirst({
          where: {
            firstName: { equals: firstName },
            lastName: { equals: lastName },
            address: { equals: row.address }
          }
        });
      }

      // Strategy 6: Match by just first name + last name (loosest match)
      if (!existing) {
        existing = await prisma.patient.findFirst({
          where: {
            firstName: { equals: firstName },
            lastName: { equals: lastName },
          }
        });
      }

      if (dryRun) {
        if (existing) {
          console.log(`🔄 Would UPDATE: ${firstName} ${lastName}`);
          updated++;
        } else {
          console.log(`➕ Would CREATE: ${firstName} ${lastName}`);
          created++;
        }
        continue;
      }

      let patientId: string;

      if (existing) {
        // Update existing patient
        const { ...updateFields } = patientData;
        await prisma.patient.update({
          where: { id: existing.id },
          data: updateFields as any
        });
        patientId = existing.id;
        updated++;
        console.log(`🔄 Updated: ${firstName} ${lastName} (matched: ${existing.firstName} ${existing.lastName})`);

        // Delete existing related records to re-create them cleanly
        await prisma.doctor.deleteMany({ where: { patientId } });
        await prisma.allergy.deleteMany({ where: { patientId } });
        await prisma.medication.deleteMany({ where: { patientId } });
        await prisma.medicalOpinion.deleteMany({ where: { patientId } });
        await prisma.changeHistoryLog.deleteMany({ where: { patientId } });
        await prisma.medicationChangeLog.deleteMany({ where: { patientId } });
        await prisma.insuranceHistoryLog.deleteMany({ where: { patientId } });
        await prisma.patientAlert.deleteMany({ where: { patientId } });
        await prisma.specificCare.deleteMany({ where: { patientId } });
        await prisma.careProtocol.deleteMany({ where: { patientId } });
        await prisma.medicalFile.deleteMany({ where: { patientId } });
        await prisma.assignedEmployee.deleteMany({ where: { patientId } });
      } else {
        // Create new patient
        const newPatient = await prisma.patient.create({
          data: patientData as any
        });
        patientId = newPatient.id;
        created++;
        console.log(`➕ Created: ${firstName} ${lastName}`);
      }

      // Import related data
      // Doctors
      if (Array.isArray(parsedDoctors)) {
        for (const doc of parsedDoctors) {
          if (doc.name) {
            await prisma.doctor.create({
              data: {
                name: doc.name,
                specialty: doc.specialty || null,
                address: doc.address || null,
                city: doc.city || null,
                postalCode: doc.postal_code?.toString() || null,
                phone: doc.phone || null,
                email: doc.email || null,
                gln: doc.gln || null,
                rcc: doc.rcc || null,
                patientId
              }
            });
          }
        }
      }

      // Allergies
      if (Array.isArray(parsedAllergies)) {
        for (const allergy of parsedAllergies) {
          if (allergy.name) {
            await prisma.allergy.create({
              data: {
                name: allergy.name,
                type: allergy.type || null,
                severity: allergy.severity || null,
                reaction: allergy.reaction || null,
                notes: allergy.notes || null,
                patientId
              }
            });
          }
        }
      }

      // Medications
      if (Array.isArray(parsedMedications)) {
        for (const med of parsedMedications) {
          if (med.name) {
            const medStartDate = med.start_date ? new Date(med.start_date) : null;
            const medEndDate = med.end_date ? new Date(med.end_date) : null;
            const medPrescriptionDate = med.prescription_date ? new Date(med.prescription_date) : null;
            // frequencyDetails must be a string or null
            let freqDetails: string | null = null;
            if (med.frequency_details) {
              freqDetails = typeof med.frequency_details === 'string' ? med.frequency_details : JSON.stringify(med.frequency_details);
            }
            await prisma.medication.create({
              data: {
                name: med.name,
                dosage: med.dosage || '',
                frequency: med.frequency_type || null,
                frequencyType: med.frequency_type || null,
                frequencyDetails: freqDetails,
                status: med.status || 'actif',
                instructions: med.instructions || null,
                morning: med.morning || null,
                noon: med.noon || null,
                evening: med.evening || null,
                night: med.night || null,
                startDate: medStartDate && !isNaN(medStartDate.getTime()) ? medStartDate : null,
                endDate: medEndDate && !isNaN(medEndDate.getTime()) ? medEndDate : null,
                prescribingDr: med.prescribing_doctor || null,
                prescriptionDate: medPrescriptionDate && !isNaN(medPrescriptionDate.getTime()) ? medPrescriptionDate : null,
                renewable: med.renewable === true || med.renewable === 'true' ? true : null,
                administrationType: med.administration_type || null,
                customTimes: med.custom_times ? JSON.stringify(med.custom_times) : null,
                interactionsChecked: med.interactions_checked === true || med.interactions_checked === 'true' ? true : null,
                patientId
              }
            });
          }
        }
      }

      // Medical opinions
      if (Array.isArray(parsedMedicalOpinions)) {
        for (const opin of parsedMedicalOpinions) {
          await prisma.medicalOpinion.create({
            data: {
              date: opin.date ? new Date(opin.date) : null,
              specialty: opin.specialty || null,
              doctorName: opin.doctor_name || null,
              opinion: opin.opinion || null,
              diagnosis: opin.diagnosis || null,
              recommendations: opin.recommendations || null,
              medicalHistory: opin.medical_history || null,
              allergiesNoted: opin.allergies_noted || null,
              prescriptions: opin.prescriptions || null,
              documentUrl: opin.document_url || null,
              addedBy: opin.added_by || null,
              patientId
            }
          });
        }
      }

      // Change history
      if (Array.isArray(parsedChangeHistory)) {
        for (const ch of parsedChangeHistory) {
          await prisma.changeHistoryLog.create({
            data: {
              date: ch.date ? new Date(ch.date) : new Date(),
              action: ch.action || 'modification',
              description: ch.description || null,
              field: ch.field || null,
              changedBy: ch.changed_by || null,
              patientId
            }
          });
        }
      }

      // Medication change history
      if (Array.isArray(parsedMedicationChangeHistory)) {
        for (const mch of parsedMedicationChangeHistory) {
          await prisma.medicationChangeLog.create({
            data: {
              date: mch.date ? new Date(mch.date) : new Date(),
              actionType: mch.action_type || null,
              medicationName: mch.medication_name || null,
              medicationDosage: mch.medication_dosage || null,
              oldValue: mch.old_value || null,
              newValue: mch.new_value || null,
              details: mch.details || null,
              employeeId: mch.employee_id || null,
              employeeName: mch.employee_name || null,
              patientId
            }
          });
        }
      }

      // Insurance history
      if (Array.isArray(parsedInsuranceHistory)) {
        for (const ih of parsedInsuranceHistory) {
          await prisma.insuranceHistoryLog.create({
            data: {
              date: ih.date ? new Date(ih.date) : new Date(),
              action: ih.action || null,
              description: ih.description || null,
              oldValue: ih.old_value || null,
              newValue: ih.new_value || null,
              changedBy: ih.changed_by || null,
              patientId
            }
          });
        }
      }

      // Alerts
      if (Array.isArray(parsedAlerts)) {
        for (const alert of parsedAlerts) {
          await prisma.patientAlert.create({
            data: {
              title: alert.title || alert.type || 'Alert',
              message: alert.message || alert.description || null,
              type: alert.type || null,
              severity: alert.severity || 'info',
              isActive: alert.is_active !== false,
              patientId
            }
          });
        }
      }

      // Specific cares
      if (Array.isArray(parsedSpecificCares)) {
        for (const sc of parsedSpecificCares) {
          if (sc.name || sc.description) {
            await prisma.specificCare.create({
              data: {
                name: sc.name || sc.description || 'Soin',
                description: sc.description || sc.name || null,
                frequency: sc.frequency || null,
                notes: sc.notes || null,
                patientId
              }
            });
          }
        }
      }

      // Care protocols
      if (Array.isArray(parsedCareProtocols)) {
        for (const cp of parsedCareProtocols) {
          if (cp.name || cp.description) {
            await prisma.careProtocol.create({
              data: {
                name: cp.name || cp.description || 'Protocole',
                description: cp.description || cp.name || null,
                type: cp.type || null,
                startDate: cp.start_date ? new Date(cp.start_date) : null,
                endDate: cp.end_date ? new Date(cp.end_date) : null,
                notes: cp.notes || null,
                patientId
              }
            });
          }
        }
      }

      // Medical files
      if (Array.isArray(parsedMedicalFiles)) {
        for (const mf of parsedMedicalFiles) {
          if (mf.name || mf.file_url) {
            let tagsStr: string | null = null;
            if (mf.tags) {
              tagsStr = typeof mf.tags === 'string' ? mf.tags : (Array.isArray(mf.tags) && mf.tags.length > 0 ? JSON.stringify(mf.tags) : null);
            }
            const mfDocDate = mf.document_date ? new Date(mf.document_date) : null;
            const mfUploadDate = mf.upload_date ? new Date(mf.upload_date) : new Date();
            await prisma.medicalFile.create({
              data: {
                name: mf.name || mf.file_name || 'Fichier',
                category: mf.category || null,
                description: mf.description || null,
                fileUrl: mf.file_url || mf.url || null,
                fileType: mf.file_type || null,
                documentDate: mfDocDate && !isNaN(mfDocDate.getTime()) ? mfDocDate : null,
                uploadDate: mfUploadDate && !isNaN(mfUploadDate.getTime()) ? mfUploadDate : new Date(),
                uploadedBy: mf.uploaded_by || null,
                tags: tagsStr,
                patientId
              }
            });
          }
        }
      }

      // Assigned employees
      if (Array.isArray(parsedAssignedEmployees)) {
        for (const ae of parsedAssignedEmployees) {
          if (ae.employee_id || ae.name) {
            await prisma.assignedEmployee.create({
              data: {
                employeeId: ae.employee_id || ae.id || '',
                employeeName: ae.employee_name || ae.name || null,
                role: ae.role || null,
                patientId
              }
            });
          }
        }
      }

    } catch (error: any) {
      errors++;
      console.error(`❌ Error processing "${row.full_name}": ${error.message}`);
    }
  }

  console.log('');
  console.log('═══════════════════════════════════');
  if (dryRun) {
    console.log(`🔍 DRY RUN COMPLETE`);
    console.log(`   Would create: ${records.length - updated - skipped - errors}`);
    console.log(`   Would update: ${updated}`);
    console.log(`   Skipped:      ${skipped}`);
  } else {
    console.log(`✅ IMPORT COMPLETE`);
    console.log(`   Created: ${created}`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Errors:  ${errors}`);
  }
  console.log('═══════════════════════════════════');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
