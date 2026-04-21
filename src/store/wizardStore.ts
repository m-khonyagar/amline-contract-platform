import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { contractsApi } from '@/lib/api';

interface WizardState {
  contractId: string | null;
  currentStep: number;
  data: any; // Complex object holding all 17 steps
  loading: boolean;
  error: string | null;

  // Actions
  setContractId: (id: string | null) => void;
  setCurrentStep: (step: number) => void;
  updateData: (stepKey: string, stepData: any) => void;
  resetWizard: () => void;
  
  // Async Actions
  initContract: (contractType: string, subtype?: string, title?: string) => Promise<string>;
  saveCurrentStep: () => Promise<void>;
}

const initialWizardData = {
  step1: { contractType: '', contractSubtype: '', title: '', creationMode: 'DIRECT', requiresTrackingCheck: true },
  step2: {
    ownerType: 'PERSON',
    owners: [
      {
        firstName: '',
        lastName: '',
        nationalId: '',
        mobile: '',
        birthDate: '',
        isForeign: false,
        company: {
          nationalEntityId: '',
          legalName: '',
          companyType: '',
          ownershipType: '',
          ceoMobile: '',
          postalCode: '',
          signatoryCount: 1,
          signatories: [],
        },
      },
    ],
    sides: [{ sideCode: 'LANDLORD', partyCount: 1, signatureRuleMode: 'ALL' }, { sideCode: 'TENANT', partyCount: 1, signatureRuleMode: 'ALL' }],
  },
  step3: {
    tenantType: 'PERSON',
    tenantCount: 1,
    tenants: [
      {
        firstName: '',
        lastName: '',
        nationalId: '',
        fidaCode: '',
        mobile: '',
        birthDate: '',
        isForeign: false,
        company: {
          nationalEntityId: '',
          legalName: '',
          companyType: '',
          ownershipType: '',
          ceoMobile: '',
          postalCode: '',
          signatoryCount: 1,
          signatories: [],
        },
      },
    ],
    members: [],
  },
  step4: { entities: [] },
  step5: { authority: { principalType: 'PERSON', principalIndex: 0, representativeIdentityId: '', authorityType: 'POWER_OF_ATTORNEY', documentNumber: '', issuedBy: '', issuedAt: '', expiresAt: '', scope: 'FULL' } },
  step6: {
    property: {
      propertyType: 'APARTMENT',
      usageType: '',
      province: '',
      city: '',
      address: '',
      postalCode: '',
      totalArea: '',
      floorNumber: '',
      unitNumber: '',
      buildYear: '',
      electricBillId: '',
      utilityPostalCode: '',
      utilityBillId: '',
      hasParking: false,
      hasElevator: false,
      hasStorage: false,
      hasPhone: false,
      parkingNumber: '',
      storageNumber: '',
      storageArea: '',
      phoneNumbers: [''],
      coolingType: '',
      heatingType: '',
      restroomType: '',
      images: [],
      activeTab: 'SPEC',
    },
  },
  step7: { document: { documentType: 'OFFICIAL', officialDocNumber: '', mainPlaque: '', ownerNameOnDocument: '', restrictionType: 'NONE', documentFiles: [] } },
  step8: {
    rahn: {
      amount: '',
      paymentMode: 'ONE_STAGE',
      paymentMethod: 'CASH',
      description: '',
      chequeImage: '',
      installmentsCount: 2,
      installments: [],
      bankCardNumber: '',
      iban: '',
    },
    financial: { totalAmount: '', currency: 'RIAL', paymentType: 'CASH', depositAmount: '', monthlyRentAmount: '', earnestMoneyAmount: '' },
  },
  step9: {
    dates: {
      effectiveStartDate: '',
      effectiveEndDate: '',
      officeAppointmentDate: '',
      propertyHandoverDate: '',
      contractDateDay: '',
      contractDateMonth: '',
      contractDateYear: '',
    },
    rent: {
      amount: '',
      paymentMode: 'MONTHLY',
      dueDayOfMonth: '',
      paymentMethod: 'CASH',
      description: '',
      chequeImage: '',
      installmentsCount: 2,
      installments: [],
      bankCardNumber: '',
      iban: '',
    },
  },
  step10: { clauses: [] },
  step11: { penalties: { lateVacancyDaily: '', lateHandoverDaily: '', otherPenalties: [] } },
  step12: { cheques: [] },
  step13: { confirmed: false },
  step14: { previewViewed: false },
  step15: {
    signed: false,
    otpCode: '',
    signers: [
      { key: 'owner', label: 'مالک', phone: '', signed: false, code: '', timer: 117, canResend: false, error: '' },
      { key: 'tenant', label: 'مستاجر', phone: '', signed: false, code: '', timer: 117, canResend: false, error: '' },
      { key: 'arranger', label: 'تنظیم‌کننده قرارداد', phone: '', signed: false, code: '', timer: 117, canResend: false, error: '' },
    ],
    activeSignerKey: '',
  },
  step16: { paid: false, paymentMethod: 'GATEWAY', skipped: false },
  step17: { trackingConfirmed: false, witnessAction: '' },
};

export const useWizardStore = create<WizardState>()(
  persist(
    (set, get) => ({
      contractId: null,
      currentStep: 2,
      data: initialWizardData,
      loading: false,
      error: null,

      setContractId: (id) => set({ contractId: id }),
      setCurrentStep: (step) => set({ currentStep: step }),
      
      updateData: (stepKey, stepData) => set((state) => ({
        data: { ...state.data, [stepKey]: stepData }
      })),

      resetWizard: () => set({ 
        contractId: null, 
        currentStep: 2, 
        data: initialWizardData,
        error: null 
      }),

      initContract: async (contractType, subtype, title) => {
        set({ loading: true, error: null });
        try {
          const res = await contractsApi.create({
            contract_type: contractType,
            contract_subtype: subtype,
            title,
          });
          set({ contractId: res.contract_id, loading: false });
          return res.contract_id;
        } catch (e: any) {
          set({ error: e.message, loading: false });
          throw e;
        }
      },

      saveCurrentStep: async () => {
        const { contractId, currentStep, data } = get();
        if (!contractId) return;

        set({ loading: true, error: null });
        try {
          const stepKey = `step${currentStep}`;
          const stepData = data[stepKey];
          if (stepData) {
            await contractsApi.saveStep(contractId, currentStep, stepData);
          }
          set({ loading: false });
        } catch (e: any) {
          set({ error: e.message, loading: false });
          throw e;
        }
      },
    }),
    {
      name: 'amline_wizard_draft',
      partialize: (state) => ({ 
        contractId: state.contractId, 
        currentStep: state.currentStep, 
        data: state.data 
      }),
    }
  )
);
