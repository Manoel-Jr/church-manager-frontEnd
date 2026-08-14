import { Departament } from "../enum/departament.enum";

export interface Event{
  id: number;
  code: string;
  dataEvent: Date;
  active:boolean;
  organizerId: number;
  department: Departament;

  subject: String
  message: String;

}
