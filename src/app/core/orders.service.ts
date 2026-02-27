import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import {Order, OrderOutput, OrderImportResponse, OrdersBulkImportResponse} from './orders.model';

export const environment = {
  apiUrl: 'http://localhost:3000/api',
};
@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http   = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/orders`;

  /** GET /api/orders — загрузить все заказы */
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * POST /api/orders/import/manual
   * Body: OrderOutput (longitude, latitude, subtotal, timestamp)
   * Response: OrderImportResponse { order: Order }
   *
   * Используется в попапе ручного ввода — одиночный заказ.
   */
  importManual(order: OrderOutput): Observable<OrderImportResponse> {
    return this.http
      .post<OrderImportResponse>(`${this.apiUrl}/import/manual`, order)
      .pipe(catchError(this.handleError));
  }

  /**
   * POST /api/orders/import/csv
   * Body: multipart/form-data { file: File }
   * Response: OrdersBulkImportResponse { orders: Order[], imported, failed, errors? }
   *
   * Используется в попапе CSV — сервер парсит CSV, считает налоги
   * и возвращает готовые Order[] для превью.
   */
  importCsv(file: File): Observable<OrdersBulkImportResponse> {
    const fd = new FormData();
    fd.append('file', file, file.name);
    return this.http
      .post<OrdersBulkImportResponse>(`${this.apiUrl}/import/csv`, fd)
      .pipe(catchError(this.handleError));
  }

  /**
   * POST /api/orders/import/csv/confirm
   * Body: { orders: Order[] }
   * Response: OrdersBulkImportResponse
   *
   * Подтверждение — сохранить заказы из превью в БД.
   */
  confirmCsvImport(orders: Order[]): Observable<OrdersBulkImportResponse> {
    return this.http
      .post<OrdersBulkImportResponse>(`${this.apiUrl}/import/csv/confirm`, { orders })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    const message = error?.error?.message || error?.message || 'Unknown error';
    return throwError(() => new Error(message));
  }
}
