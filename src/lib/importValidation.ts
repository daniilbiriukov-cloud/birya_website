export type ImportRecord = { externalId?: string; name?: string; vatRegistrationNo?: string; city?: string };

/** Same rules as the AL "BIR Import Customer" codeunit in case study 01. */
export function validateImportRecord(rec: ImportRecord, existingExternalIds: Set<string>): string[] {
  const errors: string[] = [];
  if (!rec.externalId) errors.push("externalId is required.");
  if (!rec.name || !rec.name.trim()) errors.push(`Name is required for external record ${rec.externalId ?? "(unknown)"}.`);
  if (!rec.vatRegistrationNo || !/^SI\d{8}$/.test(rec.vatRegistrationNo))
    errors.push(`VAT registration number ${rec.vatRegistrationNo || "(empty)"} is not valid. Expected SI + 8 digits.`);
  if (rec.externalId && existingExternalIds.has(rec.externalId))
    errors.push(`External record ${rec.externalId} already exists as customer C00004.`);
  return errors;
}

export const EXISTING_EXTERNAL_IDS = new Set(["CUST-000", "CUST-042"]);
