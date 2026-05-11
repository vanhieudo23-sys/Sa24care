// Import production data into SA24 CARE SQLite database
import { prisma } from './utils/prisma';
import * as fs from 'fs';
import * as path from 'path';

interface ProdEmployee {
  id: string; full_name: string; email: string; phone: string;
  custom_role_name: string; type_remuneration: string; salaire_base: number | null;
  heures_semaine_contractuelles: number; status: string; hire_date: string;
  current_status: string; auth_code: string;
}

interface ProdPatient {
  id: string; full_name: string; date_of_birth: string; gender: string;
  address: string; phone: string; email: string; avs_number: string;
  status: string; zone_geographique: string;
  allergies: Array<{ name: string; severity: string; reaction: string }>;
  medical_opinions: Array<{ date: string; opinion: string; doctor_name: string }>;
  doctors: Array<{ name: string; phone: string; email: string; specialty: string; address: string; gln: string }>;
  pharmacy: { name: string | null; phone: string | null; email: string | null; address: string | null };
  insurance_info: { lamal: any; lca: any; laa: any };
  medications: Array<{ name: string; dosage: string; instructions: string; morning: string; noon: string; evening: string; night: string; status?: string }>;
}

interface ProdPrestation {
  id: string; employee_id: string; employee_name: string;
  patient_id: string; patient_name: string;
  type: string; date: string; start_time: string; end_time: string;
  duration_minutes: number; kilometers: number;
  time_cost_chf: number | null; travel_cost_chf: number | null; total_cost_chf: number | null;
  status: string; notes: string | null;
  tariff_code: string | null;
  travel_time_minutes: number | null;
  care_time_minutes: number | null;
}

interface ProdInvoice {
  id: string; patient_id: string; patient_name: string;
  invoice_number: string; date: string; amount: number; status: string;
  type: string; period_start: string; period_end: string;
}

async function main() {
  console.log('=== SA24 CARE Production Data Import ===\n');

  const dataPath = path.join(process.cwd(), '..', 'exported_data', 'prod_export.json');
  if (!fs.existsSync(dataPath)) {
    console.error(`Data file not found: ${dataPath}`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  if (!raw.success || !raw.entities) {
    console.error('Invalid export format');
    process.exit(1);
  }

  const entities = raw.entities;
  console.log(`Export date: ${raw.exported_at}`);
  console.log(`Entities available: ${Object.keys(entities).length}`);

  // ============ IMPORT EMPLOYEES → Staff ============
  const prodEmployees: ProdEmployee[] = entities.Employee || [];
  console.log(`\n📋 Importing ${prodEmployees.length} employees...`);

  let importedStaff = 0;
  for (const emp of prodEmployees) {
    try {
      const existing = await prisma.staff.findFirst({ where: { email: emp.email } });
      if (existing) continue;

      await prisma.staff.create({
        data: {
          id: emp.id, // Use source ID
          firstName: emp.full_name?.split(' ')[0] || '',
          lastName: emp.full_name?.split(' ').slice(1).join(' ') || emp.full_name || '',
          email: emp.email || null,
          phone: emp.phone || null,
          role: emp.custom_role_name || 'Employé',
          contractType: emp.type_remuneration === 'horaire' ? 'CDI' : 'CDI',
          rate: emp.salaire_base || 42.50,
          baseSalary: emp.salaire_base || emp.heures_semaine_contractuelles * 42.50 * 4,
          entryDate: emp.hire_date ? new Date(emp.hire_date) : new Date(),
          status: emp.status === 'active' ? 'ACTIVE' : 'INACTIVE',
        },
      });
      importedStaff++;
    } catch (e: any) {
      if (!e.message?.includes('Unique constraint')) {
        console.warn(`  ⚠ Failed to import ${emp.full_name}: ${e.message}`);
      }
    }
  }
  console.log(`  ✓ ${importedStaff} new employees imported`);

  // ============ IMPORT PATIENTS ============
  const prodPatients: ProdPatient[] = entities.Patient || [];
  console.log(`\n🏥 Importing ${prodPatients.length} patients...`);

  let importedPatients = 0;
  for (const pat of prodPatients) {
    try {
      // Fix "null" strings
      const email = pat.email && pat.email !== 'null' ? pat.email : null;
      const avsNumber = pat.avs_number && pat.avs_number !== 'null' ? pat.avs_number : null;
      const phone = pat.phone && pat.phone !== 'null' ? pat.phone : null;
      const physicianName = pat.doctors?.[0]?.name && pat.doctors[0].name !== 'null' ? pat.doctors[0].name : null;
      const insuranceName = pat.insurance_info?.lamal?.name || pat.insurance_info?.lamal?.assurance_name || null;
      if (insuranceName === 'null') continue;

      // Parse date safely
      let dob: Date | null = null;
      if (pat.date_of_birth) {
        const parsed = new Date(pat.date_of_birth);
        if (!isNaN(parsed.getTime())) dob = parsed;
      }

      const existing = await prisma.patient.findFirst({
        where: {
          OR: [
            avsNumber ? { avsNumber } : {},
            email ? { email } : {},
          ].filter(c => Object.keys(c).length > 0)
        }
      });
      if (existing) continue;

      // If no valid filter criteria, use a unique identifier
      if (!existing) {
        const existingById = await prisma.patient.findUnique({ where: { id: pat.id } }).catch(() => null);
        if (existingById) continue;
      }

      await prisma.patient.create({
        data: {
          id: pat.id,
          firstName: pat.full_name?.split(' ')[0] || '',
          lastName: pat.full_name?.split(' ').slice(1).join(' ') || pat.full_name || '',
          dob,
          gender: pat.gender || null,
          address: pat.address || null,
          phone: phone || null,
          email,
          avsNumber,
          status: pat.status?.toUpperCase() || 'ACTIVE',
          geographicZone: pat.zone_geographique || null,
          physicianName,
          physicianPhone: pat.doctors?.[0]?.phone !== 'null' ? pat.doctors?.[0]?.phone : null,
          physicianEmail: pat.doctors?.[0]?.email !== 'null' ? pat.doctors?.[0]?.email : null,
          physicianSpecialty: pat.doctors?.[0]?.specialty || null,
          pharmacyName: pat.pharmacy?.name !== 'null' ? pat.pharmacy?.name : null,
          pharmacyPhone: pat.pharmacy?.phone !== 'null' ? pat.pharmacy?.phone : null,
          pharmacyEmail: pat.pharmacy?.email !== 'null' ? pat.pharmacy?.email : null,
          insuranceName,
          insuranceNumber: pat.insurance_info?.lamal?.assurance_number !== 'null' ? pat.insurance_info?.lamal?.assurance_number : null,
          allergies: {
            create: pat.allergies?.map((a: any) => ({
              name: a.name || 'Allergie',
              severity: a.severity || null,
              reaction: a.reaction || null
            })) || []
          },
          medicalOpinions: {
            create: pat.medical_opinions?.map((o: any) => ({
              date: o.date ? new Date(o.date) : new Date(),
              doctorName: o.doctor_name || null,
              opinion: o.opinion || null
            })) || []
          },
          doctors: {
            create: pat.doctors?.map((d: any) => ({
              name: d.name || 'Médecin',
              phone: d.phone !== 'null' ? d.phone : null,
              email: d.email !== 'null' ? d.email : null,
              specialty: d.specialty || null,
              address: d.address || null,
              gln: d.gln || null
            })) || []
          }
        },
      });
      // ============ IMPORT MEDICATIONS ============
      if (pat.medications && pat.medications.length > 0) {
        for (const med of pat.medications) {
          try {
            await prisma.medication.create({
              data: {
                name: med.name || 'Médicament sans nom',
                dosage: med.dosage || '',
                instructions: med.instructions || '',
                morning: String(med.morning || '0'),
                noon: String(med.noon || '0'),
                evening: String(med.evening || '0'),
                night: String(med.night || '0'),
                status: med.status || 'actif',
                patientId: pat.id,
              }
            });
          } catch (e) { /* Skip duplicates */ }
        }
      }

      importedPatients++;
    } catch (e: any) {
      if (!e.message?.includes('Unique constraint')) {
        console.warn(`  ⚠ Failed to import ${pat.full_name}: ${e.message}`);
      }
    }
  }
  console.log(`  ✓ ${importedPatients} new patients imported (with medications)`);

  // ============ IMPORT VITAL SIGNS ============
  const prodVitals: any[] = entities.VitalSign || [];
  console.log(`\n💓 Importing ${prodVitals.length} vital signs...`);

  let importedVitals = 0;
  for (const v of prodVitals) {
    try {
      const patientExists = await prisma.patient.findUnique({ where: { id: v.patient_id } }).catch(() => null);
      if (!patientExists) continue;

      const date = v.date ? new Date(v.date) : new Date();
      
      // Create separate VitalSign records for each type to match SA24 CARE schema
      const types = [
        { key: 'blood_pressure_systolic', type: 'Tension Systolique' },
        { key: 'blood_pressure_diastolic', type: 'Tension Diastolique' },
        { key: 'heart_rate', type: 'Pouls' },
        { key: 'oxygen_saturation', type: 'Saturation SpO2' },
        { key: 'weight', type: 'Poids' },
        { key: 'temperature', type: 'Température' },
        { key: 'blood_glucose', type: 'Glycémie' }
      ];

      for (const t of types) {
        if (v[t.key] !== null && v[t.key] !== undefined) {
          await prisma.vitalSign.create({
            data: {
              type: t.type,
              value: String(v[t.key]),
              date,
              patientId: v.patient_id
            }
          });
          importedVitals++;
        }
      }
    } catch (e) { /* Skip */ }
  }
  console.log(`  ✓ ${importedVitals} vital sign records imported`);

  // ============ IMPORT CLINICAL OBSERVATIONS ============
  const prodObs: any[] = entities.ClinicalObservation || [];
  console.log(`\n📝 Importing ${prodObs.length} clinical observations...`);

  let importedObs = 0;
  for (const o of prodObs) {
    try {
      const patientExists = await prisma.patient.findUnique({ where: { id: o.patient_id } }).catch(() => null);
      if (!patientExists) continue;

      await prisma.observation.create({
        data: {
          content: o.observation || '',
          author: o.observed_by_name || 'Soignant',
          date: o.date ? new Date(o.date) : new Date(),
          patientId: o.patient_id
        }
      });
      importedObs++;
    } catch (e) { /* Skip */ }
  }
  console.log(`  ✓ ${importedObs} observations imported`);

  // ============ IMPORT WOUND CARE ============
  const prodWounds: any[] = entities.WoundCare || [];
  console.log(`\n🩹 Importing ${prodWounds.length} wound care records...`);

  let importedWounds = 0;
  for (const w of prodWounds) {
    try {
      const patientExists = await prisma.patient.findUnique({ where: { id: w.patient_id } }).catch(() => null);
      if (!patientExists) continue;

      await prisma.woundCare.create({
        data: {
          id: w.id,
          date: w.date ? new Date(w.date) : new Date(),
          woundLocation: w.wound_location || 'Non spécifié',
          woundType: w.wound_type || null,
          size: w.size || null,
          appearance: w.appearance || null,
          exudate: w.exudate || null,
          signsInfection: w.signs_infection || null,
          painLevel: w.pain_level ? parseFloat(w.pain_level) : null,
          treatmentsApplied: Array.isArray(w.treatments_applied) ? w.treatments_applied.join(', ') : String(w.treatments_applied || ''),
          photos: JSON.stringify(w.photos || []),
          protocol: w.protocol || null,
          protocolDocumentUrl: w.protocol_document_url || null,
          nextCareDate: w.next_care_date ? new Date(w.next_care_date) : null,
          notes: w.notes || null,
          careBy: w.care_by || null,
          careByName: w.care_by_name || null,
          patientId: w.patient_id,
        }
      });
      importedWounds++;
    } catch (e) { /* Skip */ }
  }
  console.log(`  ✓ ${importedWounds} wound care records imported`);

  // ============ IMPORT PAIN ASSESSMENTS ============
  const prodPain: any[] = entities.PainAssessment || [];
  console.log(`\n😫 Importing ${prodPain.length} pain assessments...`);

  let importedPain = 0;
  for (const p of prodPain) {
    try {
      const patientExists = await prisma.patient.findUnique({ where: { id: p.patient_id } }).catch(() => null);
      if (!patientExists) continue;

      await prisma.painAssessment.create({
        data: {
          id: p.id,
          date: p.date ? new Date(p.date) : new Date(),
          location: p.location || 'Non spécifié',
          characteristics: p.characteristics || null,
          painType: p.pain_type || null,
          visualScale: p.visual_scale ? parseInt(p.visual_scale) : null,
          verbalScale: p.verbal_scale || null,
          relievingFactors: p.relieving_factors || null,
          aggravatingFactors: p.aggravating_factors || null,
          notes: p.notes || null,
          recordedBy: p.recorded_by || null,
          recordedByName: p.recorded_by_name || null,
          pallia10Scale: p.pallia10_scale ? parseInt(p.pallia10_scale) : null,
          patientId: p.patient_id,
        }
      });
      importedPain++;
    } catch (e) { /* Skip */ }
  }
  console.log(`  ✓ ${importedPain} pain assessments imported`);

  // ============ IMPORT PRESTATIONS → Appointments ============
  const prodPrestations: ProdPrestation[] = entities.Prestation || [];
  console.log(`\n💉 Importing ${prodPrestations.length} prestations (this may take a while)...`);

  let importedPrestations = 0;
  const BATCH_SIZE = 500;
  
  for (let i = 0; i < prodPrestations.length; i += BATCH_SIZE) {
    const batch = prodPrestations.slice(i, i + BATCH_SIZE);
    
    for (const prest of batch) {
      try {
        // Verify foreign keys exist
        const [employeeExists, patientExists] = await Promise.all([
          prisma.staff.findUnique({ where: { id: prest.employee_id } }).catch(() => null),
          prisma.patient.findUnique({ where: { id: prest.patient_id } }).catch(() => null),
        ]);

        if (!employeeExists || !patientExists) continue;

        await prisma.appointment.create({
          data: {
            id: prest.id,
            patientId: prest.patient_id,
            employeeId: prest.employee_id,
            title: prest.type || 'Soins',
            description: prest.notes || null,
            appointmentType: prest.type || 'soins',
            date: prest.date ? new Date(prest.date) : new Date(),
            startTime: prest.start_time || '08:00',
            endTime: prest.end_time || '08:30',
            durationMinutes: prest.duration_minutes || prest.care_time_minutes || 30,
            status: prest.status === 'validated' ? 'completed' : prest.status === 'cancelled' ? 'cancelled' : 'scheduled',
            notes: prest.notes || null,
          },
        });
        importedPrestations++;
      } catch (e: any) {
        // Skip duplicates and invalid FKs silently
      }
    }
    
    if ((i / BATCH_SIZE) % 10 === 0) {
      console.log(`  ... ${importedPrestations} / ${i + batch.length} processed`);
    }
  }
  console.log(`  ✓ ${importedPrestations} prestations imported`);

  // ============ IMPORT INVOICES ============
  const prodInvoices: ProdInvoice[] = entities.Invoice || [];
  console.log(`\n💰 Importing ${prodInvoices.length} invoices...`);

  let importedInvoices = 0;
  for (const inv of prodInvoices) {
    try {
      const patientExists = await prisma.patient.findUnique({ where: { id: inv.patient_id } }).catch(() => null);
      if (!patientExists) continue;

      await prisma.invoice.create({
        data: {
          id: inv.id,
          invoiceNum: inv.invoice_number || `INV-${inv.id?.slice(0, 8)}`,
          patientId: inv.patient_id,
          amount: inv.amount || 0,
          type: inv.type || 'soins',
          status: inv.status?.toUpperCase() || 'PENDING',
          periodStart: inv.period_start ? new Date(inv.period_start) : new Date(),
          periodEnd: inv.period_end ? new Date(inv.period_end) : new Date(),
          date: inv.date ? new Date(inv.date) : new Date(),
        },
      });
      importedInvoices++;
    } catch (e: any) {
      // Skip
    }
  }
  console.log(`  ✓ ${importedInvoices} invoices imported`);

  // ============ IMPORT TARIFFS ============
  const prodTariffs: any[] = entities.Tariff || [];
  console.log(`\n💲 Importing ${prodTariffs.length} tariffs...`);

  for (const t of prodTariffs) {
    try {
      await prisma.tariff.create({
        data: {
          name: t.name || t.code || 'Tarif',
          code: t.code || t.id,
          type: t.type || 'soins',
          category: t.category || 'general',
          value: t.value || t.rate || 0,
          description: t.description || null,
          isActive: t.isActive !== false,
        },
      });
    } catch (e: any) {
      // Skip duplicates
    }
  }
  console.log(`  ✓ Tariffs imported`);

  // ============ IMPORT ACCOUNT CHARTS ============
  const prodAccounts: any[] = entities.AccountChart || [];
  console.log(`\n📊 Importing ${prodAccounts.length} account chart entries...`);

  for (const acc of prodAccounts) {
    try {
      await prisma.accountChart.create({
        data: {
          accountNumber: acc.account_number || acc.code || acc.id,
          name: acc.name || acc.label || 'Compte',
          type: acc.type || acc.account_type || 'actif',
          class: acc.class || null,
          isActive: acc.is_active !== false,
          description: acc.description || null,
          normalBalance: acc.normal_balance || null,
          parentNumber: acc.parent_number || null,
          segment: acc.segment || 'tous',
        },
      });
    } catch (e: any) {
      // Skip duplicates
    }
  }
  console.log(`  ✓ Account charts imported`);

  // ============ IMPORT BUDGETS ============
  const prodBudgets: any[] = entities.Budget || [];
  console.log(`\n📈 Importing ${prodBudgets.length} budgets...`);

  for (const b of prodBudgets) {
    try {
      await prisma.budget.create({
        data: {
          year: b.year || b.annee || 2026,
          month: b.month || b.mois || null,
          segment: b.segment || b.departement || 'global',
          category: b.category || b.categorie || 'general',
          accountNumber: b.account_number || null,
          label: b.label || b.libelle || null,
          type: b.type || b.budget_type || 'expense',
          budgetedAmount: b.amount || b.montant || b.budgeted_amount || 0,
          notes: b.notes || b.description || null,
        },
      });
    } catch (e: any) {
      // Skip duplicates
    }
  }
  console.log(`  ✓ Budgets imported`);

  // ============ IMPORT SALARY SLIPS ============
  const prodSalarySlips: any[] = entities.SalarySlip || [];
  console.log(`\n💶 Importing ${prodSalarySlips.length} salary slips...`);

  for (const slip of prodSalarySlips) {
    try {
      const emp = prodEmployees.find(e => e.id === slip.employee_id);
      await prisma.salarySlip.create({
        data: {
          employeeId: slip.employee_id,
          employeeName: emp?.full_name || slip.employee_name || 'N/A',
          periodMonth: slip.period_month || slip.month || new Date().toLocaleString('fr-CH', { month: 'long' }),
          periodStart: slip.period_start ? new Date(slip.period_start) : new Date(),
          periodEnd: slip.period_end ? new Date(slip.period_end) : new Date(),
          salaryBase: slip.salary_base || 0,
          hoursWorked: slip.hours_worked || 0,
          grossSalary: slip.gross_salary || slip.salaire_brut || 0,
          deductions: slip.deductions ? JSON.stringify(slip.deductions) : null,
          allowances: slip.allowances ? JSON.stringify(slip.allowances) : null,
          netSalary: slip.net_salary || slip.salaire_net || 0,
          status: slip.status || 'draft',
          pdfUrl: slip.pdf_url || null,
          sentDate: slip.sent_date ? new Date(slip.sent_date) : null,
          paymentDate: slip.payment_date ? new Date(slip.payment_date) : null,
        },
      });
    } catch (e: any) {
      // Skip
    }
  }
  console.log(`  ✓ Salary slips imported`);

  // ============ IMPORT BANKING INFO ============
  const prodBanking: any[] = entities.BankingInfo || [];
  console.log(`\n🏦 Importing banking info...`);

  for (const bank of prodBanking) {
    try {
      await prisma.bankingInfo.create({
        data: {
          companyName: bank.company_name || bank.name || 'Soins & Accompagnement 24 SA',
          companyType: bank.company_type || 'SA',
          iban: bank.iban || null,
          qrIban: bank.qr_iban || null,
          bic: bank.bic || null,
          accountNumber: bank.account_number || null,
          address: bank.address || 'Rue de la Gare 1',
          postalCode: bank.postal_code || '2605',
          city: bank.city || 'Sonceboz',
          phone: bank.phone || null,
          email: bank.email || null,
          isActive: bank.is_active !== false,
        },
      });
    } catch (e: any) {
      // Skip
    }
  }
  console.log(`  ✓ Banking info imported`);

  // ============ IMPORT QUALITY AUDITS (PDCA) ============
  const prodMonthlyAssessments: any[] = entities.MonthlyAssessment || [];
  console.log(`\n🔍 Importing ${prodMonthlyAssessments.length} quality assessments...`);

  for (const ma of prodMonthlyAssessments) {
    try {
      const staffExists = ma.employee_id ? await prisma.staff.findUnique({ where: { id: ma.employee_id } }).catch(() => null) : null;
      await prisma.qualityAudit.create({
        data: {
          title: ma.title || 'Évaluation mensuelle',
          type: 'PDCA',
          status: ma.status || 'CHECK',
          description: ma.description || null,
          findings: ma.findings || ma.notes || null,
          actions: ma.actions ? JSON.stringify(ma.actions) : null,
          staffId: staffExists ? ma.employee_id : (prodEmployees[0]?.id || ''),
          date: ma.date ? new Date(ma.date) : new Date(),
        },
      });
    } catch (e: any) {
      // Skip
    }
  }
  console.log(`  ✓ Quality assessments imported`);

  // ============ SUMMARY ============
  console.log(`\n=== Import Complete ===`);
  console.log(`  Employees: ${importedStaff}`);
  console.log(`  Patients: ${importedPatients}`);
  console.log(`  Vitals: ${importedVitals}`);
  console.log(`  Observations: ${importedObs}`);
  console.log(`  Wound Care: ${importedWounds}`);
  console.log(`  Pain Assessments: ${importedPain}`);
  console.log(`  Prestations: ${importedPrestations}`);
  console.log(`  Invoices: ${importedInvoices}`);
  console.log(`  Total records imported: ${importedStaff + importedPatients + importedVitals + importedObs + importedWounds + importedPain + importedPrestations + importedInvoices}`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
