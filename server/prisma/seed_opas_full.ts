import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface InputOPAS {
  code: string;
  intitule: string;
  groupe_opas: string;
  groupe_label: string;
  duree_estimee_min_min: number;
  duree_estimee_min_max: number;
  roles_requis: string[];
}

function mapCategorie(opas: string): string {
  switch (opas) {
    case 'TYPE_A': return 'A';
    case 'TYPE_B': return 'B';
    case 'TYPE_C': return 'C';
    case 'TYPE_N': return 'N';
    case 'PSYCHIATRIQUES': return 'PSY';
    case 'NON_OPAS': return 'NON_OPAS';
    default: return opas;
  }
}

const data: InputOPAS[] = [
  {"code": "10801", "intitule": "Contrôle de santé (paramètres vitaux)", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 5, "duree_estimee_min_max": 10, "roles_requis": ["ASSC", "INF"]},
  {"code": "10802", "intitule": "Prise de tension artérielle", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASSC", "INF"]},
  {"code": "10803", "intitule": "Contrôle du pouls", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASSC", "INF"]},
  {"code": "10804", "intitule": "Observation/contrôle de la respiration", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASSC", "INF"]},
  {"code": "10805", "intitule": "Prise de la température", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASSC", "INF"]},
  {"code": "10806", "intitule": "Contrôle du poids", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASSC", "INF"]},
  {"code": "10808", "intitule": "Ponction capillaire pour contrôle de la glycémie", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASSC", "INF"]},
  {"code": "10809", "intitule": "Ponction veineuse", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10810", "intitule": "Prise de sang par cathéter veineux central/port-a-cath", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["INF"]},
  {"code": "10811", "intitule": "Récolte de sécrétion pour analyse", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10812", "intitule": "Culture d'urine", "groupe_opas": "TYPE_B", "groupe_label": "Mesures diagnostiques", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["INF"]},
  {"code": "10601", "intitule": "Préparer les médicaments", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASSC", "INF"]},
  {"code": "10602", "intitule": "Donner les médicaments", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 6, "duree_estimee_min_max": 6, "roles_requis": ["AF", "ASSC", "INF"]},
  {"code": "10603", "intitule": "Administrer les médicaments (s.c. ou i.m.)", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASSC", "INF"]},
  {"code": "10604", "intitule": "Administrer les médicaments (IV)", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10605", "intitule": "Médication IV par le biais du robinet à trois voies", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 9, "duree_estimee_min_max": 9, "roles_requis": ["INF"]},
  {"code": "10606", "intitule": "Perfusion avec ponction veineuse", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10607", "intitule": "Médication IV (cathéter veineux permanent) incl. Port-a-Cath", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10608", "intitule": "Présence pour thérapie par perfusion", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 44, "duree_estimee_min_max": 44, "roles_requis": ["INF"]},
  {"code": "10609", "intitule": "Visite pour contrôle de perfusion", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 12, "duree_estimee_min_max": 12, "roles_requis": ["INF"]},
  {"code": "10610", "intitule": "Transfusion sanguine", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 120, "duree_estimee_min_max": 120, "roles_requis": ["INF"]},
  {"code": "10612", "intitule": "Pose de voie veineuse", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 12, "duree_estimee_min_max": 12, "roles_requis": ["INF"]},
  {"code": "10613", "intitule": "Rinçage de cathéter type Hickman/Port-a-Cath", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 11, "duree_estimee_min_max": 11, "roles_requis": ["INF"]},
  {"code": "10614", "intitule": "Thérapie par pompe ou perfusion s.c.", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10615", "intitule": "Aide pour bain médicinal ou cataplasme", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 30, "duree_estimee_min_max": 30, "roles_requis": ["ASSC"]},
  {"code": "10616", "intitule": "Massages/autres traitements préventifs d'escarres", "groupe_opas": "TYPE_C", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["ASSC"]},
  {"code": "10617", "intitule": "Autres massages/frictions (sur prescription)", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["ASSC"]},
  {"code": "10618", "intitule": "Collyre", "groupe_opas": "TYPE_B", "groupe_label": "Thérapies sur prescription médicale", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["AF"]},
  {"code": "10701", "intitule": "Petit pansement", "groupe_opas": "TYPE_B", "groupe_label": "Pansements et matériel", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASSC", "INF"]},
  {"code": "10702", "intitule": "Pansement moyen", "groupe_opas": "TYPE_B", "groupe_label": "Pansements et matériel", "duree_estimee_min_min": 24, "duree_estimee_min_max": 24, "roles_requis": ["ASSC", "INF"]},
  {"code": "10703", "intitule": "Grand pansement", "groupe_opas": "TYPE_B", "groupe_label": "Pansements et matériel", "duree_estimee_min_min": 40, "duree_estimee_min_max": 40, "roles_requis": ["INF"]},
  {"code": "10704", "intitule": "Livraison de matériel de soins ou moyens auxiliaires", "groupe_opas": "TYPE_B", "groupe_label": "Pansements et matériel", "duree_estimee_min_min": 11, "duree_estimee_min_max": 11, "roles_requis": ["INF"]},
  {"code": "10908", "intitule": "Soutien/conseils à la cliente ou à ses proches (si prestation séparée)", "groupe_opas": "TYPE_N", "groupe_label": "Instruction, prévention, conseils, accompagnement", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "10909", "intitule": "Instruction/conseils au sujet des soins à la cliente ou à ses proches", "groupe_opas": "TYPE_A", "groupe_label": "Instruction, prévention, conseils, accompagnement", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10910", "intitule": "Accompagner, garder, être présent (selon temps)", "groupe_opas": "TYPE_N", "groupe_label": "Instruction, prévention, conseils, accompagnement", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["AD"]},
  {"code": "10911", "intitule": "Aide/conseil pour éviter les dangers domestiques", "groupe_opas": "TYPE_N", "groupe_label": "Instruction, prévention, conseils, accompagnement", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "10201", "intitule": "Exercices respiratoires/aide pour expectorer", "groupe_opas": "TYPE_B", "groupe_label": "Respiration", "duree_estimee_min_min": 14, "duree_estimee_min_max": 14, "roles_requis": ["ASSC", "INF"]},
  {"code": "10202", "intitule": "Inhalation/aérosol (préparation)", "groupe_opas": "TYPE_B", "groupe_label": "Respiration", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASSC", "INF"]},
  {"code": "10203", "intitule": "Inhalation/aérosol (présence constante)", "groupe_opas": "TYPE_B", "groupe_label": "Respiration", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASSC", "INF"]},
  {"code": "10204", "intitule": "Oxygénothérapie", "groupe_opas": "TYPE_B", "groupe_label": "Respiration", "duree_estimee_min_min": 9, "duree_estimee_min_max": 9, "roles_requis": ["INF"]},
  {"code": "10205", "intitule": "Aspiration des sécrétions", "groupe_opas": "TYPE_B", "groupe_label": "Respiration", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10206", "intitule": "Soins de trachéotomie", "groupe_opas": "TYPE_B", "groupe_label": "Respiration", "duree_estimee_min_min": 9, "duree_estimee_min_max": 9, "roles_requis": ["INF"]},
  {"code": "10207", "intitule": "Humidification de l'air", "groupe_opas": "TYPE_N", "groupe_label": "Respiration", "duree_estimee_min_min": 9, "duree_estimee_min_max": 9, "roles_requis": ["AD"]},
  {"code": "10301", "intitule": "Aider à boire", "groupe_opas": "TYPE_C", "groupe_label": "Alimentation/diètes", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["ASOI"]},
  {"code": "10302", "intitule": "Aider à manger/à s'alimenter", "groupe_opas": "TYPE_C", "groupe_label": "Alimentation/diètes", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["ASOI"]},
  {"code": "10303", "intitule": "Conseils pour", "groupe_opas": "TYPE_N", "groupe_label": "Alimentation/diètes", "duree_estimee_min_min": 9, "duree_estimee_min_max": 9, "roles_requis": ["ASOI"]},
  {"code": "10304", "intitule": "Alimentation par sonde", "groupe_opas": "TYPE_B", "groupe_label": "Alimentation/diètes", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10305", "intitule": "Pose de sonde gastrique", "groupe_opas": "TYPE_B", "groupe_label": "Alimentation/diètes", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10306", "intitule": "Soins de gastrostomie", "groupe_opas": "TYPE_B", "groupe_label": "Alimentation/diètes", "duree_estimee_min_min": 13, "duree_estimee_min_max": 13, "roles_requis": ["INF"]},
  {"code": "10501", "intitule": "Installer la cliente dans le lit", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 8, "duree_estimee_min_max": 8, "roles_requis": ["ASOI"]},
  {"code": "10502", "intitule": "Installer la cliente dans le lit, y.c. faire le lit et changer la literie (au besoin)", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASOI"]},
  {"code": "10503", "intitule": "Lever/coucher : avec aide", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASOI"]},
  {"code": "10504", "intitule": "Lever/coucher avec élévateur ou 2 personnes", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASOI"]},
  {"code": "10505", "intitule": "Aide à la marche", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 8, "duree_estimee_min_max": 8, "roles_requis": ["ASOI"]},
  {"code": "10506", "intitule": "Mobilisation active/passive", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 17, "duree_estimee_min_max": 17, "roles_requis": ["ASOI"]},
  {"code": "10507", "intitule": "Accompagner à l'extérieur du logement", "groupe_opas": "TYPE_N", "groupe_label": "Mobilisation", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "10508", "intitule": "Mettre/enlever les aides", "groupe_opas": "TYPE_C", "groupe_label": "Mobilisation", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASOI"]},
  {"code": "10101", "intitule": "Toilette complète au lit", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 40, "duree_estimee_min_max": 40, "roles_requis": ["ASOI"]},
  {"code": "10102", "intitule": "Toilette complète dans bain/douche/au lavabo", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 40, "duree_estimee_min_max": 40, "roles_requis": ["ASOI"]},
  {"code": "10103", "intitule": "Toilette partielle au lit (y.c. toilette intime)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["ASOI"]},
  {"code": "10104", "intitule": "Toilette partielle au lavabo (y.c. toilette intime)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 26, "duree_estimee_min_max": 26, "roles_requis": ["ASOI"]},
  {"code": "10105", "intitule": "Toilette intime au lit ou au lavabo", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASOI"]},
  {"code": "10106", "intitule": "Raser (combiné avec toilette complète ou partielle)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASOI"]},
  {"code": "10107", "intitule": "Laver les cheveux", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASOI"]},
  {"code": "10108", "intitule": "Soins des ongles (mains)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASOI"]},
  {"code": "10109", "intitule": "Soins des ongles (pieds)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASOI"]},
  {"code": "10110", "intitule": "Soins des ongles (pieds chez diabétique)", "groupe_opas": "TYPE_B", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10112", "intitule": "Brosser les dents", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASOI"]},
  {"code": "10113", "intitule": "Hygiène buccale (p.ex. des situations palliatifs)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASOI"]},
  {"code": "10114", "intitule": "Aide à l'habillage (déshabillage)", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASOI"]},
  {"code": "10115", "intitule": "Bas/bandages de compression", "groupe_opas": "TYPE_C", "groupe_label": "Hygiène et confort", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASOI"]},
  {"code": "10401", "intitule": "Bassin/vase", "groupe_opas": "TYPE_C", "groupe_label": "Élimination", "duree_estimee_min_min": 8, "duree_estimee_min_max": 8, "roles_requis": ["ASOI"]},
  {"code": "10402", "intitule": "Urinal", "groupe_opas": "TYPE_C", "groupe_label": "Élimination", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["ASOI"]},
  {"code": "10403", "intitule": "Stimulation manuelle de la vessie", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 7, "duree_estimee_min_max": 7, "roles_requis": ["INF"]},
  {"code": "10404", "intitule": "Lavage de vessie", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["INF"]},
  {"code": "10405", "intitule": "Soins d'urostomie", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 16, "duree_estimee_min_max": 16, "roles_requis": ["INF"]},
  {"code": "10406", "intitule": "Soin/entretien de sonde vésicale", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["INF"]},
  {"code": "10407", "intitule": "Pose de sonde vésicale (à demeure ou non)", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 30, "duree_estimee_min_max": 30, "roles_requis": ["ASSC"]},
  {"code": "10408", "intitule": "Enlever la sonde vésicale", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 4, "duree_estimee_min_max": 4, "roles_requis": ["ASSC"]},
  {"code": "10409", "intitule": "Pose de sonde rectale (gaz)", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 7, "duree_estimee_min_max": 7, "roles_requis": ["INF"]},
  {"code": "10410", "intitule": "Petit lavement (Practoliss)", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 16, "duree_estimee_min_max": 16, "roles_requis": ["ASSC"]},
  {"code": "10411", "intitule": "Lavement", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 21, "duree_estimee_min_max": 21, "roles_requis": ["INF"]},
  {"code": "10412", "intitule": "Extraction manuelle de selles", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10413", "intitule": "Mettre des protections/ajuster l'urinal", "groupe_opas": "TYPE_C", "groupe_label": "Élimination", "duree_estimee_min_min": 8, "duree_estimee_min_max": 8, "roles_requis": ["ASOI"]},
  {"code": "10414", "intitule": "Vider la poche de stomie", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 8, "duree_estimee_min_max": 8, "roles_requis": ["ASSC"]},
  {"code": "10415", "intitule": "Soins de stomie", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["ASSC"]},
  {"code": "10417", "intitule": "Lavement/lavage de stomie", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["INF"]},
  {"code": "10418", "intitule": "Bilan hydrique 24h", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 4, "duree_estimee_min_max": 4, "roles_requis": ["ASSC"]},
  {"code": "10419", "intitule": "Accompagner aux WC", "groupe_opas": "TYPE_C", "groupe_label": "Élimination", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["ASOI"]},
  {"code": "10420", "intitule": "Dialyse péritonéale", "groupe_opas": "TYPE_B", "groupe_label": "Élimination", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF"]},
  {"code": "20001", "intitule": "Visite de contrôle", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["AD"]},
  {"code": "20002", "intitule": "Réflection du lit", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 6, "duree_estimee_min_max": 6, "roles_requis": ["AD"]},
  {"code": "20003", "intitule": "Refaire le lit à neuf", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["AD"]},
  {"code": "20004", "intitule": "Entretien des vêtements", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["AD"]},
  {"code": "20005", "intitule": "Lessive (à la main, à la machine)", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 40, "duree_estimee_min_max": 40, "roles_requis": ["AD"]},
  {"code": "20006", "intitule": "Repasser, raccommoder", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 40, "duree_estimee_min_max": 40, "roles_requis": ["AD"]},
  {"code": "20007", "intitule": "Ranger, mettre de l'ordre", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 30, "duree_estimee_min_max": 30, "roles_requis": ["AD"]},
  {"code": "20008", "intitule": "Faire la vaisselle", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "20009", "intitule": "Nettoyage hebdomadaire (logement de 1 pièce)", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 30, "duree_estimee_min_max": 30, "roles_requis": ["AD"]},
  {"code": "20010", "intitule": "Nettoyage hebdomadaire (logement de 2 pièces)", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 60, "duree_estimee_min_max": 60, "roles_requis": ["AD"]},
  {"code": "20011", "intitule": "Nettoyage hebdomadaire (logement de 3 pièces)", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 75, "duree_estimee_min_max": 75, "roles_requis": ["AD"]},
  {"code": "20012", "intitule": "Nettoyage hebdomadaire (logement de 4 pièces)", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 90, "duree_estimee_min_max": 90, "roles_requis": ["AD"]},
  {"code": "20013", "intitule": "Nettoyage hebdomadaire si plus de 4 pièces", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 120, "duree_estimee_min_max": 120, "roles_requis": ["AD"]},
  {"code": "20014", "intitule": "Nettoyage cuisine/salle de bain", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "20015", "intitule": "Autres nettoyages", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "20016", "intitule": "Chauffer, aérer", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["AD"]},
  {"code": "20017", "intitule": "Chercher le courrier", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 5, "duree_estimee_min_max": 5, "roles_requis": ["AD"]},
  {"code": "20018", "intitule": "S'occuper des plantes, animaux", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["AD"]},
  {"code": "20019", "intitule": "S'occuper des poubelles", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 7, "duree_estimee_min_max": 7, "roles_requis": ["AD"]},
  {"code": "20020", "intitule": "Organiser le ménage", "groupe_opas": "NON_OPAS", "groupe_label": "Ménage", "duree_estimee_min_min": 60, "duree_estimee_min_max": 60, "roles_requis": ["AD"]},
  {"code": "20031", "intitule": "Faire les courses (sans cliente)", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 45, "duree_estimee_min_max": 45, "roles_requis": ["AD"]},
  {"code": "20032", "intitule": "Faire les courses (avec cliente)", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 90, "duree_estimee_min_max": 90, "roles_requis": ["AD"]},
  {"code": "20033", "intitule": "Préparer repas (matin, soir)", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["AD"]},
  {"code": "20034", "intitule": "Cuire le repas de midi", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 25, "duree_estimee_min_max": 25, "roles_requis": ["AD"]},
  {"code": "20035", "intitule": "Préparer menu diététique", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 40, "duree_estimee_min_max": 40, "roles_requis": ["AD"]},
  {"code": "20036", "intitule": "Établir un plan de menus", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "20037", "intitule": "Présence lors du repas", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 25, "duree_estimee_min_max": 25, "roles_requis": ["AD"]},
  {"code": "20038", "intitule": "Organiser les repas à domicile", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["AD"]},
  {"code": "20039", "intitule": "Apporter les repas à domicile", "groupe_opas": "NON_OPAS", "groupe_label": "Alimentation", "duree_estimee_min_min": 10, "duree_estimee_min_max": 10, "roles_requis": ["AD"]},
  {"code": "10001", "intitule": "Consultation/directives à la personne", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10002", "intitule": "Acquérir et exercer des stratégies permettant de gérer la maladie", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10003", "intitule": "Surveiller et soutenir pour maîtriser des situations de crise et des phases difficiles de la vie", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10004", "intitule": "Entraîner l'accomplissement et les techniques quotidiennes(par ex,faire les courses,prépar...", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10005", "intitule": "Planifier et structurer les journées de manière appropriée", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10006", "intitule": "Entraîner l'établissement des contacts sociaux et l'organisation des relations", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10007", "intitule": "Construction d'activité", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10008", "intitule": "Administrer et /ou contrôler les médicaments", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10009", "intitule": "Guider/soutenir l'entretien du logement", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10010", "intitule": "Guider/soutenir les soins corporels", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10011", "intitule": "Accompagner chez le médecin, à la clinique, dans d'autres services publics", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10012", "intitule": "Apprendre à la personne à faire des courses", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10013", "intitule": "Planification, organisation, coordination du traitement avec le médecin et les autres services ...", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10014", "intitule": "Instruire pour la gestion des agressions, des angoisses et des idées paranoïaques", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10015", "intitule": "Soutien pour éviter les situations aiguës de mise en danger de soi-même ou d'autrui", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10016", "intitule": "Soutenir lors de l'utilisation d'aides à l'orientation et du recours à des mesures de sécurité", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "10099", "intitule": "Autre prestations psychiatriques non mentionnées", "groupe_opas": "PSYCHIATRIQUES", "groupe_label": "Prestations psychiatriques", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["INF_PSY"]},
  {"code": "20041", "intitule": "Tâches administratives et financières courantes", "groupe_opas": "NON_OPAS", "groupe_label": "Divers", "duree_estimee_min_min": 30, "duree_estimee_min_max": 30, "roles_requis": ["AD"]},
  {"code": "20042", "intitule": "Garder un nourrisson/enfant (suppléance parentale sans soins)", "groupe_opas": "NON_OPAS", "groupe_label": "Divers", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["AD"]},
  {"code": "20043", "intitule": "Établir la relation, informer, motiver", "groupe_opas": "NON_OPAS", "groupe_label": "Divers", "duree_estimee_min_min": 15, "duree_estimee_min_max": 15, "roles_requis": ["AD"]},
  {"code": "20044", "intitule": "Discuter avec cliente isolée", "groupe_opas": "NON_OPAS", "groupe_label": "Divers", "duree_estimee_min_min": 30, "duree_estimee_min_max": 30, "roles_requis": ["AD"]},
  {"code": "20045", "intitule": "Faciliter les activités religieuses", "groupe_opas": "NON_OPAS", "groupe_label": "Divers", "duree_estimee_min_min": 20, "duree_estimee_min_max": 20, "roles_requis": ["AD"]},
  {"code": "20099", "intitule": "Autres prestations de ménage", "groupe_opas": "NON_OPAS", "groupe_label": "Divers", "duree_estimee_min_min": 0, "duree_estimee_min_max": 0, "roles_requis": ["AD"]},
];

async function main() {
  console.log('Seeding full OPAS catalog...');

  // Delete existing entries
  await prisma.prestationOPAS.deleteMany();
  console.log('Cleared existing OPAS entries.');

  for (const item of data) {
    await prisma.prestationOPAS.create({
      data: {
        code: item.code,
        intitule: item.intitule,
        typeLamalCategorie: mapCategorie(item.groupe_opas),
        groupeLabel: item.groupe_label,
        rolesRequis: JSON.stringify(item.roles_requis),
        dureeEstimeeMinMin: item.duree_estimee_min_min,
        dureeEstimeeMinMax: item.duree_estimee_min_max,
        dureeMinutesEstimee: item.duree_estimee_min_max,
      },
    });
  }

  console.log(`Seeded ${data.length} OPAS entries.`);
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
