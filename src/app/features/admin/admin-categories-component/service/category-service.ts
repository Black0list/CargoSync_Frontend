import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class CategoryService {
    private readonly API_URL = `${environment.apiUrl}/categories`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        return this.http.get<any>(`${this.API_URL}?page=${page}&size=${size}`);
    }

    create(categoryData: any): Observable<any> {
        return this.http.post(this.API_URL, categoryData);
    }

    update(id: number, categoryData: any): Observable<any> {
        return this.http.put(`${this.API_URL}/${id}`, categoryData);
    }

    delete(id: number): Observable<any> {
        return this.http.delete(`${this.API_URL}/${id}`);
    }
}
