import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { TicketResponse } from '../../models/ticket-response.model';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private apiUrl = environment.geminiApiUrl;
  private apiKey = environment.geminiApiKey;

  constructor(private http: HttpClient) {}

  getTicketSuggestion(ticket: TicketResponse): Observable<string> {
    const prompt = `
      You are a technical support assistant. Provide actionable steps to resolve the following helpdesk ticket. Focus on clear, concise, and practical solutions based on the ticket details. Avoid speculative or overly generic advice. If the issue is unclear, suggest steps to gather more information.

      Ticket Details:
      - Title: ${ticket.title || 'N/A'}
      - Description: ${ticket.description || 'No description provided'}
      - Category: ${ticket.category || 'N/A'}
      - Status: ${ticket.status || 'N/A'}

      Response Format:
      - List 3-5 specific steps to resolve the issue.
      - Use bullet points for clarity.
      - Keep each step brief and actionable.
    `;

    const body = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const url = `${this.apiUrl}?key=${this.apiKey}`;

    console.log('Sending Gemini request:', { url, body }); // Debug

    return this.http.post<any>(url, body, { headers }).pipe(
      map((response) => {
        console.log('Gemini response:', response); // Debug
        if (response?.candidates?.[0]?.content?.parts?.[0]?.text) {
          return response.candidates[0].content.parts[0].text;
        }
        throw new Error('Invalid response structure from Gemini API');
      }),
      catchError((err) => {
        console.error('Gemini error:', err); // Debug
        let errorMessage = 'Failed to fetch AI suggestion';
        if (err.status === 400) {
          errorMessage = `Bad request: ${err.error?.error?.message || 'Invalid request format'}`;
        } else if (err.status === 429) {
          errorMessage = 'Rate limit exceeded. Please try again later.';
        } else if (err.status === 401 || err.status === 403) {
          errorMessage = 'Invalid or unauthorized API key.';
        } else if (err.message) {
          errorMessage = err.message;
        }
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}