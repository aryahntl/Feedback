import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Api } from './api';

@Injectable({
  providedIn: 'root'
})
export class ImageUploadService {

  baseUrl: string;
  constructor(private http: HttpClient, @Inject('BASE_URL') baseUrl: string, private api: Api) {
    this.baseUrl = baseUrl;
  }

  uploadImages(folderName: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    const headers = new HttpHeaders({
      'Accept': 'application/json'
    });

    return this.http.post<any>(`${this.baseUrl}uploads/${folderName}`, formData, { headers });
  }

  //uploadImage(folderName: string, file: File): Observable<any> {
  //  const formData = new FormData();
  //  formData.append('file', file);

  //  return this.http.post(`${this.baseUrl}upload/${folderName}`, formData);
  //}
}
