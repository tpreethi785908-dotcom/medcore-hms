export type AdministrationStatus = "Active" | "Inactive";

export interface Hospital {
  id: string;
  name: string;
  code: string;
  city: string;
  email: string;
  phone: string;
  status: AdministrationStatus;
}

export interface Branch {
  id: string;
  hospitalId: string;
  name: string;
  location: string;
  status: AdministrationStatus;
}

export interface Department {
  id: string;
  hospitalId: string;
  name: string;
  specialty: string;
  head: string;
  status: AdministrationStatus;
}

export interface StaffMember {
  id: string;
  hospitalId: string;
  name: string;
  departmentId: string;
  role: string;
  email: string;
  status: AdministrationStatus;
}

export interface Ward {
  id: string;
  hospitalId: string;
  name: string;
  type: string;
  totalBeds: number;
  occupiedBeds: number;
  status: AdministrationStatus;
}
