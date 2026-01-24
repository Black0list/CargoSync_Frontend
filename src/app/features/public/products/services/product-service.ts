import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly API_URL = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) { }

  getAll(page: number = 0, size: number = 10, filters?: any): Observable<any> {
    let url = `${this.API_URL}?page=${page}&size=${size}`;
    if (filters) {
      if (filters.categoryId) url += `&categoryId=${filters.categoryId}`;
      if (filters.minPrice) url += `&minPrice=${filters.minPrice}`;
      if (filters.maxPrice) url += `&maxPrice=${filters.maxPrice}`;
      if (filters.query) url += `&query=${filters.query}`;
    }
    return this.http.get<any>(url);
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/${id}`);
  }

  create(productData: FormData): Observable<any> {
    return this.http.post(this.API_URL, productData);
  }

  update(id: number, productData: any): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}`, productData);
  }

  updateStatus(sku: string, status: boolean): Observable<any> {
    return this.http.patch(`${this.API_URL}/${sku}?status=${status}`, {});
  }

  delete(id: number, hard: boolean = false): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}?hard=${hard}`);
  }
}
