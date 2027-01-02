export const PROJECT_TYPES = [
  'Panchkarma Clinic',
  'Ayurveda Hospital',
  'Resort & Spa',
  'Wellness Centre',
] as const;

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

export const AREA_TYPES = ['Existing space', 'New build'] as const;
export const SCOPE_OPTIONS = ['Equipment', 'Interior + Equipment', 'Turnkey'] as const;
export const THERAPIES = ['Abhyanga', 'Shirodhara', 'Swedana', 'Consultation', 'Reception', 'Washroom'] as const;
export const TREATMENT_IDS = ['Abhyanga', 'Shirodhara', 'Swedana'] as const;
export const EXTRA_ROOMS = ['Pharmacy / Dispensary', 'Herbal Preparation', 'Staff Room', 'Stores', 'Other (Specify)'] as const;
export const SETUP_TIERS = ['Essential', 'Standard', 'Premium'] as const;
export const MATERIAL_OPTIONS = ['Natural teak', 'Custom finish'] as const;
export const TIMELINE_OPTIONS = [
  'Within 1 month', '1 – 2 months', '3 – 4 months', '5 – 6 months', '6+ months', 'To be discussed',
] as const;
export const EQUIPMENT_UNITS = ['Nos', 'Set', 'Unit', 'Pkg'] as const;
export const REQUEST_STATES = ['REQUESTED', 'ASSIGNED', 'REVIEW', 'QUOTED', 'CLOSED'] as const;
export const ALLOWED_UPLOAD_EXT = /\.(pdf|dwg|png|jpe?g)$/i;
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export const normalizePhoneE164 = (code: string, mobile: string): string | null => {
  const cleanCode = String(code ?? '').trim();
  const raw = String(mobile ?? '').trim().replace(/[\s()-]/g, '');
  if (cleanCode === '+91') {
    if (!/^[6-9]\d{9}$/.test(raw)) return null;
    return `+91${raw}`;
  }
  if (cleanCode === 'Other') {
    if (!/^\+[1-9]\d{6,14}$/.test(raw)) return null;
    return raw;
  }
  if (!/^\+\d{1,4}$/.test(cleanCode) || !/^\d{6,14}$/.test(raw)) return null;
  const e164 = `${cleanCode}${raw}`;
  return e164.replace('+', '').length <= 15 ? e164 : null;
};

export interface ContactValidationResult {
  errors: string[];
  phoneE164: string;
}

export const validateContactPayload = (contact: Record<string, unknown>, consent: Record<string, unknown>): ContactValidationResult => {
  const errors: string[] = [];
  const name = String(contact?.name ?? '').trim();
  const email = String(contact?.email ?? '').trim().toLowerCase();
  const code = String(contact?.code ?? '+91').trim();
  const mobile = String(contact?.mobile ?? '').trim();
  const city = String(contact?.city ?? '').trim();
  const region = String(contact?.region ?? '').trim();

  if (!name || name.length > 120) errors.push('Valid full name (max 120 chars) is required.');
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Valid email address is required.');
  }
  const phoneE164 = normalizePhoneE164(code, mobile) || '';
  if (!phoneE164) errors.push('Valid mobile number in E.164 or 10-digit Indian format is required.');
  if (!city || city.length > 80) errors.push('City (max 80 chars) is required.');
  if (!region || region.length > 80) errors.push('State / Region (max 80 chars) is required.');
  if (consent?.accepted !== true) errors.push('Contact consent must be accepted.');

  return { errors, phoneE164 };
};

export const validateFullProjectPayload = (
  project: Record<string, unknown>,
  abhyangaMinSqft = 120
): string[] => {
  const errors: string[] = [];
  const str = (k: string) => String(project?.[k] ?? '').trim();
  if (!PROJECT_TYPES.includes(str('type') as (typeof PROJECT_TYPES)[number])) errors.push('Invalid project type.');
  if (!str('project') || str('project').length > 120) errors.push('Project name is required (max 120 chars).');
  if (!INDIAN_STATES.includes(str('state') as (typeof INDIAN_STATES)[number])) errors.push('Select a valid Indian State / UT.');
  if (!str('city') || str('city').length > 80) errors.push('City is required (max 80 chars).');
  if (!AREA_TYPES.includes(str('areaType') as (typeof AREA_TYPES)[number])) errors.push('Invalid area type.');

  const areaSqft = Number(project?.areaSqft);
  if (!Number.isFinite(areaSqft) || areaSqft <= 0 || areaSqft > 1e7) {
    errors.push('Floor area must be between 0.01 and 10,000,000 sq ft.');
  }
  const roomCount = Number(project?.roomCount);
  if (!Number.isInteger(roomCount) || roomCount < 1 || roomCount > 100) {
    errors.push('Treatment room count must be an integer between 1 and 100.');
  }
  const opening = str('opening');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(opening) || Number.isNaN(Date.parse(opening))) {
    errors.push('Valid expected opening date (YYYY-MM-DD) is required.');
  }
  if (!SCOPE_OPTIONS.includes(str('scope') as (typeof SCOPE_OPTIONS)[number])) errors.push('Invalid scope of supply.');
  if (!SETUP_TIERS.includes(str('tier') as (typeof SETUP_TIERS)[number])) errors.push('Invalid setup tier.');
  if (!MATERIAL_OPTIONS.includes(str('material') as (typeof MATERIAL_OPTIONS)[number])) errors.push('Invalid material preference.');
  if (str('material') === 'Custom finish' && !str('customFinish')) errors.push('Custom finish description is required.');
  if (!TIMELINE_OPTIONS.includes(str('timeline') as (typeof TIMELINE_OPTIONS)[number])) errors.push('Invalid implementation timeline.');

  const therapies = Array.isArray(project?.therapies) ? project.therapies : [];
  const selectedTreatments = therapies.filter((t) => TREATMENT_IDS.includes(String(t) as (typeof TREATMENT_IDS)[number]));
  if (selectedTreatments.length < 1) errors.push('Select at least one treatment therapy.');

  const rooms = Array.isArray(project?.rooms) ? (project.rooms as Array<Record<string, unknown>>) : [];
  const totalQty = rooms.reduce((sum, r) => sum + (Number(r.qty) || 0), 0);
  if (totalQty !== roomCount) errors.push(`Allocated treatment room count must match ${roomCount}.`);
  let allocated = Number(project?.supportTotal) || 0;
  for (const r of rooms) {
    const qty = Number(r.qty);
    const area = Number(r.area);
    if (!Number.isInteger(qty) || qty < 1 || !Number.isFinite(area) || area <= 0) {
      errors.push(`Invalid room allocation for ${String(r.id)}.`);
    }
    if (r.id === 'Abhyanga' && area < abhyangaMinSqft) {
      errors.push(`Abhyanga requires at least ${abhyangaMinSqft} sq ft per room.`);
    }
    allocated += qty * area;
  }
  if (Number.isFinite(areaSqft) && Math.abs(Math.round((areaSqft - allocated) * 100) / 100) > 0.02) {
    errors.push('Allocated room + support area must equal total floor area.');
  }

  const equipment = Array.isArray(project?.equipment) ? (project.equipment as Array<Record<string, unknown>>) : [];
  const selectedEq = equipment.filter((e) => e?.selected === true && Number(e?.qty) > 0);
  if (!selectedEq.length) errors.push('Select at least one equipment group.');
  for (const e of selectedEq) {
    const qty = Number(e.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 999 || !String(e.variant ?? '').trim()) {
      errors.push(`Equipment item "${String(e.name)}" needs valid qty (1–999) and variant.`);
    }
  }

  return errors;
};
