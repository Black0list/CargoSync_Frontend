import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class InventoryService {
    private readonly API_URL = `${environment.apiUrl}/inventories`;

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

    create(inventoryData: any): Observable<any> {
        return this.http.post(this.API_URL, inventoryData);
    }

    update(id: number, inventoryData: any): Observable<any> {
        return this.http.put(`${this.API_URL}/${id}`, inventoryData);
    }

    adjustQuantity(id: number, adjust: number): Observable<any> {
        return this.http.patch(`${this.API_URL}/${id}?adjust=${adjust}`, {});
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
