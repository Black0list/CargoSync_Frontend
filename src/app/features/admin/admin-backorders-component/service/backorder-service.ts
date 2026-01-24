import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class BackOrderService {
    private readonly API_URL = `${environment.apiUrl}/backorders`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}?page=${page}&size=${size}`);
    }

    getBySalesOrderId(salesOrderId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/order/${salesOrderId}`);
    }

    create(backorderData: any): Observable<any> {
        return this.http.post(this.API_URL, backorderData);
    }

    update(id: number, backorderData: any): Observable<any> {
        return this.http.put(`${this.API_URL}/${id}`, backorderData);
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }

    cancel(id: number): Observable<any> {
        return this.http.post(`${this.API_URL}/${id}/cancel`, {});
    }
}
