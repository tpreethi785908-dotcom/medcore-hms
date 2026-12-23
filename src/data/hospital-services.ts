import type {
  LabTest,
  LabOrder,
  PharmacyStock,
  DispensingRecord,
  Invoice,
  Payment,
} from "@/types/hospital-services";

export const labTests: LabTest[] = [
  {
    id: "LAB-TEST-001",
    name: "Complete Blood Count",
    category: "Hematology",
    sampleType: "Blood",
    price: 350,
    active: true,
  },
  {
    id: "LAB-TEST-002",
    name: "Blood Glucose",
    category: "Biochemistry",
    sampleType: "Blood",
    price: 150,
    active: true,
  },
  {
    id: "LAB-TEST-003",
    name: "Lipid Profile",
    category: "Biochemistry",
    sampleType: "Blood",
    price: 650,
    active: true,
  },
  {
    id: "LAB-TEST-004",
    name: "Urine Routine Examination",
    category: "Clinical pathology",
    sampleType: "Urine",
    price: 250,
    active: true,
  },
  {
    id: "LAB-TEST-005",
    name: "Liver Function Panel",
    category: "Biochemistry",
    sampleType: "Blood",
    price: 850,
    active: true,
  },
];

export const labOrders: LabOrder[] = [];

export const pharmacyStock: PharmacyStock[] = [
  {
    id: "STOCK-001",
    hospitalId: "HSP-001",
    medicineName: "Demo Medicine A",
    category: "Fictional demonstration",
    batchNumber: "DEMO-BATCH-001",
    expiryDate: "2028-12-31",
    quantity: 100,
    reorderLevel: 20,
    unitPrice: 10,
    active: true,
  },
  {
    id: "STOCK-002",
    hospitalId: "HSP-001",
    medicineName: "Demo Medicine B",
    category: "Fictional demonstration",
    batchNumber: "DEMO-BATCH-002",
    expiryDate: "2028-06-30",
    quantity: 15,
    reorderLevel: 20,
    unitPrice: 25,
    active: true,
  },
  {
    id: "STOCK-003",
    hospitalId: "HSP-002",
    medicineName: "Demo Medicine A",
    category: "Fictional demonstration",
    batchNumber: "DEMO-BATCH-003",
    expiryDate: "2028-12-31",
    quantity: 75,
    reorderLevel: 15,
    unitPrice: 10,
    active: true,
  },
];

export const dispensingRecords: DispensingRecord[] = [];
export const invoices: Invoice[] = [];
export const payments: Payment[] = [];
