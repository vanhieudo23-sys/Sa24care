const fs = require('fs');
const path = require('path');

const prismaFile = path.join(__dirname, 'schema.prisma');

const models = `
model PrestationOPAS {
  id                    String   @id @default(uuid())
  code                  String
  intitule              String
  typeLamalCategorie    String   // A, B, C, N
  quantiteParPeriode    Float?
  typePeriode           String?  // jour, semaine, mois
  dureeMinutesEstimee   Int?
  remarques             String?
}

model PrestationOPASTemplate {
  id                    String   @id @default(uuid())
  name                  String
  description           String?
  prestationOpasId      String
  codePrestation        String
  intitulePrestation    String
  typeLamalCategorie    String
  quantiteParPeriode    Float?
  typePeriode           String?
  dureeMinutesEstimee   Int?
}

model RecurringPrestationTemplate {
  id                    String   @id @default(uuid())
  templateName          String
  employeeId            String
  employeeName          String?
  patientId             String
  patientName           String?
  prestationType        String
  startTime             String?
  endTime               String?
  durationMinutes       Int?
  notes                 String?
  requiredSkills        String?  // JSON
  recurrenceType        String   // weekly, monthly
  recurrenceDaysOfWeek  String?  // JSON [1,3,5]
  recurrenceDayOfMonth  Int?
  recurrenceStartDate   DateTime?
  recurrenceEndDate     DateTime?
  confidenceScore       Float    @default(1.0)
  sourceMonth           String?
  occurrencesFound      Int?
}

model PlanOPASPatient {
  id                    String   @id @default(uuid())
  patientId             String
  patient               Patient  @relation("PatientPlanOPAS", fields: [patientId], references: [id])
  dateDebut             DateTime
  dateFin               DateTime
  prescripteurId        String?
  prescripteurNom       String?
  status                String   @default("brouillon") // brouillon, actif, termine, annule
  documentUrl           String?
  prestations           String?  // JSON
}

model PlanNettoyage {
  id                    String   @id @default(uuid())
  patientId             String
  patient               Patient  @relation("PatientPlanNettoyage", fields: [patientId], references: [id])
  frequence             String   // quotidienne, hebdomadaire, bi_mensuelle, mensuelle
  jours                 String?  // JSON
  taches                String?  // JSON
  produitsFournisPar    String   @default("patient") // patient, spitex
  notes                 String?
}

model PersonalDataForm {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  dateSubmitted         DateTime @default(now())
  status                String   @default("submitted") // submitted, reviewed, validated
  personalInfo          String?  // JSON
  contactInfo           String?  // JSON
  bankInfo              String?  // JSON
  emergencyContact      String?  // JSON
  ahvNumber             String?
  civilStatus           String?
  childrenCount         Int      @default(0)
  documents             String?  // JSON
}

model PolicyAcknowledgement {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  policyId              String
  policyName            String
  version               String
  acknowledgedAt        DateTime @default(now())
  signatureType         String   @default("digital") // digital, written
  ipAddress             String?
}

model Role {
  id                    String   @id @default(uuid())
  name                  String   @unique
  description           String?
  permissions           String?  // JSON
}

model SalarySlip {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  periodMonth           String
  periodStart           DateTime
  periodEnd             DateTime
  salaryBase            Float
  hoursWorked           Float
  grossSalary           Float
  deductions            String?  // JSON
  allowances            String?  // JSON
  netSalary             Float
  status                String   @default("draft") // draft, generated, sent, paid
  pdfUrl                String?
  sentDate              DateTime?
  paymentDate           DateTime?
}

model PatientMessage {
  id                    String   @id @default(uuid())
  patientId             String
  senderId              String
  senderType            String   // patient, employee, system
  content               String
  isRead                Boolean  @default(false)
  readAt                DateTime?
  createdAt             DateTime @default(now())
}

model PatientNotification {
  id                    String   @id @default(uuid())
  patientId             String
  title                 String
  message               String
  type                  String
  actionUrl             String?
  isRead                Boolean  @default(false)
  createdAt             DateTime @default(now())
}

model PatientNotificationPreference {
  id                    String   @id @default(uuid())
  patientId             String   @unique
  email                 Boolean  @default(true)
  sms                   Boolean  @default(false)
  push                  Boolean  @default(true)
  types                 String?  // JSON
}

model PatientPortalToken {
  id                    String   @id @default(uuid())
  patientId             String
  token                 String   @unique
  expiresAt             DateTime
  isUsed                Boolean  @default(false)
  createdAt             DateTime @default(now())
}

model PharmacyMessage {
  id                    String   @id @default(uuid())
  pharmacyEmail         String
  subject               String
  content               String
  patientId             String?
  status                String   @default("sent")
  createdAt             DateTime @default(now())
}

model ScheduledMessage {
  id                    String   @id @default(uuid())
  senderId              String
  senderName            String?
  recipientId           String?
  groupId               String?
  content               String
  scheduledDate         DateTime
  sendCondition         String   @default("at_time")
  status                String   @default("pending") // pending, sent, cancelled, failed
  createdAt             DateTime @default(now())
}

model SecureDocument {
  id                    String   @id @default(uuid())
  title                 String
  description           String?
  fileUrl               String
  fileType              String
  fileSize              Float
  category              String
  patientId             String?
  uploadedBy            String
  confidentialityLevel  String   @default("normal") // normal, strict, confidential
  allowedRoles          String?  // JSON
  allowedUsers          String?  // JSON
  createdAt             DateTime @default(now())
}

model PrestationAuditLog {
  id                    String   @id @default(uuid())
  prestationId          String
  modifiedBy            String
  modifiedByName        String?
  modificationType      String   // create, update, cancel, status_change
  previousData          String?  // JSON
  newData               String?  // JSON
  reason                String?
  createdAt             DateTime @default(now())
}

model PrestationConflict {
  id                    String   @id @default(uuid())
  prestationId          String
  conflictType          String   // employee_overlap, patient_overlap, off_hours, skill_missing
  description           String
  severity              String   @default("medium") // low, medium, high, critical
  conflictingPrestationId String?
  isResolved            Boolean  @default(false)
  resolvedBy            String?
  resolvedAt            DateTime?
  resolutionNotes       String?
  createdAt             DateTime @default(now())
}

model ReminderConfig {
  id                    String   @id @default(uuid())
  reminderType          String   @default("prestation") // prestation, task, medication
  minutesBefore         Int
  enabled               Boolean  @default(true)
  sendInApp             Boolean  @default(true)
  sendEmail             Boolean  @default(false)
  priority              String   @default("normal")
}

model Restock {
  id                    String   @id @default(uuid())
  stockId               String
  stockName             String?
  quantityAdded         Float
  quantityBefore        Float
  quantityAfter         Float
  cost                  Float?
  supplier              String?
  orderDate             DateTime?
  receivedDate          DateTime?
  receivedBy            String?
  notes                 String?
  createdAt             DateTime @default(now())
}

model Permission {
  id                    String   @id @default(uuid())
  name                  String   @unique
  description           String?
  resource              String
  action                String
}

model SocialDeclaration {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  declarationType       String
  recipient             String
  recipientReference    String?
  declarationDate       DateTime
  effectiveDate         DateTime?
  status                String   @default("a_faire")
  priority              String   @default("normale")
  data                  String?  // JSON
  documentUrl           String?
  confirmationReference String?
  confirmationDate      DateTime?
  submittedById         String?
  notes                 String?
  rejectionReason       String?
  amountChf             Float?
  createdAt             DateTime @default(now())
}

model StatistiqueOFS {
  id                    String   @id @default(uuid())
  annee                 Int
  periode               String
  nombreClientsActifs   Int?
  nombreNouveauxClients Int?
  nombreInterventions   Int?
  totalMinA             Float?
  totalMinB             Float?
  totalMinC             Float?
  soinsLamalTotalChf    Float?
  aideMenagereTotalChf  Float?
  participationChf      Float?
  subventionChf         Float?
  donneesGroupesAge     String?  // JSON
  notes                 String?
  createdAt             DateTime @default(now())
}

model Stock {
  id                    String   @id @default(uuid())
  name                  String
  limaCode              String?
  limaDescription       String?
  category              String   @default("consommable_soin")
  isLima                Boolean  @default(false)
  currentQuantity       Float    @default(0)
  unit                  String
  minimumThreshold      Float
  alertThreshold        Float?
  reorderQuantity       Float?
  unitCost              Float?
  limaTariff            Float?
  supplier              String?
  supplierContact       String?
  supplierRef           String?
  location              String?
  expiryDate            DateTime?
  batchNumber           String?
  status                String   @default("in_stock")
  lastRestockDate       DateTime?
  alertSent             Boolean  @default(false)
  alertSentDate         DateTime?
  notes                 String?
  imageUrl              String?
}

model StockMovement {
  id                    String   @id @default(uuid())
  stockId               String
  stockName             String?
  movementType          String
  quantity              Float
  quantityBefore        Float?
  quantityAfter         Float?
  reason                String?
  patientId             String?
  patientName           String?
  employeeId            String?
  employeeName          String?
  unitCost              Float?
  totalCost             Float?
  supplier              String?
  orderRef              String?
  date                  DateTime
  notes                 String?
}

model Supplier {
  id                    String   @id @default(uuid())
  name                  String
  type                  String   @default("supplier")
  category              String   @default("autre")
  address               String?
  postalCode            String?
  city                  String?
  country               String   @default("Suisse")
  phone                 String?
  email                 String?
  website               String?
  iban                  String?
  bic                   String?
  tvaNumber             String?
  paymentTermsDays      Int      @default(30)
  defaultAccount        String?
  creditLimit           Float?
  balanceDue            Float    @default(0)
  notes                 String?
  isActive              Boolean  @default(true)
}

model SupplyOrder {
  id                    String   @id @default(uuid())
  patientId             String
  patientName           String?
  orderDate             DateTime @default(now())
  deliveryDateRequested DateTime
  orderedByEmployeeId   String
  orderedByEmployeeName String?
  status                String   @default("draft")
  pharmacyEmail         String   @default("soins@sa24.ch")
  pharmacyEmailSentDate DateTime?
  receptionDate         DateTime?
  receptionNotes        String?
  receivedByEmployeeId  String?
  receivedByEmployeeName String?
  pharmacyResponse      String?
  notes                 String?
  aiReformulatedNotes   String?
  documentsUrls         String?  // JSON
}

model SupplyOrderItem {
  id                    String   @id @default(uuid())
  supplyOrderId         String
  productName           String
  productType           String
  quantity              Float
  unit                  String
  comments              String?
}

model Tariff {
  id                    String   @id @default(uuid())
  name                  String
  code                  String
  type                  String
  category              String
  value                 Float
  description           String?
  isActive              Boolean  @default(true)
  effectiveDate         DateTime?
  endDate               DateTime?
}

model Task {
  id                    String   @id @default(uuid())
  title                 String
  description           String?
  assignedTo            String
  assignedToName        String?
  patientId             String?
  patientName           String?
  dueDate               DateTime?
  priority              String   @default("medium")
  status                String   @default("pending")
  type                  String   @default("other")
  requiredSkills        String?  // JSON
  notes                 String?  // JSON
  completedDate         DateTime?
  progressPercentage    Float    @default(0)
  createdAt             DateTime @default(now())
}

model TeamEvent {
  id                    String   @id @default(uuid())
  title                 String
  description           String?
  eventType             String
  startDate             DateTime
  endDate               DateTime
  patientId             String?
  patientName           String?
  organizerId           String
  organizerName         String?
  participants          String?  // JSON
  location              String?
  isVirtual             Boolean  @default(false)
  meetingLink           String?
  documents             String?  // JSON
  notes                 String?
  reminderSent          Boolean  @default(false)
  status                String   @default("scheduled")
  createdAt             DateTime @default(now())
}

model TeleConsultation {
  id                    String   @id @default(uuid())
  patientId             String
  patientName           String?
  employeeId            String
  employeeName          String?
  scheduledDate         DateTime
  startedAt             DateTime?
  endedAt               DateTime?
  durationMinutes       Float?
  status                String   @default("scheduled")
  meetingRoomId         String?
  patientJoined         Boolean  @default(false)
  employeeJoined        Boolean  @default(false)
  consultationNotes     String?
  summary               String?
  recommendations       String?
  followUpNeeded        Boolean  @default(false)
  nextConsultationDate  DateTime?
  attachments           String?  // JSON
  reason                String?
  patientNotified       Boolean  @default(false)
}

model TourGuide {
  id                    String   @id @default(uuid())
  pageName              String
  title                 String
  description           String?
  steps                 String?  // JSON
  targetRoles           String?  // JSON
  isActive              Boolean  @default(true)
  priority              Int      @default(0)
}

model TrainingCatalog {
  id                    String   @id @default(uuid())
  title                 String
  description           String?
  category              String
  trainingType          String
  provider              String?
  durationHours         Float?
  costChf               Float?
  location              String?
  maxParticipants       Int?
  certificateProvided   Boolean  @default(false)
  certificateValidity   Int?
  targetRoles           String?  // JSON
  isMandatory           Boolean  @default(false)
  isActive              Boolean  @default(true)
  nextSessionDate       DateTime?
  tags                  String?  // JSON
  objectives            String?
  prerequisites         String?
}

model TrainingRequest {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  catalogId             String?
  trainingTitle         String
  category              String?
  provider              String?
  desiredDate           DateTime?
  durationHours         Float?
  costChf               Float?
  justification         String?
  status                String   @default("soumise")
  priority              String   @default("normale")
  adminNotes            String?
  reviewedBy            String?
  reviewedDate          DateTime?
  approvedCostChf       Float?
  linkedTrainingId      String?
  budgetYear            Int?
}

model TravelTracking {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  prestationId          String?
  patientId             String?
  patientName           String?
  status                String   @default("active")
  startTime             DateTime
  endTime               DateTime?
  durationMinutes       Float?
  distanceKm            Float?
  startLatitude         Float?
  startLongitude        Float?
  endLatitude           Float?
  endLongitude          Float?
  routePolyline         String?
  gpsPoints             String?  // JSON
  notes                 String?
}

model UrgentAlert {
  id                    String   @id @default(uuid())
  alertType             String
  title                 String
  description           String
  severity              String   @default("haute")
  triggeredBy           String
  triggeredByName       String?
  patientId             String?
  patientName           String?
  prestationId          String?
  observationId         String?
  recipients            String?  // JSON
  status                String   @default("active")
  acknowledgements      String?  // JSON
  actionTaken           String?
  resolvedBy            String?
  resolvedByName        String?
  resolvedAt            DateTime?
  attachments           String?  // JSON
  createdAt             DateTime @default(now())
}

model VerificationCode {
  id                    String   @id @default(uuid())
  employeeId            String
  type                  String
  employeePhone         String?
  employeeEmail         String?
  code                  String
  expiresAt             DateTime
  attempts              Int      @default(0)
  isUsed                Boolean  @default(false)
  usedAt                DateTime?
}

model VitalAlert {
  id                    String   @id @default(uuid())
  patientId             String
  patientName           String?
  vitalSignId           String?
  vitalType             String
  measuredValue         Float
  thresholdMin          Float?
  thresholdMax          Float?
  unit                  String?
  alertType             String
  alertReason           String?
  recordedBy            String?
  recordedByName        String?
  notifiedAdmins        String?  // JSON
  notifiedEmployees     String?  // JSON
  status                String   @default("new")
  acknowledgedBy        String?
  acknowledgedByName    String?
  acknowledgedAt        DateTime?
  notes                 String?
  createdAt             DateTime @default(now())
}

model VitalThreshold {
  id                    String   @id @default(uuid())
  patientId             String
  patientName           String?
  vitalType             String
  thresholdMin          Float
  thresholdMax          Float
  unit                  String
  alertEnabled          Boolean  @default(true)
  alertType             String   @default("warning")
  notifyAdmin           Boolean  @default(true)
  notifyAssigned        Boolean  @default(false)
  createdBy             String?
  createdByName         String?
}

model WoundCare {
  id                    String   @id @default(uuid())
  patientId             String
  patientName           String?
  careBy                String
  careByName            String?
  date                  DateTime
  woundLocation         String
  woundType             String?
  size                  String?
  appearance            String?
  exudate               String?
  signsInfection        String?
  painLevel             Float?
  treatmentsApplied     String?  // JSON
  photos                String?  // JSON
  protocol              String?
  protocolDocumentUrl   String?
  nextCareDate          DateTime?
  notes                 String?
}
`;

fs.appendFileSync(prismaFile, "\\n" + models + "\\n");
console.log("Appended remaining models successfully!");
