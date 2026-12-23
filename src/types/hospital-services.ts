export type LabOrderStatus =
  | "ORDERED"
  | "SAMPLE_COLLECTED"
  | "PROCESSING"
  | "RESULT_READY"
  | "APPROVED"
  | "CANCELLED";

export interface LabTest {
  id: string;
  name: string;
  category: string;
  sampleType: string;
  price: number;
  active: boolean;
}

export interface LabOrder {
  id: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  medicalRecordId: string;
  testId: string;
  testName: string;
  price: number;
  priority: "Routine" | "Urgent";
  instructions: string;
  orderedAt: string;
  status: LabOrderStatus;
  result: string;
  resultNotes: string;
  resultAt: string;
  approvedAt: string;
}

export interface PharmacyStock {
  id: string;
  hospitalId: string;
  medicineName: string;
  category: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
  active: boolean;
}

export interface DispensingItem {
  id: string;
  prescriptionItemId: string;
  stockId: string;
  medicineName: string;
  quantity: number;
  unitPrice: number;
}

export interface DispensingRecord {
  id: string;
  hospitalId: string;
  patientId: string;
  prescriptionId: string;
  items: DispensingItem[];
  dispensedAt: string;
  notes: string;
  status: "Dispensed";
}

export type InvoiceStatus =
  | "Unpaid"
  | "Partially paid"
  | "Paid"
  | "Cancelled";

export interface InvoiceItem {
  id: string;
  category:
    | "Consultation"
    | "Laboratory"
    | "Pharmacy"
    | "Other";
  description: string;
  referenceId: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  hospitalId: string;
  patientId: string;
  items: InvoiceItem[];
  discount: number;
  taxRate: number;
  createdAt: string;
  dueDate: string;
  notes: string;
  status: InvoiceStatus;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method:
    | "Demo cash"
    | "Demo card"
    | "Demo UPI"
    | "Demo bank transfer";
  reference: string;
  paidAt: string;
}
