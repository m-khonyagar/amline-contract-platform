export type ContractStatus =
  | 'DRAFT'
  | 'AWAITING_COUNTERPARTY'
  | 'AWAITING_COUNTERPARTY_FIX'
  | 'AWAITING_SIGNATURES'
  | 'PARTIALLY_SIGNED'
  | 'AWAITING_PAYMENTS'
  | 'COMMISSION_PENDING'
  | 'UNDER_REVIEW'
  | 'AWAITING_FIX'
  | 'AWAITING_TRACKING'
  | 'OPS_FOLLOWUP'
  | 'WAITING_FOR_THIRD_PARTY'
  | 'PENDING_CONDITION'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'RENEWAL_PENDING'
  | 'AMENDMENT_PENDING'
  | 'CORRECTION_PENDING'
  | 'CANCELLATION_PENDING'
  | 'MUTUALLY_CANCELLED'
  | 'TERMINATED'
  | 'DISPUTE_OPEN'
  | 'RESOLVED'
  | 'SUSPENDED'
  | 'INVALIDATED'
  | 'AWAITING_LEGAL_HOLD'
  | 'ARCHIVED';

export type ContractType =
  | 'RENT'
  | 'SALE'
  | 'PRE_SALE'
  | 'PRE_PURCHASE'
  | 'PARTNERSHIP_CONSTRUCTION'
  | 'ASSIGNMENT'
  | 'GENERAL_PROPERTY_AGREEMENT'
  | 'LEASE_TO_OWN'
  | 'PARTITION'
  | 'SETTLEMENT';

export type RentSubtype =
  | 'FULL_DEPOSIT'
  | 'DEPOSIT_AND_RENT'
  | 'RENT_ONLY'
  | 'CORPORATE_RENT'
  | 'SHARED_TENANCY'
  | 'SHORT_TERM_RENT'
  | 'RENEWAL_RENT';

export type SaleSubtype =
  | 'CASH_SALE'
  | 'INSTALLMENT_SALE'
  | 'DOWNPAYMENT_SALE'
  | 'STAGED_SALE'
  | 'OFFICE_TRANSFER_SALE'
  | 'SHARE_SALE'
  | 'INHERITANCE_SALE'
  | 'PROXY_SALE';

export type PartyType =
  | 'INDIVIDUAL'
  | 'LEGAL_ENTITY'
  | 'JOINT_INDIVIDUALS'
  | 'JOINT_LEGAL_ENTITIES'
  | 'MIXED_PARTY';

export type ResponsibilityType = 'SEVERAL' | 'JOINT' | 'JOINT_AND_SEVERAL' | 'CUSTOM';

export type PartyRole =
  | 'LANDLORD'
  | 'TENANT'
  | 'SELLER'
  | 'BUYER'
  | 'OWNER'
  | 'BUILDER'
  | 'PARTNER'
  | 'GUARANTOR'
  | 'WITNESS'
  | 'TRANSFEROR'
  | 'TRANSFEREE';

export type SignatureMethod = 'SELF' | 'ASSISTED' | 'REPRESENTATIVE';

export type KYCLevel = 1 | 2 | 3 | 4;

export type Currency = 'RIAL' | 'TOMAN';

export type PaymentType =
  | 'CASH'
  | 'CHEQUE'
  | 'INSTALLMENT'
  | 'MIXED';

export type SettlementMode =
  | 'IMMEDIATE'
  | 'CHEQUE'
  | 'INSTALLMENT'
  | 'DEFERRED';

export type LegalActionType =
  | 'AMENDMENT'
  | 'CORRECTION'
  | 'RENEWAL'
  | 'CANCELLATION'
  | 'MUTUAL_CANCELLATION'
  | 'ASSIGNMENT'
  | 'REPRESENTATIVE_CHANGE'
  | 'DISPUTE'
  | 'INVALIDATION';

export type PropertyType =
  | 'APARTMENT'
  | 'VILLA'
  | 'LAND'
  | 'COMMERCIAL'
  | 'OFFICE'
  | 'WAREHOUSE'
  | 'INDUSTRIAL'
  | 'MIXED_USE'
  | 'GARDEN';

export type DocumentType =
  | 'ORDINARY'
  | 'OFFICIAL_GREEN'
  | 'OFFICIAL_YELLOW'
  | 'INHERITED_DOC'
  | 'COURT_BASED';