/* eslint-disable no-console */
const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000/api';

type Json = Record<string, unknown>;

async function request<T = Json>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  const text = await res.text();
  const body = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    throw new Error(`[${res.status}] ${path} -> ${JSON.stringify(body)}`);
  }
  return body as T;
}

async function main() {
  const mobile = `09${Math.floor(100000000 + Math.random() * 899999999)}`;
  console.log(`Using mobile: ${mobile}`);

  const otp = await request<{ code?: string }>('/auth/otp', {
    method: 'POST',
    body: JSON.stringify({ mobile }),
  });
  if (!otp.code) throw new Error('OTP code not returned. Run in development mode.');

  const auth = await request<{ token: string }>('/auth/verify', {
    method: 'POST',
    body: JSON.stringify({ mobile, code: otp.code }),
  });
  const token = auth.token;
  if (!token) throw new Error('Auth token not returned.');
  console.log('Auth OK');

  const started = await request<{ contract_id: string }>('/contracts/start', {
    method: 'POST',
    body: JSON.stringify({
      contract_type: 'RENT',
      contract_subtype: 'DEPOSIT_AND_RENT',
      title: 'E2E قرارداد تستی',
    }),
  }, token);
  const contractId = started.contract_id;
  console.log(`Contract started: ${contractId}`);

  const landlord = await request<{ party_id: string }>(`/contracts/${contractId}/party/landlord`, {
    method: 'POST',
    body: JSON.stringify({
      members: [{ first_name: 'مالک', last_name: 'تستی', national_id: '0011111111', mobile: '09120000011' }],
    }),
  }, token);

  await request(`/contracts/${contractId}/party/landlord/set`, { method: 'POST' }, token);

  const tenant = await request<{ party_id: string }>(`/contracts/${contractId}/party/tenant`, {
    method: 'POST',
    body: JSON.stringify({
      members: [{ first_name: 'مستاجر', last_name: 'تستی', national_id: '0022222222', mobile: '09120000022' }],
    }),
  }, token);

  await request(`/contracts/${contractId}/party/tenant/set`, { method: 'POST' }, token);
  console.log(`Parties added: landlord=${landlord.party_id}, tenant=${tenant.party_id}`);

  await request(`/contracts/${contractId}/home-info`, {
    method: 'POST',
    body: JSON.stringify({
      property_type: 'APARTMENT',
      usage_type: 'RESIDENTIAL',
      province: 'تهران',
      city: 'تهران',
      address: 'خیابان مثال',
      postal_code: '1234567890',
      total_area: 100,
      possession_status: 'READY',
    }),
  }, token);

  await request(`/contracts/${contractId}/dating`, {
    method: 'POST',
    body: JSON.stringify({
      effective_start_date: '2026-05-01',
      effective_end_date: '2027-05-01',
    }),
  }, token);

  await request(`/contracts/${contractId}/mortgage`, {
    method: 'POST',
    body: JSON.stringify({
      deposit_amount: 500000000,
      total_amount: 500000000,
      payment_type: 'INSTALLMENT',
      settlement_mode: 'INSTALLMENT',
    }),
  }, token);

  await request(`/contracts/${contractId}/renting`, {
    method: 'POST',
    body: JSON.stringify({
      monthly_rent_amount: 15000000,
      rent_due_day_of_month: 5,
      rent_start_date: '2026-05-01',
      rent_end_date: '2027-05-01',
      total_amount: 680000000,
    }),
  }, token);
  console.log('Core contract data saved');

  const landlordSign = await request<{ code?: string }>(`/contracts/${contractId}/sign`, {
    method: 'POST',
    body: JSON.stringify({ party_id: landlord.party_id }),
  }, token);
  if (!landlordSign.code) throw new Error('Landlord sign OTP not returned.');
  await request(`/contracts/${contractId}/sign/verify`, {
    method: 'POST',
    body: JSON.stringify({ otp_code: landlordSign.code, party_id: landlord.party_id }),
  }, token);

  const tenantSign = await request<{ code?: string }>(`/contracts/${contractId}/sign`, {
    method: 'POST',
    body: JSON.stringify({ party_id: tenant.party_id }),
  }, token);
  if (!tenantSign.code) throw new Error('Tenant sign OTP not returned.');
  await request(`/contracts/${contractId}/sign/verify`, {
    method: 'POST',
    body: JSON.stringify({ otp_code: tenantSign.code, party_id: tenant.party_id }),
  }, token);

  const signSet = await request<{ all_signed: boolean; contract_status?: string }>(`/contracts/${contractId}/sign/set`, {
    method: 'POST',
  }, token);
  if (!signSet.all_signed) throw new Error('Expected all signatures to be completed.');
  console.log(`Sign set OK -> ${signSet.contract_status}`);

  await request(`/contracts/${contractId}/add-witness`, { method: 'POST' }, token);
  const witnessSend = await request<{ witness_member_id: string; code?: string }>(`/contracts/${contractId}/witness/send-otp`, {
    method: 'POST',
    body: JSON.stringify({
      first_name: 'شاهد',
      last_name: 'تستی',
      national_id: '0033333333',
      mobile: '09120000033',
    }),
  }, token);
  if (!witnessSend.code) throw new Error('Witness OTP not returned.');
  await request(`/contracts/${contractId}/witness/verify`, {
    method: 'POST',
    body: JSON.stringify({ witness_member_id: witnessSend.witness_member_id, otp_code: witnessSend.code }),
  }, token);
  console.log('Witness flow OK');

  const list = await request<{ items: Array<{ id: string }> }>(`/contracts/list?page=1&page_size=20`, { method: 'GET' }, token);
  if (!Array.isArray(list.items) || !list.items.some((item) => item.id === contractId)) {
    throw new Error('Contract not found in /contracts/list');
  }

  console.log(`E2E NEW FLOW PASSED for contract ${contractId}`);
}

main().catch((error) => {
  console.error('E2E NEW FLOW FAILED');
  console.error(error);
  process.exit(1);
});

