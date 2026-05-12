"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding CareFlow database...');
    // ============================================================
    // SECTION 1: USERS (Authentication)
    // ============================================================
    const pwHash = await bcryptjs_1.default.hash('admin123', 10);
    const staffPwHash = await bcryptjs_1.default.hash('staff123', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@careflow.ch' },
        update: {},
        create: {
            email: 'admin@careflow.ch',
            password: pwHash,
            name: 'Administrateur',
            role: 'ADMIN',
        },
    });
    console.log('Admin user:', adminUser.email);
    const staff1User = await prisma.user.upsert({
        where: { email: 'staff1@careflow.ch' },
        update: {},
        create: {
            email: 'staff1@careflow.ch',
            password: staffPwHash,
            name: 'Van Hieu',
            role: 'STAFF',
        },
    });
    const vhieuUser = await prisma.user.upsert({
        where: { email: 'v.hieu@careflow.ch' },
        update: {},
        create: {
            email: 'v.hieu@careflow.ch',
            password: staffPwHash,
            name: 'Van Hieu',
            role: 'STAFF',
        },
    });
    const zeljkaUser = await prisma.user.upsert({
        where: { email: 's.zeljka@careflow.ch' },
        update: {},
        create: {
            email: 's.zeljka@careflow.ch',
            password: staffPwHash,
            name: 'Smiljkovic Zeljka',
            role: 'STAFF',
        },
    });
    console.log('Staff users created');
    // ============================================================
    // SECTION 2: STAFF (10 employees)
    // ============================================================
    const staffData = [
        { firstName: 'Smiljkovic', lastName: 'Zeljka', role: 'Aide-Soignante', contractType: 'CDI', entryDate: new Date('2023-03-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 7' },
        { firstName: 'Van', lastName: 'Hieu', role: 'Soignant Admin', contractType: 'CDI', entryDate: new Date('2022-06-15'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 8' },
        { firstName: 'Apolline', lastName: 'Lussiez', role: 'Infirmière', contractType: 'CDI', entryDate: new Date('2021-09-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 9' },
        { firstName: 'Sabine', lastName: 'Amombo', role: 'Aide-Soignante', contractType: 'CDD', entryDate: new Date('2025-01-15'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 0' },
        { firstName: 'Emmanuela', lastName: 'Joyce', role: 'ASSC', contractType: 'CDI', entryDate: new Date('2020-04-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 1' },
        { firstName: 'Cécile', lastName: 'Cattin', role: 'Infirmière', contractType: 'CDI', entryDate: new Date('2019-11-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 2' },
        { firstName: 'Kim', lastName: 'Doyon', role: 'Aide-Soignante', contractType: 'CDI', entryDate: new Date('2024-07-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 3' },
        { firstName: 'Nadia', lastName: 'Bessas', role: 'Infirmière', contractType: 'CDI', entryDate: new Date('2023-02-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 4' },
        { firstName: 'Ophélie', lastName: 'Griselli', role: 'ASSC', contractType: 'CDD', entryDate: new Date('2025-09-01'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 5' },
        { firstName: 'Tesnim', lastName: 'Khlaf', role: 'Infirmière', contractType: 'CDI', entryDate: new Date('2022-01-10'), status: 'ACTIVE', bankInfo: 'CH93 0076 2011 6238 5295 6' },
    ];
    const staffMap = {};
    for (const s of staffData) {
        let staff = await prisma.staff.findFirst({ where: { firstName: s.firstName, lastName: s.lastName } });
        if (!staff) {
            staff = await prisma.staff.create({ data: s });
        }
        staffMap[`${s.firstName} ${s.lastName}`] = staff.id;
    }
    console.log('Staff:', Object.keys(staffMap).length);
    // ============================================================
    // SECTION 3: PATIENTS (15)
    // ============================================================
    const patientSeed = [
        {
            firstName: 'Achille Philippe', lastName: 'Miche', dob: new Date('1948-05-12'), gender: 'Masculin',
            address: 'Chemin des Pins 12, 2503 Bienne', phone: '+41 32 365 12 01',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1948.1234.01',
            avsNumber: '756.1948.1234.01', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', physicianEmail: 'aebersold@hin.ch',
            pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            allergies: 'Pénicilline', diagnostics: 'Diabète type 2, Hypertension',
        },
        {
            firstName: 'Ahcene', lastName: 'BOURAI', dob: new Date('1952-08-23'), gender: 'Masculin',
            address: 'Rue de la Gare 5, 2502 Bienne', phone: '+41 32 365 12 02',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1952.2345.02',
            avsNumber: '756.1952.2345.02', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Insuffisance cardiaque, Arthrose', allergies: 'Aucune connue',
        },
        {
            firstName: 'Franco', lastName: 'Sandrini', dob: new Date('1945-12-03'), gender: 'Masculin',
            address: 'Rue du Centre 15, 2502 Bienne', phone: '+41 32 365 12 03',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1945.3456.03',
            avsNumber: '756.1945.3456.03', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'BPCO, Dépression', allergies: 'Aspirine',
        },
        {
            firstName: 'Bernard', lastName: 'Verdan', dob: new Date('1950-01-17'), gender: 'Masculin',
            address: 'Chemin des Fleurs 3, 2503 Bienne', phone: '+41 32 365 12 04',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1950.4567.04',
            avsNumber: '756.1950.4567.04', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Parkinson, Démence légère', allergies: 'Aucune connue',
        },
        {
            firstName: 'Françoise', lastName: 'Gerber', dob: new Date('1938-07-30'), gender: 'Féminin',
            address: 'Route de Port 8, 2562 Port', phone: '+41 32 315 15 05',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1938.5678.05',
            avsNumber: '756.1938.5678.05', status: 'ACTIVE',
            geographicZone: 'Port', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Ostéoporose, Lombalgie chronique', allergies: 'Sulfamides',
        },
        {
            firstName: 'Angela', lastName: 'Formaggio', dob: new Date('1960-03-14'), gender: 'Féminin',
            address: 'Rue du Lac 5, 2502 Bienne', phone: '+41 32 365 12 06',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1960.6789.06',
            avsNumber: '756.1960.6789.06', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Sclérose en plaques, Spasticité', allergies: 'Latex',
        },
        {
            firstName: 'Alain', lastName: 'RÉMY', dob: new Date('1955-11-08'), gender: 'Masculin',
            address: 'Route de Port 8, 2562 Port', phone: '+41 32 315 15 07',
            insuranceType: 'Privé', insuranceName: 'CONCORDIA', insuranceNumber: '756.1955.7890.07',
            avsNumber: '756.1955.7890.07', status: 'ACTIVE',
            geographicZone: 'Port', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'AVC séquellaire, Hémiparésie gauche', allergies: 'Aucune connue',
        },
        {
            firstName: 'Elvira', lastName: 'Hardy', dob: new Date('1942-09-21'), gender: 'Féminin',
            address: 'Rue de Nidau 14, 2502 Bienne', phone: '+41 32 365 12 08',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1942.8901.08',
            avsNumber: '756.1942.8901.08', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Polyarthrite rhumatoïde', allergies: 'Iode',
        },
        {
            firstName: 'Janine', lastName: 'Houmard', dob: new Date('1945-04-02'), gender: 'Féminin',
            address: 'Rue du Village 5, 2732 Reconvilier', phone: '+41 32 481 12 09',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1945.9012.09',
            avsNumber: '756.1945.9012.09', status: 'HOSPITALISE',
            geographicZone: 'Reconvilier', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Fracture col du fémur post-op, Anémie', allergies: 'Codéine',
        },
        {
            firstName: 'René', lastName: 'Marti', dob: new Date('1935-06-18'), gender: 'Masculin',
            address: 'Grand-Rue 12, 2732 Reconvilier', phone: '+41 32 481 12 10',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1935.0123.10',
            avsNumber: '756.1935.0123.10', status: 'ACTIVE',
            geographicZone: 'Reconvilier', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Cardiopathie ischémique, Diabète type 2', allergies: 'Aucune connue',
        },
        {
            firstName: 'Leila', lastName: 'Marti Chbani', dob: new Date('1965-01-25'), gender: 'Féminin',
            address: 'Avenue du Lac 3, 2502 Bienne', phone: '+41 32 365 12 11',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1965.1234.11',
            avsNumber: '756.1965.1234.11', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Sclérose en plaques, Fatigue chronique', allergies: 'AINS',
        },
        {
            firstName: 'Michèle', lastName: 'Nicolet', dob: new Date('1940-10-09'), gender: 'Féminin',
            address: 'Rue des Alpes 7, 2503 Bienne', phone: '+41 32 365 12 12',
            insuranceType: 'Privé', insuranceName: 'CONCORDIA', insuranceNumber: '756.1940.2345.12',
            avsNumber: '756.1940.2345.12', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Alzheimer stade modéré, Incontinence', allergies: 'Aucune connue',
        },
        {
            firstName: 'Jeanine', lastName: 'Benoit', dob: new Date('1932-03-18'), gender: 'Féminin',
            address: 'Grand-Rue 12, 2732 Reconvilier', phone: '+41 32 481 12 13',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1932.3456.13',
            avsNumber: '756.1932.3456.13', status: 'ACTIVE',
            geographicZone: 'Reconvilier', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Hypertension, Insuffisance rénale stade 2', allergies: 'Aucune connue',
        },
        {
            firstName: 'Marguerite', lastName: 'Houmard', dob: new Date('1938-06-20'), gender: 'Féminin',
            address: 'Rue du Village 5, 2732 Reconvilier', phone: '+41 32 481 12 14',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1938.4567.14',
            avsNumber: '756.1938.4567.14', status: 'ACTIVE',
            geographicZone: 'Reconvilier', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Démence vasculaire, Glaucome', allergies: 'Pénicilline',
        },
        {
            firstName: 'Serafino', lastName: 'Costanza', dob: new Date('1958-02-28'), gender: 'Masculin',
            address: 'Chemin des Écoles 2, 2502 Bienne', phone: '+41 32 365 12 15',
            insuranceType: 'LAMal', insuranceName: 'CONCORDIA', insuranceNumber: '756.1958.5678.15',
            avsNumber: '756.1958.5678.15', status: 'ACTIVE',
            geographicZone: 'Bienne', physicianName: 'Dr Christian Aebersold', physicianSpecialty: 'Médecine générale',
            physicianPhone: '+41 32 373 16 46', pharmacyName: 'MettApothek', pharmacyPhone: '032 341 36 20',
            diagnostics: 'Bronchite chronique, Hernie discale L4-L5', allergies: 'Aucune connue',
        },
    ];
    const patientMap = {};
    for (const p of patientSeed) {
        let patient = await prisma.patient.findFirst({ where: { firstName: p.firstName, lastName: p.lastName } });
        if (!patient) {
            patient = await prisma.patient.create({ data: p });
        }
        patientMap[`${p.firstName} ${p.lastName}`] = patient.id;
    }
    console.log('Patients:', Object.keys(patientMap).length);
    // ============================================================
    // SECTION 4: TOURS (5)
    // ============================================================
    const tourData = [
        { name: 'Tournée Matin - Nord', startTime: '07:00', endTime: '12:00', area: 'Nord' },
        { name: 'Tournée Matin - Centre', startTime: '07:30', endTime: '11:30', area: 'Centre' },
        { name: 'Tournée Soir - Est', startTime: '17:00', endTime: '20:00', area: 'Est' },
        { name: 'Tournée Matin - Sud', startTime: '07:00', endTime: '12:00', area: 'Sud' },
        { name: 'Tournée Weekend', startTime: '08:00', endTime: '13:00', area: 'Tous' },
    ];
    const tourMap = {};
    for (const t of tourData) {
        let tour = await prisma.tour.findFirst({ where: { name: t.name } });
        if (!tour) {
            tour = await prisma.tour.create({ data: t });
        }
        tourMap[t.name] = tour.id;
    }
    console.log('Tours:', Object.keys(tourMap).length);
    // ============================================================
    // SECTION 5: SHIFTS (assign staff to tours on specific days)
    // ============================================================
    const shiftAssignments = [
        { staffKey: 'Smiljkovic Zeljka', tourKey: 'Tournée Matin - Nord', dates: ['2026-04-01', '2026-04-03', '2026-04-08', '2026-04-10'] },
        { staffKey: 'Van Hieu', tourKey: 'Tournée Matin - Centre', dates: ['2026-04-01', '2026-04-02', '2026-04-07', '2026-04-09'] },
        { staffKey: 'Apolline Lussiez', tourKey: 'Tournée Matin - Sud', dates: ['2026-04-01', '2026-04-06', '2026-04-08', '2026-04-13'] },
        { staffKey: 'Sabine Amombo', tourKey: 'Tournée Soir - Est', dates: ['2026-04-01', '2026-04-02', '2026-04-07', '2026-04-09'] },
        { staffKey: 'Emmanuela Joyce', tourKey: 'Tournée Matin - Nord', dates: ['2026-04-02', '2026-04-06', '2026-04-09', '2026-04-13'] },
        { staffKey: 'Cécile Cattin', tourKey: 'Tournée Matin - Centre', dates: ['2026-04-03', '2026-04-07', '2026-04-10', '2026-04-14'] },
        { staffKey: 'Kim Doyon', tourKey: 'Tournée Matin - Sud', dates: ['2026-04-02', '2026-04-07', '2026-04-09', '2026-04-14'] },
        { staffKey: 'Nadia Bessas', tourKey: 'Tournée Soir - Est', dates: ['2026-04-03', '2026-04-08', '2026-04-10', '2026-04-15'] },
        { staffKey: 'Ophélie Griselli', tourKey: 'Tournée Matin - Nord', dates: ['2026-04-07', '2026-04-10', '2026-04-14', '2026-04-15'] },
        { staffKey: 'Tesnim Khlaf', tourKey: 'Tournée Matin - Centre', dates: ['2026-04-08', '2026-04-13', '2026-04-14', '2026-04-15'] },
        // Weekend shifts
        { staffKey: 'Van Hieu', tourKey: 'Tournée Weekend', dates: ['2026-04-04', '2026-04-11'] },
        { staffKey: 'Nadia Bessas', tourKey: 'Tournée Weekend', dates: ['2026-04-05', '2026-04-12'] },
        { staffKey: 'Tesnim Khlaf', tourKey: 'Tournée Weekend', dates: ['2026-04-18', '2026-04-25'] },
    ];
    let shiftCount = 0;
    for (const sa of shiftAssignments) {
        const staffId = staffMap[sa.staffKey];
        const tourId = tourMap[sa.tourKey];
        if (!staffId || !tourId)
            continue;
        for (const dateStr of sa.dates) {
            const existing = await prisma.shift.findFirst({
                where: { staffId, tourId, date: new Date(dateStr) },
            });
            if (!existing) {
                await prisma.shift.create({ data: { staffId, tourId, date: new Date(dateStr) } });
                shiftCount++;
            }
        }
    }
    console.log('Shifts:', shiftCount);
    // ============================================================
    // SECTION 6: PARTNERS (Assurance, Caregiver, Supplier)
    // ============================================================
    // 6a. CONCORDIA (Assurance)
    let concordia = await prisma.assurance.findFirst({ where: { nom: 'CONCORDIA' } });
    if (!concordia) {
        concordia = await prisma.assurance.create({
            data: {
                nom: 'CONCORDIA',
                adresse: 'Bundesplatz 15',
                codePostal: '6002',
                ville: 'Luzern',
                telephone: '+41 41 228 11 11',
                email: 'info@concordia.ch',
                siteWeb: 'https://www.concordia.ch',
                gln: '7601003001099',
                rcc: 'CHE-105.949.502',
                typeAssurance: 'LAMal',
                isActive: true,
            },
        });
    }
    // 6b. Dr Christian Aebersold (Caregiver)
    let drAebersold = await prisma.caregiver.findFirst({ where: { fullName: 'Dr Christian Aebersold' } });
    if (!drAebersold) {
        drAebersold = await prisma.caregiver.create({
            data: {
                fullName: 'Dr Christian Aebersold',
                email: 'aebersold@hin.ch',
                phone: '+41 32 373 16 46',
                address: 'Bärletweg 8, 2555 Brügg',
                type: 'physician',
                specializations: 'Médecine générale',
                competences: 'Médecine de premier recours, Gériatrie',
                languages: 'Français, Allemand',
            },
        });
    }
    // 6c. Hôpital du Jura Bernois (Caregiver)
    let hopitalJB = await prisma.caregiver.findFirst({ where: { fullName: 'Hôpital du Jura Bernois' } });
    if (!hopitalJB) {
        hopitalJB = await prisma.caregiver.create({
            data: {
                fullName: 'Hôpital du Jura Bernois',
                phone: '+41 32 942 30 00',
                address: 'Route de Moutier, 2610 St-Imier',
                type: 'hospital',
                specializations: 'Soins aigus, Chirurgie, Médecine interne',
                languages: 'Français, Allemand',
            },
        });
    }
    // 6d. Laboratoire Biolab (Caregiver)
    let laboBiolab = await prisma.caregiver.findFirst({ where: { fullName: 'Laboratoire Biolab' } });
    if (!laboBiolab) {
        laboBiolab = await prisma.caregiver.create({
            data: {
                fullName: 'Laboratoire Biolab',
                phone: '+41 32 322 10 00',
                address: 'Rue Centrale 10, 2502 Bienne',
                type: 'laboratory',
                specializations: 'Analyses cliniques, Hématologie, Chimie',
                languages: 'Français',
            },
        });
    }
    // 6e. MettApothek (Supplier)
    let mettApothek = await prisma.supplier.findFirst({ where: { name: 'MettApothek' } });
    if (!mettApothek) {
        mettApothek = await prisma.supplier.create({
            data: {
                name: 'MettApothek',
                type: 'pharmacy',
                category: 'pharmacie',
                address: 'Poststr. 17a',
                postalCode: '2504',
                city: 'Biel/Bienne',
                country: 'Suisse',
                phone: '032 341 36 20',
                email: 'info@mettapothek.ch',
                isActive: true,
            },
        });
    }
    console.log('Partners: 5 created');
    // ============================================================
    // SECTION 7: PRESTATION OPAS (3 codes)
    // ============================================================
    const opasData = [
        { code: '100', intitule: 'Évaluation', typeLamalCategorie: 'A', quantiteParPeriode: 1, typePeriode: 'épisode', dureeMinutesEstimee: 60, remarques: 'Évaluation globale de la situation de soins' },
        { code: '101', intitule: 'Examens et traitements', typeLamalCategorie: 'B', quantiteParPeriode: 13, typePeriode: 'semaine', dureeMinutesEstimee: 45, remarques: 'Soins techniques sur prescription médicale' },
        { code: '102', intitule: 'Soins de base', typeLamalCategorie: 'C', quantiteParPeriode: 14, typePeriode: 'semaine', dureeMinutesEstimee: 30, remarques: 'Soins de base quotidiens (toilette, mobilisation)' },
    ];
    for (const o of opasData) {
        let existing = await prisma.prestationOPAS.findFirst({ where: { code: o.code } });
        if (!existing) {
            await prisma.prestationOPAS.create({ data: o });
        }
    }
    console.log('Prestation OPAS: 3');
    // ============================================================
    // SECTION 8: TARIFFS
    // ============================================================
    const tariffData = [
        { name: 'Tarif LAMal Catégorie A', code: 'LAMal-A', type: 'OPAS', category: 'A', value: 76.90, description: 'Évaluation, conseils et coordination – tarif horaire', isActive: true, effectiveDate: new Date('2026-01-01') },
        { name: 'Tarif LAMal Catégorie B', code: 'LAMal-B', type: 'OPAS', category: 'B', value: 63.00, description: 'Examens et traitements – tarif horaire', isActive: true, effectiveDate: new Date('2026-01-01') },
        { name: 'Tarif LAMal Catégorie C', code: 'LAMal-C', type: 'OPAS', category: 'C', value: 52.60, description: 'Soins de base – tarif horaire', isActive: true, effectiveDate: new Date('2026-01-01') },
        { name: 'Tarif aide ménagère', code: 'MENAGE', type: 'Privé', category: 'Ménage', value: 35.00, description: 'Aide au ménage tarif horaire', isActive: true, effectiveDate: new Date('2026-01-01') },
        { name: 'Tarif repas à domicile', code: 'REPAS', type: 'Privé', category: 'Repas', value: 18.50, description: 'Repas livré à domicile', isActive: true, effectiveDate: new Date('2026-01-01') },
        { name: 'Forfait évaluation initiale', code: 'EVAL-INIT', type: 'Forfait', category: 'Évaluation', value: 150.00, description: 'Forfait première évaluation à domicile', isActive: true, effectiveDate: new Date('2026-01-01') },
    ];
    for (const t of tariffData) {
        let existing = await prisma.tariff.findFirst({ where: { code: t.code } });
        if (!existing) {
            await prisma.tariff.create({ data: t });
        }
    }
    console.log('Tariffs: 6');
    // ============================================================
    // SECTION 9: APPOINTMENTS (35+)
    // ============================================================
    const apptTypes = ['soin_a', 'soin_b', 'soin_c', 'menage', 'repas', 'eval'];
    const apptStatuses = ['scheduled', 'scheduled', 'scheduled', 'scheduled', 'in_progress', 'completed', 'completed', 'completed', 'completed', 'completed', 'cancelled'];
    const staffKeys = Object.keys(staffMap);
    const patientKeys = Object.keys(patientMap);
    const appointmentTemplates = [
        { type: 'soin_a', title: 'Soins technique – injection', desc: 'Administration insuline et contrôle glycémie', dur: 30, loc: 'Domicile' },
        { type: 'soin_a', title: 'Soins technique – pansement', desc: 'Changement pansement plaie jambe', dur: 45, loc: 'Domicile' },
        { type: 'soin_a', title: 'Soins technique – perfusion', desc: 'Mise en place perfusion sous-cutanée', dur: 60, loc: 'Domicile' },
        { type: 'soin_b', title: 'Contrôle tension', desc: 'Prise de tension artérielle et adaptation traitement', dur: 20, loc: 'Domicile' },
        { type: 'soin_b', title: 'Prélèvement sanguin', desc: 'Prise de sang pour analyse laboratoire Biolab', dur: 25, loc: 'Domicile' },
        { type: 'soin_b', title: 'Soins de plaie', desc: 'Nettoyage et soins de plaie chronique', dur: 35, loc: 'Domicile' },
        { type: 'soin_c', title: 'Aide au lever', desc: 'Aide au lever, toilette et habillage', dur: 45, loc: 'Domicile' },
        { type: 'soin_c', title: 'Toilette au lit', desc: 'Toilette complète au lit avec prévention escarres', dur: 50, loc: 'Domicile' },
        { type: 'soin_c', title: 'Aide au coucher', desc: 'Aide au coucher et installation nocturne', dur: 40, loc: 'Domicile' },
        { type: 'soin_c', title: 'Douche assistée', desc: 'Aide à la douche et soins de peau', dur: 40, loc: 'Domicile' },
        { type: 'soin_c', title: 'Mobilisation', desc: 'Exercices de mobilisation passive et marche', dur: 30, loc: 'Domicile' },
        { type: 'menage', title: 'Aide ménagère – hebdo', desc: 'Nettoyage cuisine, salle de bain, aspirateur', dur: 60, loc: 'Domicile' },
        { type: 'menage', title: 'Lessive', desc: 'Lessive et repassage', dur: 50, loc: 'Domicile' },
        { type: 'menage', title: 'Vitres et nettoyage', desc: 'Nettoyage vitres et entretien sols', dur: 75, loc: 'Domicile' },
        { type: 'repas', title: 'Livraison repas', desc: 'Livraison repas midi chaud', dur: 15, loc: 'Domicile' },
        { type: 'repas', title: 'Aide au repas', desc: 'Aide à la prise du repas et hydratation', dur: 30, loc: 'Domicile' },
        { type: 'eval', title: 'Évaluation initiale', desc: 'Évaluation globale besoins et situation du patient', dur: 90, loc: 'Domicile' },
        { type: 'eval', title: 'Évaluation de suivi', desc: 'Réévaluation semestrielle plan de soins', dur: 60, loc: 'Domicile' },
        { type: 'eval', title: 'Visite de contrôle', desc: 'Visite de contrôle post-hospitalisation', dur: 45, loc: 'Domicile' },
    ];
    const april2026Dates = [
        '2026-04-01', '2026-04-01', '2026-04-01', '2026-04-01', '2026-04-01',
        '2026-04-02', '2026-04-02', '2026-04-02', '2026-04-02',
        '2026-04-03', '2026-04-03', '2026-04-03', '2026-04-03',
        '2026-04-06', '2026-04-06', '2026-04-06', '2026-04-06',
        '2026-04-07', '2026-04-07', '2026-04-07', '2026-04-07',
        '2026-04-08', '2026-04-08', '2026-04-08',
        '2026-04-09', '2026-04-09', '2026-04-09',
        '2026-04-10', '2026-04-10', '2026-04-10',
        '2026-04-13', '2026-04-13', '2026-04-13',
        '2026-04-14', '2026-04-14', '2026-04-14',
        '2026-04-15', '2026-04-15',
    ];
    const timeSlots = ['07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '13:30', '14:00', '15:00', '16:00', '17:00', '17:30', '18:00'];
    let apptCount = 0;
    for (let i = 0; i < appointmentTemplates.length && i < april2026Dates.length; i++) {
        const tmpl = appointmentTemplates[i];
        const dateStr = april2026Dates[i];
        const staffKey = staffKeys[i % staffKeys.length];
        const patientKey = patientKeys[Math.floor(i / 3) % patientKeys.length];
        const staffId = staffMap[staffKey];
        const patientId = patientMap[patientKey];
        if (!staffId || !patientId)
            continue;
        const startHour = timeSlots[i % timeSlots.length];
        const [h, m] = startHour.split(':').map(Number);
        const endMin = h * 60 + m + tmpl.dur;
        const endTime = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
        const status = apptStatuses[i % apptStatuses.length];
        const already = await prisma.appointment.findFirst({
            where: { patientId, employeeId: staffId, date: new Date(dateStr), startTime: startHour },
        });
        if (!already) {
            await prisma.appointment.create({
                data: {
                    patientId, employeeId: staffId,
                    title: tmpl.title, description: tmpl.desc,
                    appointmentType: tmpl.type,
                    date: new Date(dateStr), startTime: startHour, endTime,
                    durationMinutes: tmpl.dur, location: tmpl.loc,
                    status, priority: status === 'cancelled' ? 'low' : 'normal',
                    notes: status === 'cancelled' ? 'Patient indisponible' : null,
                    cancellationReason: status === 'cancelled' ? 'Patient hospitalisé' : null,
                },
            });
            apptCount++;
        }
    }
    // Extra appointments for variety
    const extraAppts = [
        { p: 'Franco Sandrini', s: 'Apolline Lussiez', t: 'soin_a', title: 'Soins injection anticoagulants', desc: 'Injection Xarelto et contrôle INR', d: '2026-04-01', st: '08:00', dur: 30, loc: 'Domicile', status: 'completed' },
        { p: 'Françoise Gerber', s: 'Nadia Bessas', t: 'soin_c', title: 'Toilette matinale', desc: 'Aide toilette et habillage', d: '2026-04-01', st: '07:30', dur: 40, loc: 'Domicile', status: 'completed' },
        { p: 'Angela Formaggio', s: 'Emmanuela Joyce', t: 'eval', title: 'Évaluation admission', desc: 'Première évaluation complète', d: '2026-04-02', st: '10:00', dur: 90, loc: 'Domicile', status: 'completed' },
        { p: 'Bernard Verdan', s: 'Cécile Cattin', t: 'menage', title: 'Ménage hebdomadaire', desc: 'Nettoyage complet appartement', d: '2026-04-03', st: '09:00', dur: 60, loc: 'Domicile', status: 'completed' },
        { p: 'Elvira Hardy', s: 'Kim Doyon', t: 'soin_c', title: 'Douche et soins de peau', desc: 'Douche assistée avec soins hydratants', d: '2026-04-06', st: '09:30', dur: 45, loc: 'Domicile', status: 'completed' },
        { p: 'René Marti', s: 'Sabine Amombo', t: 'repas', title: 'Aide au repas midi', desc: 'Aide à la prise du repas et hydratation', d: '2026-04-07', st: '12:00', dur: 30, loc: 'Domicile', status: 'completed' },
        { p: 'Leila Marti Chbani', s: 'Ophélie Griselli', t: 'soin_b', title: 'Contrôle douleur', desc: 'Évaluation douleur et adaptation antalgiques', d: '2026-04-07', st: '14:00', dur: 30, loc: 'Domicile', status: 'completed' },
        { p: 'Jeanine Benoit', s: 'Tesnim Khlaf', t: 'soin_a', title: 'Soins de plaie', desc: 'Pansement post-opératoire', d: '2026-04-08', st: '10:00', dur: 35, loc: 'Domicile', status: 'completed' },
        { p: 'Achille Philippe Miche', s: 'Smiljkovic Zeljka', t: 'soin_b', title: 'Glycémie et insuline', desc: 'Contrôle glycémie et administration insuline', d: '2026-04-09', st: '07:30', dur: 25, loc: 'Domicile', status: 'completed' },
        { p: 'Michèle Nicolet', s: 'Apolline Lussiez', t: 'soin_c', title: 'Aide au coucher', desc: 'Aide au coucher et vérification sécurité', d: '2026-04-10', st: '18:00', dur: 40, loc: 'Domicile', status: 'in_progress' },
        { p: 'Serafino Costanza', s: 'Van Hieu', t: 'eval', title: 'Visite post-hospitalisation', desc: 'Suivi retour à domicile après hospit.', d: '2026-04-13', st: '11:00', dur: 60, loc: 'Domicile', status: 'scheduled' },
        { p: 'Ahcene BOURAI', s: 'Nadia Bessas', t: 'soin_c', title: 'Toilette au lit', desc: 'Toilette complète et prévention escarres', d: '2026-04-14', st: '08:00', dur: 50, loc: 'Domicile', status: 'scheduled' },
        { p: 'Janine Houmard', s: 'Cécile Cattin', t: 'eval', title: 'Bilan hospitalier', desc: 'Coordination avec hôpital Jura Bernois', d: '2026-04-14', st: '14:00', dur: 45, loc: 'Hôpital du Jura Bernois', status: 'scheduled' },
        { p: 'Marguerite Houmard', s: 'Emmanuela Joyce', t: 'menage', title: 'Ménage bimensuel', desc: 'Nettoyage approfondi', d: '2026-04-15', st: '09:00', dur: 75, loc: 'Domicile', status: 'scheduled' },
        { p: 'Alain RÉMY', s: 'Tesnim Khlaf', t: 'soin_a', title: 'Soins perfusion', desc: 'Hydratation sous-cutanée 500ml', d: '2026-04-15', st: '10:00', dur: 60, loc: 'Domicile', status: 'scheduled' },
        { p: 'Franco Sandrini', s: 'Kim Doyon', t: 'repas', title: 'Livraison et aide repas', desc: 'Repas chaud et aide à la prise', d: '2026-04-16', st: '12:00', dur: 30, loc: 'Domicile', status: 'scheduled' },
        { p: 'Elvira Hardy', s: 'Sabine Amombo', t: 'soin_c', title: 'Mobilisation et marche', desc: 'Exercices mobilisation et promenade sécurisée', d: '2026-04-16', st: '14:00', dur: 35, loc: 'Domicile', status: 'scheduled' },
        { p: 'Françoise Gerber', s: 'Ophélie Griselli', t: 'soin_b', title: 'Contrôle plaie', desc: 'Inspection et soins escarre talon', d: '2026-04-17', st: '10:30', dur: 30, loc: 'Domicile', status: 'scheduled' },
        { p: 'Bernard Verdan', s: 'Smiljkovic Zeljka', t: 'soin_c', title: 'Douche assistée', desc: 'Douche avec aide complète', d: '2026-04-20', st: '09:00', dur: 40, loc: 'Domicile', status: 'scheduled' },
        { p: 'Angela Formaggio', s: 'Apolline Lussiez', t: 'soin_a', title: 'Injection trimestrielle', desc: 'Injection médicament SEP', d: '2026-04-21', st: '10:00', dur: 30, loc: 'Domicile', status: 'scheduled' },
    ];
    for (const ea of extraAppts) {
        const staffId = staffMap[ea.s];
        const patientId = patientMap[ea.p];
        if (!staffId || !patientId)
            continue;
        const [h, m] = ea.st.split(':').map(Number);
        const endMin = h * 60 + m + ea.dur;
        const endTime = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
        const already = await prisma.appointment.findFirst({
            where: { patientId, employeeId: staffId, date: new Date(ea.d), startTime: ea.st },
        });
        if (!already) {
            await prisma.appointment.create({
                data: {
                    patientId, employeeId: staffId,
                    title: ea.title, description: ea.desc,
                    appointmentType: ea.t,
                    date: new Date(ea.d), startTime: ea.st, endTime,
                    durationMinutes: ea.dur, location: ea.loc,
                    status: ea.status,
                    priority: ea.status === 'cancelled' ? 'low' : 'normal',
                },
            });
            apptCount++;
        }
    }
    console.log('Appointments:', apptCount + extraAppts.length);
    // ============================================================
    // SECTION 10: OBSERVATIONS (25+)
    // ============================================================
    const observationData = [
        { p: 'Jeanine Benoit', content: 'Patiente calme et coopérative ce matin. A bien pris tous ses médicaments. Tension stable à 135/85.', author: 'Apolline Lussiez', date: '2026-04-01' },
        { p: 'Marguerite Houmard', content: 'Mme Houmard présente des signes de confusion légère ce matin. A oublié de prendre son petit-déjeuner. Hydratation renforcée.', author: 'Nadia Bessas', date: '2026-04-01' },
        { p: 'René Marti', content: 'M. Marti se plaint de douleurs au genou droit ce matin. Mobilité réduite. Dafalgan administré à 8h00. Surveillance accrue.', author: 'Cécile Cattin', date: '2026-04-01' },
        { p: 'Franco Sandrini', content: 'Saturation O2 à 91% au repos. Essoufflement modéré. Oxygène administré 2L/min. Amélioration à 95% après 15 min.', author: 'Tesnim Khlaf', date: '2026-04-02' },
        { p: 'Françoise Gerber', content: 'Patiente a bien dormi. Lombalgie persistante mais supportable. A refusé la kinésithérapie ce matin. À réévaluer cette semaine.', author: 'Emmanuela Joyce', date: '2026-04-02' },
        { p: 'Bernard Verdan', content: 'M. Verdan présente une agitation inhabituelle. A tenté de sortir de l\'appartement seul. Famille prévenue. Surveillance renforcée.', author: 'Kim Doyon', date: '2026-04-02' },
        { p: 'Achille Philippe Miche', content: 'Glycémie à jeun: 8.2 mmol/L. Un peu élevée mais stable par rapport à la semaine dernière. Insuline administrée selon protocole.', author: 'Apolline Lussiez', date: '2026-04-03' },
        { p: 'Elvira Hardy', content: 'Douleurs articulaires généralisées. Score EVA 7/10. Massage doux effectué. Chaleur locale appliquée. Soulagement partiel obtenu.', author: 'Sabine Amombo', date: '2026-04-03' },
        { p: 'Ahcene BOURAI', content: 'M. Bourai présente un œdème bilatéral des membres inférieurs. Jambes surélevées. Diurèse à surveiller. Médecin traitant informé.', author: 'Van Hieu', date: '2026-04-03' },
        { p: 'Jeanine Benoit', content: 'Visite de contrôle hebdomadaire. Patiente stable. Poids: 68.3 kg (+0.2). Appétit correct. Transit OK. Poursuite du plan de soins.', author: 'Cécile Cattin', date: '2026-04-06' },
        { p: 'Leila Marti Chbani', content: 'Mme Marti Chbani très fatiguée aujourd\'hui. A annulé sa séance de physiothérapie. Repos au lit conseillé. Hydratation: 1.5L déjà pris.', author: 'Ophélie Griselli', date: '2026-04-07' },
        { p: 'Alain RÉMY', content: 'Hémiparésie gauche stable. Exercices de mobilisation passive effectués. Pas de rétraction. Bonne compliance au traitement anticoagulant.', author: 'Tesnim Khlaf', date: '2026-04-07' },
        { p: 'Michèle Nicolet', content: 'Mme Nicolet ne reconnaît pas l\'équipe soignante aujourd\'hui. Épisode de désorientation spatio-temporelle. Famille contactée. Pas d\'agitation.', author: 'Nadia Bessas', date: '2026-04-08' },
        { p: 'Serafino Costanza', content: 'Respiration sifflante ce matin. Utilisation du spray Ventoline. Amélioration après 10 min. Encombrement bronchique modéré. Hydratation encouragée.', author: 'Smiljkovic Zeljka', date: '2026-04-08' },
        { p: 'Angela Formaggio', content: 'Spasticité des membres inférieurs augmentée. Exercices d\'étirement effectués. Patiente coopérante. Prochain rendez-vous neuro: 15 avril.', author: 'Emmanuela Joyce', date: '2026-04-09' },
        { p: 'Françoise Gerber', content: 'Chute sans gravité signalée par le fils hier soir. Pas de blessure visible. Contusions légères hanche droite. Surveillance mise en place.', author: 'Apolline Lussiez', date: '2026-04-09' },
        { p: 'Marguerite Houmard', content: 'Refus de la toilette ce matin. Humeur triste. Discussion avec la patiente: sentiment de solitude. Fille prévenue pour visite ce weekend.', author: 'Kim Doyon', date: '2026-04-10' },
        { p: 'René Marti', content: 'Douleur thoracique légère signalée. ECG de contrôle réalisé (Dr Aebersold). RAS au niveau cardiaque. Probable douleur musculo-squelettique. Rassuré.', author: 'Cécile Cattin', date: '2026-04-10' },
        { p: 'Bernard Verdan', content: 'Prise des médicaments du matin supervisée. Bonne compliance. Tremblements parkinsoniens diminués après prise L-Dopa. Alimentation mixée bien acceptée.', author: 'Sabine Amombo', date: '2026-04-13' },
        { p: 'Achille Philippe Miche', content: 'Plaie au pied droit (diabétique) contrôlée: pas de signe infectieux. Pansement changé selon protocole. Bonne granulation. Prochain contrôle dans 48h.', author: 'Van Hieu', date: '2026-04-13' },
        { p: 'Elvira Hardy', content: 'Patiente en bonne forme aujourd\'hui. A participé activement à sa toilette. Motricité fine améliorée. Moral bon. Sortie accompagnée proposée pour jeudi.', author: 'Ophélie Griselli', date: '2026-04-14' },
        { p: 'Ahcene BOURAI', content: 'Oedèmes en régression. Diurèse OK. Poids: 82.5 kg (-1.2 depuis lundi). Traitement diurétique efficace. Continuer surveillance poids quotidien.', author: 'Tesnim Khlaf', date: '2026-04-14' },
        { p: 'Franco Sandrini', content: 'Humeur dépressive ce matin. Pleurs lors de la visite. Soutien psychologique apporté. Contact avec psychiatre référent suggéré. Patiente d\'accord.', author: 'Nadia Bessas', date: '2026-04-15' },
        { p: 'Jeanine Benoit', content: 'TA: 140/90. Légèrement élevée. Patiente dit avoir oublié son antihypertenseur hier soir. Rattrapage effectué. Pilulier vérifié et complété.', author: 'Kim Doyon', date: '2026-04-15' },
        { p: 'Leila Marti Chbani', content: 'Amélioration de l\'état général. Fatigue moins prononcée. A pu faire quelques pas avec le déambulateur. Excellente motivation.', author: 'Smiljkovic Zeljka', date: '2026-04-16' },
        { p: 'Janine Houmard', content: 'Visite à l\'hôpital Jura Bernois. Patiente en rééducation post-opératoire. Marche avec rollator possible sur 20m. Retour à domicile prévu dans 10 jours.', author: 'Apolline Lussiez', date: '2026-04-16' },
    ];
    let obsCount = 0;
    for (const o of observationData) {
        const patientId = patientMap[o.p];
        if (!patientId)
            continue;
        await prisma.observation.create({
            data: { content: o.content, author: o.author, patientId, date: new Date(o.date) },
        });
        obsCount++;
    }
    console.log('Observations:', obsCount);
    // ============================================================
    // SECTION 11: MEDICATIONS (18)
    // ============================================================
    const medicationData = [
        { p: 'Achille Philippe Miche', name: 'Metformin', dosage: '850mg 1-0-1', notes: 'Aux repas du matin et du soir. Surveillance glycémie.' },
        { p: 'Achille Philippe Miche', name: 'Amlodipine', dosage: '10mg 1-0-0', notes: 'Le matin. Contrôle TA régulier.' },
        { p: 'Ahcene BOURAI', name: 'Furosemide', dosage: '40mg 1-0-0', notes: 'Le matin à jeun. Surveiller poids et oedèmes.' },
        { p: 'Ahcene BOURAI', name: 'Pantoprazole', dosage: '40mg 1-0-0', notes: '30 min avant repas du matin.' },
        { p: 'Franco Sandrini', name: 'Escitalopram', dosage: '10mg 1-0-0', notes: 'Le matin. Antidépresseur. Surveillance humeur.' },
        { p: 'Bernard Verdan', name: 'Quetiapine', dosage: '25mg 0-0-1', notes: 'Au coucher. Pour agitation nocturne.' },
        { p: 'Jeanine Benoit', name: 'Ramipril', dosage: '5mg 1-0-0', notes: 'Antihypertenseur. Prise le matin. Contrôle TA.' },
        { p: 'Marguerite Houmard', name: 'L-Thyroxin', dosage: '75mcg 1-0-0', notes: 'À jeun le matin, 30 min avant repas.' },
        { p: 'René Marti', name: 'Xarelto', dosage: '20mg 1-0-0', notes: 'Avec repas du soir. Anticoagulant.' },
        { p: 'René Marti', name: 'Bisoprolol', dosage: '5mg 1-0-0', notes: 'Le matin. Bêta-bloquant. Contrôle fréquence cardiaque.' },
        { p: 'Françoise Gerber', name: 'Dafalgan', dosage: '1g 1-1-1-1', notes: 'Max 4x/jour si douleurs. Respecter intervalle 6h.' },
        { p: 'Françoise Gerber', name: 'Temesta', dosage: '1mg 0-0-1', notes: 'Au coucher si anxiété. Usage ponctuel.' },
        { p: 'Angela Formaggio', name: 'Eliquis', dosage: '5mg 1-0-1', notes: 'Anticoagulant. Matin et soir. Ne pas oublier.' },
        { p: 'Angela Formaggio', name: 'Tamsulosine', dosage: '0.4mg 1-0-0', notes: 'Le matin. Troubles urinaires.' },
        { p: 'Elvira Hardy', name: 'Atorvastatin', dosage: '20mg 0-0-1', notes: 'Le soir. Contrôle cholestérol.' },
        { p: 'Elvira Hardy', name: 'Macrogol', dosage: '1 sachet 1-0-0', notes: 'Le matin dans un verre d\'eau. Constipation.' },
        { p: 'Serafino Costanza', name: 'Novalgin', dosage: '500mg 1-1-1', notes: 'Si douleurs. Max 4g/jour. Antalgique.' },
        { p: 'Leila Marti Chbani', name: 'Dafalgan', dosage: '1g 1-0-1', notes: 'Matin et soir. Douleurs neuropathiques.' },
    ];
    let medCount = 0;
    for (const m of medicationData) {
        const patientId = patientMap[m.p];
        if (!patientId)
            continue;
        const existing = await prisma.medication.findFirst({ where: { patientId, name: m.name } });
        if (!existing) {
            await prisma.medication.create({
                data: { name: m.name, dosage: m.dosage, notes: m.notes, patientId },
            });
            medCount++;
        }
    }
    console.log('Medications:', medCount);
    // ============================================================
    // SECTION 12: INVOICES (12)
    // ============================================================
    const invoiceData = [
        { p: 'Jeanine Benoit', num: 'F-2026-0001', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 420.00, status: 'PAID' },
        { p: 'Marguerite Houmard', num: 'F-2026-0002', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 315.50, status: 'PAID' },
        { p: 'René Marti', num: 'F-2026-0003', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 680.00, status: 'PENDING' },
        { p: 'Franco Sandrini', num: 'F-2026-0004', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 245.00, status: 'PAID' },
        { p: 'Françoise Gerber', num: 'F-2026-0005', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 520.80, status: 'PENDING' },
        { p: 'Bernard Verdan', num: 'F-2026-0006', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 890.00, status: 'PENDING' },
        { p: 'Achille Philippe Miche', num: 'F-2026-0007', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 555.25, status: 'PAID' },
        { p: 'Elvira Hardy', num: 'F-2026-0008', type: 'Soins LAMal', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 380.00, status: 'PENDING' },
        { p: 'Ahcene BOURAI', num: 'F-2026-0009', type: 'Soins LAMal', periodStart: '2026-04-01', periodEnd: '2026-04-30', amount: 490.50, status: 'DRAFT' },
        { p: 'Alain RÉMY', num: 'F-2026-0010', type: 'Soins Privé', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 720.00, status: 'PENDING' },
        { p: 'Michèle Nicolet', num: 'F-2026-0011', type: 'Soins Privé', periodStart: '2026-03-01', periodEnd: '2026-03-31', amount: 610.00, status: 'PENDING' },
        { p: 'Serafino Costanza', num: 'F-2026-0012', type: 'Soins LAMal', periodStart: '2026-04-01', periodEnd: '2026-04-30', amount: 340.80, status: 'DRAFT' },
        { p: 'Angela Formaggio', num: 'F-2026-0013', type: 'Soins LAMal', periodStart: '2026-04-01', periodEnd: '2026-04-30', amount: 265.90, status: 'DRAFT' },
    ];
    let invCount = 0;
    for (const inv of invoiceData) {
        const patientId = patientMap[inv.p];
        if (!patientId)
            continue;
        await prisma.invoice.upsert({
            where: { invoiceNum: inv.num },
            update: {},
            create: {
                invoiceNum: inv.num,
                type: inv.type,
                periodStart: new Date(inv.periodStart),
                periodEnd: new Date(inv.periodEnd),
                amount: inv.amount,
                status: inv.status,
                patientId,
            },
        });
        invCount++;
    }
    console.log('Invoices:', invCount);
    // ============================================================
    // SECTION 13: AVAILABILITIES
    // ============================================================
    const availData = [
        { s: 'Smiljkovic Zeljka', date: '2026-04-04', type: 'I', reason: 'Repos hebdomadaire', isFullDay: true },
        { s: 'Smiljkovic Zeljka', date: '2026-04-05', type: 'I', reason: 'Repos hebdomadaire', isFullDay: true },
        { s: 'Van Hieu', date: '2026-04-06', type: 'I', reason: 'Formation continue', isFullDay: true },
        { s: 'Van Hieu', date: '2026-04-20', type: 'I', reason: 'Rendez-vous médical', isFullDay: false, startTime: '08:00', endTime: '12:00' },
        { s: 'Apolline Lussiez', date: '2026-04-15', type: 'I', reason: 'Vacances', isFullDay: true },
        { s: 'Apolline Lussiez', date: '2026-04-16', type: 'I', reason: 'Vacances', isFullDay: true },
        { s: 'Sabine Amombo', date: '2026-04-10', type: 'I', reason: 'Jour férié cantonal', isFullDay: true },
        { s: 'Emmanuela Joyce', date: '2026-04-07', type: 'I', reason: 'Maladie', isFullDay: true },
        { s: 'Cécile Cattin', date: '2026-04-22', type: 'I', reason: 'Formation gériatrie', isFullDay: true },
        { s: 'Nadia Bessas', date: '2026-04-11', type: 'I', reason: 'Repos compensatoire', isFullDay: true },
        { s: 'Ophélie Griselli', date: '2026-04-17', type: 'I', reason: 'Rendez-vous familial', isFullDay: true },
        { s: 'Tesnim Khlaf', date: '2026-04-13', type: 'I', reason: 'Congé maternité', isFullDay: true },
        { s: 'Tesnim Khlaf', date: '2026-04-14', type: 'I', reason: 'Congé maternité', isFullDay: true },
    ];
    let availCount = 0;
    for (const a of availData) {
        const employeeId = staffMap[a.s];
        if (!employeeId)
            continue;
        const existing = await prisma.availability.findFirst({
            where: { employeeId, date: new Date(a.date) },
        });
        if (!existing) {
            await prisma.availability.create({
                data: {
                    employeeId,
                    date: new Date(a.date),
                    type: a.type,
                    reason: a.reason,
                    isFullDay: a.isFullDay,
                    startTime: a.startTime || null,
                    endTime: a.endTime || null,
                },
            });
            availCount++;
        }
    }
    console.log('Availabilities:', availCount);
    // ============================================================
    // SECTION 14: PLAN NETTOYAGE (2 patients)
    // ============================================================
    const nettoyageData = [
        {
            p: 'Marguerite Houmard',
            frequence: 'Hebdomadaire',
            jours: 'Lundi',
            taches: 'Aspirateur, nettoyage cuisine et salle de bain, lavage sols, poussières',
            produitsFournisPar: 'patient',
            notes: 'Utiliser uniquement produits hypoallergéniques. Ne pas déplacer les meubles.',
        },
        {
            p: 'Bernard Verdan',
            frequence: 'Bi-hebdomadaire',
            jours: 'Mardi, Vendredi',
            taches: 'Ménage complet: cuisine, salle de bain, sols, lessive draps, sortir poubelles',
            produitsFournisPar: 'soignant',
            notes: 'Attention aux tapis (risque de chute). Vérifier le contenu du frigo (dates de péremption).',
        },
    ];
    let plnCount = 0;
    for (const pl of nettoyageData) {
        const patientId = patientMap[pl.p];
        if (!patientId)
            continue;
        const existing = await prisma.planNettoyage.findFirst({ where: { patientId } });
        if (!existing) {
            await prisma.planNettoyage.create({
                data: {
                    patientId,
                    frequence: pl.frequence,
                    jours: pl.jours,
                    taches: pl.taches,
                    produitsFournisPar: pl.produitsFournisPar,
                    notes: pl.notes,
                },
            });
            plnCount++;
        }
    }
    console.log('Plan Nettoyage:', plnCount);
    // ============================================================
    // SECTION 15: CARE CONTRACTS (for some patients)
    // ============================================================
    const contractData = [
        { p: 'Jeanine Benoit', contractType: 'Soins LAMal', startDate: '2026-01-01', hoursPerWeek: 4.5, hourlyRate: 76.90, status: 'active', signedDate: '2025-12-15' },
        { p: 'René Marti', contractType: 'Soins LAMal + Aide ménagère', startDate: '2026-02-01', hoursPerWeek: 6, hourlyRate: 63.00, status: 'active', signedDate: '2026-01-20' },
        { p: 'Françoise Gerber', contractType: 'Soins LAMal', startDate: '2026-01-15', hoursPerWeek: 3, hourlyRate: 76.90, status: 'active', signedDate: '2026-01-05' },
        { p: 'Bernard Verdan', contractType: 'Soins LAMal + Aide ménagère + Repas', startDate: '2026-03-01', hoursPerWeek: 10, hourlyRate: 52.60, status: 'active', signedDate: '2026-02-10' },
        { p: 'Alain RÉMY', contractType: 'Soins Privé', startDate: '2026-01-01', hoursPerWeek: 5, hourlyRate: 76.90, status: 'active', signedDate: '2025-11-30' },
        { p: 'Michèle Nicolet', contractType: 'Soins Privé', startDate: '2026-02-15', hoursPerWeek: 7.5, hourlyRate: 76.90, status: 'active', signedDate: '2026-01-28' },
    ];
    let cntrCount = 0;
    for (const c of contractData) {
        const patientId = patientMap[c.p];
        if (!patientId)
            continue;
        const existing = await prisma.careContract.findFirst({
            where: { patientId, contractType: c.contractType, startDate: new Date(c.startDate) },
        });
        if (!existing) {
            await prisma.careContract.create({
                data: {
                    patientId,
                    contractType: c.contractType,
                    startDate: new Date(c.startDate),
                    hoursPerWeek: c.hoursPerWeek,
                    hourlyRate: c.hourlyRate,
                    status: c.status,
                    signedDate: new Date(c.signedDate),
                },
            });
            cntrCount++;
        }
    }
    console.log('Care Contracts:', cntrCount);
    // ============================================================
    // SECTION 16: CLINICAL OBSERVATIONS (15)
    // ============================================================
    const clinObsData = [
        { p: 'Achille Philippe Miche', s: 'Apolline Lussiez', date: '2026-04-01', category: 'Général', observation: 'Patiente stable. Glycémie sous contrôle. Plaie pied droit en bonne évolution.', severity: 'normal' },
        { p: 'René Marti', s: 'Cécile Cattin', date: '2026-04-01', category: 'Cardiovasculaire', observation: 'TA 145/88, FC 72. Souffle cardiaque connu stable. Pas de dyspnée.', severity: 'normal' },
        { p: 'Bernard Verdan', s: 'Kim Doyon', date: '2026-04-02', category: 'Cognitif', observation: 'Désorientation temporelle accrue. Score MMSE à 22/30 (23/30 le mois dernier). Détérioration légère.', severity: 'elevated' },
        { p: 'Françoise Gerber', s: 'Emmanuela Joyce', date: '2026-04-02', category: 'Douleur', observation: 'Lombalgie chronique EVA 6/10. Refus antalgiques ce matin. Proposition de physiothérapie acceptée.', severity: 'normal' },
        { p: 'Elvira Hardy', s: 'Sabine Amombo', date: '2026-04-03', category: 'Mobilité', observation: 'Marche avec canne: 50m sans pause. Amélioration notable depuis la semaine dernière. Équilibre encore précaire.', severity: 'normal' },
        { p: 'Ahcene BOURAI', s: 'Van Hieu', date: '2026-04-03', category: 'Cardiovasculaire', observation: 'Oedèmes membres inférieurs bilatéraux. Signe du godet positif 2+. Poids: 84.2 kg (+1.7 depuis lundi).', severity: 'elevated' },
        { p: 'Franco Sandrini', s: 'Tesnim Khlaf', date: '2026-04-03', category: 'Respiratoire', observation: 'Saturation O2: 94% repos, 90% après effort léger. Auscultation: râles bronchiques. Expectorations blanchâtres.', severity: 'elevated' },
        { p: 'Jeanine Benoit', s: 'Nadia Bessas', date: '2026-04-06', category: 'Général', observation: 'Contrôle hebdomadaire: état général stable. TA: 138/85. Alimentation et hydratation satisfaisantes.', severity: 'normal' },
        { p: 'Marguerite Houmard', s: 'Ophélie Griselli', date: '2026-04-07', category: 'Cognitif', observation: 'Confusion fluctuante. Moments de lucidité alternant avec désorientation. Hydratation insuffisante suspectée.', severity: 'elevated' },
        { p: 'Michèle Nicolet', s: 'Smiljkovic Zeljka', date: '2026-04-08', category: 'Peau', observation: 'Rougeur sacrum stade I. Mesures de prévention renforcées: matelas anti-escarres, changements position /2h.', severity: 'elevated' },
        { p: 'Angela Formaggio', s: 'Apolline Lussiez', date: '2026-04-09', category: 'Général', observation: 'Spasticité membres inférieurs modérée. Pas de modification du traitement de fond. Kiné à poursuivre 2x/semaine.', severity: 'normal' },
        { p: 'Serafino Costanza', s: 'Cécile Cattin', date: '2026-04-10', category: 'Respiratoire', observation: 'Encombrement bronchique persistant. Utilisation Ventoline 3x/24h. Surveillance satO2. Boire 2L/jour minimum.', severity: 'normal' },
        { p: 'Leila Marti Chbani', s: 'Kim Doyon', date: '2026-04-13', category: 'Mobilité', observation: 'Fatigue réduisant capacité de marche. Déambulateur nécessaire pour >30m. Bonne adaptation au matériel.', severity: 'normal' },
        { p: 'Janine Houmard', s: 'Nadia Bessas', date: '2026-04-14', category: 'Orthopédique', observation: 'Post-op fracture col fémur J+45. Marche avec rollator: 30m. Douleur contrôlée EVA 2/10. Ablation agrafes OK.', severity: 'normal' },
        { p: 'Alain RÉMY', s: 'Tesnim Khlaf', date: '2026-04-15', category: 'Général', observation: 'Hémiparésie séquellaire stable. Pas de spasticité excessive. Autonomie partielle pour AVQ. Moral bon.', severity: 'normal' },
    ];
    let coCount = 0;
    for (const co of clinObsData) {
        const patientId = patientMap[co.p];
        const observedById = staffMap[co.s];
        if (!patientId || !observedById)
            continue;
        await prisma.clinicalObservation.create({
            data: {
                patientId,
                observedById,
                date: new Date(co.date),
                category: co.category,
                observation: co.observation,
                severity: co.severity,
            },
        });
        coCount++;
    }
    console.log('Clinical Observations:', coCount);
    // ============================================================
    // SECTION 17: VITAL SIGNS (15)
    // ============================================================
    const vitalData = [
        { p: 'Jeanine Benoit', type: 'Tension artérielle', value: '138/85 mmHg', date: '2026-04-01' },
        { p: 'Jeanine Benoit', type: 'Poids', value: '68.3 kg', date: '2026-04-01' },
        { p: 'Achille Philippe Miche', type: 'Glycémie', value: '8.2 mmol/L', date: '2026-04-03' },
        { p: 'Franco Sandrini', type: 'Saturation O2', value: '94%', date: '2026-04-02' },
        { p: 'Franco Sandrini', type: 'Pouls', value: '78 bpm', date: '2026-04-02' },
        { p: 'René Marti', type: 'Tension artérielle', value: '145/88 mmHg', date: '2026-04-01' },
        { p: 'René Marti', type: 'Pouls', value: '72 bpm', date: '2026-04-01' },
        { p: 'René Marti', type: 'Poids', value: '78.1 kg', date: '2026-04-01' },
        { p: 'Ahcene BOURAI', type: 'Poids', value: '84.2 kg', date: '2026-04-03' },
        { p: 'Ahcene BOURAI', type: 'Tension artérielle', value: '130/80 mmHg', date: '2026-04-03' },
        { p: 'Bernard Verdan', type: 'Poids', value: '71.5 kg', date: '2026-04-02' },
        { p: 'Bernard Verdan', type: 'Tension artérielle', value: '125/75 mmHg', date: '2026-04-02' },
        { p: 'Angela Formaggio', type: 'Température', value: '36.6°C', date: '2026-04-09' },
        { p: 'Serafino Costanza', type: 'Saturation O2', value: '96%', date: '2026-04-10' },
        { p: 'Elvira Hardy', type: 'Tension artérielle', value: '120/70 mmHg', date: '2026-04-03' },
    ];
    let vsCount = 0;
    for (const v of vitalData) {
        const patientId = patientMap[v.p];
        if (!patientId)
            continue;
        const existing = await prisma.vitalSign.findFirst({
            where: { patientId, type: v.type, date: new Date(v.date) },
        });
        if (!existing) {
            await prisma.vitalSign.create({
                data: { patientId, type: v.type, value: v.value, date: new Date(v.date) },
            });
            vsCount++;
        }
    }
    console.log('Vital Signs:', vsCount);
    // ============================================================
    // SECTION 18: DAYCARE ATTENDANCE (5 records)
    // ============================================================
    const daycareData = [
        { p: 'Bernard Verdan', date: '2026-04-02', meal: true },
        { p: 'Bernard Verdan', date: '2026-04-07', meal: true },
        { p: 'Michèle Nicolet', date: '2026-04-06', meal: true },
        { p: 'Michèle Nicolet', date: '2026-04-09', meal: true },
        { p: 'Françoise Gerber', date: '2026-04-08', meal: false },
    ];
    for (const d of daycareData) {
        const patientId = patientMap[d.p];
        if (!patientId)
            continue;
        const existing = await prisma.daycareAttendance.findFirst({
            where: { patientId, date: new Date(d.date) },
        });
        if (!existing) {
            await prisma.daycareAttendance.create({
                data: { patientId, date: new Date(d.date), meal: d.meal },
            });
        }
    }
    console.log('Daycare Attendances: 5');
    // ============================================================
    // SECTION 19: AVANCE ARGENT PATIENT (3 records)
    // ============================================================
    const avanceData = [
        { p: 'Marguerite Houmard', s: 'Kim Doyon', date: '2026-04-03', categorie: 'Pharmacie', montant: 45.30, commentaires: 'Achat médicaments en pharmacie MettApothek', status: 'en_attente' },
        { p: 'René Marti', s: 'Sabine Amombo', date: '2026-04-07', categorie: 'Courses alimentaires', montant: 23.80, commentaires: 'Courses à la Coop pour la semaine', status: 'remboursé' },
        { p: 'Françoise Gerber', s: 'Emmanuela Joyce', date: '2026-04-10', categorie: 'Pharmacie', montant: 67.00, commentaires: 'Achat bas de contention et pansements', status: 'en_attente' },
    ];
    for (const aa of avanceData) {
        const patientId = patientMap[aa.p];
        const employeeId = staffMap[aa.s];
        if (!patientId || !employeeId)
            continue;
        await prisma.avanceArgentPatient.create({
            data: {
                patientId, employeeId,
                date: new Date(aa.date),
                categorie: aa.categorie,
                montant: aa.montant,
                commentaires: aa.commentaires,
                status: aa.status,
            },
        });
    }
    console.log('Avances argent: 3');
    // ============================================================
    // DONE
    // ============================================================
    console.log('CareFlow database seeded successfully!');
}
main()
    .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
