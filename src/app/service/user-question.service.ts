import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserQuestionService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  UserQuestionSelectAll(tenantID:number){
    return this.http.post(`${this.apiUrl}/UserQuestionSelectAll?tenantID=${tenantID}`,{}
    )
  }

  UserQuestionSelect(userQuestionID:number,tenantID:number){
    return this.http.post(
      `${this.apiUrl}/UserQuestionSelect?userQuestionID=${userQuestionID}&tenantID=${tenantID}`,{}
    )
  }

  UserQuestionUpdate(question:any){
    return this.http.post(
      `${this.apiUrl}/UserQuestionUpdate`,question
    )
  }

  UserQuestionInsert(question:any){
    return this.http.post(
      `${this.apiUrl}/UserQuestionInsert`,question
    )
  }

  UserQuestionDelete(userQuestionID:number,tenantID:number){
    return this.http.post(
      `${this.apiUrl}/UserQuestionDelete?userQuestionID=${userQuestionID}&tenantID=${tenantID}`,{}
    )
  }
  
}
