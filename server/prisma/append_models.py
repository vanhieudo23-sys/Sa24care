import os

prisma_file = r"c:\Users\Dovan\Downloads\CareFlow\server\prisma\schema.prisma"

models = """
model Prestation {
  id                    String   @id @default(uuid())
  patientId             String
  patient               Patient  @relation("PatientPrestations", fields: [patientId], references: [id])
  employeeId            String
  employee              Staff    @relation("EmployeePrestations", fields: [employeeId], references: [id])
  type                  String
  status                String   @default("planned") // planned, in_progress, completed, cancelled
  date                  DateTime
  startTime             String?
  endTime               String?
  durationMinutes       Int?
  plannedDurationMinutes Int?
  notes                 String?
  cancellationReason    String?
  cancelledDate         DateTime?
  requiredSkills        String?  // JSON array
  
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}

model SecureMail {
  id                    String   @id @default(uuid())
  senderId              String
  senderName            String
  senderEmail           String
  recipientEmail        String
  recipientName         String
  recipientType         String   @default("autre")
  subject               String
  body                  String
  attachments           String?  // JSON array
  accessCode            String?
  accessToken           String?
  expiresAt             DateTime?
  isRead                Boolean  @default(false)
  readAt                DateTime?
  readCount             Int      @default(0)
  status                String   @default("sent")
  confidentialityLevel  String   @default("normal")
  
  createdAt             DateTime @default(now())
}

model Transaction {
  id                    String   @id @default(uuid())
  date                  DateTime
  description           String
  amountHt              Float?
  vatRate               Float    @default(0)
  vatAmount             Float    @default(0)
  amountTtc             Float
  type                  String   // income, expense, salary, transfer
  segment               String   @default("commun")
  category              String
  accountNumber         String?
  accountName           String?
  paymentMethod         String   @default("bank_transfer")
  reference             String?
  supplierName          String?
  financialContactId    String?
  financialContactName  String?
  patientId             String?
  patientName           String?
  invoiceId             String?
  invoiceNumber         String?
  employeeId            String?
  employeeName          String?
  periodMonth           String?
  isReconciled          Boolean  @default(false)
  reconciliationDate    DateTime?
  attachmentUrl         String?
  source                String   @default("manual")
  ocrRawText            String?
  notes                 String?
  status                String   @default("validated")
  approvalStatus        String?
  reviewerEmail         String?
  reviewerName          String?
  approvedBy            String?
  approvedAt            DateTime?
  rejectionReason       String?
  workflowSentAt        DateTime?
  bankReconciled        Boolean  @default(false)
  bankReference         String?
  bankDescription       String?
  supplierIban          String?
  supplierAddress       String?
  documentUrl           String?

  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}

// Nous ajouterons le reste des 60 modèles via d'autres blocs si besoin.
"""

with open(prisma_file, "a", encoding="utf-8") as f:
    f.write("\n" + models + "\n")

print("Successfully appended initial set of massive models to schema.prisma!")
