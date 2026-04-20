# ERD - موجودیت‌ها و روابط

## نمودار روابط

```mermaid
erDiagram
    USER_ACCOUNT ||--o{ USER_MOBILE : has
    USER_ACCOUNT ||--o{ SUPPORT_TICKET : creates
    USER_ACCOUNT ||--o{ SUPPORT_CONVERSATION : participates

    LEGAL_IDENTITY ||--o{ PARTY_MEMBER : references
    LEGAL_ENTITY ||--o{ PARTY_MEMBER : references

    CONTRACT ||--o{ CONTRACT_VERSION : versions
    CONTRACT ||--o{ CONTRACT_SIDE : has
    CONTRACT ||--o{ PARTY : has
    CONTRACT ||--|| PROPERTY : describes
    CONTRACT ||--|| PROPERTY_DOCUMENT : has
    CONTRACT ||--|| CONTRACT_FINANCIAL : has
    CONTRACT ||--o{ RENT_TERMS : optional
    CONTRACT ||--o{ SALE_TERMS : optional
    CONTRACT ||--o{ INSTALLMENT_PLAN : optional
    CONTRACT ||--o{ COMMISSION_RECORD : has
    CONTRACT ||--o{ PAYMENT_TRANSACTION : has
    CONTRACT ||--o{ TRACKING_CODE_REQUEST : has
    CONTRACT ||--o{ LEGAL_ACTION : has
    CONTRACT ||--o{ DISPUTE : has
    CONTRACT ||--o{ CONDITIONAL_REQUIREMENT : has
    CONTRACT ||--o{ CHEQUE_RECORD : has
    CONTRACT ||--o{ REVIEW_BUNDLE : has
    CONTRACT ||--o{ NOTIFICATION : emits
    CONTRACT ||--o{ AUDIT_LOG : writes

    PARTY ||--o{ PARTY_MEMBER : contains
    CONTRACT_SIDE ||--o{ PARTY : groups

    CONTRACT_VERSION ||--o{ SIGNATURE_RECORD : has
    CONTRACT_VERSION ||--o{ ASSISTED_CONSENT : has

    AUTHORITY ||--o{ PARTY_MEMBER : enables
    AUTHORITY ||--|| MANAGED_DOCUMENT : backed_by

    REVIEW_BUNDLE ||--o{ REVIEW_DECISION : has
    REVIEW_BUNDLE ||--o{ REVIEW_COMMENT : has

    INSTALLMENT_PLAN ||--o{ INSTALLMENT_ITEM : contains

    SUPPORT_TICKET ||--o{ SUPPORT_MESSAGE : has
    SUPPORT_CONVERSATION ||--o{ SUPPORT_MESSAGE : has

    LEAD ||--o{ ADVISOR_LEAD_ASSIGNMENT : assigned
```

---

## موجودیت‌های اصلی

### USER_ACCOUNT

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| primary_national_id | VARCHAR(10) | کد ملی اصلی |
| created_at | TIMESTAMP | تاریخ ایجاد |
| kyc_level | INT | سطح KYC |

### USER_MOBILE

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| user_account_id | UUID | کلید خارجی |
| mobile | VARCHAR(11) | شماره موبایل |
| is_verified | BOOLEAN | تأیید شده |

### LEGAL_IDENTITY

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| national_id | VARCHAR(10) | کد ملی |
| first_name | VARCHAR(100) | نام |
| last_name | VARCHAR(100) | نام خانوادگی |
| father_name | VARCHAR(100) | نام پدر |
| birth_date | DATE | تاریخ تولد |
| mobile | VARCHAR(11) | موبایل |
| address | TEXT | آدرس |
| postal_code | VARCHAR(10) | کدپستی |
| province | VARCHAR(50) | استان |
| city | VARCHAR(50) | شهر |
| shahkar_verified | BOOLEAN | تأیید شاهکار |
| kyc_level | INT | سطح KYC |

### LEGAL_ENTITY

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| national_entity_id | VARCHAR(11) | شناسه ملی |
| registration_number | VARCHAR(20) | شماره ثبت |
| legal_name | VARCHAR(200) | نام حقوقی |
| entity_type | VARCHAR(50) | نوع شخصیت |
| official_address | TEXT | آدرس رسمی |
| postal_code | VARCHAR(10) | کدپستی |
| status | ENUM | وضعیت |

### CONTRACT

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_type | ENUM | نوع قرارداد |
| contract_subtype | ENUM | زیرنوع |
| status | ENUM | وضعیت |
| title | VARCHAR(120) | عنوان |
| created_at | TIMESTAMP | تاریخ ایجاد |
| created_by | UUID | ایجاد کننده |
| template_id | UUID | قالب |
| current_version | INT | نسخه فعلی |
| effective_start_date | DATE | شروع |
| effective_end_date | DATE | پایان |
| language | ENUM | زبان |

### CONTRACT_VERSION

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| version_number | INT | شماره نسخه |
| created_at | TIMESTAMP | تاریخ ایجاد |
| is_locked | BOOLEAN | قفل شده |
| pdf_url | VARCHAR(500) | لینک PDF |

### PARTY

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| side_code | VARCHAR(20) | کد سمت |
| party_type | ENUM | نوع طرف |
| responsibility_type | ENUM | نوع مسئولیت |
| ownership_share | DECIMAL | سهم مالکیت |
| payment_share | DECIMAL | سهم پرداخت |

### PARTY_MEMBER

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| party_id | UUID | کلید خارجی |
| member_subject_type | ENUM | نوع شخص |
| member_subject_id | UUID | شناسه شخص |
| role_in_party | ENUM | نقش |
| signature_rule_mode | ENUM | قانون امضا |
| signature_order | INT | ترتیب امضا |
| is_primary_contact | BOOLEAN | مخاطب اصلی |

### PROPERTY

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| property_type | ENUM | نوع ملک |
| usage_type | VARCHAR(50) | کاربری |
| province | VARCHAR(50) | استان |
| city | VARCHAR(50) | شهر |
| address | TEXT | آدرس |
| postal_code | VARCHAR(10) | کدپستی |
| total_area | DECIMAL | مساحت کل |

### PROPERTY_DOCUMENT

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| document_type | ENUM | نوع سند |
| official_doc_number | VARCHAR(50) | شماره سند |
| main_plaque | VARCHAR(20) | پلاک اصلی |

### CONTRACT_FINANCIAL

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| total_amount | DECIMAL | مبلغ کل |
| currency | ENUM | واحد پول |
| payment_type | ENUM | نوع پرداخت |
| settlement_mode | ENUM | نحوه تسویه |

### RENT_TERMS

| فیلد | نوع | توضیف |
|-------|-----|--------|
| contract_id | UUID | کلید اصلی |
| rent_subtype | ENUM | زیرنوع اجاره |
| deposit_amount | DECIMAL | ودیعه |
| monthly_rent_amount | DECIMAL | اجاره ماهانه |
| rent_start_date | DATE | شروع اجاره |
| rent_end_date | DATE | پایان اجاره |

### SALE_TERMS

| فیلد | نوع | توضیف |
|-------|-----|--------|
| contract_id | UUID | کلید اصلی |
| sale_subtype | ENUM | زیرنوع فروش |
| earnest_money_amount | DECIMAL | بیعانه |
| office_transfer_date | DATE | تاریخ نقل و انتقال |

### INSTALLMENT_PLAN

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| installment_count | INT | تعداد اقساط |
| total_installment_amount | DECIMAL | مبلغ کل اقساط |

### INSTALLMENT_ITEM

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| installment_plan_id | UUID | کلید خارجی |
| installment_number | INT | شماره قسط |
| due_date | DATE | سررسید |
| amount | DECIMAL | مبلغ |
| status | ENUM | وضعیت |

### SIGNATURE_RECORD

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_version_id | UUID | کلید خارجی |
| signer_member_id | UUID | امضا کننده |
| signing_method | ENUM | روش امضا |
| signed_at | TIMESTAMP | زمان امضا |
| ip | VARCHAR(45) | آی‌پی |
| result_status | ENUM | نتیجه |

### AUTHORITY

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| principal_subject_type | ENUM | نوع اصیل |
| principal_subject_id | UUID | شناسه اصیل |
| representative_identity_id | UUID | نماینده |
| authority_type | ENUM | نوع اختیار |
| document_number | VARCHAR(50) | شماره وکالت |
| issued_by | VARCHAR(200) | صادر کننده |
| issued_at | DATE | تاریخ صدور |
| expires_at | DATE | انقضا |
| scope | JSON | محدوده |
| status | ENUM | وضعیت |

### COMMISSION_RECORD

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| total_amount | DECIMAL | مبلغ کل |
| vat_percent | DECIMAL | درصد مالیات |
| vat_amount | DECIMAL | مبلغ مالیات |
| total_with_vat | DECIMAL | مجموع با مالیات |
| status | ENUM | وضعیت |

### PAYMENT_TRANSACTION

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| amount | DECIMAL | مبلغ |
| currency | ENUM | واحد |
| gateway | VARCHAR(50) | درگاه |
| status | ENUM | وضعیت |
| paid_at | TIMESTAMP | زمان پرداخت |

### TRACKING_CODE_REQUEST

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| service_type | VARCHAR(50) | نوع سرویس |
| status | ENUM | وضعیت |
| code | VARCHAR(50) | کد رهگیری |
| retry_count | INT | تعداد تلاش |

### LEGAL_ACTION

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| action_type | ENUM | نوع اقدام |
| status | ENUM | وضعیت |
| initiated_by | UUID | درخواست کننده |
| created_at | TIMESTAMP | تاریخ ایجاد |

### DISPUTE

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید خارجی |
| dispute_type | VARCHAR(50) | نوع اختلاف |
| severity | ENUM | شدت |
| claimant_id | UUID | شاکی |
| respondent_id | UUID | respondent |
| status | ENUM | وضعیت |
| opened_at | TIMESTAMP | زمان باز شدن |

### LEAD

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| name | VARCHAR(100) | نام |
| mobile | VARCHAR(11) | موبایل |
| inquiry_type | ENUM | نوع استعلام |
| province | VARCHAR(50) | استان |
| city | VARCHAR(50) | شهر |
| budget_range | VARCHAR(50) | بازه بودجه |
| status | ENUM | وضعیت |
| created_at | TIMESTAMP | تاریخ ایجاد |

### SUPPORT_TICKET

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| user_account_id | UUID | کاربر |
| subject | VARCHAR(200) | موضوع |
| category | ENUM | دسته |
| priority | ENUM | اولویت |
| status | ENUM | وضعیت |
| created_at | TIMESTAMP | تاریخ ایجاد |

### MANAGED_DOCUMENT

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| document_category | VARCHAR(50) | دسته |
| mime_type | VARCHAR(100) | نوع فایل |
| size_bytes | BIGINT | اندازه |
| checksum | VARCHAR(64) | checksum |
| storage_path | VARCHAR(500) | مسیر |
| uploaded_by | UUID | آپلود کننده |

### AUDIT_LOG

| فیلد | نوع | توضیف |
|-------|-----|--------|
| id | UUID | کلید اصلی |
| contract_id | UUID | کلید قرارداد |
| user_id | UUID | کاربر |
| action | VARCHAR(50) | عملیات |
| details | JSON | جزئیات |
| ip | VARCHAR(45) | آی‌پی |
| created_at | TIMESTAMP | زمان |

---

## کلیدهای طراحی

1. **Contract** = aggregate root اصلی
2. **ContractVersion** = اسنپ‌شات قفل‌شده برای امضا
3. **SignatureRecord** → همیشه به ContractVersion متصل است
4. **Authority** = مستقل از قرارداد
5. **ManagedDocument** = موتور پایه همه فایل‌ها
6. **InstallmentPlan/Item** = مستقل از JSON
