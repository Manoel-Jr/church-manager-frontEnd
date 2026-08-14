import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MemberModel } from '../model/member';
import { Observable } from 'rxjs';
import { MemberType } from '../enum/memberType.enum';
import { Departament } from '../enum/departament.enum';
import { Address } from '../model/address';

@Injectable({
  providedIn: 'root',
})
export class MemberService {


    private API_URL = 'http://localhost:8083/persons';

    constructor(private http: HttpClient){}

    create(request: MemberModel): Observable<MemberModel>{
      return this.http.post<MemberModel>(this.API_URL,request);
    }

    search(email: String): Observable<MemberModel>{
      return this.http.get<MemberModel>(`${this.API_URL}/email/${email}`);
    }

  update(id: number, request: any) {
  return this.http.patch<any>(`${this.API_URL}/${id}`,request)
}

    listAll():Observable<MemberModel[]>{
      return this.http.get<MemberModel[]>(this.API_URL);
    }


  getTypeMember(): Observable<MemberType[]> {
    return this.http.get<MemberType[]>(`${this.API_URL}/member-types`);
  }

  getDepartament():Observable<Departament[]> {
    return this.http.get<Departament[]>(`${this.API_URL}/departaments`)
  }

  getCep(cep: string):Observable<Address> {
  return this.http.get<Address>(`${this.API_URL}/cep/${cep}`);
}

findById(id: number) {
  return this.http.get<any>(
    `${this.API_URL}/${id}`
  );
}


getMembersCount(){
  return this.http.get<number>(`${this.API_URL}/count`);
}

delete(id: number) {
  return this.http.delete<void>(`${this.API_URL}/${id}`);
}

}
