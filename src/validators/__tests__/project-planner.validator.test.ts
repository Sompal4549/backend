import { describe, it, expect } from 'vitest';
import {
  normalizePhoneE164,
  validateContactPayload,
  validateFullProjectPayload,
} from '../project-planner.validator';
import { buildBoqCsv, csvCell, verifyFileMagicBytes } from '../../services/project-planner.service';
import { EMAIL_TEMPLATES, WA_TEMPLATES } from '../../services/project-planner-notify.service';

const validProject = {
  type: 'Panchkarma Clinic',
  project: 'Ananta Panchkarma Clinic',
  state: 'Delhi',
  city: 'New Delhi',
  areaType: 'New build',
  areaSqft: 1200,
  roomCount: 3,
  opening: '2027-10-15',
  scope: 'Interior + Equipment',
  therapies: ['Abhyanga', 'Shirodhara', 'Swedana', 'Consultation', 'Reception', 'Washroom'],
  tier: 'Standard',
  material: 'Natural teak',
  timeline: '3 – 4 months',
  rooms: [
    { id: 'Abhyanga', qty: 1, area: 180 },
    { id: 'Shirodhara', qty: 1, area: 160 },
    { id: 'Swedana', qty: 1, area: 120 },
  ],
  supportTotal: 740,
  equipment: [
    { id: 'droni', name: 'Teakwood Panchkarma Droni', qty: 2, unit: 'Nos', variant: 'Natural teak', selected: true },
  ],
};

describe('project-planner validator', () => {
  it('normalizes valid Indian and international phone numbers to E.164', () => {
    expect(normalizePhoneE164('+91', '98102 42841')).toBe('+919810242841');
    expect(normalizePhoneE164('+91', '1234567890')).toBeNull();
    expect(normalizePhoneE164('+971', '501234567')).toBe('+971501234567');
    expect(normalizePhoneE164('Other', '+447911123456')).toBe('+447911123456');
  });

  it('requires valid contact details and accepted consent', () => {
    const res = validateContactPayload(
      { name: 'Test User', email: 'test@example.com', code: '+91', mobile: '9810242841', city: 'Delhi', region: 'Delhi' },
      { accepted: true }
    );
    expect(res.errors).toHaveLength(0);
    expect(res.phoneE164).toBe('+919810242841');

    const bad = validateContactPayload({ name: '', email: 'bad', code: '+91', mobile: '123' }, { accepted: false });
    expect(bad.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('accepts a valid full project payload', () => {
    expect(validateFullProjectPayload(validProject, 120)).toHaveLength(0);
  });

  it('rejects under-sized Abhyanga room and area mismatch', () => {
    const bad = {
      ...validProject,
      rooms: [
        { id: 'Abhyanga', qty: 1, area: 100 },
        { id: 'Shirodhara', qty: 1, area: 160 },
        { id: 'Swedana', qty: 1, area: 120 },
      ],
    };
    const errs = validateFullProjectPayload(bad, 120);
    expect(errs.some((e) => e.includes('Abhyanga'))).toBe(true);
    expect(errs.some((e) => e.includes('equal total floor area'))).toBe(true);
  });

  it('neutralizes CSV formula injection cells', () => {
    expect(csvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(csvCell('Normal "Text"')).toBe('"Normal ""Text"""');
  });

  it('verifies file magic bytes and rejects spoofed extensions', () => {
    expect(verifyFileMagicBytes(Buffer.from('%PDF-1.7'), 'plan.pdf')).toBe('CLEAN');
    expect(verifyFileMagicBytes(Buffer.from('fake'), 'plan.pdf')).toBe('REJECTED');
    expect(verifyFileMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d]), 'a.png')).toBe('CLEAN');
    expect(verifyFileMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'a.jpg')).toBe('CLEAN');
    expect(verifyFileMagicBytes(Buffer.from('AC1027'), 'plan.dwg')).toBe('CLEAN');
  });

  it('registers all 10 email templates and 8 WhatsApp templates', () => {
    expect(Object.keys(EMAIL_TEMPLATES)).toHaveLength(10);
    expect(Object.keys(WA_TEMPLATES)).toHaveLength(8);
  });

  it('builds a valid UTF-8 BOM BOQ CSV with pending pricing', () => {
    const csv = buildBoqCsv(validProject, 'ENSIS-REQ-TEST');
    expect(csv.startsWith('\ufeff')).toBe(true);
    expect(csv).toContain('Ananta Panchkarma Clinic');
    expect(csv).toContain('Teakwood Panchkarma Droni');
    expect(csv).toContain('Pending ENSIS quotation');
  });

  it('enforces Custom finish requirement and 15-digit E.164 cap', () => {
    const bad = { ...validProject, material: 'Custom finish', customFinish: '' };
    expect(validateFullProjectPayload(bad, 120).some((e) => e.includes('Custom finish'))).toBe(true);
    expect(normalizePhoneE164('+971', '1234567890123')).toBeNull();
  });
});
