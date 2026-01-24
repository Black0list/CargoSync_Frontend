import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class WarehouseService {
    private readonly API_URL = `${environment.apiUrl}/warehouses`;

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

    create(warehouseData: any): Observable<any> {
        return this.http.post(this.API_URL, warehouseData);
    }

    update(id: number, warehouseData: any): Observable<any> {
        return this.http.put(`${this.API_URL}/${id}`, warehouseData);
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
