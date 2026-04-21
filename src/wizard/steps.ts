export interface WizardPhase {
  id: number;
  title: string;
  icon: 'user' | 'users' | 'money' | 'home' | 'doc' | 'signature' | 'check';
  steps: number[];
}

export const WIZARD_PHASES: WizardPhase[] = [
  { id: 1, title: 'اطلاعات مالک', icon: 'user', steps: [1, 2] },
  { id: 2, title: 'اطلاعات مستاجر', icon: 'users', steps: [3] },
  { id: 3, title: 'تاریخ و مبالغ', icon: 'money', steps: [4, 5, 8, 9] },
  { id: 4, title: 'اطلاعات ملک', icon: 'home', steps: [6, 7] },
  { id: 5, title: 'پیش‌نویس', icon: 'doc', steps: [10, 14] },
  { id: 6, title: 'امضا', icon: 'signature', steps: [11, 12, 13, 15] },
  { id: 7, title: 'نهایی‌سازی', icon: 'check', steps: [16, 17] },
];

export interface WizardStep {
  number: number;
  title: string;
  fields: string[];
  required: boolean;
}

export const WIZARD_STEPS: WizardStep[] = [
  {
    number: 1,
    title: 'اطلاعات مالک',
    fields: ['contract_type', 'contract_subtype', 'title', 'creation_mode', 'requires_tracking_check'],
    required: true,
  },
  {
    number: 2,
    title: 'اطلاعات مالک',
    fields: ['sides', 'side_code', 'party_count', 'signature_rule_mode', 'signature_rule_value', 'payment_rule_mode'],
    required: true,
  },
  {
    number: 3,
    title: 'اطلاعات مستاجر',
    fields: ['first_name', 'last_name', 'father_name', 'national_id', 'birth_date', 'mobile', 'alternate_mobile', 'address', 'postal_code', 'province', 'city', 'competency_status'],
    required: true,
  },
  {
    number: 4,
    title: 'تاریخ قرارداد',
    fields: ['legal_name', 'national_entity_id', 'registration_number', 'entity_type', 'registration_date', 'official_address', 'postal_code', 'status'],
    required: false,
  },
  {
    number: 5,
    title: 'مبلغ رهن',
    fields: ['authority_type', 'principal_identity_id', 'principal_entity_id', 'representative_identity_id', 'document_number', 'issued_by', 'issued_at', 'expires_at', 'scope', 'document_upload'],
    required: false,
  },
  {
    number: 6,
    title: 'اطلاعات ملک',
    fields: ['property_type', 'usage_type', 'province', 'city', 'district', 'address', 'postal_code', 'total_area', 'useful_area', 'common_area', 'possession_status', 'utilities'],
    required: true,
  },
  {
    number: 7,
    title: 'امکانات ملک',
    fields: ['document_type', 'ordinary_doc_date', 'previous_seller_name', 'ownership_chain_notes', 'official_doc_number', 'official_office_number', 'main_plaque', 'owner_name_on_document'],
    required: true,
  },
  {
    number: 8,
    title: 'مبلغ رهن',
    fields: ['total_amount', 'currency', 'payment_type', 'prepayment_amount', 'prepayment_date', 'settlement_mode', 'penalty_clause_enabled', 'rent_terms', 'sale_terms', 'installment_plan'],
    required: true,
  },
  {
    number: 9,
    title: 'مبلغ اجاره',
    fields: ['contract_date', 'effective_start_date', 'effective_end_date', 'property_delivery_date', 'office_appointment_date'],
    required: true,
  },
  {
    number: 10,
    title: 'پیش‌نویس قرارداد',
    fields: ['selected_clause_ids', 'custom_clauses'],
    required: false,
  },
  {
    number: 11,
    title: 'امضای قرارداد',
    fields: ['condition_type', 'condition_timing', 'description', 'expected_satisfaction_date', 'evidence_document', 'external_callback_url'],
    required: false,
  },
  {
    number: 12,
    title: 'امضای قرارداد',
    fields: ['cheque_number', 'bank_name', 'account_number', 'amount', 'due_date', 'issuance_date', 'cheque_type', 'cheque_purpose'],
    required: false,
  },
  {
    number: 13,
    title: 'امضای قرارداد',
    fields: [],
    required: true,
  },
  {
    number: 14,
    title: 'پیش‌نویس قرارداد',
    fields: [],
    required: true,
  },
  {
    number: 15,
    title: 'امضای قرارداد',
    fields: ['signature_method', 'otp_code', 'authority_id'],
    required: true,
  },
  {
    number: 16,
    title: 'پرداخت کمیسیون',
    fields: ['payment_method', 'receipt_file_url'],
    required: false,
  },
  {
    number: 17,
    title: 'قرارداد با موفقیت امضا شد',
    fields: ['tracking_service', 'confirm_submit'],
    required: false,
  },
];

export function getStepFields(stepNumber: number): string[] {
  const step = WIZARD_STEPS.find((s) => s.number === stepNumber);
  return step?.fields || [];
}

export function getStepTitle(stepNumber: number): string {
  const step = WIZARD_STEPS.find((s) => s.number === stepNumber);
  return step?.title || '';
}