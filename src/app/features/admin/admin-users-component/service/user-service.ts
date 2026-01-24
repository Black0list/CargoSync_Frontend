import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly API_URL = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  create(userData: any): any {
    const token = localStorage.getItem('token');
    return this.http.post(this.API_URL + '/users', userData, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  update(id: number, userData: any): any {
    return this.http.put(this.API_URL + `/users/${id}`, userData);
  }

  getAll(page: number = 0, size: number = 10): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/users?page=${page}&size=${size}`);
  }

  delete(id: number): any {
    return this.http.delete(this.API_URL + `/users/${id}`);
  }

}
