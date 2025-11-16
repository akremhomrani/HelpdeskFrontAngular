import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Category } from '../../models/category.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/api/categories`;

  constructor(
    private http: HttpClient,
    private storageService: StorageService
  ) {}

  /**
   * Get HTTP headers with authorization token if available
   */
  private getHeaders(): HttpHeaders {
    const token = this.storageService.getItem('auth_token');
    console.log('CategoryService: Retrieved token:', token);

    return new HttpHeaders({
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.storageService.getItem('auth_token');
    console.log('CategoryService: isAuthenticated token:', token);
    return !!token;
  }

  /**
   * Retrieve all categories
   */
  getAllCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        console.error('CategoryService: Get all categories error:', error);
        const errorMessage = error.error?.message || 'Failed to retrieve categories';
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Retrieve a category by ID
   * @param id The ID of the category
   */
  getCategoryById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        console.error('CategoryService: Get category by ID error:', error);
        const errorMessage = error.error?.message || 'Failed to retrieve category';
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Retrieve a category by name
   * @param name The name of the category
   */
  getCategoryByName(name: string): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/by-name/${name}`, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        console.error('CategoryService: Get category by name error:', error);
        const errorMessage = error.error?.message || 'Failed to retrieve category';
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Create a new category
   * @param request Category creation request
   */
  createCategory(request: { name: string; description?: string }): Observable<Category> {
    return this.http.post<Category>(this.apiUrl, request, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        console.error('CategoryService: Create category error:', error);
        const errorMessage = error.error?.message || 'Failed to create category';
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Update an existing category
   * @param id The ID of the category to update
   * @param request Category update request
   */
  updateCategory(id: number, request: { name: string; description?: string }): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/${id}`, request, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        console.error('CategoryService: Update category error:', error);
        const errorMessage = error.error?.message || 'Failed to update category';
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Delete a category
   * @param id The ID of the category to delete
   */
  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        console.error('CategoryService: Delete category error:', error);
        const errorMessage = error.error?.message || 'Failed to delete category';
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}