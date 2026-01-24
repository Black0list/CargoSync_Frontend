import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ShipmentService {
    private readonly API_URL = `${environment.apiUrl}/shipments`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}?page=${page}&size=${size}`);
    }

    getById(id: number): Observable<any> {
        return this.http.get<any>(`${this.API_URL}/${id}`);
    }

    create(shipmentData: any): Observable<any> {
        return this.http.post(this.API_URL, shipmentData);
    }

    update(id: number, shipmentData: any): Observable<any> {
        return this.http.patch(`${this.API_URL}/${id}`, shipmentData);
    }

    updateStatus(id: number, status: string): Observable<any> {
        return this.http.patch(`${this.API_URL}/${id}/status?status=${status}`, {});
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
