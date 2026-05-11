"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    // 1. Create Users
    const adminPassword = await bcryptjs_1.default.hash('admin123', 10);
    await prisma.user.upsert({
        where: { email: 'admin@sa24care.ch' },
        update: {},
        create: {
            email: 'admin@sa24care.ch',
            password: adminPassword,
            name: 'Administrateur',
            role: 'ADMIN',
        },
    });
    const staffPassword = await bcryptjs_1.default.hash('soignant123', 10);
    await prisma.user.upsert({
        where: { email: 'soignant@sa24care.ch' },
        update: {},
        create: {
            email: 'soignant@sa24care.ch',
            password: staffPassword,
            name: 'Sophie Martin',
            role: 'NURSE',
        },
    });
    console.log('Users seeded: Admin and Soignant');
    // 2. Create Patients
    const patient1 = await prisma.patient.create({
        data: {
            firstName: 'Jeanine',
            lastName: 'Benoit',
            dob: new Date('1932-03-18'),
            gender: 'Féminin',
            address: 'Grand-Rue 12, 2732 Reconvilier',
            phone: '032 123 45 67',
            status: 'ACTIVE',
            medications: {
                create: [
                    { name: 'Dafalgan 1g', dosage: '1-1-1-0', notes: 'Si douleurs' },
                    { name: 'Xarelto 20mg', dosage: '0-1-0-0', notes: 'Midi avec repas' },
                ],
            },
            observations: {
                create: [
                    { content: 'Patiente calme, a bien pris ses médicaments.', author: 'Sophie M.' },
                ],
            },
        },
    });
    const patient2 = await prisma.patient.create({
        data: {
            firstName: 'Marguerite',
            lastName: 'Houmard',
            dob: new Date('1938-06-20'),
            gender: 'Féminin',
            address: 'Rue du Village 5, 2732 Reconvilier',
            status: 'ACTIVE',
        },
    });
    console.log('Created patients:', patient1.lastName, patient2.lastName);
    // 3. Create Staff
    const staff1 = await prisma.staff.create({
        data: {
            firstName: 'Sophie',
            lastName: 'Martin',
            role: 'Infirmière',
            contractType: 'CDI',
            entryDate: new Date('2024-01-01'),
        },
    });
    const staff2 = await prisma.staff.create({
        data: {
            firstName: 'Lucas',
            lastName: 'Dubois',
            role: 'Aide-Soignant',
            contractType: 'CDD',
            entryDate: new Date('2025-02-15'),
        },
    });
    console.log('Created staff:', staff1.lastName, staff2.lastName);
    // 4. Create Tours
    await prisma.tour.createMany({
        data: [
            { name: 'Tournée Matin - Nord', startTime: '07:00', endTime: '12:00', area: 'Nord' },
            { name: 'Tournée Matin - Centre', startTime: '07:30', endTime: '11:30', area: 'Centre' },
            { name: 'Tournée Soir - Est', startTime: '17:00', endTime: '20:00', area: 'Est' },
        ],
    });
    console.log('Database seeded successfully!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
