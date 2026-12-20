/**
 * Fictional sample ERP dataset ("Arden Industrial d.o.o.") used by the
 * ERP assistant, the import framework and BIRYA LAB. Not real data.
 */
export const COMPANY = { name: "Arden Industrial d.o.o.", id: "7b1f2c6e-0000-4a1b-9c3d-arden0000001", currency: "EUR" };

export type Customer = {
  number: string;
  displayName: string;
  city: string;
  country: string;
  balance: number;
  overdue: number;
  creditLimit: number;
  salesperson: string;
  vat: string;
};

export const customers: Customer[] = [
  { number: "10000", displayName: "Northgate Supplies Ltd.", city: "Ljubljana", country: "SI", balance: 48210.4, overdue: 6120.0, creditLimit: 80000, salesperson: "MK", vat: "SI48211093" },
  { number: "20000", displayName: "Kestrel Marine GmbH", city: "Hamburg", country: "DE", balance: 112930.0, overdue: 0, creditLimit: 150000, salesperson: "JR", vat: "DE281734519" },
  { number: "30000", displayName: "Alder & Finch B.V.", city: "Rotterdam", country: "NL", balance: 23880.75, overdue: 11240.5, creditLimit: 40000, salesperson: "MK", vat: "NL859221430B01" },
  { number: "40000", displayName: "Halvard Logistics AS", city: "Bergen", country: "NO", balance: 7650.0, overdue: 0, creditLimit: 25000, salesperson: "AT", vat: "NO923411587" },
  { number: "50000", displayName: "Sava Components d.o.o.", city: "Maribor", country: "SI", balance: 31402.2, overdue: 2890.0, creditLimit: 50000, salesperson: "JR", vat: "SI71230418" },
  { number: "60000", displayName: "Corvid Automation S.r.l.", city: "Trieste", country: "IT", balance: 0, overdue: 0, creditLimit: 30000, salesperson: "AT", vat: "IT03918250324" },
  { number: "70000", displayName: "Brightwater Energy Ltd.", city: "Aberdeen", country: "GB", balance: 64120.0, overdue: 18400.0, creditLimit: 90000, salesperson: "MK", vat: "GB392017745" },
  { number: "80000", displayName: "Tamarack Industrial Inc.", city: "Rijeka", country: "HR", balance: 15990.0, overdue: 0, creditLimit: 20000, salesperson: "JR", vat: "HR61827340112" },
];

export type SalesOrder = {
  number: string;
  customerNumber: string;
  orderDate: string;
  status: "Draft" | "Open" | "Released";
  totalAmountIncludingTax: number;
  requestedDeliveryDate: string;
};

export const salesOrders: SalesOrder[] = [
  { number: "SO-104582", customerNumber: "10000", orderDate: "2026-12-15", status: "Open", totalAmountIncludingTax: 18420.0, requestedDeliveryDate: "2027-01-08" },
  { number: "SO-104571", customerNumber: "10000", orderDate: "2026-12-09", status: "Released", totalAmountIncludingTax: 7310.5, requestedDeliveryDate: "2026-12-22" },
  { number: "SO-104544", customerNumber: "10000", orderDate: "2026-11-27", status: "Released", totalAmountIncludingTax: 12980.0, requestedDeliveryDate: "2026-12-12" },
  { number: "SO-104519", customerNumber: "10000", orderDate: "2026-11-14", status: "Released", totalAmountIncludingTax: 4405.2, requestedDeliveryDate: "2026-11-28" },
  { number: "SO-104580", customerNumber: "20000", orderDate: "2026-12-14", status: "Draft", totalAmountIncludingTax: 56200.0, requestedDeliveryDate: "2027-01-20" },
  { number: "SO-104566", customerNumber: "20000", orderDate: "2026-12-05", status: "Open", totalAmountIncludingTax: 21740.0, requestedDeliveryDate: "2026-12-30" },
  { number: "SO-104577", customerNumber: "30000", orderDate: "2026-12-12", status: "Open", totalAmountIncludingTax: 9640.0, requestedDeliveryDate: "2027-01-05" },
  { number: "SO-104553", customerNumber: "30000", orderDate: "2026-12-01", status: "Released", totalAmountIncludingTax: 3110.0, requestedDeliveryDate: "2026-12-15" },
  { number: "SO-104575", customerNumber: "40000", orderDate: "2026-12-11", status: "Open", totalAmountIncludingTax: 7650.0, requestedDeliveryDate: "2027-01-12" },
  { number: "SO-104584", customerNumber: "50000", orderDate: "2026-12-16", status: "Draft", totalAmountIncludingTax: 15200.0, requestedDeliveryDate: "2027-01-15" },
  { number: "SO-104561", customerNumber: "50000", orderDate: "2026-12-03", status: "Released", totalAmountIncludingTax: 11870.4, requestedDeliveryDate: "2026-12-18" },
  { number: "SO-104579", customerNumber: "70000", orderDate: "2026-12-13", status: "Open", totalAmountIncludingTax: 42300.0, requestedDeliveryDate: "2027-01-10" },
  { number: "SO-104548", customerNumber: "70000", orderDate: "2026-11-29", status: "Released", totalAmountIncludingTax: 21820.0, requestedDeliveryDate: "2026-12-14" },
  { number: "SO-104570", customerNumber: "80000", orderDate: "2026-12-08", status: "Open", totalAmountIncludingTax: 15990.0, requestedDeliveryDate: "2027-01-06" },
];

export type PurchaseOrder = { number: string; vendor: string; orderDate: string; status: "Open" | "Released" | "Pending Approval"; totalAmount: number };

export const purchaseOrders: PurchaseOrder[] = [
  { number: "PO-20931", vendor: "Velta Metals d.d.", orderDate: "2026-12-14", status: "Pending Approval", totalAmount: 38400.0 },
  { number: "PO-20927", vendor: "Kronberg Hydraulics GmbH", orderDate: "2026-12-10", status: "Released", totalAmount: 21250.0 },
  { number: "PO-20922", vendor: "Nordic Sensor Works AB", orderDate: "2026-12-06", status: "Open", totalAmount: 9880.0 },
  { number: "PO-20918", vendor: "Velta Metals d.d.", orderDate: "2026-12-02", status: "Released", totalAmount: 17120.0 },
  { number: "PO-20911", vendor: "Pannon Packaging Kft.", orderDate: "2026-11-26", status: "Released", totalAmount: 3420.0 },
  { number: "PO-20905", vendor: "Adriatic Freight d.o.o.", orderDate: "2026-11-21", status: "Released", totalAmount: 6150.0 },
];

export type Item = { number: string; displayName: string; inventory: number; reserved: number; unitPrice: number; location: string };

export const items: Item[] = [
  { number: "1000", displayName: "Hydraulic Valve HV-20", inventory: 412, reserved: 120, unitPrice: 86.5, location: "MAIN" },
  { number: "1100", displayName: "Pressure Sensor PS-4", inventory: 1290, reserved: 340, unitPrice: 24.9, location: "MAIN" },
  { number: "1200", displayName: "Control Unit CU-9", inventory: 38, reserved: 30, unitPrice: 640.0, location: "MAIN" },
  { number: "1300", displayName: "Actuator Assembly AA-3", inventory: 0, reserved: 0, unitPrice: 1190.0, location: "EAST" },
  { number: "1400", displayName: "Sealing Kit SK-12", inventory: 2210, reserved: 180, unitPrice: 6.4, location: "EAST" },
];

export const eur = (n: number) => n.toLocaleString("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
export const customerName = (no: string) => customers.find((c) => c.number === no)?.displayName ?? no;
