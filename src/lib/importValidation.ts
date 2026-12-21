import type { Localized } from "@/i18n/config";

export type ImportRecord = { externalId?: string; name?: string; vatRegistrationNo?: string; city?: string };

const MESSAGES: Localized<{ id: string; name: (id: string) => string; vat: (no: string) => string; duplicate: (id: string) => string; unknown: string; empty: string }> = {
  en: {
    id: "externalId is required.", unknown: "(unknown)", empty: "(empty)",
    name: (id) => `Name is required for external record ${id}.`,
    vat: (no) => `VAT registration number ${no} is not valid. Expected SI + 8 digits.`,
    duplicate: (id) => `External record ${id} already exists as customer C00004.`,
  },
  sl: {
    id: "externalId je obvezen.", unknown: "(neznano)", empty: "(prazno)",
    name: (id) => `Zunanji zapis ${id} potrebuje ime.`,
    vat: (no) => `Davčna številka ${no} ni veljavna. Pričakovano: SI + 8 števk.`,
    duplicate: (id) => `Zunanji zapis ${id} že obstaja kot stranka C00004.`,
  },
  ru: {
    id: "Поле externalId обязательно.", unknown: "(неизвестно)", empty: "(пусто)",
    name: (id) => `У внешней записи ${id} должно быть название.`,
    vat: (no) => `Налоговый номер ${no} неверен. Ожидается SI + 8 цифр.`,
    duplicate: (id) => `Внешняя запись ${id} уже есть как клиент C00004.`,
  },
};

/** Same rules as the AL "BIR Import Customer" codeunit in case study 01. */
export function validateImportRecord(rec: ImportRecord, existingExternalIds: Set<string>, lang: keyof typeof MESSAGES): string[] {
  const m = MESSAGES[lang];
  const errors: string[] = [];
  if (!rec.externalId) errors.push(m.id);
  if (!rec.name?.trim()) errors.push(m.name(rec.externalId ?? m.unknown));
  if (!rec.vatRegistrationNo || !/^SI\d{8}$/.test(rec.vatRegistrationNo)) errors.push(m.vat(rec.vatRegistrationNo || m.empty));
  if (rec.externalId && existingExternalIds.has(rec.externalId)) errors.push(m.duplicate(rec.externalId));
  return errors;
}

export const EXISTING_EXTERNAL_IDS = new Set(["CUST-000", "CUST-042"]);
