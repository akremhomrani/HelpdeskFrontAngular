import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';
import { TicketResponse } from '../../models/ticket-response.model';
import { ErrorResponse } from '../../models/error-response.model';
import { TicketStatus, TicketType, TicketPriority } from '../../models/ticket.model';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private apiUrl = `${environment.apiUrl}/api/tickets`;
private readTickets: Set<number> = new Set();
private readTicketsKey = 'read_tickets';
private lastNotificationCheckKey = 'last_notification_check';
constructor(
  private http: HttpClient,
  @Inject(PLATFORM_ID) private platformId: Object
) {
  if (isPlatformBrowser(this.platformId)) {
    const stored = localStorage.getItem('readTickets');
    this.readTickets = new Set(stored ? JSON.parse(stored) : []);
  }
}
  private getHeaders(): HttpHeaders {
    const token = isPlatformBrowser(this.platformId) ? localStorage.getItem('auth_token') : null;
    return new HttpHeaders({
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    });
  }
markAsRead(ticketId: number): void {
  const readTickets = this.getReadTickets();
  if (!readTickets.includes(ticketId)) {
    readTickets.push(ticketId);
    localStorage.setItem(this.readTicketsKey, JSON.stringify(readTickets));
  }
}

isRead(ticketId: number): boolean {
  return this.getReadTickets().includes(ticketId);
}

private getReadTickets(): number[] {
  const stored = localStorage.getItem(this.readTicketsKey);
  return stored ? JSON.parse(stored) : [];
}

setLastCheckTime(): void {
  localStorage.setItem(this.lastNotificationCheckKey, new Date().toISOString());
}

getLastCheckTime(): Date | null {
  const stored = localStorage.getItem(this.lastNotificationCheckKey);
  return stored ? new Date(stored) : null;
}

  // Create a new ticket
  createTicket(
    title: string,
    description: string,
    type: TicketType,
    categoryId: number,
    priority: TicketPriority,
    attachment?: File
  ): Observable<TicketResponse> {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('type', type);
    formData.append('categoryId', categoryId.toString());
    formData.append('priority', priority);
    if (attachment) {
      formData.append('attachment', attachment);
    }

    return this.http.post<TicketResponse>(this.apiUrl, formData, {
      headers: this.getHeaders(),
    }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to create ticket' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

  // Get all tickets
  getAllTickets(): Observable<TicketResponse[]> {
    return this.http.get<TicketResponse[]>(this.apiUrl, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to retrieve tickets' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

  // Get ticket by ID
  getTicketById(id: number): Observable<TicketResponse> {
    return this.http.get<TicketResponse>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to retrieve ticket' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

  // Update a ticket
 updateTicket(
  id: number,
  title?: string,
  description?: string,
  type?: TicketType,
  categoryId?: number,
  priority?: TicketPriority,
  status?: TicketStatus, // Add this parameter
  attachment?: File
): Observable<TicketResponse> {
  const formData = new FormData();
  if (title) formData.append('title', title);
  if (description) formData.append('description', description);
  if (type) formData.append('type', type);
  if (categoryId) formData.append('categoryId', categoryId.toString());
  if (priority) formData.append('priority', priority);
  if (status) formData.append('status', status); // Add status to formData
  if (attachment) formData.append('attachment', attachment);

  return this.http.put<TicketResponse>(`${this.apiUrl}/${id}`, formData, {
    headers: this.getHeaders(),
  }).pipe(
    catchError((error) => {
      const errorResponse: ErrorResponse = error.error || { message: 'Failed to update ticket' };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}
  // Update ticket status
 updateTicketStatus(id: number, status: TicketStatus, comment?: string): Observable<TicketResponse> {
  let params = new HttpParams().set('status', status);
  if (comment) {
    params = params.set('comment', comment);
  }

  return this.http.patch<TicketResponse>(`${this.apiUrl}/${id}/status`, null, {
    headers: this.getHeaders(),
    params,
  }).pipe(
    catchError((error) => {
      const errorResponse: ErrorResponse = error.error || { message: 'Failed to update ticket status' };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}
  // Assign ticket to user
  assignTicket(id: number, assigneeEmail: string): Observable<TicketResponse> {
    const params = new HttpParams().set('assigneeEmail', assigneeEmail);
    return this.http.patch<TicketResponse>(`${this.apiUrl}/${id}/assign`, null, {
      headers: this.getHeaders(),
      params,
    }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to assign ticket' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }
// In your ticket.service.ts
downloadAttachment(id: number): Observable<Blob> {
  return this.http.get(`${this.apiUrl}/${id}/attachment`, {
    headers: this.getHeaders(),
    responseType: 'blob'
  }).pipe(
    catchError((error) => {
      const errorResponse: ErrorResponse = error.error || { message: 'Failed to download attachment' };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}
  // Review ticket (accept/reject)
  reviewTicket(id: number, accept: boolean, comment?: string): Observable<TicketResponse> {
    let params = new HttpParams().set('accept', accept.toString());
    if (comment) {
      params = params.set('comment', comment);
    }

    return this.http.post<TicketResponse>(`${this.apiUrl}/${id}/review`, null, {
      headers: this.getHeaders(),
      params,
    }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to process ticket review' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

  // Resubmit ticket
  resubmitTicket(
    id: number,
    title?: string,
    description?: string,
    categoryId?: number,
    priority?: TicketPriority,
    attachment?: File
  ): Observable<TicketResponse> {
    const formData = new FormData();
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);
    if (categoryId) formData.append('categoryId', categoryId.toString());
    if (priority) formData.append('priority', priority);
    if (attachment) formData.append('attachment', attachment);

    return this.http.post<TicketResponse>(`${this.apiUrl}/${id}/resubmit`, formData, {
      headers: this.getHeaders(),
    }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to resubmit ticket' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

  // Get ticket history
  // getTicketHistory(id: number): Observable<TicketHistory[]> {
  //   return this.http.get<TicketHistory[]>(`${this.apiUrl}/${id}/history`, { 
  //     headers: this.getHeaders() 
  //   }).pipe(
  //     catchError((error) => {
  //       const errorResponse: ErrorResponse = error.error || { message: 'Failed to retrieve ticket history' };
  //       return throwError(() => new Error(errorResponse.message));
  //     })
  //   );
  // }

  // Get current user's tickets
  getMyTickets(status?: TicketStatus): Observable<TicketResponse[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<TicketResponse[]>(`${this.apiUrl}/my-tickets`, { 
      headers: this.getHeaders(),
      params 
    }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to retrieve user tickets' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

getAssignedTickets(): Observable<TicketResponse[]> {
  return this.http.get<TicketResponse[]>(`${this.apiUrl}/assigned`, { 
    headers: this.getHeaders() 
  }).pipe(
    catchError((error) => {
      const errorResponse: ErrorResponse = error.error || { message: 'Failed to retrieve assigned tickets' };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}
  // Delete ticket
  deleteTicket(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    }).pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = error.error || { message: 'Failed to delete ticket' };
        return throwError(() => new Error(errorResponse.message));
      })
    );
  }

transferTicket(
  id: number,
  newAssigneeEmail: string,
): Observable<TicketResponse> {
  const params = new HttpParams().set('newAssigneeEmail', newAssigneeEmail);
  
  return this.http.patch<TicketResponse>(
    `${this.apiUrl}/${id}/transfer`,
    null,
    {
      headers: this.getHeaders(),
      params
    }
  ).pipe(
    catchError((error) => {
      console.error('Full error object:', error); // Add this line
      const errorResponse: ErrorResponse = error.error || { 
        message: error.message || 'Failed to transfer ticket' 
      };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}
// Upload solution file
uploadSolution(id: number, file: File): Observable<TicketResponse> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<TicketResponse>(`${this.apiUrl}/${id}/solution`, formData, {
    headers: this.getHeaders(),
  }).pipe(
    catchError((error) => {
      const errorResponse: ErrorResponse = error.error || { message: 'Failed to upload solution' };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}

// Download solution file
downloadSolution(id: number): Observable<Blob> {
  return this.http.get(`${this.apiUrl}/${id}/solution`, {
    headers: this.getHeaders(),
    responseType: 'blob'
  }).pipe(
    catchError((error) => {
      const errorResponse: ErrorResponse = error.error || { message: 'Failed to download solution' };
      return throwError(() => new Error(errorResponse.message));
    })
  );
}

}