import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {  User } from './src/models/user.model';
import { Role } from './src/models/role.model';
import { TicketStats, Ticket, ResolvedTicketData, TeamStats, Activity } from './src/models/dashboard.model';
import { Permissions } from './src/models/permission.model';
import { Category } from './src/models/category.model';
import { RolePermission } from './src/models/role_permission.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private apiUrl = 'http://localhost:3000/api'; 

  /*

  lcoat


Authorization Header: barear + TOKEN
  */
  constructor(private http: HttpClient) {

  }

  // Tickets
  createTicket(ticket: Partial<Ticket>): Observable<Ticket> {
    return this.http.post<Ticket>(`${this.apiUrl}/tickets`, ticket).pipe(
      catchError(this.handleError)
    );
  }

  fetchAllTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/tickets`).pipe(
      catchError(this.handleError)
    );
  }

  // Users


  //store token in local storage
  fetchAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`).pipe(
      catchError(this.handleError)
    );
  }



  fetchAllPermission():Observable<Permissions[]>{
    return this.http.get<Permissions[]>(`${this.apiUrl}/permissoins`).pipe(
      catchError(this.handleError)
    );
  }

  fetchAllRolePermission():Observable<RolePermission[]>{
    return this.http.get<RolePermission[]>(`${this.apiUrl}/polepermission`).pipe(
      catchError(this.handleError)
    );
  }

  //no
  fetchAllCategery():Observable<Category[]>{
    return this.http.get<Category[]>(`${this.apiUrl}/category`).pipe(
      catchError(this.handleError)
    );
  }
  fetchAllRole():Observable<Role[]>{
    return this.http.get<Role[]>(`${this.apiUrl}/roles`).pipe(
      catchError(this.handleError)
    );
  }

  /*
  JWT in the header
  */
  addUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user).pipe(
      catchError(this.handleError)
    );
  }
 /*
  JWT in the header
  */
  updateUser(user: User): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/${user.id}`, user).pipe(
      catchError(this.handleError)
    );
  }



    // not important for now
  fetchRecentActivities(): Observable<Activity[]> {
    return this.http.get<Activity[]>(`${this.apiUrl}/activities`).pipe(
      catchError(this.handleError)
    );
  }


  // User Data 
  fetchUserData(): Observable<{ email: string; name: string; role: string }> {
    return this.http.get<{ email: string; name: string; role: string }>(`${this.apiUrl}/user`).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    let errorMessage = 'An error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client-side error: ${error.error.message}`;
    } else {
      errorMessage = `Server-side error: ${error.status} - ${error.message}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}