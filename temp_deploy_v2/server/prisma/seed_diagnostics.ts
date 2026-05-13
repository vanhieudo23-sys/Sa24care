import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const domains: { name: string; entries: string[] }[] = [
  {
    name: 'Domaine 1 : Promotion de la santé',
    entries: [
      'Activités de loisirs déficientes',
      'Mode de vie sédentaire',
      'Comportement à risque pour la santé',
      'Maintien inefficace de l\'état de santé',
      'Mécanismes de protection inefficaces',
      'Non-observance',
      'Prise en charge inefficace de la santé',
      'Motivation à améliorer la prise en charge de la santé',
      'Prise en charge inefficace de la santé par la famille',
      'Santé d\'une collectivité déficiente',
      'Syndrome de fragilité chez la personne âgée',
      'Risque de syndrome de fragilité chez la personne âgée',
    ],
  },
  {
    name: 'Domaine 2 : Nutrition',
    entries: [
      'Alimentation déficiente',
      'Motivation à améliorer son alimentation',
      'Mode d\'alimentation inefficace chez le nouveau-né/nourrisson',
      'Allaitement maternel inefficace',
      'Allaitement maternel interrompu',
      'Motivation à améliorer l\'allaitement maternel',
      'Trouble de la déglutition',
      'Lait maternel insuffisant',
      'Obésité',
      'Surpoids',
      'Risque de surpoids',
      'Risque d\'altération de la fonction hépatique',
      'Risque de déséquilibre de la glycémie',
      'Ictère néonatal',
      'Risque d\'ictère néonatal',
      'Risque de déséquilibre électrolytique',
      'Motivation à améliorer son équilibre hydrique',
      'Déficit de volume liquidien',
      'Risque de déficit de volume liquidien',
      'Excès de volume liquidien',
      'Risque de déséquilibre de volume liquidien',
    ],
  },
  {
    name: 'Domaine 3 : Élimination/échange',
    entries: [
      'Élimination urinaire altérée',
      'Motivation à améliorer son élimination urinaire',
      'Incontinence urinaire (à l\'effort, fonctionnelle, par besoin impérieux, par regorgement, réflexe)',
      'Risque d\'incontinence urinaire par besoin impérieux',
      'Rétention urinaire',
      'Constipation (et constipation fonctionnelle chronique)',
      'Risque de constipation (et constipation fonctionnelle chronique)',
      'Pseudo-constipation',
      'Diarrhée',
      'Incontinence fécale',
      'Motilité gastro-intestinale dysfonctionnelle',
      'Risque de dysfonctionnement de la motilité gastro-intestinale',
      'Échanges gazeux perturbés',
    ],
  },
  {
    name: 'Domaine 4 : Activité/repos',
    entries: [
      'Insomnie',
      'Habitudes de sommeil perturbées',
      'Privation de sommeil',
      'Motivation à améliorer son sommeil',
      'Difficulté à la marche',
      'Mobilité physique réduite',
      'Mobilité réduite au lit ou en fauteuil roulant',
      'Position assise ou debout altérée',
      'Risque de syndrome d\'immobilité',
      'Difficulté lors d\'un transfert',
      'Errance',
      'Fatigue',
      'Intolérance à l\'activité',
      'Risque d\'intolérance à l\'activité',
      'Débit cardiaque diminué',
      'Risque de diminution du débit cardiaque',
      'Risque d\'altération de la fonction cardiovasculaire',
      'Risque de diminution de l\'irrigation cardiaque',
      'Risque d\'altération de l\'irrigation (cérébrale, gastro-intestinale, rénale)',
      'Irrigation tissulaire périphérique inefficace',
      'Risque d\'irrigation tissulaire périphérique inefficace',
      'Mode de respiration inefficace',
      'Respiration spontanée altérée',
      'Intolérance au sevrage de la ventilation assistée',
      'Auto-négligence',
      'Entretien inefficace du domicile',
      'Déficit de soins personnels (s\'alimenter, se laver, se vêtir, utiliser les toilettes)',
      'Motivation à améliorer ses soins personnels',
    ],
  },
  {
    name: 'Domaine 5 : Perception/cognition',
    entries: [
      'Négligence de l\'hémicorps',
      'Confusion aiguë ou chronique',
      'Risque de confusion aiguë',
      'Connaissances insuffisantes',
      'Motivation à améliorer ses connaissances',
      'Contrôle émotionnel instable',
      'Contrôle des impulsions inefficace',
      'Troubles de la mémoire',
      'Communication verbale altérée',
      'Motivation à améliorer sa communication',
    ],
  },
  {
    name: 'Domaine 6 : Perception de soi',
    entries: [
      'Motivation à améliorer le concept de soi',
      'Risque d\'atteinte à la dignité humaine',
      'Perte d\'espoir',
      'Motivation à accroître son espoir',
      'Identité personnelle perturbée',
      'Risque de perturbation de l\'identité personnelle',
      'Diminution chronique ou situationnelle de l\'estime de soi',
      'Risque de diminution chronique ou situationnelle de l\'estime de soi',
      'Image corporelle perturbée',
    ],
  },
  {
    name: 'Domaine 7 : Relations et rôles',
    entries: [
      'Tension dans l\'exercice du rôle de l\'aidant naturel',
      'Risque de tension dans l\'exercice du rôle de l\'aidant naturel',
      'Exercice du rôle parental perturbé',
      'Risque de perturbation dans l\'exercice du rôle parental',
      'Motivation à améliorer l\'exercice du rôle parental',
      'Risque de perturbation de l\'attachement',
      'Dynamique familiale dysfonctionnelle ou perturbée',
      'Motivation à améliorer la dynamique familiale',
      'Interactions sociales perturbées',
      'Relation entre partenaires infructueuse',
      'Risque de relation entre partenaires infructueuse',
      'Motivation à améliorer la relation entre partenaires',
      'Exercice inefficace du rôle',
      'Conflit face au rôle parental',
    ],
  },
  {
    name: 'Domaine 8 : Sexualité',
    entries: [
      'Dysfonctionnement sexuel',
      'Habitudes sexuelles perturbées',
      'Risque de perturbation du lien mère-fœtus',
      'Processus de la maternité inefficace',
      'Risque de processus de la maternité inefficace',
      'Motivation à améliorer sa maternité',
    ],
  },
  {
    name: 'Domaine 9 : Adaptation/tolérance au stress',
    entries: [
      'Syndrome d\'inadaptation à un changement de milieu',
      'Risque de syndrome d\'inadaptation à un changement de milieu',
      'Syndrome post-traumatique',
      'Risque de syndrome post-traumatique',
      'Syndrome du traumatisme de viol',
      'Planification inefficace d\'une activité',
      'Risque de planification inefficace d\'une activité',
      'Stratégies d\'adaptation défensives, compromises ou invalidantes',
      'Stratégies d\'adaptation inefficaces (individuelles ou de collectivité)',
      'Motivation à améliorer ses stratégies d\'adaptation (individuelles, de famille ou de collectivité)',
      'Angoisse face à la mort',
      'Anxiété',
      'Chagrin chronique',
      'Déni non constructif',
      'Deuil (et deuil problématique)',
      'Risque de deuil problématique',
      'Peur',
      'Motivation à améliorer son pouvoir d\'action',
      'Régulation de l\'humeur perturbée',
      'Résilience réduite',
      'Risque de résilience réduite',
      'Motivation à accroître sa résilience',
      'Sentiment d\'impuissance',
      'Risque de sentiment d\'impuissance',
      'Excès de stress',
      'Capacité adaptative intracrânienne diminuée',
      'Dysréflexie autonome',
      'Risque de dysréflexie autonome',
      'Désorganisation comportementale chez le nouveau-né/nourrisson',
      'Risque de désorganisation comportementale chez le nouveau-né/nourrisson',
      'Réceptivité du nouveau-né/nourrisson à progresser dans son organisation comportementale',
    ],
  },
  {
    name: 'Domaine 10 : Principes de vie',
    entries: [
      'Motivation à améliorer son bien-être spirituel',
      'Conflit décisionnel',
      'Détresse morale',
      'Détresse spirituelle',
      'Risque de détresse spirituelle',
      'Pratique religieuse perturbée',
      'Risque de perturbation dans la pratique religieuse',
      'Motivation à améliorer sa pratique religieuse',
      'Motivation à améliorer sa prise de décision',
      'Prise de décision émancipée perturbée',
      'Risque de prise de décision émancipée perturbée',
      'Motivation à améliorer une prise de décision émancipée',
    ],
  },
  {
    name: 'Domaine 11 : Sécurité/protection',
    entries: [
      'Risque d\'infection',
      'Risque de blessure (générale, de la cornée, en péri-opératoire, des voies urinaires)',
      'Risque de brûlure thermique',
      'Risque de choc',
      'Risque de chutes',
      'Dentition altérée',
      'Risque d\'escarre',
      'Risque de fausse route (d\'aspiration)',
      'Risque d\'hémorragie',
      'Atteinte de la muqueuse buccale',
      'Risque d\'atteinte de la muqueuse buccale',
      'Risque de dysfonctionnement neurovasculaire périphérique',
      'Atteinte à l\'intégrité de la peau',
      'Risque d\'atteinte à l\'intégrité de la peau',
      'Rétablissement postopératoire retardé',
      'Risque de rétablissement postopératoire retardé',
      'Risque de sécheresse de l\'œil',
      'Risque de suffocation',
      'Risque de syndrome de mort subite du nourrisson',
      'Atteinte à l\'intégrité des tissus',
      'Risque d\'atteinte à l\'intégrité des tissus',
      'Risque de traumatisme (général ou vasculaire)',
      'Dégagement inefficace des voies respiratoires',
      'Automutilation',
      'Risque d\'automutilation',
      'Risque de suicide',
      'Risque de violence envers les autres ou envers soi',
      'Contamination',
      'Risque de contamination',
      'Risque d\'intoxication',
      'Risque de réaction allergique (générale ou au latex)',
      'Réaction allergique au latex',
      'Risque de réaction indésirable à un produit de contraste iodé',
      'Hyperthermie',
      'Hypothermie',
      'Risque d\'hypothermie (générale ou péri-opératoire)',
      'Risque de température corporelle anormale',
      'Thermorégulation inefficace',
    ],
  },
  {
    name: 'Domaine 12 : Bien-être',
    entries: [
      'Bien-être altéré',
      'Motivation à améliorer son bien-être',
      'Douleur aiguë',
      'Douleur lors de l\'accouchement',
      'Douleur chronique',
      'Syndrome de douleur chronique',
      'Nausée',
      'Isolement social',
      'Risque de sentiment de solitude',
    ],
  },
  {
    name: 'Domaine 13 : Croissance/développement',
    entries: [
      'Risque de croissance anormale',
      'Risque de retard du développement',
    ],
  },
];

function getDomainNum(name: string): string {
  const m = name.match(/Domaine (\d+)/);
  return m ? m[1].padStart(2, '0') : '00';
}

function getDomainShort(name: string): string {
  return name.replace(/^Domaine \d+ : /, '');
}

function getDiagType(title: string): string {
  if (title.startsWith('Risque de') || title.startsWith('Risque d\'')) return 'RISQUE';
  if (title.startsWith('Motivation à')) return 'PROMOTION';
  if (title.startsWith('Syndrome de') || title.startsWith('Syndrome d\'')) return 'SYNDROME';
  return 'DIAGNOSTIC';
}

async function main() {
  console.log('Seeding nursing diagnostics...');

  const existing = await prisma.nursingDiagnostic.count();
  if (existing > 0) {
    console.log(`${existing} diagnostics already seeded, skipping.`);
    return;
  }

  let totalIdx = 0;

  for (const domain of domains) {
    const domainNum = getDomainNum(domain.name);
    const domainShort = getDomainShort(domain.name);
    let idx = 1;

    for (const title of domain.entries) {
      totalIdx++;
      const code = `DX-${domainNum}-${String(idx).padStart(2, '0')}`;

      await prisma.nursingDiagnostic.create({
        data: {
          code,
          title,
          domain: `Domaine ${domainNum}`,
          domainName: domainShort,
          description: null,
          year: 2015,
        },
      });

      idx++;
    }
  }

  console.log(`Seeded ${totalIdx} nursing diagnostics across ${domains.length} domains.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
