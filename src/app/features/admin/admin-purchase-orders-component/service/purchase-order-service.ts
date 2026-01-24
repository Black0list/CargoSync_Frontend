import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class PurchaseOrderService {
    private readonly API_URL = `${environment.apiUrl}/purchase-orders`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}?page=${page}&size=${size}`);
    }

    getBySupplier(supplierId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.API_URL}/supplier/${supplierId}`);
    }

    create(purchaseOrderData: any): Observable<any> {
        return this.http.post(this.API_URL, purchaseOrderData);
    }

    createFromBackorder(backorderId: number, supplierId: number): Observable<any> {
        return this.http.post(`${this.API_URL}/backorder/${backorderId}/supplier/${supplierId}`, {});
    }

    createFromSimpleOrder(orderId: number, supplierId: number): Observable<any> {
        return this.http.post(`${this.API_URL}/simple-order/${orderId}/supplier/${supplierId}`, {});
    }

    updateStatus(id: number, status: string): Observable<any> {
        return this.http.patch(`${this.API_URL}/${id}/status?status=${status}`, {});
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
