import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding OPAS Services...');

  const prestations = [
    // Type A: Évaluation et conseils
    { code: '10901', intitule: 'Première évaluation', typeLamalCategorie: 'A', dureeMinutesEstimee: 60 },
    { code: '10902', intitule: 'Réévaluation', typeLamalCategorie: 'A', dureeMinutesEstimee: 60 },
    { code: '10912', intitule: 'Coordination', typeLamalCategorie: 'A', dureeMinutesEstimee: 15 },
    { code: '10906', intitule: 'Bilan d\'évolution de l\'état de santé', typeLamalCategorie: 'A', dureeMinutesEstimee: 15 },
    
    // Type B: Examens et soins
    { code: '20001', intitule: 'Mesure des signes vitaux', typeLamalCategorie: 'B', dureeMinutesEstimee: 15 },
    { code: '20002', intitule: 'Prise de sang / Injections', typeLamalCategorie: 'B', dureeMinutesEstimee: 30 },
    { code: '20003', intitule: 'Pansements complexes', typeLamalCategorie: 'B', dureeMinutesEstimee: 45 },
    
    // Type C: Soins de base
    { code: '30001', intitule: 'Aide à la toilette complète', typeLamalCategorie: 'C', dureeMinutesEstimee: 45 },
    { code: '30002', intitule: 'Aide à l\'habillage / déshabillage', typeLamalCategorie: 'C', dureeMinutesEstimee: 15 },
    { code: '30003', intitule: 'Aide à l\'alimentation', typeLamalCategorie: 'C', dureeMinutesEstimee: 30 },
    
    // Type N: Non-OPAS (Ménage, etc.)
    { code: '40001', intitule: 'Nettoyage courant', typeLamalCategorie: 'N', dureeMinutesEstimee: 60 },
    { code: '40002', intitule: 'Courses / Achats', typeLamalCategorie: 'N', dureeMinutesEstimee: 60 },
  ];

  for (const p of prestations) {
    await prisma.prestationOPAS.create({ data: p });
  }

  console.log('OPAS Seeding completed!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
