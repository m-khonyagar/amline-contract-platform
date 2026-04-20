-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "identityId" TEXT,
    "email" TEXT,
    "mobile" TEXT NOT NULL,
    "passwordHash" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kycLevel" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "User_identityId_fkey" FOREIGN KEY ("identityId") REFERENCES "LegalIdentity" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LegalIdentity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nationalId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "fatherName" TEXT,
    "birthDate" DATETIME,
    "mobile" TEXT NOT NULL,
    "alternateMobile" TEXT,
    "address" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "competencyStatus" TEXT NOT NULL DEFAULT 'FULLY_COMPETENT',
    "shahkarVerified" BOOLEAN NOT NULL DEFAULT false,
    "kycLevel" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "LegalEntity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nationalEntityId" TEXT NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "legalName" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "registrationDate" DATETIME,
    "officialAddress" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Contract" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractType" TEXT NOT NULL,
    "contractSubtype" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "title" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT NOT NULL,
    "templateId" TEXT,
    "currentVersion" INTEGER NOT NULL DEFAULT 1,
    "effectiveStartDate" DATETIME,
    "effectiveEndDate" DATETIME,
    "language" TEXT NOT NULL DEFAULT 'FA',
    "trackingCode" TEXT,
    "officeAppointmentDate" DATETIME,
    "requiresTrackingCheck" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "Contract_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ContractVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "pdfUrl" TEXT,
    CONSTRAINT "ContractVersion_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Party" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "sideCode" TEXT NOT NULL,
    "partyType" TEXT NOT NULL,
    "responsibilityType" TEXT NOT NULL DEFAULT 'SEVERAL',
    "sharePercentage" REAL,
    CONSTRAINT "Party_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PartyMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partyId" TEXT NOT NULL,
    "identityId" TEXT,
    "entityId" TEXT,
    "roleInParty" TEXT NOT NULL,
    "signatureRuleMode" TEXT NOT NULL DEFAULT 'ALL',
    "signatureRuleValue" REAL,
    "signatureOrder" INTEGER,
    CONSTRAINT "PartyMember_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "Party" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PartyMember_identityId_fkey" FOREIGN KEY ("identityId") REFERENCES "LegalIdentity" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "PartyMember_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "LegalEntity" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Property" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "propertyType" TEXT NOT NULL,
    "usageType" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "district" TEXT,
    "address" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "totalArea" REAL NOT NULL,
    "usefulArea" REAL,
    "commonArea" REAL,
    "possessionStatus" TEXT NOT NULL,
    "floorNumber" INTEGER,
    "unitNumber" TEXT,
    "hasParking" BOOLEAN NOT NULL DEFAULT false,
    "hasStorage" BOOLEAN NOT NULL DEFAULT false,
    "hasElevator" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    CONSTRAINT "Property_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PropertyDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "ordinaryDocDate" DATETIME,
    "previousSellerName" TEXT,
    "ownershipChainNotes" TEXT,
    "officialDocNumber" TEXT,
    "officialOfficeNumber" TEXT,
    "mainPlaque" TEXT,
    "subPlaque" TEXT,
    "sectionNumber" TEXT,
    "ownerNameOnDocument" TEXT,
    "restrictionType" TEXT,
    CONSTRAINT "PropertyDocument_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ContractFinancial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "totalAmount" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'RIAL',
    "paymentType" TEXT NOT NULL,
    "prepaymentAmount" REAL,
    "prepaymentDate" DATETIME,
    "installmentCount" INTEGER,
    "installments" TEXT,
    "settlementMode" TEXT NOT NULL,
    "penaltyClauseEnabled" BOOLEAN NOT NULL DEFAULT false,
    "penaltyAmountOrFormula" TEXT,
    "rentSubtype" TEXT,
    "depositAmount" REAL,
    "monthlyRentAmount" REAL,
    "rentDueDayOfMonth" INTEGER NOT NULL DEFAULT 1,
    "rentStartDate" DATETIME,
    "rentEndDate" DATETIME,
    "landlordAccountIban" TEXT,
    "lateRentPenalty" REAL,
    "saleSubtype" TEXT,
    "earnestMoneyAmount" REAL,
    "earnestMoneyDate" DATETIME,
    "officeTransferDate" DATETIME,
    "officeNameOrNumber" TEXT,
    "finalSettlementAmount" REAL,
    "propertyDeliveryDate" DATETIME,
    "transferTaxResponsibility" TEXT,
    "municipalityDuesResponsibility" TEXT,
    "priorDebtResponsibility" TEXT,
    CONSTRAINT "ContractFinancial_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SignatureRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "contractVersionId" TEXT NOT NULL,
    "signerMemberId" TEXT NOT NULL,
    "signedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "signatureMethod" TEXT NOT NULL,
    "ip" TEXT,
    "deviceFingerprint" TEXT,
    "otpSessionId" TEXT NOT NULL,
    "shahkarStatus" BOOLEAN NOT NULL DEFAULT false,
    "assistedByUserId" TEXT,
    "registeredBy" TEXT,
    "resultStatus" TEXT NOT NULL DEFAULT 'SUCCESS',
    CONSTRAINT "SignatureRecord_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SignatureRecord_contractVersionId_fkey" FOREIGN KEY ("contractVersionId") REFERENCES "ContractVersion" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SignatureRecord_signerMemberId_fkey" FOREIGN KEY ("signerMemberId") REFERENCES "PartyMember" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SignatureRecord_assistedByUserId_fkey" FOREIGN KEY ("assistedByUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "SignatureRecord_registeredBy_fkey" FOREIGN KEY ("registeredBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Authority" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "principalIdentityId" TEXT,
    "principalEntityId" TEXT,
    "representativeIdentityId" TEXT NOT NULL,
    "authorityType" TEXT NOT NULL,
    "documentNumber" TEXT NOT NULL,
    "issuedBy" TEXT NOT NULL,
    "issuedAt" DATETIME NOT NULL,
    "expiresAt" DATETIME,
    "scope" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "documentUrl" TEXT,
    CONSTRAINT "Authority_principalIdentityId_fkey" FOREIGN KEY ("principalIdentityId") REFERENCES "LegalIdentity" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Authority_principalEntityId_fkey" FOREIGN KEY ("principalEntityId") REFERENCES "LegalEntity" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Authority_representativeIdentityId_fkey" FOREIGN KEY ("representativeIdentityId") REFERENCES "PartyMember" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Authority_representativeIdentityId_fkey" FOREIGN KEY ("representativeIdentityId") REFERENCES "LegalIdentity" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChequeRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "partyMemberId" TEXT NOT NULL,
    "sayadId" TEXT,
    "chequeNumber" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "dueDate" DATETIME NOT NULL,
    "issuanceDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "bouncedReason" TEXT,
    "bounceCount" INTEGER NOT NULL DEFAULT 0,
    "chequeType" TEXT NOT NULL,
    "chequePurpose" TEXT NOT NULL,
    CONSTRAINT "ChequeRecord_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CommissionRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "totalAmount" REAL NOT NULL,
    "vatPercent" REAL NOT NULL DEFAULT 9,
    "vatAmount" REAL NOT NULL,
    "totalWithVat" REAL NOT NULL,
    "sideShares" TEXT NOT NULL,
    "memberShares" TEXT NOT NULL,
    "discountCode" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    CONSTRAINT "CommissionRecord_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "relatedEntityType" TEXT,
    "relatedEntityId" TEXT,
    "amount" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'RIAL',
    "gateway" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "externalRef" TEXT,
    "paidByUserId" TEXT,
    "paidAt" DATETIME,
    "receiptDocumentUrl" TEXT,
    CONSTRAINT "PaymentTransaction_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TrackingCodeRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "serviceType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "code" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    CONSTRAINT "TrackingCodeRequest_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LegalAction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "actionType" TEXT NOT NULL,
    "draftVersionId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "initiatedBy" TEXT NOT NULL,
    "approvedBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LegalAction_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Dispute" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "disputeType" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "claimantId" TEXT NOT NULL,
    "respondentId" TEXT NOT NULL,
    "freezeRules" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "resolution" TEXT,
    "openedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" DATETIME,
    CONSTRAINT "Dispute_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ConditionalRequirement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT NOT NULL,
    "conditionType" TEXT NOT NULL,
    "conditionTiming" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "expectedSatisfactionDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "evidenceDocumentIds" TEXT NOT NULL,
    "externalCallbackUrl" TEXT,
    "conditionTimeoutAction" TEXT,
    CONSTRAINT "ConditionalRequirement_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ContractTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractType" TEXT NOT NULL,
    "clausesJson" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Lead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "name" TEXT,
    "mobile" TEXT NOT NULL,
    "inquiryType" TEXT NOT NULL,
    "province" TEXT,
    "city" TEXT,
    "budgetRange" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Lead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" DATETIME,
    CONSTRAINT "SupportTicket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contractId" TEXT,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "oldState" TEXT,
    "newState" TEXT,
    "ip" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "OtpSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mobile" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" DATETIME NOT NULL,
    "usedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "User_identityId_key" ON "User"("identityId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_mobile_key" ON "User"("mobile");

-- CreateIndex
CREATE UNIQUE INDEX "LegalIdentity_nationalId_key" ON "LegalIdentity"("nationalId");

-- CreateIndex
CREATE UNIQUE INDEX "LegalEntity_nationalEntityId_key" ON "LegalEntity"("nationalEntityId");

-- CreateIndex
CREATE UNIQUE INDEX "Contract_trackingCode_key" ON "Contract"("trackingCode");

-- CreateIndex
CREATE UNIQUE INDEX "Property_contractId_key" ON "Property"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "PropertyDocument_contractId_key" ON "PropertyDocument"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "ContractFinancial_contractId_key" ON "ContractFinancial"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "TrackingCodeRequest_contractId_key" ON "TrackingCodeRequest"("contractId");
