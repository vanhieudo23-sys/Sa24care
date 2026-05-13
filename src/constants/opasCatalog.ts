export const OPAS_CATALOG = [
  // --- Clarification, coordination ---
  { code: '10901', label: '1ère évaluation', domaine: 'A', role: 'INF', dureeMin: 60, groupe: 'Clarification, coordination :' },
  { code: '10902', label: 'Réévaluation', domaine: 'A', role: 'INF', dureeMin: 60, groupe: 'Clarification, coordination :' },
  { code: '10903', label: "Établir un plan d'intervention ménage (1ère fois)", domaine: 'A', role: 'INF', dureeMin: 30, groupe: 'Clarification, coordination :' },
  { code: '10904', label: "Établir un plan d'intervention soins (1ère fois)", domaine: 'A', role: 'INF', dureeMin: 30, groupe: 'Clarification, coordination :' },
  { code: '10905', label: "Quantification prospective de l'intervention (ménage)", domaine: 'A', role: 'INF', dureeMin: 15, groupe: 'Clarification, coordination :' },
  { code: '10906', label: "Bilan d'évolution de l'état de santé", domaine: 'A', role: 'INF', dureeMin: 15, groupe: 'Clarification, coordination :' },
  { code: '10907', label: "Consulter médecin au sujet de la cliente", domaine: 'A', role: 'INF', dureeMin: 15, groupe: 'Clarification, coordination :' },
  { code: '10912', label: 'Coordination', domaine: 'A', role: 'INF', dureeMin: 15, groupe: 'Clarification, coordination :' },
  { code: '10913', label: 'Évaluation des besoins du ménage', domaine: 'A', role: 'INF', dureeMin: 30, groupe: 'Clarification, coordination :' },
  { code: '10999', label: 'Autres prestations de soins et de soutien', domaine: 'A', role: 'INF', dureeMin: 15, groupe: 'Clarification, coordination :' },

  // --- Mesures diagnostiques ---
  { code: '10801', label: 'Contrôle de santé (paramètres vitaux)', domaine: 'B', role: 'ASSC', dureeMin: 15, groupe: 'Mesures diagnostiques :' },
  { code: '10802', label: 'Prise de tension artérielle', domaine: 'B', role: 'ASSC', dureeMin: 5, groupe: 'Mesures diagnostiques :' },
  { code: '10803', label: 'Contrôle du pouls', domaine: 'B', role: 'ASSC', dureeMin: 5, groupe: 'Mesures diagnostiques :' },
  { code: '10804', label: 'Observation/contrôle de la respiration', domaine: 'B', role: 'ASSC', dureeMin: 5, groupe: 'Mesures diagnostiques :' },
  { code: '10805', label: 'Prise de la température', domaine: 'B', role: 'ASSC', dureeMin: 5, groupe: 'Mesures diagnostiques :' },
  { code: '10806', label: 'Contrôle du poids', domaine: 'B', role: 'ASSC', dureeMin: 10, groupe: 'Mesures diagnostiques :' },
  { code: '10808', label: 'Ponction capillaire (glycémie)', domaine: 'B', role: 'ASSC', dureeMin: 10, groupe: 'Mesures diagnostiques :' },
  { code: '10809', label: 'Ponction veineuse', domaine: 'B', role: 'INF', dureeMin: 15, groupe: 'Mesures diagnostiques :' },
  { code: '10815', label: 'Soins et rinçage de cathéter', domaine: 'B', role: 'INF', dureeMin: 20, groupe: 'Mesures diagnostiques :' },
  { code: '10818', label: 'Mise en place d\'une perfusion', domaine: 'B', role: 'INF', dureeMin: 30, groupe: 'Mesures diagnostiques :' },
  { code: '10822', label: 'Injections intramusculaires (IM)', domaine: 'B', role: 'INF', dureeMin: 15, groupe: 'Mesures diagnostiques :' },
  { code: '10823', label: 'Injections sous-cutanées (SC)', domaine: 'B', role: 'ASSC', dureeMin: 10, groupe: 'Mesures diagnostiques :' },
  { code: '10826', label: 'Application d\'onguents/gouttes', domaine: 'B', role: 'ASOI', dureeMin: 10, groupe: 'Mesures diagnostiques :' },
  { code: '10827', label: 'Pansements de plaies chirurgicales', domaine: 'B', role: 'INF', dureeMin: 30, groupe: 'Mesures diagnostiques :' },
  { code: '10831', label: 'Bandages compressifs', domaine: 'B', role: 'ASSC', dureeMin: 15, groupe: 'Mesures diagnostiques :' },
  { code: '10832', label: 'Pose de bas à varices', domaine: 'B', role: 'ASOI', dureeMin: 15, groupe: 'Mesures diagnostiques :' },
  { code: '10836', label: 'Sondage vésical', domaine: 'B', role: 'INF', dureeMin: 30, groupe: 'Mesures diagnostiques :' },
  { code: '10843', label: 'Préparation des médicaments', domaine: 'B', role: 'INF', dureeMin: 15, groupe: 'Mesures diagnostiques :' },
  { code: '10844', label: 'Administration des médicaments', domaine: 'B', role: 'ASOI', dureeMin: 10, groupe: 'Mesures diagnostiques :' },
  { code: '10899', label: 'Autres mesures diagnostiques', domaine: 'B', role: 'INF', dureeMin: 15, groupe: 'Mesures diagnostiques :' },

  // --- Hygiène et confort ---
  { code: '10601', label: 'Aide pour la toilette (totale ou partielle)', domaine: 'C', role: 'ASOI', dureeMin: 30, groupe: 'Hygiène et confort :' },
  { code: '10602', label: 'Bain ou douche', domaine: 'C', role: 'ASOI', dureeMin: 45, groupe: 'Hygiène et confort :' },
  { code: '10603', label: 'Soins de la bouche / des dents', domaine: 'C', role: 'ASOI', dureeMin: 10, groupe: 'Hygiène et confort :' },
  { code: '10604', label: 'Soins des cheveux', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Hygiène et confort :' },
  { code: '10607', label: 'Habillage / Déshabillage', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Hygiène et confort :' },
  { code: '10609', label: 'Change de protection (incontinence)', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Hygiène et confort :' },
  { code: '10699', label: 'Autres soins d\'hygiène et de confort', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Hygiène et confort :' },

  // --- Alimentation ---
  { code: '10401', label: 'Préparation de repas simples', domaine: 'C', role: 'ASOI', dureeMin: 30, groupe: 'Alimentation :' },
  { code: '10402', label: 'Aide pour manger/boire', domaine: 'C', role: 'ASOI', dureeMin: 30, groupe: 'Alimentation :' },
  { code: '10403', label: 'Surveillance de l\'hydratation', domaine: 'C', role: 'ASOI', dureeMin: 10, groupe: 'Alimentation :' },
  { code: '10499', label: 'Autres aides à l\'alimentation', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Alimentation :' },

  // --- Élimination ---
  { code: '10501', label: 'Accompagnement aux WC', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Élimination :' },
  { code: '10502', label: 'Aide pour l\'utilisation de la chaise percée', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Élimination :' },
  { code: '10599', label: 'Autres aides à l\'élimination', domaine: 'C', role: 'ASOI', dureeMin: 10, groupe: 'Élimination :' },

  // --- Mobilisation ---
  { code: '10301', label: 'Aide au lever / coucher', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Mobilisation :' },
  { code: '10302', label: 'Aide à la marche', domaine: 'C', role: 'ASOI', dureeMin: 20, groupe: 'Mobilisation :' },
  { code: '10303', label: 'Transferts (lit/fauteuil)', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Mobilisation :' },
  { code: '10304', label: 'Exercices de mobilisation', domaine: 'C', role: 'ASOI', dureeMin: 20, groupe: 'Mobilisation :' },
  { code: '10399', label: 'Autres aides à la mobilisation', domaine: 'C', role: 'ASOI', dureeMin: 15, groupe: 'Mobilisation :' },

  // --- Soins psychiatriques ---
  { code: '10201', label: 'Surveillance de l\'état psychique', domaine: 'PSY', role: 'INF', dureeMin: 45, groupe: 'Soins psychiatriques :' },
  { code: '10202', label: 'Entretien de soutien / Relationnel', domaine: 'PSY', role: 'INF', dureeMin: 60, groupe: 'Soins psychiatriques :' },
  { code: '10203', label: 'Aide à la gestion des crises', domaine: 'PSY', role: 'INF', dureeMin: 45, groupe: 'Soins psychiatriques :' },
  { code: '10204', label: 'Accompagnement extérieur (médical)', domaine: 'PSY', role: 'ASSC', dureeMin: 60, groupe: 'Soins psychiatriques :' },
  { code: '10299', label: 'Autres soins psychiatriques', domaine: 'PSY', role: 'INF', dureeMin: 30, groupe: 'Soins psychiatriques :' },

  // --- Mesures d'instruction et de conseil ---
  { code: '10101', label: 'Instruction du patient ou des proches', domaine: 'A', role: 'INF', dureeMin: 45, groupe: 'Instruction / Conseil :' },
  { code: '10102', label: 'Conseil en soins infirmiers', domaine: 'A', role: 'INF', dureeMin: 30, groupe: 'Instruction / Conseil :' },
  { code: '10199', label: 'Autres conseils et instructions', domaine: 'A', role: 'INF', dureeMin: 30, groupe: 'Instruction / Conseil :' },
];
