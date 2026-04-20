import os

prisma_file = r"c:\Users\Dovan\Downloads\CareFlow\server\prisma\schema.prisma"

models = """
model PDFTemplate {
  id                    String   @id @default(uuid())
  name                  String
  type                  String
  version               String   @default("1.0")
  configuration         String?  // JSON
  isActive              Boolean  @default(true)
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}

model ReimbursementPolicy {
  id                    String   @id @default(uuid())
  name                  String
  description           String?
  categories            String?  // JSON
  reimbursementPercentage Float?
  maxAmountPerMonth     Float?
  processingDays        Int      @default(5)
  requiresManagerApproval Boolean @default(false)
  advanceAllowed        Boolean  @default(false)
}

model WorkSchedule {
  id                    String   @id @default(uuid())
  employeeId            String
  employeeName          String?
  date                  DateTime
  status                String   @default("working")
  shiftType             String   @default("full_day")
  startTime             String?
  endTime               String?
  breakMinutes          Int      @default(0)
  location              String?
  notes                 String?
  isOvertime            Boolean  @default(false)
}
"""

with open(prisma_file, "a", encoding="utf-8") as f:
    f.write("\n" + models + "\n")

print("Appended PDFTemplate, ReimbursementPolicy, WorkSchedule to schema.prisma")
