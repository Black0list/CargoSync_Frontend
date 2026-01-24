import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class OrderService {
    private readonly API_URL = `${environment.apiUrl}/orders`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any[]> {
        return this.http.get<any[]>(this.API_URL);
    }

    create(orderData: any): Observable<any> {
        return this.http.post(this.API_URL, orderData);
    }

    update(id: number, orderData: any): Observable<any> {
        return this.http.put(`${this.API_URL}/${id}`, orderData);
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
