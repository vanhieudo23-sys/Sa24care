// ──────────────────────────────────────────────────────
// SA24 CARE Medical Translation Dictionary
// French → multi-lang (PT, EN, ES, DE, IT, UK, AR, SQ)
// ──────────────────────────────────────────────────────

export interface MedicalEntry {
  fr: string;
  pt: string;
  en: string;
  es: string;
  de: string;
  it: string;
  uk: string;
  ar: string;
  sq: string;
}

// ── Core Medical Terms ──────────────────────────────
export const medicalTerms: MedicalEntry[] = [
  // Greetings & Basics
  { fr: "Bonjour", pt: "Bom dia", en: "Hello", es: "Hola", de: "Guten Tag", it: "Buongiorno", uk: "Добрий день", ar: "مرحباً", sq: "Mirëdita" },
  { fr: "Bonjour, comment allez-vous ?", pt: "Bom dia, como está?", en: "Hello, how are you?", es: "Hola, ¿cómo está?", de: "Guten Tag, wie geht es Ihnen?", it: "Buongiorno, come sta?", uk: "Добрий день, як ви?", ar: "مرحباً، كيف حالك؟", sq: "Mirëdita, si jeni?" },
  { fr: "Comment vous sentez-vous ?", pt: "Como se sente?", en: "How do you feel?", es: "¿Cómo se siente?", de: "Wie fühlen Sie sich?", it: "Come si sente?", uk: "Як ви себе почуваєте?", ar: "كيف تشعر؟", sq: "Si ndiheni?" },
  { fr: "Au revoir", pt: "Adeus", en: "Goodbye", es: "Adiós", de: "Auf Wiedersehen", it: "Arrivederci", uk: "До побачення", ar: "مع السلامة", sq: "Mirupafshim" },
  { fr: "Merci", pt: "Obrigado", en: "Thank you", es: "Gracias", de: "Danke", it: "Grazie", uk: "Дякую", ar: "شكراً", sq: "Faleminderit" },
  { fr: "S'il vous plaît", pt: "Por favor", en: "Please", es: "Por favor", de: "Bitte", it: "Per favore", uk: "Будь ласка", ar: "من فضلك", sq: "Ju lutem" },
  { fr: "Oui", pt: "Sim", en: "Yes", es: "Sí", de: "Ja", it: "Sì", uk: "Так", ar: "نعم", sq: "Po" },
  { fr: "Non", pt: "Não", en: "No", es: "No", de: "Nein", it: "No", uk: "Ні", ar: "لا", sq: "Jo" },
  { fr: "Je ne comprends pas", pt: "Não entendo", en: "I don't understand", es: "No entiendo", de: "Ich verstehe nicht", it: "Non capisco", uk: "Я не розумію", ar: "لا أفهم", sq: "Nuk kuptoj" },
  { fr: "Pouvez-vous répéter ?", pt: "Pode repetir?", en: "Can you repeat?", es: "¿Puede repetir?", de: "Können Sie wiederholen?", it: "Può ripetere?", uk: "Можете повторити?", ar: "هل يمكنك التكرار؟", sq: "Mund të përsërisni?" },
  { fr: "Je suis infirmier / infirmière", pt: "Sou enfermeiro / enfermeira", en: "I am a nurse", es: "Soy enfermero / enfermera", de: "Ich bin Krankenpfleger / Krankenschwester", it: "Sono infermiere / infermiera", uk: "Я медсестра / медбрат", ar: "أنا ممرض / ممرضة", sq: "Unë jam infermier / infermiere" },
  { fr: "Je suis médecin", pt: "Sou médico", en: "I am a doctor", es: "Soy médico", de: "Ich bin Arzt", it: "Sono medico", uk: "Я лікар", ar: "أنا طبيب", sq: "Unë jam mjek" },

  // Pain Assessment
  { fr: "Avez-vous mal ?", pt: "Você tem dor?", en: "Are you in pain?", es: "¿Tiene dolor?", de: "Haben Sie Schmerzen?", it: "Ha dolore?", uk: "У вас болить?", ar: "هل لديك ألم؟", sq: "Keni dhimbje?" },
  { fr: "Où avez-vous mal ?", pt: "Onde dói?", en: "Where does it hurt?", es: "¿Dónde le duele?", de: "Wo tut es weh?", it: "Dove fa male?", uk: "Де болить?", ar: "أين يؤلمك؟", sq: "Ku ju dhemb?" },
  { fr: "Montrez-moi où vous avez mal", pt: "Mostre-me onde dói", en: "Show me where it hurts", es: "Muéstreme dónde le duele", de: "Zeigen Sie mir, wo es weh tut", it: "Mi mostri dove fa male", uk: "Покажіть, де болить", ar: "أرني أين يؤلمك", sq: "Më tregoni ku ju dhemb" },
  { fr: "Sur une échelle de 0 à 10, quelle est l'intensité de la douleur ?", pt: "Numa escala de 0 a 10, qual é a intensidade da dor?", en: "On a scale of 0 to 10, how intense is the pain?", es: "En una escala del 0 al 10, ¿qué tan intenso es el dolor?", de: "Auf einer Skala von 0 bis 10, wie stark ist der Schmerz?", it: "Su una scala da 0 a 10, quanto è intenso il dolore?", uk: "За шкалою від 0 до 10, наскільки сильний біль?", ar: "على مقياس من 0 إلى 10، ما شدة الألم؟", sq: "Në një shkallë nga 0 në 10, sa i fortë është dhimbja?" },
  { fr: "Douleur", pt: "Dor", en: "Pain", es: "Dolor", de: "Schmerz", it: "Dolore", uk: "Біль", ar: "ألم", sq: "Dhimbje" },
  { fr: "Douleur aiguë", pt: "Dor aguda", en: "Sharp pain", es: "Dolor agudo", de: "Stechender Schmerz", it: "Dolore acuto", uk: "Гострий біль", ar: "ألم حاد", sq: "Dhimbje e mprehtë" },
  { fr: "Douleur chronique", pt: "Dor crónica", en: "Chronic pain", es: "Dolor crónico", de: "Chronischer Schmerz", it: "Dolore cronico", uk: "Хронічний біль", ar: "ألم مزمن", sq: "Dhimbje kronike" },
  { fr: "Douleur thoracique", pt: "Dor no peito", en: "Chest pain", es: "Dolor en el pecho", de: "Brustschmerzen", it: "Dolore toracico", uk: "Біль у грудях", ar: "ألم في الصدر", sq: "Dhimbje gjoksi" },
  { fr: "Mal de tête", pt: "Dor de cabeça", en: "Headache", es: "Dolor de cabeza", de: "Kopfschmerzen", it: "Mal di testa", uk: "Головний біль", ar: "صداع", sq: "Dhimbje koke" },
  { fr: "Mal de dos", pt: "Dor nas costas", en: "Back pain", es: "Dolor de espalda", de: "Rückenschmerzen", it: "Mal di schiena", uk: "Біль у спині", ar: "ألم في الظهر", sq: "Dhimbje shpine" },
  { fr: "Mal au ventre", pt: "Dor de barriga", en: "Stomach ache", es: "Dolor de estómago", de: "Bauchschmerzen", it: "Mal di pancia", uk: "Біль у животі", ar: "ألم في البطن", sq: "Dhimbje barku" },

  // Vital Signs
  { fr: "Je vais prendre votre tension", pt: "Vou medir a sua tensão", en: "I am going to take your blood pressure", es: "Voy a tomarle la tensión", de: "Ich werde Ihren Blutdruck messen", it: "Le misurerò la pressione", uk: "Я виміряю ваш тиск", ar: "سأقيس ضغط دمك", sq: "Do t'ju mas tensionin" },
  { fr: "Je vais prendre votre température", pt: "Vou medir a sua temperatura", en: "I am going to take your temperature", es: "Voy a tomarle la temperatura", de: "Ich werde Ihre Temperatur messen", it: "Le misurerò la temperatura", uk: "Я виміряю вашу температуру", ar: "سأقيس درجة حرارتك", sq: "Do t'ju mas temperaturën" },
  { fr: "Tension artérielle", pt: "Tensão arterial", en: "Blood pressure", es: "Tensión arterial", de: "Blutdruck", it: "Pressione sanguigna", uk: "Кров'яний тиск", ar: "ضغط الدم", sq: "Tensioni arterial" },
  { fr: "Température", pt: "Temperatura", en: "Temperature", es: "Temperatura", de: "Temperatur", it: "Temperatura", uk: "Температура", ar: "درجة الحرارة", sq: "Temperatura" },
  { fr: "Pouls", pt: "Pulso", en: "Pulse", es: "Pulso", de: "Puls", it: "Polso", uk: "Пульс", ar: "نبض", sq: "Puls" },
  { fr: "Saturation en oxygène", pt: "Saturação de oxigénio", en: "Oxygen saturation", es: "Saturación de oxígeno", de: "Sauerstoffsättigung", it: "Saturazione di ossigeno", uk: "Насичення киснем", ar: "تشبع الأكسجين", sq: "Saturimi i oksigjenit" },
  { fr: "Glycémie", pt: "Glicemia", en: "Blood sugar", es: "Glucemia", de: "Blutzucker", it: "Glicemia", uk: "Рівень цукру в крові", ar: "سكر الدم", sq: "Glicemia" },
  { fr: "Respiration", pt: "Respiração", en: "Breathing", es: "Respiración", de: "Atmung", it: "Respirazione", uk: "Дихання", ar: "تنفس", sq: "Frymëmarrje" },
  { fr: "Poids", pt: "Peso", en: "Weight", es: "Peso", de: "Gewicht", it: "Peso", uk: "Вага", ar: "وزن", sq: "Pesha" },

  // Medication
  { fr: "Prenez vos médicaments", pt: "Tome os seus medicamentos", en: "Take your medication", es: "Tome sus medicamentos", de: "Nehmen Sie Ihre Medikamente", it: "Prenda le sue medicine", uk: "Прийміть ваші ліки", ar: "خذ أدويتك", sq: "Merrni ilaçet tuaja" },
  { fr: "Avez-vous pris vos médicaments ce matin ?", pt: "Tomou os seus medicamentos esta manhã?", en: "Did you take your medication this morning?", es: "¿Tomó sus medicamentos esta mañana?", de: "Haben Sie heute Morgen Ihre Medikamente genommen?", it: "Ha preso le sue medicine stamattina?", uk: "Ви прийняли ваші ліки сьогодні вранці?", ar: "هل أخذت أدويتك هذا الصباح؟", sq: "A i keni marrë ilaçet tuaja këtë mëngjes?" },
  { fr: "Médicament", pt: "Medicamento", en: "Medication", es: "Medicamento", de: "Medikament", it: "Medicinale", uk: "Ліки", ar: "دواء", sq: "Ilaç" },
  { fr: "Comprimé", pt: "Comprimido", en: "Tablet / Pill", es: "Pastilla / Comprimido", de: "Tablette", it: "Compressa", uk: "Таблетка", ar: "حبة دواء", sq: "Tabletë" },
  { fr: "Sirop", pt: "Xarope", en: "Syrup", es: "Jarabe", de: "Sirup", it: "Sciroppo", uk: "Сироп", ar: "شراب", sq: "Shurup" },
  { fr: "Injection", pt: "Injeção", en: "Injection", es: "Inyección", de: "Injektion / Spritze", it: "Iniezione", uk: "Ін'єкція / Укол", ar: "حقنة", sq: "Injeksion" },
  { fr: "Pommade", pt: "Pomada", en: "Ointment", es: "Pomada / Ungüento", de: "Salbe", it: "Pomata", uk: "Мазь", ar: "مرهم", sq: "Pomadë" },
  { fr: "Ordonnance", pt: "Receita médica", en: "Prescription", es: "Receta médica", de: "Rezept", it: "Ricetta medica", uk: "Рецепт", ar: "وصفة طبية", sq: "Recetë mjekësore" },
  { fr: "Posologie", pt: "Posologia", en: "Dosage", es: "Posología / Dosis", de: "Dosierung", it: "Posologia", uk: "Дозування", ar: "جرعة", sq: "Dozimi" },
  { fr: "Effets secondaires", pt: "Efeitos secundários", en: "Side effects", es: "Efectos secundarios", de: "Nebenwirkungen", it: "Effetti collaterali", uk: "Побічні ефекти", ar: "آثار جانبية", sq: "Efekte anësore" },
  { fr: "Antibiotique", pt: "Antibiótico", en: "Antibiotic", es: "Antibiótico", de: "Antibiotikum", it: "Antibiotico", uk: "Антибіотик", ar: "مضاد حيوي", sq: "Antibiotik" },
  { fr: "Antidouleur", pt: "Analgésico", en: "Painkiller", es: "Analgésico", de: "Schmerzmittel", it: "Antidolorifico", uk: "Знеболювальне", ar: "مسكن ألم", sq: "Ilaç kundër dhimbjes" },

  // Symptoms
  { fr: "Symptômes", pt: "Sintomas", en: "Symptoms", es: "Síntomas", de: "Symptome", it: "Sintomi", uk: "Симптоми", ar: "أعراض", sq: "Simptoma" },
  { fr: "Fièvre", pt: "Febre", en: "Fever", es: "Fiebre", de: "Fieber", it: "Febbre", uk: "Гарячка", ar: "حمى", sq: "Ethe" },
  { fr: "Toux", pt: "Tosse", en: "Cough", es: "Tos", de: "Husten", it: "Tosse", uk: "Кашель", ar: "سعال", sq: "Kollë" },
  { fr: "Fatigue", pt: "Fadiga / Cansaço", en: "Fatigue", es: "Fatiga / Cansancio", de: "Müdigkeit", it: "Stanchezza", uk: "Втома", ar: "إرهاق", sq: "Lodhje" },
  { fr: "Vertige", pt: "Tontura", en: "Dizziness", es: "Mareo / Vértigo", de: "Schwindel", it: "Vertigini", uk: "Запаморочення", ar: "دوخة", sq: "Marramendje" },
  { fr: "Nausée", pt: "Náusea", en: "Nausea", es: "Náusea", de: "Übelkeit", it: "Nausea", uk: "Нудота", ar: "غثيان", sq: "Nauze" },
  { fr: "Vomissement", pt: "Vómito", en: "Vomiting", es: "Vómito", de: "Erbrechen", it: "Vomito", uk: "Блювання", ar: "قيء", sq: "Të vjella" },
  { fr: "Diarrhée", pt: "Diarreia", en: "Diarrhea", es: "Diarrea", de: "Durchfall", it: "Diarrea", uk: "Діарея", ar: "إسهال", sq: "Diarre" },
  { fr: "Constipation", pt: "Prisão de ventre", en: "Constipation", es: "Estreñimiento", de: "Verstopfung", it: "Stitichezza", uk: "Запор", ar: "إمساك", sq: "Kapsllëk" },
  { fr: "Allergie", pt: "Alergia", en: "Allergy", es: "Alergia", de: "Allergie", it: "Allergia", uk: "Алергія", ar: "حساسية", sq: "Alergji" },
  { fr: "Essoufflement", pt: "Falta de ar", en: "Shortness of breath", es: "Falta de aire", de: "Atemnot / Kurzatmigkeit", it: "Fiato corto", uk: "Задишка", ar: "ضيق في التنفس", sq: "Gulçim" },
  { fr: "Démangeaison", pt: "Comichão", en: "Itching", es: "Picazón / Comezón", de: "Juckreiz", it: "Prurito", uk: "Свербіж", ar: "حكة", sq: "Kruajtje" },

  // Body Parts
  { fr: "Tête", pt: "Cabeça", en: "Head", es: "Cabeza", de: "Kopf", it: "Testa", uk: "Голова", ar: "رأس", sq: "Kokë" },
  { fr: "Cou", pt: "Pescoço", en: "Neck", es: "Cuello", de: "Hals", it: "Collo", uk: "Шия", ar: "رقبة", sq: "Qafë" },
  { fr: "Épaule", pt: "Ombro", en: "Shoulder", es: "Hombro", de: "Schulter", it: "Spalla", uk: "Плече", ar: "كتف", sq: "Shpatull" },
  { fr: "Bras", pt: "Braço", en: "Arm", es: "Brazo", de: "Arm", it: "Braccio", uk: "Рука (від плеча)", ar: "ذراع", sq: "Krah" },
  { fr: "Poignet", pt: "Pulso / Punho", en: "Wrist", es: "Muñeca", de: "Handgelenk", it: "Polso", uk: "Зап'ястя", ar: "معصم", sq: "Dore" },
  { fr: "Doigt", pt: "Dedo", en: "Finger", es: "Dedo", de: "Finger", it: "Dito", uk: "Палець", ar: "إصبع", sq: "Gisht" },
  { fr: "Poitrine", pt: "Peito", en: "Chest", es: "Pecho", de: "Brust", it: "Petto / Torace", uk: "Груди", ar: "صدر", sq: "Gjoks" },
  { fr: "Dos", pt: "Costas", en: "Back", es: "Espalda", de: "Rücken", it: "Schiena", uk: "Спина", ar: "ظهر", sq: "Shpinë" },
  { fr: "Ventre / Abdomen", pt: "Barriga / Abdómen", en: "Belly / Abdomen", es: "Vientre / Abdomen", de: "Bauch", it: "Pancia / Addome", uk: "Живіт", ar: "بطن", sq: "Bark" },
  { fr: "Jambe", pt: "Perna", en: "Leg", es: "Pierna", de: "Bein", it: "Gamba", uk: "Нога", ar: "ساق", sq: "Këmbë" },
  { fr: "Genou", pt: "Joelho", en: "Knee", es: "Rodilla", de: "Knie", it: "Ginocchio", uk: "Коліно", ar: "ركبة", sq: "Gju" },
  { fr: "Cheville", pt: "Tornozelo", en: "Ankle", es: "Tobillo", de: "Knöchel", it: "Caviglia", uk: "Щиколотка", ar: "كاحل", sq: "Kyç i këmbës" },
  { fr: "Pied", pt: "Pé", en: "Foot", es: "Pie", de: "Fuß", it: "Piede", uk: "Стопа", ar: "قدم", sq: "Këmbë (shputë)" },
  { fr: "Bouche", pt: "Boca", en: "Mouth", es: "Boca", de: "Mund", it: "Bocca", uk: "Рот", ar: "فم", sq: "Gojë" },
  { fr: "Gorge", pt: "Garganta", en: "Throat", es: "Garganta", de: "Hals / Rachen", it: "Gola", uk: "Горло", ar: "حلق", sq: "Fyt" },
  { fr: "Œil / Yeux", pt: "Olho / Olhos", en: "Eye / Eyes", es: "Ojo / Ojos", de: "Auge / Augen", it: "Occhio / Occhi", uk: "Око / Очі", ar: "عين / عيون", sq: "Sy / Sytë" },
  { fr: "Oreille", pt: "Orelha", en: "Ear", es: "Oreja", de: "Ohr", it: "Orecchio", uk: "Вухо", ar: "أذن", sq: "Vesh" },
  { fr: "Nez", pt: "Nariz", en: "Nose", es: "Nariz", de: "Nase", it: "Naso", uk: "Ніс", ar: "أنف", sq: "Hundë" },
  { fr: "Peau", pt: "Pele", en: "Skin", es: "Piel", de: "Haut", it: "Pelle", uk: "Шкіра", ar: "جلد", sq: "Lëkurë" },
  { fr: "Cœur", pt: "Coração", en: "Heart", es: "Corazón", de: "Herz", it: "Cuore", uk: "Серце", ar: "قلب", sq: "Zemër" },
  { fr: "Poumon", pt: "Pulmão", en: "Lung", es: "Pulmón", de: "Lunge", it: "Polmone", uk: "Легеня", ar: "رئة", sq: "Mushkëri" },
  { fr: "Foie", pt: "Fígado", en: "Liver", es: "Hígado", de: "Leber", it: "Fegato", uk: "Печінка", ar: "كبد", sq: "Mëlçi" },
  { fr: "Rein", pt: "Rim", en: "Kidney", es: "Riñón", de: "Niere", it: "Rene", uk: "Нирка", ar: "كلية", sq: "Veshkë" },

  // Care Procedures
  { fr: "Je vais changer votre pansement", pt: "Vou mudar o seu penso", en: "I am going to change your dressing", es: "Voy a cambiar su vendaje", de: "Ich werde Ihren Verband wechseln", it: "Le cambierò la medicazione", uk: "Я зміню вашу пов'язку", ar: "سأغير ضمادتك", sq: "Do t'ju ndërroj fashën" },
  { fr: "Je vais vous faire une prise de sang", pt: "Vou fazer uma colheita de sangue", en: "I am going to draw blood", es: "Voy a sacarle sangre", de: "Ich werde Blut abnehmen", it: "Le farò un prelievo di sangue", uk: "Я візьму кров на аналіз", ar: "سأسحب دماً", sq: "Do t'ju marr gjak" },
  { fr: "Je vais vous donner un bain", pt: "Vou dar-lhe um banho", en: "I am going to give you a bath", es: "Voy a bañarle", de: "Ich werde Sie baden", it: "Le farò il bagno", uk: "Я вас покупаю", ar: "سأعطيك حماماً", sq: "Do t'ju bëj një banjë" },
  { fr: "Je vais vous aider à vous lever", pt: "Vou ajudá-lo a levantar-se", en: "I am going to help you get up", es: "Voy a ayudarle a levantarse", de: "Ich helfe Ihnen beim Aufstehen", it: "La aiuterò ad alzarsi", uk: "Я допоможу вам встати", ar: "سأساعدك على النهوض", sq: "Do t'ju ndihmoj të ngriheni" },
  { fr: "Je vais vous aider à marcher", pt: "Vou ajudá-lo a andar", en: "I am going to help you walk", es: "Voy a ayudarle a caminar", de: "Ich helfe Ihnen beim Gehen", it: "La aiuterò a camminare", uk: "Я допоможу вам ходити", ar: "سأساعدك على المشي", sq: "Do t'ju ndihmoj të ecni" },
  { fr: "Je vais vous installer dans le fauteuil", pt: "Vou instalá-lo na cadeira", en: "I am going to seat you in the chair", es: "Voy a sentarle en la silla", de: "Ich werde Sie in den Sessel setzen", it: "La farò accomodare sulla sedia", uk: "Я посаджу вас у крісло", ar: "سأجلسك على الكرسي", sq: "Do t'ju ul në karrige" },
  { fr: "Restez allongé, s'il vous plaît", pt: "Fique deitado, por favor", en: "Please stay lying down", es: "Quédese acostado, por favor", de: "Bleiben Sie bitte liegen", it: "Rimanga sdraiato, per favore", uk: "Залишайтесь лежати, будь ласка", ar: "ابقَ مستلقياً من فضلك", sq: "Qëndroni shtrirë, ju lutem" },
  { fr: "Levez le bras", pt: "Levante o braço", en: "Raise your arm", es: "Levante el brazo", de: "Heben Sie den Arm", it: "Alzi il braccio", uk: "Підніміть руку", ar: "ارفع ذراعك", sq: "Ngrini krahun" },
  { fr: "Ouvrez la bouche", pt: "Abra a boca", en: "Open your mouth", es: "Abra la boca", de: "Öffnen Sie den Mund", it: "Apra la bocca", uk: "Відкрийте рот", ar: "افتح فمك", sq: "Hapni gojën" },
  { fr: "Inspirez profondément", pt: "Inspire fundo", en: "Breathe in deeply", es: "Inspire profundamente", de: "Atmen Sie tief ein", it: "Inspiri profondamente", uk: "Глибоко вдихніть", ar: "تنفس بعمق", sq: "Merrni frymë thellë" },
  { fr: "Expirez", pt: "Expire", en: "Breathe out", es: "Expire / Suelte el aire", de: "Atmen Sie aus", it: "Espiri", uk: "Видихніть", ar: "أخرج الزفير", sq: "Nxirrni frymën" },
  { fr: "Toussez", pt: "Tussa", en: "Cough", es: "Tosa", de: "Husten Sie", it: "Tossisca", uk: "Кашляніть", ar: "اسعل", sq: "Kollituni" },
  { fr: "Ne bougez pas", pt: "Não se mexa", en: "Don't move", es: "No se mueva", de: "Bewegen Sie sich nicht", it: "Non si muova", uk: "Не рухайтесь", ar: "لا تتحرك", sq: "Mos lëvizni" },

  // Medical Conditions
  { fr: "Diabète", pt: "Diabetes", en: "Diabetes", es: "Diabetes", de: "Diabetes", it: "Diabete", uk: "Діабет", ar: "سكري", sq: "Diabet" },
  { fr: "Hypertension", pt: "Hipertensão", en: "Hypertension", es: "Hipertensión", de: "Bluthochdruck", it: "Ipertensione", uk: "Гіпертонія", ar: "ارتفاع ضغط الدم", sq: "Hipertension" },
  { fr: "Insuffisance cardiaque", pt: "Insuficiência cardíaca", en: "Heart failure", es: "Insuficiencia cardíaca", de: "Herzinsuffizienz", it: "Insufficienza cardiaca", uk: "Серцева недостатність", ar: "قصور القلب", sq: "Pamjaftueshmëri kardiake" },
  { fr: "Asthme", pt: "Asma", en: "Asthma", es: "Asma", de: "Asthma", it: "Asma", uk: "Астма", ar: "ربو", sq: "Astmë" },
  { fr: "Cancer", pt: "Cancro / Câncer", en: "Cancer", es: "Cáncer", de: "Krebs", it: "Cancro", uk: "Рак", ar: "سرطان", sq: "Kancer" },
  { fr: "Infection", pt: "Infeção", en: "Infection", es: "Infección", de: "Infektion", it: "Infezione", uk: "Інфекція", ar: "عدوى", sq: "Infeksion" },
  { fr: "Plaie", pt: "Ferida", en: "Wound", es: "Herida", de: "Wunde", it: "Ferita", uk: "Рана", ar: "جرح", sq: "Plagë" },
  { fr: "Fracture", pt: "Fratura", en: "Fracture", es: "Fractura", de: "Bruch / Fraktur", it: "Frattura", uk: "Перелом", ar: "كسر", sq: "Frakturë" },
  { fr: "AVC", pt: "AVC", en: "Stroke", es: "ACV / Derrame cerebral", de: "Schlaganfall", it: "Ictus", uk: "Інсульт", ar: "سكتة دماغية", sq: "Goditje në tru" },
  { fr: "Démence", pt: "Demência", en: "Dementia", es: "Demencia", de: "Demenz", it: "Demenza", uk: "Деменція", ar: "خرف", sq: "Demencë" },
  { fr: "Alzheimer", pt: "Alzheimer", en: "Alzheimer's", es: "Alzhéimer", de: "Alzheimer", it: "Alzheimer", uk: "Альцгеймер", ar: "الزهايمر", sq: "Alzheimer" },
  { fr: "Parkinson", pt: "Parkinson", en: "Parkinson's", es: "Párkinson", de: "Parkinson", it: "Parkinson", uk: "Паркінсон", ar: "باركنسون", sq: "Parkinson" },
  { fr: "Escarre", pt: "Escara / Úlcera de pressão", en: "Pressure ulcer / Bedsore", es: "Úlcera por presión / Escara", de: "Dekubitus / Druckgeschwür", it: "Piaga da decubito", uk: "Пролежень", ar: "قرحة الفراش", sq: "Plagë nga presioni" },
  { fr: "Oedème", pt: "Edema", en: "Edema / Swelling", es: "Edema / Hinchazón", de: "Ödem / Schwellung", it: "Edema / Gonfiore", uk: "Набряк", ar: "وذمة / تورم", sq: "Edemë / Ënjtje" },

  // Emergency
  { fr: "Urgence !", pt: "Emergência!", en: "Emergency!", es: "¡Emergencia!", de: "Notfall!", it: "Emergenza!", uk: "Надзвичайна ситуація!", ar: "حالة طارئة!", sq: "Emergjencë!" },
  { fr: "Appelez le médecin !", pt: "Chame o médico!", en: "Call the doctor!", es: "¡Llame al médico!", de: "Rufen Sie den Arzt!", it: "Chiami il medico!", uk: "Викличте лікаря!", ar: "اتصل بالطبيب!", sq: "Thirrni mjekun!" },
  { fr: "Appelez une ambulance !", pt: "Chame uma ambulância!", en: "Call an ambulance!", es: "¡Llame una ambulancia!", de: "Rufen Sie einen Krankenwagen!", it: "Chiami un'ambulanza!", uk: "Викличте швидку!", ar: "اتصل بالإسعاف!", sq: "Thirrni ambulancën!" },
  { fr: "Restez calme", pt: "Fique calmo", en: "Stay calm", es: "Mantenga la calma", de: "Bleiben Sie ruhig", it: "Stia calmo", uk: "Залишайтесь спокійним", ar: "ابقَ هادئاً", sq: "Qëndroni i qetë" },
  { fr: "Tout va bien", pt: "Está tudo bem", en: "Everything is fine", es: "Todo está bien", de: "Alles ist gut", it: "Va tutto bene", uk: "Все добре", ar: "كل شيء على ما يرام", sq: "Gjithçka është në rregull" },
  { fr: "Ce n'est pas grave", pt: "Não é grave", en: "It's not serious", es: "No es grave", de: "Es ist nicht schlimm", it: "Non è grave", uk: "Це не серйозно", ar: "ليس خطيراً", sq: "Nuk është serioze" },

  // Daily Care
  { fr: "Avez-vous bien dormi ?", pt: "Dormiu bem?", en: "Did you sleep well?", es: "¿Durmió bien?", de: "Haben Sie gut geschlafen?", it: "Ha dormito bene?", uk: "Ви добре спали?", ar: "هل نمت جيداً؟", sq: "A keni fjetur mirë?" },
  { fr: "Avez-vous faim ?", pt: "Tem fome?", en: "Are you hungry?", es: "¿Tiene hambre?", de: "Haben Sie Hunger?", it: "Ha fame?", uk: "Ви голодні?", ar: "هل أنت جائع؟", sq: "Keni uri?" },
  { fr: "Avez-vous soif ?", pt: "Tem sede?", en: "Are you thirsty?", es: "¿Tiene sed?", de: "Haben Sie Durst?", it: "Ha sete?", uk: "Ви хочете пити?", ar: "هل أنت عطشان؟", sq: "Keni etje?" },
  { fr: "Voulez-vous boire de l'eau ?", pt: "Quer beber água?", en: "Would you like some water?", es: "¿Quiere beber agua?", de: "Möchten Sie Wasser trinken?", it: "Vuole bere dell'acqua?", uk: "Хочете випити води?", ar: "هل تريد شرب الماء؟", sq: "Dëshironi të pini ujë?" },
  { fr: "Voulez-vous manger quelque chose ?", pt: "Quer comer alguma coisa?", en: "Would you like something to eat?", es: "¿Quiere comer algo?", de: "Möchten Sie etwas essen?", it: "Vuole mangiare qualcosa?", uk: "Хочете щось з'їсти?", ar: "هل تريد أن تأكل شيئاً؟", sq: "Dëshironi të hani diçka?" },
  { fr: "Avez-vous besoin d'aller aux toilettes ?", pt: "Precisa de ir à casa de banho?", en: "Do you need to go to the bathroom?", es: "¿Necesita ir al baño?", de: "Müssen Sie zur Toilette?", it: "Ha bisogno di andare in bagno?", uk: "Вам потрібно в туалет?", ar: "هل تحتاج للذهاب إلى الحمام؟", sq: "Keni nevojë të shkoni në banjë?" },
  { fr: "Je reviens tout de suite", pt: "Já volto", en: "I'll be right back", es: "Vuelvo enseguida", de: "Ich bin gleich zurück", it: "Torno subito", uk: "Я зараз повернусь", ar: "سأعود حالاً", sq: "Kthehem menjëherë" },
  { fr: "À tout à l'heure", pt: "Até logo", en: "See you later", es: "Hasta luego", de: "Bis später", it: "A dopo", uk: "До зустрічі", ar: "أراك لاحقاً", sq: "Shihemi më vonë" },
  { fr: "Reposez-vous bien", pt: "Descanse bem", en: "Rest well", es: "Descanse bien", de: "Ruhen Sie sich gut aus", it: "Si riposi bene", uk: "Добре відпочиньте", ar: "استرح جيداً", sq: "Pushoni mirë" },
  { fr: "Prenez soin de vous", pt: "Cuide-se", en: "Take care of yourself", es: "Cuídese", de: "Passen Sie auf sich auf", it: "Si prenda cura di sé", uk: "Бережіть себе", ar: "اعتنِ بنفسك", sq: "Kujdesuni për veten" },
  { fr: "Je suis là pour vous aider", pt: "Estou aqui para o ajudar", en: "I am here to help you", es: "Estoy aquí para ayudarle", de: "Ich bin hier, um Ihnen zu helfen", it: "Sono qui per aiutarla", uk: "Я тут, щоб вам допомогти", ar: "أنا هنا لمساعدتك", sq: "Jam këtu për t'ju ndihmuar" },
  { fr: "N'ayez pas peur", pt: "Não tenha medo", en: "Don't be afraid", es: "No tenga miedo", de: "Haben Sie keine Angst", it: "Non abbia paura", uk: "Не бійтеся", ar: "لا تخف", sq: "Mos kini frikë" },

  // Medical History
  { fr: "Êtes-vous allergique à quelque chose ?", pt: "É alérgico a alguma coisa?", en: "Are you allergic to anything?", es: "¿Es alérgico a algo?", de: "Sind Sie gegen etwas allergisch?", it: "È allergico a qualcosa?", uk: "У вас є алергія на щось?", ar: "هل لديك حساسية من شيء ما؟", sq: "Jeni alergjik ndaj diçkaje?" },
  { fr: "Quels médicaments prenez-vous ?", pt: "Que medicamentos toma?", en: "What medications do you take?", es: "¿Qué medicamentos toma?", de: "Welche Medikamente nehmen Sie?", it: "Quali medicinali prende?", uk: "Які ліки ви приймаєте?", ar: "ما هي الأدوية التي تتناولها؟", sq: "Çfarë ilaçesh merrni?" },
  { fr: "Avez-vous des antécédents médicaux ?", pt: "Tem antecedentes médicos?", en: "Do you have a medical history?", es: "¿Tiene antecedentes médicos?", de: "Haben Sie eine Krankengeschichte?", it: "Ha precedenti medici?", uk: "У вас є історія хвороби?", ar: "هل لديك تاريخ طبي؟", sq: "Keni histori mjekësore?" },
  { fr: "Avez-vous été opéré ?", pt: "Já foi operado?", en: "Have you had surgery?", es: "¿Ha sido operado?", de: "Wurden Sie schon operiert?", it: "È stato operato?", uk: "Вам робили операцію?", ar: "هل أجريت عملية جراحية؟", sq: "Jeni operuar ndonjëherë?" },

  // Rehabilitation
  { fr: "Exercice", pt: "Exercício", en: "Exercise", es: "Ejercicio", de: "Übung", it: "Esercizio", uk: "Вправа", ar: "تمرين", sq: "Ushtrim" },
  { fr: "Kinésithérapie", pt: "Fisioterapia", en: "Physiotherapy", es: "Fisioterapia", de: "Physiotherapie", it: "Fisioterapia", uk: "Фізіотерапія", ar: "علاج طبيعي", sq: "Fizioterapi" },
  { fr: "Marcher", pt: "Andar", en: "Walk", es: "Caminar", de: "Gehen", it: "Camminare", uk: "Ходити", ar: "مشي", sq: "Ecni" },
  { fr: "Doucement", pt: "Devagar", en: "Slowly", es: "Despacio / Lentamente", de: "Langsam", it: "Piano / Lentamente", uk: "Повільно", ar: "ببطء", sq: "Ngadalë" },

  // Nutrition & Hydration
  { fr: "Petit-déjeuner", pt: "Pequeno-almoço", en: "Breakfast", es: "Desayuno", de: "Frühstück", it: "Colazione", uk: "Сніданок", ar: "فطور", sq: "Mëngjes" },
  { fr: "Déjeuner", pt: "Almoço", en: "Lunch", es: "Almuerzo", de: "Mittagessen", it: "Pranzo", uk: "Обід", ar: "غداء", sq: "Drekë" },
  { fr: "Dîner", pt: "Jantar", en: "Dinner", es: "Cena", de: "Abendessen", it: "Cena", uk: "Вечеря", ar: "عشاء", sq: "Darkë" },
  { fr: "Eau", pt: "Água", en: "Water", es: "Agua", de: "Wasser", it: "Acqua", uk: "Вода", ar: "ماء", sq: "Ujë" },
  { fr: "Régime alimentaire", pt: "Dieta alimentar", en: "Diet", es: "Dieta / Régimen", de: "Diät / Ernährung", it: "Dieta", uk: "Дієта", ar: "حمية غذائية", sq: "Dietë" },
  { fr: "Sans sel", pt: "Sem sal", en: "Salt-free", es: "Sin sal", de: "Salzfrei", it: "Senza sale", uk: "Без солі", ar: "بدون ملح", sq: "Pa kripë" },
  { fr: "Sans sucre", pt: "Sem açúcar", en: "Sugar-free", es: "Sin azúcar", de: "Zuckerfrei", it: "Senza zucchero", uk: "Без цукру", ar: "بدون سكر", sq: "Pa sheqer" },

  // Time & Scheduling
  { fr: "Matin", pt: "Manhã", en: "Morning", es: "Mañana", de: "Morgen", it: "Mattina", uk: "Ранок", ar: "صباح", sq: "Mëngjes" },
  { fr: "Après-midi", pt: "Tarde", en: "Afternoon", es: "Tarde", de: "Nachmittag", it: "Pomeriggio", uk: "Після обіду", ar: "بعد الظهر", sq: "Pasdite" },
  { fr: "Soir", pt: "Noite", en: "Evening", es: "Noche", de: "Abend", it: "Sera", uk: "Вечір", ar: "مساء", sq: "Mbrëmje" },
  { fr: "Nuit", pt: "Noite", en: "Night", es: "Noche", de: "Nacht", it: "Notte", uk: "Ніч", ar: "ليل", sq: "Natë" },
  { fr: "Aujourd'hui", pt: "Hoje", en: "Today", es: "Hoy", de: "Heute", it: "Oggi", uk: "Сьогодні", ar: "اليوم", sq: "Sot" },
  { fr: "Demain", pt: "Amanhã", en: "Tomorrow", es: "Mañana", de: "Morgen", it: "Domani", uk: "Завтра", ar: "غداً", sq: "Nesër" },
  { fr: "Hier", pt: "Ontem", en: "Yesterday", es: "Ayer", de: "Gestern", it: "Ieri", uk: "Вчора", ar: "أمس", sq: "Dje" },
  { fr: "Maintenant", pt: "Agora", en: "Now", es: "Ahora", de: "Jetzt", it: "Ora / Adesso", uk: "Зараз", ar: "الآن", sq: "Tani" },
  { fr: "Attendez un moment", pt: "Espere um momento", en: "Wait a moment", es: "Espere un momento", de: "Warten Sie einen Moment", it: "Aspetti un momento", uk: "Зачекайте хвилинку", ar: "انتظر لحظة", sq: "Prisni një moment" },
] as const;

// ── Medical Phrase Templates by Category ─────────────
export const medicalPhraseCategories: Record<string, MedicalEntry[]> = {
  greeting: medicalTerms.filter(t => 
    ['Bonjour', 'Bonjour, comment allez-vous ?', 'Comment vous sentez-vous ?', 'Au revoir', 'Merci', "S'il vous plaît"].includes(t.fr)
  ),
  pain: medicalTerms.filter(t =>
    t.fr.includes('mal') || t.fr.includes('Douleur') || t.fr.includes('douleur')
  ),
  vitals: medicalTerms.filter(t =>
    ['Tension artérielle', 'Température', 'Pouls', 'Saturation en oxygène', 'Glycémie', 'Respiration', 'Poids'].includes(t.fr) ||
    t.fr.startsWith('Je vais prendre')
  ),
  medication: medicalTerms.filter(t =>
    ['Médicament', 'Comprimé', 'Sirop', 'Injection', 'Pommade', 'Ordonnance', 'Posologie', 'Effets secondaires', 'Antibiotique', 'Antidouleur'].includes(t.fr) ||
    t.fr.includes('médicament') || t.fr.includes('Prenez')
  ),
  symptoms: medicalTerms.filter(t =>
    ['Symptômes', 'Fièvre', 'Toux', 'Fatigue', 'Vertige', 'Nausée', 'Vomissement', 'Diarrhée', 'Constipation', 'Allergie', 'Essoufflement', 'Démangeaison'].includes(t.fr)
  ),
  body: medicalTerms.filter(t =>
    ['Tête', 'Cou', 'Épaule', 'Bras', 'Poignet', 'Doigt', 'Poitrine', 'Dos', 'Ventre / Abdomen', 'Jambe', 'Genou', 'Cheville', 'Pied', 'Bouche', 'Gorge', 'Œil / Yeux', 'Oreille', 'Nez', 'Peau', 'Cœur', 'Poumon', 'Foie', 'Rein'].includes(t.fr)
  ),
  procedure: medicalTerms.filter(t =>
    t.fr.startsWith('Je vais') || t.fr.startsWith('Restez') || t.fr.startsWith('Levez') ||
    ['Ouvrez la bouche', 'Inspirez profondément', 'Expirez', 'Toussez', 'Ne bougez pas'].includes(t.fr)
  ),
  conditions: medicalTerms.filter(t =>
    ['Diabète', 'Hypertension', 'Insuffisance cardiaque', 'Asthme', 'Cancer', 'Infection', 'Plaie', 'Fracture', 'AVC', 'Démence', 'Alzheimer', 'Parkinson', 'Escarre', 'Oedème'].includes(t.fr)
  ),
  daily: medicalTerms.filter(t =>
    t.fr.startsWith('Avez-vous') || t.fr.startsWith('Voulez-vous') ||
    ['Reposez-vous bien', 'Prenez soin de vous', 'Je suis là pour vous aider', "N'ayez pas peur", 'Je reviens tout de suite'].includes(t.fr)
  ),
  emergency: medicalTerms.filter(t =>
    t.fr.includes('Urgence') || t.fr.includes('Appelez') || ['Restez calme', 'Tout va bien', "Ce n'est pas grave"].includes(t.fr)
  ),
  history: medicalTerms.filter(t =>
    t.fr.includes('allergique') || t.fr.includes('médicaments prenez') || t.fr.includes('antécédents') || t.fr.includes('opéré')
  ),
};
