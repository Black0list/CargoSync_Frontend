import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class SalesOrderService {
    private readonly API_URL = `${environment.apiUrl}/sales-orders`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}?page=${page}&size=${size}`);
    }

    getManaged(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/managed?page=${page}&size=${size}`);
    }

    getById(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/${id}`);
    }

    create(orderData: any): Observable<any> {
        return this.http.post(this.API_URL, orderData);
    }

    update(id: number, orderData: any): Observable<any> {
        return this.http.put(`${this.API_URL}/${id}`, orderData);
    }

    updateStatus(id: number, status: string): Observable<any> {
        return this.http.patch(`${this.API_URL}/${id}/status?status=${status}`, {});
    }

    delete(id: number, hard: boolean = false): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}?hard=${hard}`);
    }
}
