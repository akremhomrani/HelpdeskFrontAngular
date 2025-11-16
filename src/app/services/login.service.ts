import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Permissions } from '../../models/permission.model';
import { isPlatformBrowser } from '@angular/common';
import { Role } from '../../models/role.model';
import { RoleUtils } from '../../models/roleUtils.model';

@Injectable({
  providedIn: 'root',
  
})
export class LoginService {
  private apiUrl = 'http://localhost:8080/v1/auth';

  constructor(private http: HttpClient


  ) {
    
  }
 roleDefaultPermissions: Record<Role, Permissions[]> = {
    [Role.ADMIN]: RoleUtils.getDefaultPermissions(Role.ADMIN),
    [Role.TECH_SUPPORT]: RoleUtils.getDefaultPermissions(Role.TECH_SUPPORT),
    [Role.DEVELOPER]: RoleUtils.getDefaultPermissions(Role.DEVELOPER),
    [Role.CLIENT]: RoleUtils.getDefaultPermissions(Role.CLIENT),
  };
  login(email: string, password: string): Observable<{ access_token: string }> {
    const body = { email, password };
    return this.http.post<{ access_token: string }>(`${this.apiUrl}/authenticate`, body).pipe(
      tap(response => {
        if (response.access_token) {
          localStorage.setItem('auth_token', response.access_token);
          localStorage.setItem('current_email', email);
        }
      }),
      catchError(this.handleError)
    );
  }

  resetPassword(email: string): Observable<{ message: string }> {
    const body = { email };
    return this.http.post<{ message: string }>(`${this.apiUrl}/reset-password`, body).pipe(
      catchError(this.handleError)
    );
  }
  getUserPermissions(): Permissions[] {
    const token = localStorage.getItem('auth_token');
    if (!token) return [];

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const authorities: string = payload.authorities || '';
      console.log('Decoded JWT payload:', payload);
      console.log('Authorities:', authorities);
      const permissions = authorities
        .split(',')
        .filter((auth) => !auth.startsWith('ROLE_'))
        .map((auth) => auth as Permissions)
        .filter((perm) => Object.values(Permissions).includes(perm));

      // Handle role-based permissions
      const role = authorities
        .split(',')
        .find((auth) => auth.startsWith('ROLE_'))
        ?.replace('ROLE_', '') as Role;
      if (role && this.roleDefaultPermissions[role]) {
        permissions.push(...this.roleDefaultPermissions[role]);
      }
      /*
      permissions.push(Permissions.VIEW_ALL_TICKETS);
      permissions.push(Permissions.CREATE_TICKET);
      permissions.push(Permissions.ADD_CATEGORY);
      permissions.push(Permissions.DELETE_CATEGORY);
      permissions.push(Permissions.VIEW_ALL_USERS);
      permissions.push(Permissions.ADD_USER);
      permissions.push(Permissions.EDIT_USER);

      */
      localStorage.setItem('user_role',role || Role.CLIENT);
      localStorage.setItem('user_permissions', JSON.stringify(permissions));
      return [...new Set(permissions)];
    } catch (error) {
      console.error('Error decoding JWT:', error);
      return [];
    }
  }
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_email');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client-side error: ${error.error.message}`;
    } else {
      if (error.status === 401 || error.status === 403) {
        errorMessage = error.status === 401 ? 'Invalid email or password' : 'Unauthorized request';
      } else if (error.status === 404) {
        errorMessage = 'User not found';
      } else {
        errorMessage = `Server error: ${error.status} - ${error.message}`;
      }
    }
    return throwError(() => new Error(errorMessage));
  }
}