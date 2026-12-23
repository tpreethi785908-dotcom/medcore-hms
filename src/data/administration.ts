import type {
  Hospital,
  Branch,
  Department,
  StaffMember,
  Ward,
} from "@/types/administration";

export const hospitals: Hospital[] = [
  {
    id: "HSP-001",
    name: "MedCore Central Hospital",
    code: "MCH",
    city: "Puducherry",
    email: "central@example.com",
    phone: "Demo contact",
    status: "Active",
  },
  {
    id: "HSP-002",
    name: "MedCore Specialty Hospital",
    code: "MSH",
    city: "Chennai",
    email: "specialty@example.com",
    phone: "Demo contact",
    status: "Active",
  },
  {
    id: "HSP-003",
    name: "MedCore Community Hospital",
    code: "MCO",
    city: "Cuddalore",
    email: "community@example.com",
    phone: "Demo contact",
    status: "Inactive",
  },
];

export const branches: Branch[] = [
  {
    id: "BR-001",
    hospitalId: "HSP-001",
    name: "Central Campus",
    location: "Puducherry",
    status: "Active",
  },
  {
    id: "BR-002",
    hospitalId: "HSP-001",
    name: "Community Care Campus",
    location: "Villianur",
    status: "Active",
  },
  {
    id: "BR-003",
    hospitalId: "HSP-002",
    name: "Specialty Campus",
    location: "Chennai",
    status: "Active",
  },
];

export const departments: Department[] = [
  {
    id: "DEP-001",
    hospitalId: "HSP-001",
    name: "General Medicine",
    specialty: "Internal Medicine",
    head: "Demo Doctor A",
    status: "Active",
  },
  {
    id: "DEP-002",
    hospitalId: "HSP-001",
    name: "Cardiology",
    specialty: "Cardiac Care",
    head: "Demo Doctor B",
    status: "Active",
  },
  {
    id: "DEP-003",
    hospitalId: "HSP-001",
    name: "Neurology",
    specialty: "Neurological Care",
    head: "Demo Doctor C",
    status: "Active",
  },
  {
    id: "DEP-004",
    hospitalId: "HSP-001",
    name: "Orthopedics",
    specialty: "Musculoskeletal Care",
    head: "Demo Doctor D",
    status: "Active",
  },
  {
    id: "DEP-005",
    hospitalId: "HSP-002",
    name: "Pediatrics",
    specialty: "Child Healthcare",
    head: "Demo Doctor E",
    status: "Active",
  },
];

export const staffMembers: StaffMember[] = [
  {
    id: "STF-001",
    hospitalId: "HSP-001",
    name: "Demo Staff A",
    departmentId: "DEP-001",
    role: "Doctor",
    email: "staff-a@example.com",
    status: "Active",
  },
  {
    id: "STF-002",
    hospitalId: "HSP-001",
    name: "Demo Staff B",
    departmentId: "DEP-002",
    role: "Nurse",
    email: "staff-b@example.com",
    status: "Active",
  },
  {
    id: "STF-003",
    hospitalId: "HSP-001",
    name: "Demo Staff C",
    departmentId: "DEP-003",
    role: "Receptionist",
    email: "staff-c@example.com",
    status: "Active",
  },
];

export const wards: Ward[] = [
  {
    id: "WRD-001",
    hospitalId: "HSP-001",
    name: "General Ward A",
    type: "General",
    totalBeds: 40,
    occupiedBeds: 30,
    status: "Active",
  },
  {
    id: "WRD-002",
    hospitalId: "HSP-001",
    name: "Intensive Care Unit",
    type: "ICU",
    totalBeds: 20,
    occupiedBeds: 15,
    status: "Active",
  },
  {
    id: "WRD-003",
    hospitalId: "HSP-001",
    name: "Private Ward",
    type: "Private",
    totalBeds: 30,
    occupiedBeds: 18,
    status: "Active",
  },
];
