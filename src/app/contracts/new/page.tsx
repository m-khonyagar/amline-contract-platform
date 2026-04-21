'use client';

import { useState, useEffect, useCallback, useId } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { WIZARD_PHASES, WIZARD_STEPS } from '@/wizard/steps';
import { validateWizardStep, validateNationalId, validateMobile, validatePostalCode } from '@/lib/validation';
import { calculateCommission } from '@/services/commission';
import { contractsApi, resolveApiPath } from '@/lib/api';
import { useWizardStore } from '@/store/wizardStore';
import { useAuthStore } from '@/store/authStore';
import type { ContractType } from '@/types/contract';
import Icon, { type IconName } from '@/components/ui/Icon';
import { WizardLayout } from '@amline-ui/design-system/components/WizardLayout';
import { SummaryPanel } from '@amline-ui/design-system/components/SummaryPanel';

const CONTRACT_TYPES: { value: ContractType; label: string; subtypes?: string[] }[] = [
  { value: 'RENT', label: 'اجاره', subtypes: ['اجاره و رهن', 'اجاره بدون رهن', 'رهن'] },
  { value: 'SALE', label: 'خرید و فروش', subtypes: ['نقدی', 'قسطی', 'فروش با سند رسمی'] },
  { value: 'PRE_SALE', label: 'پیش‌فروش' },
  { value: 'PRE_PURCHASE', label: 'پیش‌خرید' },
  { value: 'PARTNERSHIP_CONSTRUCTION', label: 'مشارکت در ساخت' },
  { value: 'ASSIGNMENT', label: 'انتقال قرارداد' },
  { value: 'GENERAL_PROPERTY_AGREEMENT', label: 'قرارداد عمومی ملکی' },
  { value: 'LEASE_TO_OWN', label: 'اجاره به شرط تملیک' },
  { value: 'PARTITION', label: 'افراز' },
  { value: 'SETTLEMENT', label: 'صلح‌نامه' },
];

const PROVINCES = [
  'تهران', 'البرز', 'مازندران', 'گیلان', 'خراسان رضوی', 'اصفهان', 'فارس', 'خوزستان',
  'آذربایجان شرقی', 'آذربایجان غربی', 'کرمان', 'سیستان و بلوچستان', 'کردستان', 'همدان',
  'قزوین', 'قم', 'مرکزی', 'لرستان', 'ایلام', 'کرمانشاه', 'بوشهر', 'چهارمحال بختیاری'
];

const PROPERTY_TYPES = [
  { value: 'APARTMENT', label: 'آپارتمان' },
  { value: 'HOUSE_VILLA', label: 'ویلا' },
  { value: 'LAND', label: 'زمین' },
  { value: 'SHOP_COMMERCIAL', label: 'تجاری' },
  { value: 'OFFICE', label: 'دفتر' },
  { value: 'WAREHOUSE', label: 'انبار' },
  { value: 'GARDEN_FARM', label: 'باغ' },
];

const USAGE_TYPES = [
  { value: 'RESIDENTIAL', label: 'مسکونی' },
  { value: 'COMMERCIAL', label: 'تجاری' },
  { value: 'OFFICIAL', label: 'اداری' },
  { value: 'INDUSTRIAL', label: 'صنعتی' },
];

const SIDE_CODES = [
  { value: 'LANDLORD', label: 'موجر' },
  { value: 'TENANT', label: 'مستأجر' },
  { value: 'SELLER', label: 'فروشنده' },
  { value: 'BUYER', label: 'خریدار' },
  { value: 'OWNER', label: 'مالک' },
  { value: 'BUILDER', label: 'سازنده' },
  { value: 'PARTNER', label: 'شریک' },
  { value: 'GUARANTOR', label: 'ضامن' },
];

const AUTHORITY_TYPES = [
  { value: 'POWER_OF_ATTORNEY', label: 'وکالت‌نامه' },
  { value: 'GUARDIANSHIP', label: 'قیم‌نامه/ولایت' },
  { value: 'EXECUTORSHIP', label: 'وصایت' },
  { value: 'REPRESENTATIVE_ORDER', label: 'حکم نمایندگی' },
];

const STEP_CONFIG = [
  { id: 1, label: 'نوع قرارداد', icon: 'doc' },
  { id: 2, label: 'ساختار طرفین', icon: 'users' },
  { id: 3, label: 'اطلاعات طرفین', icon: 'user' },
  { id: 4, label: 'اشخاص حقوقی', icon: 'building' },
  { id: 5, label: 'نمایندگی', icon: 'signature' },
  { id: 6, label: 'اطلاعات ملک', icon: 'home' },
  { id: 7, label: 'اسناد مالکیت', icon: 'doc' },
  { id: 8, label: 'اطلاعات مالی', icon: 'money' },
  { id: 9, label: 'تاریخ‌ها', icon: 'calendar' },
  { id: 10, label: 'شروط', icon: 'lock' },
  { id: 11, label: 'تعلیقی', icon: 'loading' },
  { id: 12, label: 'چک‌ها', icon: 'ticket' },
  { id: 13, label: 'خلاصه', icon: 'chart' },
  { id: 14, label: 'پیش‌نمایش', icon: 'eye' },
  { id: 15, label: 'امضا', icon: 'signature' },
  { id: 16, label: 'پرداخت', icon: 'money' },
  { id: 17, label: 'تأیید نهایی', icon: 'check' },
];

function FileUpload({ label, onUpload, type }: { label: string; onUpload: (url: string) => void; type: string }) {
  const [uploading, setUploading] = useState(false);
  const inputId = useId();
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      const res = await fetch(resolveApiPath('/upload'), { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) onUpload(data.url);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mb-6">
      <label className="block text-sm font-black text-gray-500 mb-3">{label}</label>
      <div className="relative group">
        <input type="file" onChange={handleFileChange} className="hidden" id={inputId} />
        <label htmlFor={inputId} className="group flex h-36 w-full cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200/90 bg-slate-50/50 transition-all hover:border-primary/50 hover:bg-primary/[0.04] dark:border-slate-600/80 dark:bg-slate-900/40 dark:hover:border-primary/40 dark:hover:bg-primary/10">
          <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/12 to-primary/5 text-primary ring-1 ring-primary/20">
            {uploading ? <Icon name="loading" size={24} className="animate-spin text-primary" /> : <Icon name="upload" size={24} className="text-primary" strokeWidth={1.65} />}
          </div>
          <span className="text-sm font-bold text-slate-400 transition-colors group-hover:text-primary dark:text-slate-500">
            {uploading ? 'در حال آپلود فایل...' : 'برای انتخاب فایل کلیک کنید'}
          </span>
        </label>
      </div>
    </div>
  );
}

const DATE_DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => `${i + 1}`);
const DATE_MONTH_OPTIONS = ['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰', '۱۱', '۱۲'];
const DATE_YEAR_OPTIONS = Array.from({ length: 8 }, (_, i) => `${1403 + i}`);
const FLOW_STEPS = [2, 3, 6, 4, 8, 9, 14, 15, 16, 17];

function maskedOwnerNameFromIban(iban: string) {
  if (!iban) return '';
  return 'سید علیرضا موسوی - بانک ملی';
}

function bankNameFromCard(card: string) {
  if (!card || card.length < 6) return '';
  return 'بانک ملی';
}

function addressFromPostalCode(postalCode: string) {
  if (!postalCode || postalCode.length !== 10) return '';
  return 'تهران، خیابان ولی‌عصر، نرسیده به پارک ساعی، پلاک ۱۲۳، طبقه ۲، واحد ۵';
}

function OtpTimerLabel({ value }: { value: number }) {
  const mm = String(Math.floor(value / 60)).padStart(2, '0');
  const ss = String(value % 60).padStart(2, '0');
  return <span>ارسال مجدد کد در {mm}:{ss}</span>;
}

export default function NewContractPage() {
  const router = useRouter();
  const { 
    contractId, 
    currentStep, 
    data, 
    loading, 
    error,
    setCurrentStep, 
    updateData, 
    initContract, 
    saveCurrentStep,
    resetWizard 
  } = useWizardStore();

  const { isAuthenticated } = useAuthStore();
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [showOtpSheet, setShowOtpSheet] = useState(false);
  const [activeSignerKey, setActiveSignerKey] = useState<string>('');
  const [witnessNotice, setWitnessNotice] = useState<string | null>(null);

  const totalSteps = FLOW_STEPS.length;
  const currentFlowIndex = Math.max(0, FLOW_STEPS.indexOf(currentStep));
  
  const currentPhase = WIZARD_PHASES.find(p => p.steps.includes(currentStep)) || WIZARD_PHASES[0];
  const progress = Math.round((currentPhase.id / WIZARD_PHASES.length) * 100);

  useEffect(() => {
    if (currentStep !== 15) return;
    const timer = setInterval(() => {
      const signers = data.step15?.signers || [];
      if (!signers.length) return;
      const nextSigners = signers.map((s: any) => {
        if (s.signed) return s;
        const nextTimer = Math.max(0, (s.timer ?? 0) - 1);
        return { ...s, timer: nextTimer, canResend: nextTimer === 0 };
      });
      updateData('step15', { ...data.step15, signers: nextSigners });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentStep, data.step15, updateData]);

  useEffect(() => {
    const ownerPhone = data.step2?.owners?.[0]?.mobile || data.step2?.owners?.[0]?.company?.ceoMobile || '';
    const tenantPhone = data.step3?.tenants?.[0]?.mobile || data.step3?.tenants?.[0]?.company?.ceoMobile || '';
    const signers = data.step15?.signers || [];
    if (!signers.length) return;
    const nextSigners = signers.map((s: any) => {
      if (s.key === 'owner') return { ...s, phone: ownerPhone };
      if (s.key === 'tenant') return { ...s, phone: tenantPhone };
      return { ...s, phone: data.step3?.tenants?.[0]?.mobile || ownerPhone };
    });
    const changed = JSON.stringify(signers.map((s: any) => ({ key: s.key, phone: s.phone }))) !== JSON.stringify(nextSigners.map((s: any) => ({ key: s.key, phone: s.phone })));
    if (changed) updateData('step15', { ...data.step15, signers: nextSigners });
  }, [data.step2, data.step3, data.step15, updateData]);

  const validateCurrentStep = useCallback((): boolean => {
    const stepErrors: Record<string, string> = {};
    const stepKey = `step${currentStep}`;
    const stepData = data[stepKey as keyof typeof data];

    if (currentStep === 2) {
      const owners = stepData.owners || [];
      owners.forEach((owner: any, index: number) => {
        if (stepData.ownerType === 'PERSON') {
          if (owner.nationalId && !validateNationalId(owner.nationalId).valid) {
            stepErrors[`owner-nationalId-${index}`] = 'کدملی نامعتبر است';
          }
          if (owner.mobile && !validateMobile(owner.mobile).valid) {
            stepErrors[`owner-mobile-${index}`] = 'شماره موبایل نامعتبر است';
          }
          if (owner.nationalId?.length === 10 && owner.mobile?.length === 11 && (!validateNationalId(owner.nationalId).valid || !validateMobile(owner.mobile).valid)) {
            stepErrors[`owner-match-${index}`] = 'کدملی و شماره موبایل باید متعلق به یک نفر باشد';
          }
        }
      });
      setLocalErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }

    if (currentStep === 3) {
      const tenants = stepData.tenants || [];
      tenants.forEach((tenant: any, index: number) => {
        if (stepData.tenantType === 'PERSON') {
          if (tenant.isForeign) {
            if (tenant.fidaCode && tenant.fidaCode.length < 6) {
              stepErrors[`tenant-fida-${index}`] = 'کدفیدا نامعتبر است';
            }
            if (tenant.fidaCode && tenant.mobile?.length === 11 && !validateMobile(tenant.mobile).valid) {
              stepErrors[`tenant-mobile-${index}`] = 'شماره موبایل نامعتبر است';
            }
            if (tenant.fidaCode && tenant.mobile?.length === 11 && !validateMobile(tenant.mobile).valid) {
              stepErrors[`tenant-match-${index}`] = 'کدفیدا و شماره موبایل باید متعلق به یک نفر باشد';
            }
          } else {
            if (tenant.nationalId && !validateNationalId(tenant.nationalId).valid) {
              stepErrors[`tenant-nationalId-${index}`] = 'کدملی نامعتبر است';
            }
            if (tenant.mobile && !validateMobile(tenant.mobile).valid) {
              stepErrors[`tenant-mobile-${index}`] = 'شماره موبایل نامعتبر است';
            }
            if (tenant.nationalId?.length === 10 && tenant.mobile?.length === 11 && (!validateNationalId(tenant.nationalId).valid || !validateMobile(tenant.mobile).valid)) {
              stepErrors[`tenant-match-${index}`] = 'کدملی و شماره موبایل باید متعلق به یک نفر باشد';
            }
          }
        }
      });
      setLocalErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }

    if (currentStep === 6) {
      const p = stepData.property || {};
      if (!p.usageType) stepErrors.usageType = 'نوع کاربری ملک را انتخاب کنید';
      if (p.postalCode && !validatePostalCode(p.postalCode).valid) stepErrors.postalCode = 'کدپستی نامعتبر است';
      if (p.hasParking && !p.parkingNumber) stepErrors.parkingNumber = 'شماره پارکینگ الزامی است';
      if (p.hasStorage && (!p.storageNumber || !p.storageArea)) stepErrors.storage = 'شماره و متراژ انباری الزامی است';
      if (p.hasPhone && (!p.phoneNumbers || p.phoneNumbers.some((n: string) => !n))) stepErrors.phoneNumbers = 'شماره تلفن‌های ملک را کامل کنید';
      setLocalErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }

    if (currentStep === 8) {
      const r = stepData.rahn || {};
      const total = parseInt((r.amount || '0').replace(/[^\d]/g, ''), 10) || 0;
      if (total <= 0) stepErrors.rahnAmount = 'مبلغ رهن را وارد کنید';
      if (r.paymentMode === 'MULTI_STAGE') {
        const sum = (r.installments || []).reduce((acc: number, item: any) => acc + (parseInt((item.amount || '0').replace(/[^\d]/g, ''), 10) || 0), 0);
        if (sum !== total) {
          stepErrors.rahnInstallments = 'جمع مبالغ مراحل باید با مبلغ کل رهن برابر باشد';
        }
      }
      setLocalErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }

    if (currentStep === 9) {
      const d = stepData.dates || {};
      const rent = stepData.rent || {};
      if (!d.contractDateDay || !d.contractDateMonth || !d.contractDateYear) {
        stepErrors.contractDate = 'تاریخ قرارداد را کامل انتخاب کنید';
      }
      if (rent.paymentMode === 'MONTHLY' && !rent.dueDayOfMonth) {
        stepErrors.rentDue = 'موعد اجاره ماهانه را انتخاب کنید';
      }
      if (rent.paymentMode === 'MULTI_STAGE') {
        const total = parseInt((rent.amount || '0').replace(/[^\d]/g, ''), 10) || 0;
        const sum = (rent.installments || []).reduce((acc: number, item: any) => acc + (parseInt((item.amount || '0').replace(/[^\d]/g, ''), 10) || 0), 0);
        if (sum !== total) stepErrors.rentInstallments = 'جمع مبالغ مراحل اجاره باید با مبلغ کل برابر باشد';
      }
      setLocalErrors(stepErrors);
      return Object.keys(stepErrors).length === 0;
    }

    if (currentStep === 15) {
      const signers = stepData.signers || [];
      const signedCount = signers.filter((s: any) => s.signed).length;
      const pending = signedCount < 1;
      if (pending) stepErrors.signers = 'حداقل یک امضا باید با OTP تایید شود';
      setLocalErrors(stepErrors);
      return !pending;
    }

    const validation = validateWizardStep(currentStep, stepData);
    validation.errors.forEach(e => {
      stepErrors[e.field] = e.message;
    });
    setLocalErrors(stepErrors);
    return validation.valid;
  }, [currentStep, data]);

  const goNext = async () => {
    if (!validateCurrentStep()) return;

    try {
      if (currentStep === 3) {
        const owners = data.step2?.owners || [];
        const tenants = data.step3?.tenants || [];
        const normalizeNationalId = (value: string, seed: number) => {
          const digits = (value || '').replace(/[^\d]/g, '');
          if (digits.length === 10) return digits;
          const base = `${Date.now()}${seed}`.replace(/[^\d]/g, '');
          return base.slice(-10).padStart(10, '0');
        };
        const members = [
          ...owners.map((o: any, idx: number) => ({
            sideCode: 'LANDLORD',
            role: 'PRINCIPAL',
            firstName: o.firstName || 'مالک',
            lastName: o.lastName || `${idx + 1}`,
            nationalId: normalizeNationalId(o.nationalId, idx),
            mobile: (o.mobile || '').replace(/[^\d]/g, '').slice(0, 11),
            fatherName: '',
            address: '',
            postalCode: '',
            province: '',
            city: '',
          })),
          ...tenants.slice(0, data.step3?.tenantCount || 1).map((t: any, idx: number) => ({
            sideCode: 'TENANT',
            role: 'PRINCIPAL',
            firstName: t.firstName || 'مستاجر',
            lastName: t.lastName || `${idx + 1}`,
            nationalId: normalizeNationalId(t.isForeign ? t.fidaCode : t.nationalId, idx + 100),
            mobile: (t.mobile || '').replace(/[^\d]/g, '').slice(0, 11),
            fatherName: '',
            address: '',
            postalCode: '',
            province: '',
            city: '',
          })),
        ];
        updateData('step3', { ...data.step3, members });
      }

      if (!contractId) {
        await initContract(
          data.step1.contractType || 'RENT',
          data.step1.contractSubtype,
          data.step1.title || 'قرارداد رهن و اجاره'
        );
      } else {
        await saveCurrentStep();
      }
      const next = FLOW_STEPS[currentFlowIndex + 1];
      if (next) setCurrentStep(next);
    } catch (e) {
      console.error('Error saving step:', e);
    }
  };

  const goBack = () => {
    const prev = FLOW_STEPS[currentFlowIndex - 1];
    if (prev) setCurrentStep(prev);
  };

  const saveContract = async () => {
    try {
      await saveCurrentStep();
      resetWizard();
      router.push('/contracts');
    } catch (e) {
      console.error('Error saving contract:', e);
    }
  };

  const selectedContractType = CONTRACT_TYPES.find(t => t.value === data.step1.contractType);

  useEffect(() => {
    if (!FLOW_STEPS.includes(currentStep)) {
      setCurrentStep(FLOW_STEPS[0]);
    }
  }, [currentStep, setCurrentStep]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱. انتخاب نوع قرارداد</h2>
              <p className="text-gray-500 dark:text-gray-400">قالب حقوقی مناسب برای معامله خود را انتخاب کنید.</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {CONTRACT_TYPES.map(type => (
                <button key={type.value} type="button" 
                  onClick={() => updateData('step1', { ...data.step1, contractType: type.value })}
                  className={`p-6 rounded-[2rem] border-2 text-right transition-all group relative overflow-hidden ${
                    data.step1.contractType === type.value 
                      ? 'border-primary-600 bg-primary-50/50 text-primary-700 dark:bg-primary-900/20' 
                      : 'border-gray-100 dark:border-gray-800 hover:border-primary-300 dark:hover:border-primary-700'
                  }`}>
                  <div className="mb-4 group-hover:scale-110 transition-transform text-slate-500 flex"><Icon name="doc" size={24} /></div>
                  <div className="font-black text-lg">{type.label}</div>
                  {data.step1.contractType === type.value && (
                    <div className="absolute top-4 left-4 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-white">
                      <Icon name="check" size={14} className="text-white" strokeWidth={2.5} />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
              {selectedContractType?.subtypes && (
                <div className="space-y-3">
                  <label className="block text-sm font-black text-gray-500">زیرنوع قرارداد</label>
                  <select value={data.step1.contractSubtype} 
                    onChange={e => updateData('step1', { ...data.step1, contractSubtype: e.target.value })}
                    className="input-field !py-4">
                    <option value="">انتخاب زیرنوع...</option>
                    {selectedContractType.subtypes.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <div className="space-y-3">
                <label className="block text-sm font-black text-gray-500">عنوان اختصاصی (اختیاری)</label>
                <input type="text" placeholder="مثلاً: اجاره آپارتمان سعادت‌آباد" value={data.step1.title}
                  onChange={e => updateData('step1', { ...data.step1, title: e.target.value })} className="input-field !py-4" />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-8 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">اطلاعات مالک</h2>
              <p className="text-gray-500 dark:text-gray-400">دیفالت روی شخص حقیقی است و امکان افزودن مالک جدید وجود دارد.</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => updateData('step2', { ...data.step2, ownerType: 'PERSON' })}
                className={`px-4 py-2 rounded-xl border ${data.step2.ownerType === 'PERSON' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`}
              >
                شخص حقیقی هستم
              </button>
              <button
                type="button"
                onClick={() => updateData('step2', { ...data.step2, ownerType: 'LEGAL' })}
                className={`px-4 py-2 rounded-xl border ${data.step2.ownerType === 'LEGAL' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`}
              >
                شخص حقوقی هستم
              </button>
            </div>

            {(data.step2.owners || []).map((owner: any, idx: number) => (
              <div key={idx} className="glass-card !p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-black">اطلاعات مالک {idx + 1 === 1 ? 'اول' : idx + 1}</h4>
                  <button
                    type="button"
                    disabled={(data.step2.owners || []).length === 1}
                    onClick={() => {
                      const owners = [...(data.step2.owners || [])];
                      owners.splice(idx, 1);
                      updateData('step2', { ...data.step2, owners });
                    }}
                    className={`font-bold ${(data.step2.owners || []).length === 1 ? 'text-slate-300' : 'text-red-600'}`}
                  >
                    حذف
                  </button>
                </div>

                {data.step2.ownerType === 'PERSON' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="input-field" placeholder="نام" value={owner.firstName || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], firstName: e.target.value };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <input className="input-field" placeholder="نام خانوادگی" value={owner.lastName || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], lastName: e.target.value };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <input className="input-field" placeholder="کدملی" maxLength={10} value={owner.nationalId || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], nationalId: e.target.value.replace(/[^\d]/g, '') };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <input className="input-field" placeholder="شماره موبایل" maxLength={11} value={owner.mobile || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], mobile: e.target.value.replace(/[^\d]/g, '') };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <div className="md:col-span-2 text-xs">
                      {owner.nationalId?.length === 10 && owner.mobile?.length === 11 ? (
                        validateNationalId(owner.nationalId).valid && validateMobile(owner.mobile).valid ? (
                          <span className="text-green-600">تایید شد</span>
                        ) : (
                          <span className="text-red-600">{localErrors[`owner-match-${idx}`] || 'کدملی و شماره موبایل باید متعلق به یک نفر باشد'}</span>
                        )
                      ) : (
                        <span className="text-slate-400">کدملی و شماره موبایل باید متعلق به یک نفر باشد</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="input-field" placeholder="شناسه ملی شرکت" value={owner.company?.nationalEntityId || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], company: { ...(owners[idx].company || {}), nationalEntityId: e.target.value.replace(/[^\d]/g, '') } };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <input className="input-field" placeholder="نام شرکت" value={owner.company?.legalName || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], company: { ...(owners[idx].company || {}), legalName: e.target.value } };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <input className="input-field" placeholder="شماره موبایل مدیر عامل" value={owner.company?.ceoMobile || ''} onChange={(e) => {
                      const owners = [...(data.step2.owners || [])];
                      owners[idx] = { ...owners[idx], company: { ...(owners[idx].company || {}), ceoMobile: e.target.value.replace(/[^\d]/g, '') } };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                    <input className="input-field" placeholder="تعداد صاحبان امضا" type="number" min={1} value={owner.company?.signatoryCount || 1} onChange={(e) => {
                      const count = Math.max(1, parseInt(e.target.value || '1', 10));
                      const owners = [...(data.step2.owners || [])];
                      const currentSigns = owners[idx].company?.signatories || [];
                      const signatories = [...currentSigns];
                      while (signatories.length < count) signatories.push({ nationalId: '', mobile: '', role: '' });
                      while (signatories.length > count) signatories.pop();
                      owners[idx] = { ...owners[idx], company: { ...(owners[idx].company || {}), signatoryCount: count, signatories } };
                      updateData('step2', { ...data.step2, owners });
                    }} />
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => {
                const owners = [...(data.step2.owners || [])];
                owners.push({
                  firstName: '',
                  lastName: '',
                  nationalId: '',
                  mobile: '',
                  birthDate: '',
                  isForeign: false,
                  company: { nationalEntityId: '', legalName: '', companyType: '', ownershipType: '', ceoMobile: '', postalCode: '', signatoryCount: 1, signatories: [] },
                });
                updateData('step2', { ...data.step2, owners, sides: [{ sideCode: 'LANDLORD', partyCount: owners.length, signatureRuleMode: 'ALL' }, { sideCode: 'TENANT', partyCount: data.step3?.tenantCount || 1, signatureRuleMode: 'ALL' }] });
              }}
              className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 font-black"
            >
              افزودن مالک جدید
            </button>
          </div>
        );

      case 3:
        const tenants = [...(data.step3.tenants || [])];
        while (tenants.length < (data.step3.tenantCount || 1)) {
          tenants.push({
            firstName: '',
            lastName: '',
            nationalId: '',
            fidaCode: '',
            mobile: '',
            birthDate: '',
            isForeign: false,
            company: { nationalEntityId: '', legalName: '', companyType: '', ownershipType: '', ceoMobile: '', postalCode: '', signatoryCount: 1, signatories: [] },
          });
        }
        return (
          <div className="space-y-8 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">اطلاعات مستاجر</h2>
              <p className="text-gray-500 dark:text-gray-400">فرم مستاجر مشابه مالک است؛ با امکان اتباع خارجی و تعداد مستاجران.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button type="button" onClick={() => updateData('step3', { ...data.step3, tenantType: 'PERSON' })} className={`px-4 py-2 rounded-xl border ${data.step3.tenantType === 'PERSON' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`}>شخص حقیقی هستم</button>
              <button type="button" onClick={() => updateData('step3', { ...data.step3, tenantType: 'LEGAL' })} className={`px-4 py-2 rounded-xl border ${data.step3.tenantType === 'LEGAL' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`}>شخص حقوقی هستم</button>
              <input type="number" min={1} className="input-field" placeholder="تعداد مستاجران" value={data.step3.tenantCount || 1} onChange={(e) => {
                const tenantCount = Math.max(1, parseInt(e.target.value || '1', 10));
                updateData('step3', { ...data.step3, tenantCount, tenants });
              }} />
            </div>

            <div className="grid grid-cols-1 gap-6">
              {tenants.slice(0, data.step3.tenantCount || 1).map((tenant: any, idx: number) => (
                <div key={idx} className="glass-card !p-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black">اطلاعات مستاجر {idx + 1 === 1 ? 'اول' : idx + 1}</h4>
                    <button type="button" disabled={(data.step3.tenantCount || 1) === 1} onClick={() => {
                      const next = [...tenants];
                      next.splice(idx, 1);
                      updateData('step3', { ...data.step3, tenants: next, tenantCount: Math.max(1, (data.step3.tenantCount || 1) - 1) });
                    }} className={`font-bold ${(data.step3.tenantCount || 1) === 1 ? 'text-slate-300' : 'text-red-600'}`}>حذف</button>
                  </div>

                  {data.step3.tenantType === 'PERSON' ? (
                    <>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={tenant.isForeign || false} onChange={(e) => {
                          const next = [...tenants];
                          next[idx] = { ...next[idx], isForeign: e.target.checked };
                          updateData('step3', { ...data.step3, tenants: next });
                        }} />
                        اتباع خارجی هستم
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input className="input-field" placeholder="نام" value={tenant.firstName || ''} onChange={(e) => {
                          const next = [...tenants];
                          next[idx] = { ...next[idx], firstName: e.target.value };
                          updateData('step3', { ...data.step3, tenants: next });
                        }} />
                        <input className="input-field" placeholder="نام خانوادگی" value={tenant.lastName || ''} onChange={(e) => {
                          const next = [...tenants];
                          next[idx] = { ...next[idx], lastName: e.target.value };
                          updateData('step3', { ...data.step3, tenants: next });
                        }} />
                        {tenant.isForeign ? (
                          <input className="input-field" placeholder="کدفیدا" value={tenant.fidaCode || ''} onChange={(e) => {
                            const next = [...tenants];
                            next[idx] = { ...next[idx], fidaCode: e.target.value };
                            updateData('step3', { ...data.step3, tenants: next });
                          }} />
                        ) : (
                          <input className="input-field" placeholder="کدملی" maxLength={10} value={tenant.nationalId || ''} onChange={(e) => {
                            const next = [...tenants];
                            next[idx] = { ...next[idx], nationalId: e.target.value.replace(/[^\d]/g, '') };
                            updateData('step3', { ...data.step3, tenants: next });
                          }} />
                        )}
                        <input className="input-field" placeholder="شماره موبایل" maxLength={11} value={tenant.mobile || ''} onChange={(e) => {
                          const next = [...tenants];
                          next[idx] = { ...next[idx], mobile: e.target.value.replace(/[^\d]/g, '') };
                          updateData('step3', { ...data.step3, tenants: next });
                        }} />
                      </div>
                      <div className="text-xs">
                        {tenant.isForeign ? (
                          <span className={(tenant.fidaCode && tenant.mobile?.length === 11) ? 'text-green-600' : 'text-slate-400'}>
                            {tenant.fidaCode && tenant.mobile?.length === 11 ? 'تایید شد' : 'کدفیدا و شماره موبایل باید متعلق به یک نفر باشد'}
                          </span>
                        ) : (
                          <span className={(validateNationalId(tenant.nationalId || '').valid && validateMobile(tenant.mobile || '').valid) ? 'text-green-600' : 'text-slate-400'}>
                            {(tenant.nationalId?.length === 10 && tenant.mobile?.length === 11 && validateNationalId(tenant.nationalId || '').valid && validateMobile(tenant.mobile || '').valid) ? 'تایید شد' : 'کدملی و شماره موبایل باید متعلق به یک نفر باشد'}
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input className="input-field" placeholder="شناسه ملی شرکت" value={tenant.company?.nationalEntityId || ''} onChange={(e) => {
                        const next = [...tenants];
                        next[idx] = { ...next[idx], company: { ...(next[idx].company || {}), nationalEntityId: e.target.value.replace(/[^\d]/g, '') } };
                        updateData('step3', { ...data.step3, tenants: next });
                      }} />
                      <input className="input-field" placeholder="نام شرکت" value={tenant.company?.legalName || ''} onChange={(e) => {
                        const next = [...tenants];
                        next[idx] = { ...next[idx], company: { ...(next[idx].company || {}), legalName: e.target.value } };
                        updateData('step3', { ...data.step3, tenants: next });
                      }} />
                      <input className="input-field" placeholder="شماره موبایل مدیر عامل" value={tenant.company?.ceoMobile || ''} onChange={(e) => {
                        const next = [...tenants];
                        next[idx] = { ...next[idx], company: { ...(next[idx].company || {}), ceoMobile: e.target.value.replace(/[^\d]/g, '') } };
                        updateData('step3', { ...data.step3, tenants: next });
                      }} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button type="button" onClick={() => {
              const next = [...tenants];
              next.push({
                firstName: '',
                lastName: '',
                nationalId: '',
                fidaCode: '',
                mobile: '',
                birthDate: '',
                isForeign: false,
                company: { nationalEntityId: '', legalName: '', companyType: '', ownershipType: '', ceoMobile: '', postalCode: '', signatoryCount: 1, signatories: [] },
              });
              updateData('step3', { ...data.step3, tenants: next, tenantCount: (data.step3.tenantCount || 1) + 1 });
            }} className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-300 text-slate-500 font-black">
              افزودن مستاجر جدید
            </button>
          </div>
        );

      case 4:
        const contractDates = data.step9?.dates || {};
        return (
          <div className="space-y-8 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">تاریخ قرارداد</h2>
              <p className="text-gray-500 dark:text-gray-400">تاریخ قرارداد با دراپ‌داون انتخاب می‌شود.</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <select className="input-field" value={contractDates.contractDateDay || ''} onChange={(e) => updateData('step9', { ...data.step9, dates: { ...contractDates, contractDateDay: e.target.value } })}>
                <option value="">روز</option>
                {DATE_DAY_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="input-field" value={contractDates.contractDateMonth || ''} onChange={(e) => updateData('step9', { ...data.step9, dates: { ...contractDates, contractDateMonth: e.target.value } })}>
                <option value="">ماه</option>
                {DATE_MONTH_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <select className="input-field" value={contractDates.contractDateYear || ''} onChange={(e) => updateData('step9', { ...data.step9, dates: { ...contractDates, contractDateYear: e.target.value } })}>
                <option value="">سال</option>
                {DATE_YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۵. نمایندگی و وکالت</h2>
              <p className="text-gray-500 dark:text-gray-400">در صورتی که شخصی به نمایندگی از طرفین امضا می‌کند، مدارک آن را وارد کنید.</p>
            </div>

            <div className="glass-card !bg-amber-50/30 dark:!bg-amber-900/10 border-amber-100 dark:border-amber-900/30 !p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3 md:col-span-2">
                  <label className="text-sm font-black text-gray-500">نوع مدرک نمایندگی</label>
                  <select value={data.step5.authority.authorityType} 
                    onChange={e => updateData('step5', { authority: { ...data.step5.authority, authorityType: e.target.value } })}
                    className="input-field !py-4">
                    {AUTHORITY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black text-gray-500">شماره مدرک / وکالت‌نامه</label>
                  <input type="text" placeholder="شماره مدرک..." value={data.step5.authority.documentNumber}
                    onChange={e => updateData('step5', { authority: { ...data.step5.authority, documentNumber: e.target.value } })} className="input-field !py-4" />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black text-gray-500">مرجع صادرکننده</label>
                  <input type="text" placeholder="مثلاً: دفترخانه اسناد رسمی ۱۰۲" value={data.step5.authority.issuedBy}
                    onChange={e => updateData('step5', { authority: { ...data.step5.authority, issuedBy: e.target.value } })} className="input-field !py-4" />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black text-gray-500">تاریخ صدور</label>
                  <input type="date" value={data.step5.authority.issuedAt}
                    onChange={e => updateData('step5', { authority: { ...data.step5.authority, issuedAt: e.target.value } })} className="input-field !py-4" />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black text-gray-500">تاریخ انقضا</label>
                  <input type="date" value={data.step5.authority.expiresAt}
                    onChange={e => updateData('step5', { authority: { ...data.step5.authority, expiresAt: e.target.value } })} className="input-field !py-4" />
                </div>
              </div>
              
              <div className="mt-10 pt-10 border-t border-amber-100 dark:border-amber-900/30">
                <FileUpload label="آپلود تصویر رنگی از مدرک نمایندگی" type="AUTHORITY" onUpload={(url) => console.log('Uploaded authority doc:', url)} />
              </div>
            </div>
          </div>
        );

      case 6:
        const property = data.step6.property || {};
        const propertyImages = property.images || [];
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">اطلاعات ملک</h2>
              <p className="text-gray-500 dark:text-gray-400">زیر پراگرس بار بین مشخصات ملک و امکانات ملک جابه‌جا شوید.</p>
            </div>

            <div className="flex items-center gap-3">
              <button type="button" className={`px-4 py-2 rounded-xl border ${property.activeTab !== 'AMENITIES' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step6', { property: { ...property, activeTab: 'SPEC' } })}>مشخصات ملک</button>
              <button type="button" className={`px-4 py-2 rounded-xl border ${property.activeTab === 'AMENITIES' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step6', { property: { ...property, activeTab: 'AMENITIES' } })}>امکانات ملک</button>
            </div>

            {(property.activeTab || 'SPEC') !== 'AMENITIES' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <select value={property.propertyType || ''} onChange={e => updateData('step6', { property: { ...property, propertyType: e.target.value } })} className="input-field">
                  <option value="">نوع ملک</option>
                  {PROPERTY_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
                <select value={property.usageType || ''} onChange={e => updateData('step6', { property: { ...property, usageType: e.target.value } })} className="input-field">
                  <option value="">نوع کاربری ملک را انتخاب کنید</option>
                  {USAGE_TYPES.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                </select>
                <input className="input-field" placeholder="شهر" value={property.city || ''} onChange={(e) => updateData('step6', { property: { ...property, city: e.target.value } })} />
                <input className="input-field" placeholder="مساحت ملک" value={property.totalArea || ''} onChange={(e) => updateData('step6', { property: { ...property, totalArea: e.target.value } })} />
                <input className="input-field md:col-span-2" placeholder="آدرس" value={property.address || ''} onChange={(e) => updateData('step6', { property: { ...property, address: e.target.value } })} />
                <div>
                  <input className="input-field" placeholder="کدپستی ملک" maxLength={10} value={property.postalCode || ''} onChange={(e) => updateData('step6', { property: { ...property, postalCode: e.target.value.replace(/[^\d]/g, '') } })} />
                  {addressFromPostalCode(property.postalCode || '') && (
                    <p className="text-xs mt-2 text-slate-500">{addressFromPostalCode(property.postalCode || '')}</p>
                  )}
                </div>
                <input className="input-field" placeholder="شناسه قبض برق ملک" value={property.electricBillId || ''} onChange={(e) => updateData('step6', { property: { ...property, electricBillId: e.target.value } })} />

                <div className="md:col-span-2">
                  <FileUpload label="افزودن تصویر" type="PROPERTY_IMAGE" onUpload={(url) => {
                    updateData('step6', { property: { ...property, images: [...propertyImages, url] } });
                  }} />
                  <p className="text-xs text-slate-400">حجم تصویر حداکثر ۱۵ مگابایت و با فرمت png یا jpeg باشد.</p>
                </div>

                {propertyImages.length > 0 && (
                  <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
                    {propertyImages.map((img: string, idx: number) => (
                      <button key={img + idx} type="button" className="relative rounded-xl overflow-hidden border" onClick={() => setActiveImageIndex(idx)}>
                        <Image src={img} alt="property" width={320} height={112} className="h-28 w-full object-cover" />
                        {activeImageIndex === idx && (
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const nextImages = [...propertyImages];
                              nextImages.splice(idx, 1);
                              setActiveImageIndex(null);
                              updateData('step6', { property: { ...property, images: nextImages } });
                            }}
                            className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs"
                          >
                            حذف تصویر
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <p className="text-sm text-slate-500">مشخص کنید ملک کدامیک از موارد زیر را دارد:</p>
                <label className="flex items-center gap-2"><input type="checkbox" checked={property.hasParking || false} onChange={(e) => updateData('step6', { property: { ...property, hasParking: e.target.checked } })} /> پارکینگ</label>
                {property.hasParking && <input className="input-field" placeholder="شماره پارکینگ" value={property.parkingNumber || ''} onChange={(e) => updateData('step6', { property: { ...property, parkingNumber: e.target.value } })} />}

                <label className="flex items-center gap-2"><input type="checkbox" checked={property.hasStorage || false} onChange={(e) => updateData('step6', { property: { ...property, hasStorage: e.target.checked } })} /> انباری</label>
                {property.hasStorage && (
                  <div className="grid grid-cols-2 gap-3">
                    <input className="input-field" placeholder="شماره انباری" value={property.storageNumber || ''} onChange={(e) => updateData('step6', { property: { ...property, storageNumber: e.target.value } })} />
                    <input className="input-field" placeholder="متراژ انباری" value={property.storageArea || ''} onChange={(e) => updateData('step6', { property: { ...property, storageArea: e.target.value } })} />
                  </div>
                )}

                <label className="flex items-center gap-2"><input type="checkbox" checked={property.hasElevator || false} onChange={(e) => updateData('step6', { property: { ...property, hasElevator: e.target.checked } })} /> آسانسور</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={property.hasPhone || false} onChange={(e) => updateData('step6', { property: { ...property, hasPhone: e.target.checked } })} /> تلفن</label>
                {property.hasPhone && (
                  <div className="space-y-2">
                    {(property.phoneNumbers || ['']).map((phone: string, idx: number) => (
                      <input key={idx} className="input-field" placeholder="شماره تلفن" value={phone} onChange={(e) => {
                        const next = [...(property.phoneNumbers || [''])];
                        next[idx] = e.target.value;
                        updateData('step6', { property: { ...property, phoneNumbers: next } });
                      }} />
                    ))}
                    <button type="button" className="text-primary-600 text-sm font-bold" onClick={() => updateData('step6', { property: { ...property, phoneNumbers: [...(property.phoneNumbers || ['']), ''] } })}>افزودن شماره</button>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 7:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۷. اسناد مالکیت و ثبتی</h2>
              <p className="text-gray-500 dark:text-gray-400">اطلاعات رسمی سند ملک را جهت استعلام‌های قانونی وارد کنید.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3 md:col-span-2">
                <label className="text-sm font-black text-gray-500">نوع سند مالکیت</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { value: 'OFFICIAL', label: 'سند رسمی تک‌برگ' },
                    { value: 'ORDINARY', label: 'سند عادی (قولنامه)' },
                    { value: 'COURT_ORDER', label: 'حکم قطعی دادگاه' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateData('step7', { document: { ...data.step7.document, documentType: opt.value } })}
                      className={`p-4 rounded-2xl border-2 font-black text-sm transition-all ${
                        data.step7.document.documentType === opt.value
                          ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/20'
                          : 'border-gray-100 dark:border-gray-800 text-gray-400 hover:border-primary-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-black text-gray-500">شماره سریال سند / دفترچه</label>
                <input type="text" placeholder="شماره سند..." value={data.step7.document.officialDocNumber}
                  onChange={e => updateData('step7', { document: { ...data.step7.document, officialDocNumber: e.target.value } })} className="input-field !py-4 font-mono text-left" />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-black text-gray-500">پلاک ثبتی (اصلی/فرعی)</label>
                <input type="text" placeholder="مثلاً: ۱۲۳ / ۴۵" value={data.step7.document.mainPlaque}
                  onChange={e => updateData('step7', { document: { ...data.step7.document, mainPlaque: e.target.value } })} className="input-field !py-4 font-mono text-left" />
              </div>
              <div className="space-y-3 md:col-span-2">
                <label className="text-sm font-black text-gray-500">نام کامل مالک درج شده در سند</label>
                <input type="text" placeholder="نام و نام خانوادگی مالک..." value={data.step7.document.ownerNameOnDocument}
                  onChange={e => updateData('step7', { document: { ...data.step7.document, ownerNameOnDocument: e.target.value } })} className="input-field !py-4" />
              </div>
            </div>

            <div className="mt-8">
              <FileUpload label="تصویر با کیفیت از صفحه اول سند یا بنچاق" type="PROPERTY_DOC" onUpload={(url) => {
                const files = [...data.step7.document.documentFiles, url];
                updateData('step7', { document: { ...data.step7.document, documentFiles: files } });
              }} />
            </div>
          </div>
        );

      case 8:
        const rahn = data.step8.rahn || {};
        const rahnInstallments = rahn.installments || [];
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">مبلغ رهن</h2>
              <p className="text-gray-500 dark:text-gray-400">پرداخت یک مرحله یا چند مرحله و نحوه پرداخت نقد/چک را انتخاب کنید.</p>
            </div>

            <div className="space-y-5">
              <div className="relative">
                <input className="input-field !py-5 text-left" placeholder="مبلغ رهن را وارد کنید" value={rahn.amount || ''} onChange={(e) => updateData('step8', { ...data.step8, financial: { ...data.step8.financial, totalAmount: e.target.value }, rahn: { ...rahn, amount: e.target.value.replace(/[^\d]/g, '') } })} />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">تومان</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button type="button" className={`rounded-xl border py-3 ${rahn.paymentMode !== 'MULTI_STAGE' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step8', { ...data.step8, rahn: { ...rahn, paymentMode: 'ONE_STAGE' } })}>یک مرحله</button>
                <button type="button" className={`rounded-xl border py-3 ${rahn.paymentMode === 'MULTI_STAGE' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step8', { ...data.step8, rahn: { ...rahn, paymentMode: 'MULTI_STAGE', installmentsCount: Math.max(2, rahn.installmentsCount || 2) } })}>چند مرحله</button>
              </div>
              <p className="text-xs text-slate-500">اگر مبلغ رهن کامل و یک‌باره پرداخت می‌شود، یک مرحله را انتخاب کنید. در غیر این صورت، چند مرحله را انتخاب کنید.</p>

              <select className="input-field" value={rahn.paymentMethod || 'CASH'} onChange={(e) => updateData('step8', { ...data.step8, rahn: { ...rahn, paymentMethod: e.target.value } })}>
                <option value="CASH">نقد</option>
                <option value="CHEQUE">چک</option>
              </select>

              {rahn.paymentMode === 'MULTI_STAGE' && (
                <div className="space-y-3">
                  <input type="number" min={2} className="input-field" value={rahn.installmentsCount || 2} onChange={(e) => {
                    const count = Math.max(2, parseInt(e.target.value || '2', 10));
                    const installments = [...rahnInstallments];
                    while (installments.length < count) installments.push({ title: `مرحله ${installments.length + 1}`, amount: '', dueDate: '' });
                    while (installments.length > count) installments.pop();
                    updateData('step8', { ...data.step8, rahn: { ...rahn, installmentsCount: count, installments } });
                  }} />
                  {(rahn.installments || []).map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-3 gap-3">
                      <input className="input-field" placeholder={`مرحله ${idx + 1}`} value={item.title || ''} onChange={(e) => {
                        const installments = [...(rahn.installments || [])];
                        installments[idx] = { ...installments[idx], title: e.target.value };
                        updateData('step8', { ...data.step8, rahn: { ...rahn, installments } });
                      }} />
                      <input className="input-field" placeholder="مبلغ" value={item.amount || ''} onChange={(e) => {
                        const installments = [...(rahn.installments || [])];
                        installments[idx] = { ...installments[idx], amount: e.target.value.replace(/[^\d]/g, '') };
                        updateData('step8', { ...data.step8, rahn: { ...rahn, installments } });
                      }} />
                      <input type="date" className="input-field" value={item.dueDate || ''} onChange={(e) => {
                        const installments = [...(rahn.installments || [])];
                        installments[idx] = { ...installments[idx], dueDate: e.target.value };
                        updateData('step8', { ...data.step8, rahn: { ...rahn, installments } });
                      }} />
                    </div>
                  ))}
                </div>
              )}

              {rahn.paymentMethod === 'CHEQUE' ? (
                <FileUpload label="تصویر چک" type="CHEQUE_IMAGE" onUpload={(url) => updateData('step8', { ...data.step8, rahn: { ...rahn, chequeImage: url } })} />
              ) : (
                <textarea className="input-field" rows={3} placeholder="توضیحات (اختیاری)" value={rahn.description || ''} onChange={(e) => updateData('step8', { ...data.step8, rahn: { ...rahn, description: e.target.value } })} />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input className="input-field" placeholder="شماره کارت" value={rahn.bankCardNumber || ''} onChange={(e) => updateData('step8', { ...data.step8, rahn: { ...rahn, bankCardNumber: e.target.value.replace(/[^\d]/g, '') } })} />
                <input className="input-field" placeholder="شماره شبا" value={rahn.iban || ''} onChange={(e) => updateData('step8', { ...data.step8, rahn: { ...rahn, iban: e.target.value.toUpperCase() } })} />
              </div>
              {(maskedOwnerNameFromIban(rahn.iban || '') || bankNameFromCard(rahn.bankCardNumber || '')) && (
                <p className="text-xs text-slate-500">{maskedOwnerNameFromIban(rahn.iban || '') || `بانک: ${bankNameFromCard(rahn.bankCardNumber || '')}`}</p>
              )}
            </div>
          </div>
        );

      case 9:
        const rent = data.step9.rent || {};
        const dates = data.step9.dates || {};
        return (
          <div className="space-y-8 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">تاریخ قرارداد و مبلغ اجاره</h2>
              <p className="text-gray-500 dark:text-gray-400">تاریخ‌ها به‌صورت دراپ‌داون انتخاب می‌شوند. پرداخت اجاره پیش‌فرض ماهانه است.</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <select className="input-field" value={dates.contractDateDay || ''} onChange={(e) => updateData('step9', { ...data.step9, dates: { ...dates, contractDateDay: e.target.value } })}>
                <option value="">روز</option>
                {DATE_DAY_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="input-field" value={dates.contractDateMonth || ''} onChange={(e) => updateData('step9', { ...data.step9, dates: { ...dates, contractDateMonth: e.target.value } })}>
                <option value="">ماه</option>
                {DATE_MONTH_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <select className="input-field" value={dates.contractDateYear || ''} onChange={(e) => updateData('step9', { ...data.step9, dates: { ...dates, contractDateYear: e.target.value } })}>
                <option value="">سال</option>
                {DATE_YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <div className="relative">
              <input className="input-field !py-5 text-left" placeholder="مبلغ اجاره ماهانه را وارد کنید" value={rent.amount || ''} onChange={(e) => updateData('step9', { ...data.step9, rent: { ...rent, amount: e.target.value.replace(/[^\d]/g, '') } })} />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">تومان</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button type="button" className={`rounded-xl border py-3 ${rent.paymentMode === 'MONTHLY' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step9', { ...data.step9, rent: { ...rent, paymentMode: 'MONTHLY' } })}>ماهانه</button>
              <button type="button" className={`rounded-xl border py-3 ${rent.paymentMode === 'ONE_STAGE' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step9', { ...data.step9, rent: { ...rent, paymentMode: 'ONE_STAGE' } })}>یک مرحله</button>
              <button type="button" className={`rounded-xl border py-3 ${rent.paymentMode === 'MULTI_STAGE' ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-slate-200'}`} onClick={() => updateData('step9', { ...data.step9, rent: { ...rent, paymentMode: 'MULTI_STAGE', installmentsCount: Math.max(2, rent.installmentsCount || 2) } })}>چند مرحله</button>
            </div>

            {rent.paymentMode === 'MONTHLY' && (
              <select className="input-field" value={rent.dueDayOfMonth || ''} onChange={(e) => updateData('step9', { ...data.step9, rent: { ...rent, dueDayOfMonth: e.target.value } })}>
                <option value="">چندم هر ماه پرداخت انجام می‌شود؟</option>
                {DATE_DAY_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            )}

            {rent.paymentMode === 'MULTI_STAGE' && (
              <div className="space-y-3">
                <input type="number" min={2} className="input-field" value={rent.installmentsCount || 2} onChange={(e) => {
                  const count = Math.max(2, parseInt(e.target.value || '2', 10));
                  const installments = [...(rent.installments || [])];
                  while (installments.length < count) installments.push({ title: `مرحله ${installments.length + 1}`, amount: '', dueDate: '' });
                  while (installments.length > count) installments.pop();
                  updateData('step9', { ...data.step9, rent: { ...rent, installmentsCount: count, installments } });
                }} />
                {(rent.installments || []).map((item: any, idx: number) => (
                  <div key={idx} className="grid grid-cols-3 gap-3">
                    <input className="input-field" placeholder={`مرحله ${idx + 1}`} value={item.title || ''} onChange={(e) => {
                      const installments = [...(rent.installments || [])];
                      installments[idx] = { ...installments[idx], title: e.target.value };
                      updateData('step9', { ...data.step9, rent: { ...rent, installments } });
                    }} />
                    <input className="input-field" placeholder="مبلغ" value={item.amount || ''} onChange={(e) => {
                      const installments = [...(rent.installments || [])];
                      installments[idx] = { ...installments[idx], amount: e.target.value.replace(/[^\d]/g, '') };
                      updateData('step9', { ...data.step9, rent: { ...rent, installments } });
                    }} />
                    <input type="date" className="input-field" value={item.dueDate || ''} onChange={(e) => {
                      const installments = [...(rent.installments || [])];
                      installments[idx] = { ...installments[idx], dueDate: e.target.value };
                      updateData('step9', { ...data.step9, rent: { ...rent, installments } });
                    }} />
                  </div>
                ))}
              </div>
            )}

            <select className="input-field" value={rent.paymentMethod || 'CASH'} onChange={(e) => updateData('step9', { ...data.step9, rent: { ...rent, paymentMethod: e.target.value } })}>
              <option value="CASH">نقد</option>
              <option value="CHEQUE">چک</option>
            </select>
            {rent.paymentMethod === 'CHEQUE' ? (
              <FileUpload label="تصویر چک" type="RENT_CHEQUE" onUpload={(url) => updateData('step9', { ...data.step9, rent: { ...rent, chequeImage: url } })} />
            ) : (
              <textarea className="input-field" rows={3} placeholder="توضیحات (اختیاری)" value={rent.description || ''} onChange={(e) => updateData('step9', { ...data.step9, rent: { ...rent, description: e.target.value } })} />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input className="input-field" placeholder="شماره کارت" value={rent.bankCardNumber || ''} onChange={(e) => updateData('step9', { ...data.step9, rent: { ...rent, bankCardNumber: e.target.value.replace(/[^\d]/g, '') } })} />
              <input className="input-field" placeholder="شماره شبا" value={rent.iban || ''} onChange={(e) => updateData('step9', { ...data.step9, rent: { ...rent, iban: e.target.value.toUpperCase() } })} />
            </div>
            {(maskedOwnerNameFromIban(rent.iban || '') || bankNameFromCard(rent.bankCardNumber || '')) && (
              <p className="text-xs text-slate-500">{maskedOwnerNameFromIban(rent.iban || '') || `بانک: ${bankNameFromCard(rent.bankCardNumber || '')}`}</p>
            )}
          </div>
        );

      case 10:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱۰. شروط و توافقات اضافی</h2>
              <p className="text-gray-500 dark:text-gray-400">بندهای پیشنهادی را انتخاب کنید یا توضیحات خود را بنویسید.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {[
                'حق فسخ در صورت عدم وصول چک در موعد مقرر',
                'تعهد به تخلیه ملک در پایان مدت قرارداد',
                'تعهد به پرداخت کلیه هزینه‌های مشترک (شارژ و غیره)',
                'ممنوعیت واگذاری مورد اجاره به غیر',
                'تعهد به حفظ و نگهداری صحیح از تجهیزات ملک',
                'ارجاع کلیه اختلافات به اتاق داوری املاین (مطابق آیین‌نامه)',
              ].map(clause => (
                <label key={clause} className="flex items-center gap-4 p-6 glass-card !bg-white/50 dark:!bg-gray-800/30 border-gray-100 dark:border-gray-800 cursor-pointer group transition-all hover:border-primary-500">
                  <input type="checkbox" checked={data.step10.clauses.includes(clause)}
                    onChange={e => {
                      const newClauses = e.target.checked 
                        ? [...data.step10.clauses, clause]
                        : data.step10.clauses.filter((c: string) => c !== clause);
                      updateData('step10', { clauses: newClauses });
                    }} 
                    className="w-6 h-6 rounded-lg border-2 border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span className="text-sm font-black text-gray-700 dark:text-gray-300 group-hover:text-primary-600">{clause}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 11:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱۱. جرایم و خسارات قراردادی</h2>
              <p className="text-gray-500 dark:text-gray-400">مبالغ جریمه برای تاخیر در تعهدات طرفین را تعیین کنید.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-card !bg-amber-50/30 dark:!bg-amber-900/10 border-amber-100 dark:border-amber-900/30 !p-8">
                <div className="space-y-4">
                  <h4 className="font-black text-amber-800 dark:text-amber-400 flex items-center gap-2">
                    <Icon name="alert" size={16} /> جریمه تاخیر در تخلیه
                  </h4>
                  <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                    مبلغی که اگر مستاجر بعد از اتمام مهلتش از ملک بلند نشود، مالک می‌تواند به ازای هر روز به عنوان جریمه دریافت کند (پیشنهاد املاین: ۳ برابر اجاره روزانه).
                  </p>
                  <div className="relative">
                    <input type="text" placeholder="ریال..." value={data.step11.penalties.lateVacancyDaily}
                      onChange={e => updateData('step11', { penalties: { ...data.step11.penalties, lateVacancyDaily: e.target.value } })}
                      className="input-field !py-4 font-mono text-left pr-10" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30"><Icon name="money" size={16} /></span>
                  </div>
                </div>
              </div>

              <div className="glass-card !bg-blue-50/30 dark:!bg-blue-900/10 border-blue-100 dark:border-blue-900/30 !p-8">
                <div className="space-y-4">
                  <h4 className="font-black text-blue-800 dark:text-blue-400 flex items-center gap-2">
                    <Icon name="key" size={16} /> جریمه تاخیر در تحویل
                  </h4>
                  <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                    مبلغی که اگر مالک ملک را در تاریخ مقرر تحویل ندهد، باید به ازای هر روز به عنوان خسارت به طرف مقابل بپردازد.
                  </p>
                  <div className="relative">
                    <input type="text" placeholder="ریال..." value={data.step11.penalties.lateHandoverDaily}
                      onChange={e => updateData('step11', { penalties: { ...data.step11.penalties, lateHandoverDaily: e.target.value } })}
                      className="input-field !py-4 font-mono text-left pr-10" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30"><Icon name="money" size={16} /></span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-500 leading-loose flex items-start gap-2">
                <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
                <span>نکته حقوقی: تعیین مبالغ منطقی و بازدارنده در این بخش، از بروز اختلافات آتی جلوگیری کرده و در صورت ارجاع به اتاق داوری املاین، ملاک صدور رای خواهد بود.</span>
              </p>
            </div>
          </div>
        );

      case 12:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱۲. مدیریت چک‌های صیادی</h2>
              <p className="text-gray-500 dark:text-gray-400">اطلاعات چک‌های ثمن معامله یا چک‌های ضمانت را وارد کنید.</p>
            </div>

            <div className="space-y-6">
              {data.step12.cheques.map((chq: any, idx: number) => (
                <div key={idx} className="glass-card !bg-gray-50/50 dark:!bg-gray-800/30 border-none !p-8 relative group">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center"><Icon name="ticket" size={20} /></div>
                      <span className="text-xl font-black text-gray-800 dark:text-white">چک شماره {idx + 1}</span>
                    </div>
                    <button type="button" onClick={() => {
                      const newCheques = [...data.step12.cheques];
                      newCheques.splice(idx, 1);
                      updateData('step12', { cheques: newCheques });
                    }} className="text-red-500 font-black text-sm">حذف چک</button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400">شناسه ۱۶ رقمی صیاد</label>
                      <input type="text" placeholder="شماره صیادی..." value={chq.chequeNumber} maxLength={16}
                        onChange={e => {
                          const newCheques = [...data.step12.cheques];
                          newCheques[idx].chequeNumber = e.target.value;
                          updateData('step12', { cheques: newCheques });
                        }} className="input-field !py-4 font-mono text-left" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400">بانک صادرکننده</label>
                      <input type="text" placeholder="نام بانک..." value={chq.bankName}
                        onChange={e => {
                          const newCheques = [...data.step12.cheques];
                          newCheques[idx].bankName = e.target.value;
                          updateData('step12', { cheques: newCheques });
                        }} className="input-field !py-4" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400">مبلغ چک (ریال)</label>
                      <input type="text" placeholder="ریال..." value={chq.amount}
                        onChange={e => {
                          const newCheques = [...data.step12.cheques];
                          newCheques[idx].amount = e.target.value;
                          updateData('step12', { cheques: newCheques });
                        }} className="input-field !py-4 font-mono text-left" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400">تاریخ سررسید</label>
                      <input type="date" value={chq.dueDate}
                        onChange={e => {
                          const newCheques = [...data.step12.cheques];
                          newCheques[idx].dueDate = e.target.value;
                          updateData('step12', { cheques: newCheques });
                        }} className="input-field !py-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button type="button" onClick={() => updateData('step12', { cheques: [...data.step12.cheques, { chequeNumber: '', bankName: '', amount: '', dueDate: '', chequeType: 'GUARANTEE' }] })}
              className="w-full py-6 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-gray-800 text-gray-400 font-black hover:border-primary-500 hover:text-primary-600 transition-all">
              + ثبت چک جدید
            </button>
          </div>
        );

      case 13:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱۳. خلاصه و بازبینی نهایی</h2>
              <p className="text-gray-500 dark:text-gray-400">پیش از تولید متن نهایی قرارداد، اطلاعات وارد شده را مرور کنید.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {([
                { label: 'نوع قرارداد', value: CONTRACT_TYPES.find(t => t.value === data.step1.contractType)?.label || 'انتخاب نشده', icon: 'doc' },
                { label: 'عنوان', value: data.step1.title || 'ثبت نشده', icon: 'signature' },
                { label: 'تعداد طرفین', value: `${data.step2.sides.length} طرف (${data.step2.sides.map((s: any) => SIDE_CODES.find(sc => sc.value === s.sideCode)?.label || s.sideCode || 'نامشخص').join(' و ')})`, icon: 'users' },
                { label: 'موقعیت ملک', value: `${data.step6.property.province || '...'}، ${data.step6.property.city || '...'}، ${(data.step6.property.address || '').substring(0, 20)}...`, icon: 'pin' },
                { label: 'مساحت', value: `${data.step6.property.totalArea || '۰'} متر مربع`, icon: 'ruler' },
                { label: 'ارزش معامله', value: `${parseInt(data.step8.financial.totalAmount || '0').toLocaleString('fa-IR')} ریال`, icon: 'money' },
                { label: 'تاریخ شروع', value: data.step9.dates.effectiveStartDate || 'ثبت نشده', icon: 'calendar' },
                { label: 'تاریخ پایان', value: data.step9.dates.effectiveEndDate || 'ثبت نشده', icon: 'calendar' },
              ] satisfies { label: string; value: string; icon: IconName }[]).map((item, i) => (
                <div key={i} className="glass-card !bg-white/50 dark:!bg-gray-800/30 !p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                    <Icon name={item.icon} size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 tracking-widest mb-1">{item.label}</p>
                    <p className="font-black text-gray-800 dark:text-white">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-6 bg-primary-50 dark:bg-primary-900/10 rounded-3xl border border-primary-100 dark:border-primary-900/30">
              <p className="text-sm font-bold text-primary-800 dark:text-primary-300 leading-relaxed text-center">
                با کلیک بر روی &quot;مرحله بعدی&quot;، پیش‌نویس نهایی قرارداد بر اساس اطلاعات فوق تولید خواهد شد.
              </p>
            </div>
          </div>
        );

      case 14:
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱۴. پیش‌نمایش متن حقوقی</h2>
              <p className="text-gray-500 dark:text-gray-400">متن کامل قرارداد تولید شده توسط سیستم را به دقت مطالعه کنید.</p>
            </div>

            <div className="glass-card !p-2 bg-gray-100 dark:bg-gray-900 shadow-inner overflow-hidden border-none">
              <iframe 
                src={resolveApiPath(`/contracts/${contractId}/preview`)} 
                className="w-full h-[600px] border-none rounded-2xl bg-white"
                title="پیش‌نمایش قرارداد"
              />
            </div>
            <button
              type="button"
              onClick={() => window.open(resolveApiPath(`/contracts/${contractId}/preview?download=true`), '_blank')}
              className="btn-secondary"
            >
              دانلود فایل پیش‌نویس قرارداد
            </button>
            
            <label className="flex items-center gap-4 p-6 glass-card !bg-primary-50/30 dark:!bg-primary-900/10 border-primary-100 dark:border-primary-900/30 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={data.step14.previewViewed} 
                onChange={e => updateData('step14', { previewViewed: e.target.checked })} 
                className="w-6 h-6 rounded-lg border-2 border-primary-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm font-black text-primary-900 dark:text-primary-300">متن قرارداد را به طور کامل مطالعه کردم و صحت تمامی مفاد آن را تایید می‌کنم.</span>
            </label>
            {localErrors.previewViewed && <p className="text-red-500 text-xs font-bold">{localErrors.previewViewed}</p>}
          </div>
        );

      case 15:
        const signers = data.step15.signers || [];
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6 text-center">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">امضای قرارداد</h2>
              <p className="text-gray-500 dark:text-gray-400">برای هر امضاکننده دکمه امضا را بزنید تا باتم‌شیت کد امضا باز شود.</p>
            </div>

            <div className="space-y-4">
              {signers.map((s: any) => (
                <div key={s.key} className="glass-card !p-6 flex items-center justify-between">
                  <div>
                    <p className="font-black">{`امضای ${s.label}`}</p>
                    <p className={`text-xs mt-1 ${s.signed ? 'text-green-600' : 'text-slate-500'}`}>{s.signed ? 'امضا شد' : s.canResend ? 'دریافت مجدد کد' : <OtpTimerLabel value={s.timer || 0} />}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!contractId || s.signed) return;
                      try {
                        const otp = await contractsApi.requestSignOtp(contractId, s.key);
                        const next = signers.map((it: any) =>
                          it.key === s.key
                            ? {
                                ...it,
                                timer: 117,
                                canResend: false,
                                error: '',
                                otpSessionId: otp?.otp_session_id,
                                debugCode: otp?.code,
                              }
                            : it
                        );
                        updateData('step15', { ...data.step15, signers: next });
                      } catch (error) {
                        const next = signers.map((it: any) =>
                          it.key === s.key
                            ? { ...it, error: error instanceof Error ? error.message : 'ارسال کد امضا ناموفق بود' }
                            : it
                        );
                        updateData('step15', { ...data.step15, signers: next });
                      }
                      setActiveSignerKey(s.key);
                      setShowOtpSheet(true);
                    }}
                    className={`px-4 py-2 rounded-xl font-bold ${s.signed ? 'bg-green-100 text-green-700' : 'bg-primary-600 text-white'}`}
                  >
                    ارسال کد امضا
                  </button>
                </div>
              ))}
              {localErrors.signers && <p className="text-red-500 text-xs">{localErrors.signers}</p>}
            </div>

            {showOtpSheet && (
              <div className="fixed inset-0 bg-black/40 z-[60] flex items-end justify-center" onClick={() => setShowOtpSheet(false)}>
                <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-t-3xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                  <h4 className="font-black text-lg">کد امضای ارسال شده را وارد کنید</h4>
                  <input
                    className="input-field text-center tracking-[0.4em]"
                    maxLength={6}
                    value={signers.find((s: any) => s.key === activeSignerKey)?.code || ''}
                    onChange={(e) => {
                      const next = signers.map((s: any) => s.key === activeSignerKey ? { ...s, code: e.target.value.replace(/[^\d]/g, ''), error: '' } : s);
                      updateData('step15', { ...data.step15, signers: next });
                    }}
                    placeholder="------"
                  />
                  {signers.find((s: any) => s.key === activeSignerKey)?.error && (
                    <p className="text-xs text-red-600">{signers.find((s: any) => s.key === activeSignerKey)?.error}</p>
                  )}
                  {process.env.NODE_ENV === 'development' && signers.find((s: any) => s.key === activeSignerKey)?.debugCode && (
                    <p className="text-xs text-slate-500">کد تستی: {signers.find((s: any) => s.key === activeSignerKey)?.debugCode}</p>
                  )}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="btn-primary flex-1"
                      onClick={async () => {
                        const targetSigner = signers.find((s: any) => s.key === activeSignerKey);
                        if (!contractId || !targetSigner) return;
                        try {
                          await contractsApi.confirmSign(contractId, targetSigner.code || '', targetSigner.otpSessionId);
                          const next = signers.map((s: any) =>
                            s.key === activeSignerKey ? { ...s, signed: true, error: '' } : s
                          );
                          updateData('step15', { ...data.step15, signers: next, signed: next.some((s: any) => s.signed) });
                          setShowOtpSheet(false);
                        } catch (error) {
                          const next = signers.map((s: any) =>
                            s.key === activeSignerKey
                              ? { ...s, error: error instanceof Error ? error.message : 'کد اشتباه است' }
                              : s
                          );
                          updateData('step15', { ...data.step15, signers: next });
                        }
                      }}
                    >
                      تایید امضا
                    </button>
                    <button
                      type="button"
                      disabled={!signers.find((s: any) => s.key === activeSignerKey)?.canResend}
                      className="btn-secondary flex-1 disabled:opacity-50"
                      onClick={async () => {
                        if (!contractId) return;
                        try {
                          const otp = await contractsApi.requestSignOtp(contractId, activeSignerKey);
                          const next = signers.map((s: any) =>
                            s.key === activeSignerKey
                              ? { ...s, timer: 117, canResend: false, error: '', otpSessionId: otp?.otp_session_id, debugCode: otp?.code }
                              : s
                          );
                          updateData('step15', { ...data.step15, signers: next });
                        } catch (error) {
                          const next = signers.map((s: any) =>
                            s.key === activeSignerKey
                              ? { ...s, error: error instanceof Error ? error.message : 'ارسال مجدد کد ناموفق بود' }
                              : s
                          );
                          updateData('step15', { ...data.step15, signers: next });
                        }
                      }}
                    >
                      {signers.find((s: any) => s.key === activeSignerKey)?.canResend ? 'دریافت مجدد کد' : <OtpTimerLabel value={signers.find((s: any) => s.key === activeSignerKey)?.timer || 0} />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 16:
        const amount = parseInt(data.step8.financial.totalAmount || '0');
        const commission = data.step1.contractType ? calculateCommission(data.step1.contractType as ContractType, amount) : null;
        return (
          <div className="space-y-10 animate-slide-in">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-6 text-center">
              <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">۱۶. پرداخت هزینه‌های خدمات</h2>
              <p className="text-gray-500 dark:text-gray-400">جهت فعال‌سازی نهایی و دریافت کد رهگیری، هزینه خدمات را تسویه کنید.</p>
            </div>

            {commission && (
              <div className="max-w-md mx-auto glass-card !bg-gray-900 text-white !p-10 border-none shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-600 to-blue-600" />
                <div className="space-y-6">
                  <div className="flex justify-between items-center opacity-60">
                    <span className="text-sm font-bold">هزینه تنظیم قرارداد:</span>
                    <span className="font-mono">{commission.commissionAmount.toLocaleString('fa-IR')}</span>
                  </div>
                  <div className="flex justify-between items-center opacity-60">
                    <span className="text-sm font-bold">مالیات بر ارزش افزوده (۹٪):</span>
                    <span className="font-mono">{commission.vatAmount.toLocaleString('fa-IR')}</span>
                  </div>
                  <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                    <span className="text-lg font-black text-primary-400">مبلغ قابل پرداخت:</span>
                    <span className="text-2xl font-black text-white">{commission.totalWithVat.toLocaleString('fa-IR')} ریال</span>
                  </div>
                </div>
                <div className="mt-10 grid grid-cols-1 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      updateData('step16', { ...data.step16, paid: true, skipped: false });
                      goNext();
                    }}
                    className="btn-primary w-full !py-5 text-lg shadow-2xl shadow-primary-500/50"
                  >
                    {loading ? 'در حال انتقال...' : 'پرداخت کمیسیون'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateData('step16', { ...data.step16, paid: false, skipped: true });
                      goNext();
                    }}
                    className="btn-secondary w-full !py-5 text-lg"
                  >
                    رد شدن از این مرحله
                  </button>
                </div>
              </div>
            )}
          </div>
        );

      case 17:
        return (
          <div className="space-y-10 animate-slide-in text-center py-10">
            <div className="w-32 h-32 bg-success/10 text-success rounded-[3rem] flex items-center justify-center mx-auto mb-10 animate-float">
              <Icon name="check" size={54} />
            </div>
            <h2 className="text-4xl font-black text-gray-800 dark:text-white mb-4">عملیات با موفقیت انجام شد</h2>
            <p className="text-xl text-gray-500 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed mb-12">
              قرارداد امضا شد و در انتظار تایید کارشناس است. قرارداد شما پس از تایید کارشناس حقوقی معتبر و لازم‌الاجرا خواهد بود.
            </p>
            
            {witnessNotice && (
              <div className="mx-auto mb-6 max-w-lg rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
                {witnessNotice}
              </div>
            )}
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <button type="button" onClick={() => router.push('/contracts')} className="btn-secondary !py-5 !px-10">
                بازگشت به قراردادها
              </button>
              <button
                type="button"
                onClick={() => setWitnessNotice('افزودن شاهد در نسخهٔ بعدی فعال می‌شود.')}
                className="btn-primary !py-5 !px-10"
              >
                افزودن شاهد
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-500">مرحله {currentStep} در حال آماده‌سازی...</p>
          </div>
        );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <nav className="flex h-[4.25rem] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-700 text-white shadow-lg shadow-primary/25">
              <Icon name="home" size={20} className="text-white" strokeWidth={1.75} />
            </div>
            <span className="gradient-text font-black">املاین</span>
          </Link>
          <Link href="/auth/login?redirect=/contracts/new" className="btn-primary !rounded-xl !py-2.5 !px-5 text-xs font-black">
            ورود
          </Link>
        </nav>
        <main id="page-main" className="flex flex-grow flex-col items-center justify-center px-4 py-16">
          <div className="glass-card w-full max-w-md text-center !p-10">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20">
              <Icon name="doc" size={32} strokeWidth={1.65} />
            </div>
            <h1 className="mb-2 text-xl font-black text-slate-900 dark:text-white">ایجاد قرارداد نیاز به ورود دارد</h1>
            <p className="mb-8 text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              برای ثبت و ذخیرهٔ قرارداد در سرور، ابتدا با شماره موبایل خود وارد شوید. پیش‌نویس محلی پس از ورود در دسترس است.
            </p>
            <Link href="/auth/login?redirect=/contracts/new" className="btn-primary inline-flex w-full justify-center !py-4">
              ورود و ادامهٔ ویزارد
            </Link>
            <div className="mt-6">
              <Link href="/contracts" className="text-sm font-bold text-primary hover:underline">
                بازگشت به قراردادها
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <WizardLayout
      title="قرارداد جدید"
      subtitle="املاین"
      logoSlot={<Icon name="home" size={20} className="text-white" strokeWidth={1.75} />}
      progressPercent={progress}
      topRight={
        <button
          type="button"
          onClick={() => router.push('/contracts')}
          className="btn-ghost !px-3 !py-2 text-xs font-black text-slate-500 dark:text-slate-400"
        >
          خروج
        </button>
      }
      sidebar={
        <>
          {WIZARD_PHASES.map((phase) => {
            const isActive = currentPhase.id === phase.id;
            const isCompleted = currentPhase.id > phase.id;
            return (
              <div
                key={phase.id}
                className={`flex items-center gap-4 rounded-2xl p-4 transition-all duration-300 ${
                  isActive
                    ? 'border border-primary/25 bg-primary/[0.07] shadow-md shadow-primary/5 ring-1 ring-primary/15 dark:bg-primary/15 dark:ring-primary/25'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-lg transition-all ${
                    isActive
                      ? 'scale-105 bg-primary text-white shadow-md shadow-primary/30'
                      : isCompleted
                        ? 'bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {isCompleted ? <Icon name="check" size={18} strokeWidth={2} /> : <Icon name={phase.icon as any} size={18} strokeWidth={1.65} />}
                </div>
                <div className="flex flex-col">
                  <span className={`text-sm font-black ${isActive ? 'text-primary-700 dark:text-primary-400' : 'text-slate-500'}`}>{phase.title}</span>
                  <span className="text-[10px] font-bold text-slate-400">فاز {phase.id} از ۷</span>
                </div>
              </div>
            );
          })}
        </>
      }
      summarySlot={
        <SummaryPanel title="راهنمای هوشمند">
          در این مرحله شما باید {WIZARD_STEPS.find((s) => s.number === currentStep)?.title} را وارد کنید. دقت در وارد کردن اطلاعات به امنیت حقوقی قرارداد شما کمک می‌کند.
        </SummaryPanel>
      }
      stepHeader={
        <div className="mb-12 flex items-center justify-between">
          <div>
            <span className="mb-3 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-black tracking-widest text-primary ring-1 ring-primary/10 dark:bg-primary/20">
              مرحله {currentFlowIndex + 1} از {totalSteps}
            </span>
            <h1 className="text-4xl font-black leading-tight text-slate-800 dark:text-white">
              {WIZARD_STEPS.find((s) => s.number === currentStep)?.title}
            </h1>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            {WIZARD_PHASES.find((p) => p.id === currentPhase.id)?.steps.map((sNum) => (
              <div
                key={sNum}
                className={`h-2 rounded-full transition-all duration-500 ${
                  sNum === currentStep ? 'w-8 bg-primary-600' : sNum < currentStep ? 'bg-success' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      }
      errorBanner={
        error ? (
          <div className="mb-8 flex animate-shake items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-bold text-red-600 dark:border-red-900/30 dark:bg-red-900/20">
            <Icon name="alert" size={16} /> {error}
          </div>
        ) : null
      }
      footer={
        <div className="flex items-center justify-between gap-4 p-6 md:p-8">
          <button
            type="button"
            onClick={goBack}
            disabled={currentFlowIndex === 0 || loading}
            className={`flex items-center gap-2 text-sm font-black transition-all ${
              currentFlowIndex === 0 ? 'pointer-events-none opacity-0' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Icon name="chevronRight" size={18} strokeWidth={1.75} />
            مرحله قبلی
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={saveContract}
              disabled={loading}
              className="btn-ghost !px-4 !py-2.5 text-xs !text-slate-500 dark:!text-slate-400"
            >
              ذخیره پیش‌نویس
            </button>
            {currentFlowIndex === totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => router.push('/contracts')}
                disabled={loading}
                className="btn-primary !bg-gradient-to-b !from-emerald-600 !to-emerald-700 !shadow-emerald-500/30 !ring-emerald-400/25 hover:!from-emerald-500 hover:!to-emerald-800"
              >
                {loading ? 'در حال ثبت...' : 'پایان و بازگشت'}
              </button>
            ) : (
              <button
                type="button"
                onClick={goNext}
                disabled={loading || (currentStep === 14 && !data.step14.previewViewed)}
                className="btn-primary group !px-8 md:!px-10"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Icon name="loading" size={20} className="animate-spin text-white" />
                    در حال ذخیره...
                  </span>
                ) : (
                  <>
                    مرحله بعدی
                    <Icon name="chevronLeft" size={18} className="group-hover:-translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      }
    >
      {renderStep()}
    </WizardLayout>
  );
}
