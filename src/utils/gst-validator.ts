export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function normalizeTaxId(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

export function isValidGstin(value: unknown): boolean {
  const clean = normalizeTaxId(value);
  return clean.length > 0 && GSTIN_REGEX.test(clean);
}

export function isValidGstinOrPan(value: unknown): boolean {
  const clean = normalizeTaxId(value);
  return clean.length > 0 && (GSTIN_REGEX.test(clean) || PAN_REGEX.test(clean));
}

export type TaxIdFieldCheck = {
  label: string;
  value: unknown;
  allowPan?: boolean;
};

/**
 * Validates one or more optional GSTIN / PAN fields.
 * Returns a human-readable error message for the first invalid non-empty field, or `null` if all are valid.
 */
export function validateOptionalTaxIds(checks: TaxIdFieldCheck[]): string | null {
  for (const { label, value, allowPan } of checks) {
    const clean = normalizeTaxId(value);
    if (!clean) continue;
    const valid = allowPan ? isValidGstinOrPan(clean) : isValidGstin(clean);
    if (!valid) {
      return allowPan
        ? `${label}: enter a valid 15-character GSTIN (e.g. 09AAAAA0000A1Z5) or 10-character PAN (e.g. ABCDE1234F).`
        : `${label}: enter a valid 15-character GSTIN (e.g. 09AAAAA0000A1Z5).`;
    }
  }
  return null;
}

/** Validates standard seller/buyer/shipment tax ID fields on billing documents. */
export function validateBillingPartyTaxIds(
  body: Record<string, any> | undefined,
  options: { allowBuyerPan?: boolean; requireSellerGstin?: boolean } = {},
): string | null {
  if (!body || typeof body !== 'object') return null;
  const sellerGstin = normalizeTaxId(body.seller?.gstin);
  if (options.requireSellerGstin && !sellerGstin) {
    return 'Seller GSTIN is required.';
  }
  return validateOptionalTaxIds([
    { label: 'Seller GSTIN', value: body.seller?.gstin, allowPan: false },
    { label: 'Buyer GSTIN', value: body.buyer?.gstin, allowPan: options.allowBuyerPan },
    { label: 'Shipment GSTIN', value: body.shipmentDetails?.gstin, allowPan: options.allowBuyerPan },
    { label: 'Billing GSTIN', value: body.billing?.gstinPan, allowPan: true },
    { label: 'Consignee GSTIN', value: body.consignee?.gstinUin, allowPan: false },
  ]);
}
