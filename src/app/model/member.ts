import { Address } from "./address";

export interface MemberModel {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  birthDate: string; 
  address: Address
  typeMember: string;
  baptized: boolean;
  deleted: boolean;
  activeMember: boolean;
  department: string;
}
