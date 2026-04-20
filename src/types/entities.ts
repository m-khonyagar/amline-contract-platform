import type { ContractStatus, ContractType, RentSubtype, SaleSubtype, PartyType, ResponsibilityType, PartyRole, SignatureMethod, KYCLevel, Currency, PaymentType, SettlementMode, PropertyType, DocumentType } from './contract';

export interface UserAccount {
  id: string;
  primaryNationalId: string;
  createdAt: Date;
  kycLevel: KYCLevel;
}

export interface UserMobile {
  id: string;
  userAccountId: string;
  mobile: string;
  isVerified: boolean;
}

export interface LegalIdentity {
  id: string;
  nationalId: string;
  firstName: string;
  lastName: string;
  fatherName?: string;
  birthDate?: Date;
  mobile: string;
  alternateMobile?: string;
  address: string;
  postalCode: string;
  province: string;
  city: string;
  competencyStatus: 'COMPETENT' | 'LIMITED' | 'INCOMPETENT';
  shahkarVerified: boolean;
  kycLevel: KYCLevel;
}

export interface LegalEntity {
  id: string;
  nationalEntityId: string;
  registrationNumber: string;
  legalName: string;
  entityType: string;
  registrationDate?: Date;
  officialAddress: string;
  postalCode: string;
  status: 'ACTIVE' | 'INACTIVE' | 'LIQUIDATING' | 'LIQUIDATED';
}

export interface Property {
  id: string;
  contractId: string;
  propertyType: PropertyType;
  usageType: string;
  province: string;
  city: string;
  district?: string;
  address: string;
  postalCode: string;
  totalArea: number;
  usefulArea?: number;
  commonArea?: number;
  possessionStatus: string;
  occupancyStatus?: string;
  vacateStatus?: string;
  utilities: {
    water: boolean;
    electricity: boolean;
    gas: boolean;
  };
  description?: string;
  floorNumber?: number;
  unitNumber?: number;
  roomCount?: number;
  hasParking?: boolean;
  parkingCount?: number;
  hasStorage?: boolean;
  hasElevator?: boolean;
  balconyArea?: number;
  direction?: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  buildYear?: number;
  heatingType?: string;
  coolingType?: string;
  landUsageType?: string;
  frontage?: number;
  commercialType?: string;
}

export interface PropertyDocument {
  id: string;
  contractId: string;
  documentType: DocumentType;
  ordinaryDocDate?: Date;
  previousSellerName?: string;
  previousSellerNationalId?: string;
  previousSellerMobile?: string;
  ownershipChainNotes?: string;
  officialDocNumber?: string;
  officialOfficeNumber?: string;
  mainPlaque?: string;
  subPlaque?: string;
  sectionNumber?: string;
  ownerNameOnDocument?: string;
  restrictionType?: string;
}

export interface Contract {
  id: string;
  contractType: ContractType;
  contractSubtype?: RentSubtype | SaleSubtype;
  status: ContractStatus;
  title?: string;
  createdAt: Date;
  createdBy: string;
  templateId?: string;
  currentVersion: number;
  effectiveStartDate?: Date;
  effectiveEndDate?: Date;
  language: 'FA' | 'EN';
}

export interface Party {
  id: string;
  contractId: string;
  sideCode: string;
  partyType: PartyType;
  responsibilityType: ResponsibilityType;
  ownershipShare?: number;
  paymentShare?: number;
  liabilityShare?: number;
  benefitShare?: number;
}

export interface PartyMember {
  id: string;
  partyId: string;
  memberSubjectType: 'INDIVIDUAL' | 'LEGAL_ENTITY';
  memberSubjectId: string;
  roleInParty: PartyRole;
  signatureRuleMode: 'AND' | 'OR' | 'ORDERED';
  signatureOrder?: number;
  isPrimaryContact: boolean;
  isPayer: boolean;
  isReceiver: boolean;
}

export interface Authority {
  id: string;
  principalSubjectType: 'INDIVIDUAL' | 'LEGAL_ENTITY';
  principalSubjectId: string;
  representativeIdentityId: string;
  authorityType: string;
  documentNumber: string;
  issuedBy: string;
  issuedAt: Date;
  expiresAt?: Date;
  scope: string[];
  status: 'PENDING' | 'VERIFIED' | 'EXPIRED' | 'SUSPENDED' | 'REVOKED';
  documentId?: string;
}

export interface ContractFinancial {
  id: string;
  contractId: string;
  totalAmount: number;
  currency: Currency;
  canonicalAmountRial: number;
  paymentType: PaymentType;
  prepaymentAmount?: number;
  prepaymentDate?: Date;
  settlementMode: SettlementMode;
  penaltyClauseEnabled: boolean;
  penaltyAmountOrFormula?: string;
}

export interface RentTerms {
  contractId: string;
  rentSubtype: string;
  depositAmount: number;
  monthlyRentAmount: number;
  rentDueDayOfMonth: number;
  rentStartDate: Date;
  rentEndDate: Date;
  landlordAccountIban?: string;
  lateRentPenalty?: number;
  monthlyChargeAmount?: number;
  utilitiesResponsibility: Record<string, string>;
}

export interface SaleTerms {
  contractId: string;
  saleSubtype: string;
  earnestMoneyAmount?: number;
  earnestMoneyDate?: Date;
  officeTransferDate?: Date;
  officeNameOrNumber?: string;
  finalSettlementAmount?: number;
  propertyDeliveryDate?: Date;
  transferTaxResponsibility: string;
  municipalityDuesResponsibility: string;
  priorDebtResponsibility: string;
}

export interface InstallmentPlan {
  id: string;
  contractId: string;
  installmentCount: number;
  totalInstallmentAmount: number;
}

export interface InstallmentItem {
  id: string;
  installmentPlanId: string;
  installmentNumber: number;
  dueDate: Date;
  amount: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  paidAt?: Date;
  paymentReference?: string;
  penaltyAmount?: number;
}

export interface SignatureSession {
  id: string;
  contractVersionId: string;
  signerMemberId: string;
  signingMethod: SignatureMethod;
  otpSessionId?: string;
  mobile: string;
  nationalId: string;
  shahkarStatus: 'PENDING' | 'VERIFIED' | 'FAILED';
  assistedFlag: boolean;
  registeredBy?: string;
  authorityRef?: string;
  signedAt?: Date;
  ip?: string;
  userAgent?: string;
  deviceFingerprint?: string;
  resultStatus: 'PENDING' | 'SUCCESS' | 'FAILED';
}

export interface SignatureRecord {
  id: string;
  contractVersionId: string;
  signerMemberId: string;
  signingMethod: SignatureMethod;
  otpSessionId?: string;
  mobile: string;
  nationalId: string;
  shahkarStatus: 'PENDING' | 'VERIFIED' | 'FAILED';
  assistedFlag: boolean;
  registeredBy?: string;
  authorityRef?: string;
  signedAt: Date;
  ip: string;
  userAgent: string;
  deviceFingerprint: string;
  resultStatus: 'SUCCESS' | 'FAILED';
}

export interface CommissionRecord {
  id: string;
  contractId: string;
  totalAmount: number;
  vatPercent: number;
  vatAmount: number;
  totalWithVat: number;
  sideShares: Record<string, number>;
  memberShares: Record<string, number>;
  discountCode?: string;
  status: 'PENDING' | 'PAID' | 'REFUNDED';
}

export interface PaymentTransaction {
  id: string;
  contractId: string;
  relatedEntityType: string;
  relatedEntityId: string;
  amount: number;
  currency: Currency;
  gateway?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  externalRef?: string;
  paidByMemberId?: string;
  paidAt?: Date;
  receiptDocumentId?: string;
}

export interface TrackingCodeRequest {
  id: string;
  contractId: string;
  serviceType: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';
  code?: string;
  retryCount: number;
  lastError?: string;
}

export interface LegalAction {
  id: string;
  contractId: string;
  actionType: string;
  draftVersionId?: string;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  initiatedBy: string;
  approvedBy?: string;
  createdAt: Date;
}

export interface Dispute {
  id: string;
  contractId: string;
  disputeType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  claimantId: string;
  respondentId: string;
  freezeRules: Record<string, unknown>;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'CLOSED';
  resolution?: string;
  openedAt: Date;
  resolvedAt?: Date;
}

export interface ChequeRecord {
  id: string;
  contractId: string;
  partyMemberId: string;
  beneficiaryPartyMemberId: string;
  sayadId?: string;
  chequeNumber: string;
  bankName: string;
  accountNumber: string;
  amount: number;
  dueDate: Date;
  issuanceDate: Date;
  status: 'ACTIVE' | 'BOUNCED' | 'CLEARED' | 'CANCELLED';
  bouncedReason?: string;
  bounceCount: number;
  chequeType: string;
  chequePurpose: string;
}

export interface ConditionalRequirement {
  id: string;
  contractId: string;
  conditionType: string;
  conditionTiming: string;
  description: string;
  expectedSatisfactionDate?: Date;
  status: 'PENDING' | 'SATISFIED' | 'FAILED' | 'WAIVED';
  evidenceDocumentIds: string[];
  externalCallbackUrl?: string;
  conditionTimeoutAction?: string;
  dependsOnConditionId?: string;
  sideId?: string;
  partyMemberId?: string;
}