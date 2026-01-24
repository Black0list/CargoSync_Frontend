import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class SimpleOrderService {
    private readonly API_URL = `${environment.apiUrl}/simple-orders`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}?page=${page}&size=${size}`);
    }

    getById(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/${id}`);
    }

    create(orderData: any): Observable<any> {
        return this.http.post(this.API_URL, orderData);
    }

    update(id: number, orderData: any): Observable<any> {
        return this.http.patch(`${this.API_URL}/${id}`, orderData);
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
