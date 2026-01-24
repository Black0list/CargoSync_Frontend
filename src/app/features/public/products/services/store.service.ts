import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class StoreService {
    private filtersSubject = new BehaviorSubject<any>({
        query: '',
        categoryId: '',
        minPrice: null,
        maxPrice: null
    });

    filters$ = this.filtersSubject.asObservable();

    setFilters(filters: any) {
        this.filtersSubject.next({ ...this.filtersSubject.value, ...filters });
    }

    getFilters() {
        return this.filtersSubject.value;
    }
}
