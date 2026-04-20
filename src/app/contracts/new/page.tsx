'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { validateWizardStep, validateNationalId, validateMobile, validatePostalCode } from '@/lib/validation';
import { calculateCommission } from '@/services/commission';
import type { ContractType } from '@/types/contract';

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

interface WizardData {
  step1: { contractType: string; contractSubtype: string; title: string; creationMode: string; requiresTrackingCheck: boolean };
  step2: { sides: { sideCode: string; partyCount: number; signatureRuleMode: string }[] };
  step3: { members: { identityId: string; firstName: string; lastName: string; nationalId: string; mobile: string; fatherName: string }[] };
  step4: { entities: { entityId: string; legalName: string; nationalEntityId: string; registrationNumber: string }[] };
  step6: { property: { propertyType: string; usageType: string; province: string; city: string; address: string; postalCode: string; totalArea: string; floorNumber: string; unitNumber: string; hasParking: boolean; hasElevator: boolean } };
  step7: { document: { documentType: string; officialDocNumber: string; mainPlaque: string; ownerNameOnDocument: string; restrictionType: string } };
  step8: { financial: { totalAmount: string; currency: string; paymentType: string; depositAmount: string; monthlyRentAmount: string; earnestMoneyAmount: string } };
  step9: { dates: { effectiveStartDate: string; effectiveEndDate: string } };
  step10: { clauses: string[] };
  step11: { condition: { conditionType: string; description: string; expectedDate: string } };
  step12: { cheques: { chequeNumber: string; bankName: string; accountNumber: string; amount: string; dueDate: string }[] };
  step15: { signed: boolean };
}

const initialData: WizardData = {
  step1: { contractType: '', contractSubtype: '', title: '', creationMode: 'DIRECT', requiresTrackingCheck: true },
  step2: { sides: [{ sideCode: 'LANDLORD', partyCount: 1, signatureRuleMode: 'ALL' }] },
  step3: { members: [] },
  step4: { entities: [] },
  step6: { property: { propertyType: 'APARTMENT', usageType: 'RESIDENTIAL', province: '', city: '', address: '', postalCode: '', totalArea: '', floorNumber: '', unitNumber: '', hasParking: false, hasElevator: false } },
  step7: { document: { documentType: 'ORDINARY', officialDocNumber: '', mainPlaque: '', ownerNameOnDocument: '', restrictionType: 'NONE' } },
  step8: { financial: { totalAmount: '', currency: 'RIAL', paymentType: 'CASH', depositAmount: '', monthlyRentAmount: '', earnestMoneyAmount: '' } },
  step9: { dates: { effectiveStartDate: '', effectiveEndDate: '' } },
  step10: { clauses: [] },
  step11: { condition: { conditionType: '', description: '', expectedDate: '' } },
  step12: { cheques: [] },
  step15: { signed: false },
};

export default function NewContractPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<WizardData>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewViewed, setPreviewViewed] = useState(false);
  const [saving, setSaving] = useState(false);

  const totalSteps = 17;
  const progress = Math.round((currentStep / totalSteps) * 100);

  const validateCurrentStep = useCallback((): boolean => {
    const stepErrors: Record<string, string> = {};
    const validation = validateWizardStep(currentStep, {
      contractType: data.step1.contractType,
      sides: data.step2.sides,
      members: data.step3.members,
      property: data.step6.property,
      financial: data.step8.financial,
      dates: data.step9.dates,
    });
    
    validation.errors.forEach(e => {
      stepErrors[e.field] = e.message;
    });
    
    setErrors(stepErrors);
    return validation.valid;
  }, [currentStep, data]);

  const goNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep(s => Math.min(totalSteps, s + 1));
    }
  };

  const goBack = () => {
    setCurrentStep(s => Math.max(1, s - 1));
  };

  const saveContract = () => {
    setSaving(true);
    const contracts = JSON.parse(localStorage.getItem('amline_contracts') || '[]');
    const contract = {
      id: crypto.randomUUID(),
      ...data,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
    };
    contracts.push(contract);
    localStorage.setItem('amline_contracts', JSON.stringify(contracts));
    setSaving(false);
    router.push('/contracts');
  };

  const selectedContractType = CONTRACT_TYPES.find(t => t.value === data.step1.contractType);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۱. انتخاب نوع قرارداد</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CONTRACT_TYPES.map(type => (
                <button key={type.value} type="button" onClick={() => setData(d => ({ ...d, step1: { ...d.step1, contractType: type.value } }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${data.step1.contractType === type.value ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 hover:border-primary-300'}`}>
                  {type.label}
                </button>
              ))}
            </div>
            {selectedContractType?.subtypes && (
              <div>
                <label className="block text-sm font-medium mb-2">زیرنوع</label>
                <select value={data.step1.contractSubtype} onChange={e => setData(d => ({ ...d, step1: { ...d.step1, contractSubtype: e.target.value } }))}
                  className="input-field">
                  <option value="">انتخاب کنید</option>
                  {selectedContractType.subtypes.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <input type="text" placeholder="عنوان قرارداد (اختیاری)" value={data.step1.title}
              onChange={e => setData(d => ({ ...d, step1: { ...d.step1, title: e.target.value } }))} className="input-field" />
            {errors.contractType && <p className="text-red-500 text-sm">{errors.contractType}</p>}
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۲. تعریف ساختار طرفین</h2>
            {data.step2.sides.map((side, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-medium">طرف {idx + 1}</span>
                  {idx > 0 && <button type="button" onClick={() => {
                    const newSides = [...data.step2.sides];
                    newSides.splice(idx, 1);
                    setData(d => ({ ...d, step2: { sides: newSides } }));
                  }} className="text-red-500 text-sm">حذف</button>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select value={side.sideCode} onChange={e => {
                    const newSides = [...data.step2.sides];
                    newSides[idx].sideCode = e.target.value;
                    setData(d => ({ ...d, step2: { sides: newSides } }));
                  }} className="input-field">
                    <option value="">انتخاب کنید</option>
                    {SIDE_CODES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <input type="number" placeholder="تعداد اعضا" value={side.partyCount} min={1} max={10}
                    onChange={e => {
                      const newSides = [...data.step2.sides];
                      newSides[idx].partyCount = parseInt(e.target.value) || 1;
                      setData(d => ({ ...d, step2: { sides: newSides } }));
                    }} className="input-field" />
                </div>
              </div>
            ))}
            <button type="button" onClick={() => setData(d => ({ ...d, step2: { sides: [...d.step2.sides, { sideCode: '', partyCount: 1, signatureRuleMode: 'ALL' }] } }))}
              className="btn-secondary">+ افزودن طرف</button>
          </div>
        );

      case 3:
        const totalMembers = data.step2.sides.reduce((sum, s) => sum + s.partyCount, 0);
        const members = data.step3.members;
        while (members.length < totalMembers) {
          members.push({ identityId: '', firstName: '', lastName: '', nationalId: '', mobile: '', fatherName: '' });
        }
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۳. اطلاعات طرفین</h2>
            {members.map((member, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl">
                <h4 className="font-medium mb-3">طرف {Math.floor(idx / 2) + 1} - نفر {idx % 2 + 1}</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="نام" value={member.firstName}
                    onChange={e => {
                      const newMembers = [...members];
                      newMembers[idx].firstName = e.target.value;
                      setData(d => ({ ...d, step3: { members: newMembers } }));
                    }} className="input-field" />
                  <input type="text" placeholder="نام خانوادگی" value={member.lastName}
                    onChange={e => {
                      const newMembers = [...members];
                      newMembers[idx].lastName = e.target.value;
                      setData(d => ({ ...d, step3: { members: newMembers } }));
                    }} className="input-field" />
                  <input type="text" placeholder="کد ملی (۱۰ رقم)" value={member.nationalId} maxLength={10}
                    onChange={e => {
                      const newMembers = [...members];
                      newMembers[idx].nationalId = e.target.value;
                      setData(d => ({ ...d, step3: { members: newMembers } }));
                    }} className="input-field" />
                  <input type="text" placeholder="نام پدر" value={member.fatherName}
                    onChange={e => {
                      const newMembers = [...members];
                      newMembers[idx].fatherName = e.target.value;
                      setData(d => ({ ...d, step3: { members: newMembers } }));
                    }} className="input-field" />
                  <input type="text" placeholder="موبایل" value={member.mobile} maxLength={11}
                    onChange={e => {
                      const newMembers = [...members];
                      newMembers[idx].mobile = e.target.value;
                      setData(d => ({ ...d, step3: { members: newMembers } }));
                    }} className="input-field col-span-2" />
                </div>
              </div>
            ))}
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۶. اطلاعات ملک</h2>
            <div className="grid grid-cols-2 gap-3">
              <select value={data.step6.property.propertyType} onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, propertyType: e.target.value } } }))}
                className="input-field">
                <option value="">نوع ملک</option>
                {PROPERTY_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
              <select value={data.step6.property.usageType} onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, usageType: e.target.value } } }))}
                className="input-field">
                <option value="">کاربری</option>
                {USAGE_TYPES.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
              <select value={data.step6.property.province} onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, province: e.target.value } } }))}
                className="input-field">
                <option value="">استان</option>
                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <input type="text" placeholder="شهر" value={data.step6.property.city}
                onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, city: e.target.value } } }))} className="input-field" />
            </div>
            <textarea placeholder="آدرس کامل" value={data.step6.property.address} rows={2}
              onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, address: e.target.value } } }))} className="input-field" />
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="کدپستی (۱۰ رقم)" value={data.step6.property.postalCode} maxLength={10}
                onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, postalCode: e.target.value } } }))} className="input-field" />
              <input type="text" placeholder="مساحت (متر مربع)" value={data.step6.property.totalArea}
                onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, totalArea: e.target.value } } }))} className="input-field" />
            </div>
            {data.step6.property.propertyType === 'APARTMENT' && (
              <div className="grid grid-cols-3 gap-3">
                <input type="number" placeholder="طبقه" value={data.step6.property.floorNumber}
                  onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, floorNumber: e.target.value } } }))} className="input-field" />
                <input type="text" placeholder="واحد" value={data.step6.property.unitNumber}
                  onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, unitNumber: e.target.value } } }))} className="input-field" />
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={data.step6.property.hasParking}
                    onChange={e => setData(d => ({ ...d, step6: { ...d.step6, property: { ...d.step6.property, hasParking: e.target.checked } } }))} />
                  پارکینگ
                </label>
              </div>
            )}
            {errors.property && <p className="text-red-500 text-sm">{errors.property}</p>}
          </div>
        );

      case 8:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۸. اطلاعات مالی</h2>
            <input type="text" placeholder="مبلغ کل (ریال)" value={data.step8.financial.totalAmount}
              onChange={e => setData(d => ({ ...d, step8: { ...d.step8, financial: { ...d.step8.financial, totalAmount: e.target.value } } }))} className="input-field text-left" />
            <select value={data.step8.financial.paymentType} onChange={e => setData(d => ({ ...d, step8: { ...d.step8, financial: { ...d.step8.financial, paymentType: e.target.value } } }))}
              className="input-field">
              <option value="CASH">نقدی</option>
              <option value="CHEQUE">چک</option>
              <option value="INSTALLMENT">قسطی</option>
            </select>
            {data.step1.contractType === 'RENT' && (
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="ودیعه (ریال)" value={data.step8.financial.depositAmount}
                  onChange={e => setData(d => ({ ...d, step8: { ...d.step8, financial: { ...d.step8.financial, depositAmount: e.target.value } } }))} className="input-field" />
                <input type="text" placeholder="اجاره ماهانه (ریال)" value={data.step8.financial.monthlyRentAmount}
                  onChange={e => setData(d => ({ ...d, step8: { ...d.step8, financial: { ...d.step8.financial, monthlyRentAmount: e.target.value } } }))} className="input-field" />
              </div>
            )}
            {data.step1.contractType === 'SALE' && (
              <input type="text" placeholder="بیعانه (ریال)" value={data.step8.financial.earnestMoneyAmount}
                onChange={e => setData(d => ({ ...d, step8: { ...d.step8, financial: { ...d.step8.financial, earnestMoneyAmount: e.target.value } } }))} className="input-field" />
            )}
          </div>
        );

      case 9:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۹. تاریخ‌ها</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm mb-1">تاریخ شروع</label>
                <input type="date" value={data.step9.dates.effectiveStartDate}
                  onChange={e => setData(d => ({ ...d, step9: { ...d.step9, dates: { ...d.step9.dates, effectiveStartDate: e.target.value } } }))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm mb-1">تاریخ پایان</label>
                <input type="date" value={data.step9.dates.effectiveEndDate}
                  onChange={e => setData(d => ({ ...d, step9: { ...d.step9, dates: { ...d.step9.dates, effectiveEndDate: e.target.value } } }))} className="input-field" />
              </div>
            </div>
          </div>
        );

      case 13:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۱۳. خلاصه قرارداد</h2>
            <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm">
              <p><span className="font-medium">نوع:</span> {CONTRACT_TYPES.find(t => t.value === data.step1.contractType)?.label}</p>
              {data.step1.title && <p><span className="font-medium">عنوان:</span> {data.step1.title}</p>}
              <p><span className="font-medium">تعداد طرفین:</span> {data.step2.sides.length}</p>
              <p><span className="font-medium">ملک:</span> {data.step6.property.propertyType} - {data.step6.property.city}</p>
              <p><span className="font-medium">مبلغ:</span> {parseInt(data.step8.financial.totalAmount || '0').toLocaleString('fa-IR')} ریال</p>
            </div>
          </div>
        );

      case 14:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۱۴. پیش‌نمایش قرارداد</h2>
            <div className="bg-gray-100 p-8 rounded-xl text-center">
              <p className="mb-4">پیش‌نمایش قرارداد پس از ذخیره نمایش داده می‌شود</p>
              <button type="button" onClick={() => setPreviewViewed(true)} className="btn-primary">
                مشاهده پیش‌نمایش
              </button>
            </div>
            {previewViewed && <p className="text-green-600 text-sm">✓ پیش‌نمایش مشاهده شد</p>}
          </div>
        );

      case 15:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۱۵. امضای قرارداد</h2>
            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="mb-4">برای امضای قرارداد، کد OTP به شماره موبایل شما ارسال می‌شود</p>
              <input type="text" placeholder="کد ۶ رقمی" className="input-field text-center text-lg tracking-widest" maxLength={6} />
            </div>
          </div>
        );

      case 16:
        const amount = parseInt(data.step8.financial.totalAmount || '0');
        const commission = data.step1.contractType ? calculateCommission(data.step1.contractType as ContractType, amount) : null;
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۱۶. پرداخت کمیسیون</h2>
            {commission && (
              <div className="bg-gray-50 p-4 rounded-xl">
                <div className="flex justify-between mb-2"><span>کمیسیون:</span> <span>{commission.commissionAmount.toLocaleString('fa-IR')} ریال</span></div>
                <div className="flex justify-between mb-2"><span>مالیات (۹٪):</span> <span>{commission.vatAmount.toLocaleString('fa-IR')} ریال</span></div>
                <div className="flex justify-between font-bold border-t pt-2"><span>مجموع:</span> <span>{commission.totalWithVat.toLocaleString('fa-IR')} ریال</span></div>
              </div>
            )}
          </div>
        );

      case 17:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">۱۷. تأیید نهایی</h2>
            <div className="bg-green-50 p-4 rounded-xl text-center">
              <div className="text-4xl mb-2">✓</div>
              <p className="font-medium">قرارداد آماده است</p>
              <p className="text-sm text-gray-500 mt-2">پس از ذخیره، قرارداد وضعیت "پیش‌نویس" دارد</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-xl font-bold">قرارداد جدید</h1>
            <span className="text-sm text-gray-500">مرحله {currentStep} از {totalSteps}</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full">
            <div className="h-full bg-primary-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 mb-6">
          {renderStep()}
        </div>

        <div className="flex justify-between">
          <button type="button" onClick={goBack} disabled={currentStep === 1} className="btn-secondary">
            قبلی
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={saveContract} disabled={saving} className="btn-secondary">
              {saving ? '...' : 'ذخیره'}
            </button>
            {currentStep < totalSteps ? (
              <button type="button" onClick={goNext} className="btn-primary">
                بعدی
              </button>
            ) : (
              <button type="button" onClick={saveContract} className="btn-primary">
                ایجاد قرارداد
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}