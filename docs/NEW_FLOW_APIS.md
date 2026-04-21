# New Flow APIs (Contract Wizard v2)

این سند payload و response پیشنهادی برای endpoint های Flow جدید را پوشش می دهد.
همه مسیرها با پیشوند `/api` در پروژه فعلی در دسترس هستند.

## Auth

- همه endpoint ها (به جز endpoints عمومی) نیاز به هدر زیر دارند:

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

## Variables پیشنهادی برای تست

- `contract_id`
- `party_id`
- `witness_member_id`
- `sign_otp_code`
- `witness_otp_code`

## Postman Files

- Collection: `docs/postman-new-flow.collection.json`
- Environment: `docs/postman-local.environment.json`
- Runbook (E2E): `docs/NEW_FLOW_RUNBOOK.md`

ترتیب import در Postman:
1. ابتدا Environment را import کنید.
2. سپس Collection را import کنید.
3. Environment را روی `Amline Local` تنظیم کنید.
4. مقدار `token` را با JWT معتبر پر کنید.

---

## 1) Start Contract

### POST `/api/contracts/start`

```json
{
  "contract_type": "RENT",
  "contract_subtype": "DEPOSIT_AND_RENT",
  "title": "قرارداد اجاره واحد ۲",
  "parties": [
    {
      "side_code": "LANDLORD",
      "party_type": "INDIVIDUAL",
      "members": [
        {
          "first_name": "علی",
          "last_name": "محمدی",
          "national_id": "0012345678",
          "mobile": "09120000001"
        }
      ]
    }
  ]
}
```

Response:

```json
{
  "contract_id": "uuid",
  "status": "DRAFT"
}
```

---

## 2) General Party Management

### PATCH `/api/contracts/{contract_id}/party/{party_id}`

```json
{
  "side_code": "LANDLORD",
  "party_type": "INDIVIDUAL",
  "responsibility_type": "SEVERAL",
  "share_percentage": 100
}
```

### DELETE `/api/contracts/{contract_id}/party/{party_id}`

Response: `204 No Content`

---

## 3) Landlord Management

### POST `/api/contracts/{contract_id}/party/landlord`

```json
{
  "party_type": "INDIVIDUAL",
  "members": [
    {
      "first_name": "مالک",
      "last_name": "اول",
      "national_id": "0011111111",
      "mobile": "09120000011",
      "role_in_party": "OWNER"
    }
  ]
}
```

### POST `/api/contracts/{contract_id}/party/landlord/set`

Response:

```json
{
  "valid": true,
  "landlords_count": 1,
  "members_count": 1
}
```

---

## 4) Tenant Management

### POST `/api/contracts/{contract_id}/party/tenant`

```json
{
  "party_type": "INDIVIDUAL",
  "members": [
    {
      "first_name": "مستاجر",
      "last_name": "اول",
      "national_id": "0022222222",
      "mobile": "09120000022",
      "role_in_party": "TENANT"
    }
  ]
}
```

### POST `/api/contracts/{contract_id}/party/tenant/set`

Response:

```json
{
  "valid": true,
  "tenants_count": 1,
  "members_count": 1
}
```

---

## 5) Home/Property Management

### POST `/api/contracts/{contract_id}/home-info`

```json
{
  "property_type": "APARTMENT",
  "usage_type": "RESIDENTIAL",
  "province": "تهران",
  "city": "تهران",
  "district": "منطقه ۶",
  "address": "خیابان ولیعصر، پلاک ۱۲",
  "postal_code": "1234567890",
  "total_area": 120,
  "useful_area": 100,
  "common_area": 20,
  "possession_status": "READY",
  "floor_number": 2,
  "unit_number": "5",
  "has_parking": true,
  "has_storage": true,
  "has_elevator": true,
  "description": "واحد تمیز و بازسازی شده"
}
```

---

## 6) Contract Dating

### POST `/api/contracts/{contract_id}/dating`

```json
{
  "effective_start_date": "2026-05-01",
  "effective_end_date": "2027-05-01",
  "office_appointment_date": "2026-04-25T09:30:00.000Z"
}
```

---

## 7) Mortgage (Deposit)

### POST `/api/contracts/{contract_id}/mortgage`

```json
{
  "rent_subtype": "DEPOSIT_AND_RENT",
  "payment_type": "INSTALLMENT",
  "settlement_mode": "INSTALLMENT",
  "deposit_amount": 500000000,
  "total_amount": 500000000,
  "installment_count": 2,
  "installments": [
    { "amount": 250000000, "due_date": "2026-05-01" },
    { "amount": 250000000, "due_date": "2026-06-01" }
  ]
}
```

---

## 8) Renting

### POST `/api/contracts/{contract_id}/renting`

```json
{
  "monthly_rent_amount": 15000000,
  "rent_due_day_of_month": 5,
  "rent_start_date": "2026-05-01",
  "rent_end_date": "2027-05-01",
  "landlord_account_iban": "IR560170000000000000000123",
  "late_rent_penalty": 3000000,
  "payment_type": "CASH",
  "settlement_mode": "IMMEDIATE",
  "total_amount": 680000000
}
```

---

## 9) Signing

### POST `/api/contracts/{contract_id}/sign`

یکی از این شناسه ها لازم است:
- `party_id`
- `signer_id`
- `user_id`

```json
{
  "party_id": "uuid"
}
```

Response:

```json
{
  "otp_session_id": "uuid",
  "expires_at": "2026-04-20T15:10:00.000Z"
}
```

### POST `/api/contracts/{contract_id}/sign/verify`

```json
{
  "otp_code": "123456",
  "party_id": "uuid"
}
```

### POST `/api/contracts/{contract_id}/sign/set`

Response:

```json
{
  "all_signed": true,
  "contract_status": "COMMISSION_PENDING",
  "commission": {
    "id": "uuid",
    "total_with_vat": 12345678,
    "status": "PENDING"
  }
}
```

---

## 10) Witness

### POST `/api/contracts/{contract_id}/add-witness`

Response:

```json
{
  "enabled": true,
  "witness_party_id": "uuid"
}
```

### POST `/api/contracts/{contract_id}/witness/send-otp`

```json
{
  "first_name": "رضا",
  "last_name": "رضایی",
  "mobile": "09120000033",
  "national_id": "0033333333"
}
```

### POST `/api/contracts/{contract_id}/witness/verify`

```json
{
  "witness_member_id": "uuid",
  "otp_code": "123456"
}
```

---

## 11) Contracts List (new tables)

### GET `/api/contracts/list?page=1&page_size=20&status=DRAFT&contract_type=RENT`

Response:

```json
{
  "items": [],
  "total": 0,
  "page": 1,
  "page_size": 20
}
```

---

## Error Format

```json
{
  "error": {
    "code": "E2001",
    "message": "متن خطا"
  }
}
```

