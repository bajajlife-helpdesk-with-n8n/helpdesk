import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
    Ticket, TicketCreateRequest, TicketListResponse,
    StatusHistoryEntry, Comment, Attachment, DashboardStats
} from '../models';

@Injectable({ providedIn: 'root' })
export class TicketService {
    private readonly apiUrl = `${environment.apiUrl}/tickets`;

    constructor(private http: HttpClient) { }

    getTickets(filters: Record<string, string> = {}, page = 1, limit = 20): Observable<TicketListResponse> {
        let params = new HttpParams().set('page', page).set('limit', limit);
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params = params.set(key, value);
        });
        return this.http.get<TicketListResponse>(this.apiUrl, { params });
    }

    getTicketById(id: string): Observable<Ticket> {
        return this.http.get<Ticket>(`${this.apiUrl}/${id}`);
    }

    createTicket(ticket: TicketCreateRequest): Observable<Ticket> {
        return this.http.post<Ticket>(this.apiUrl, ticket);
    }

    updateTicket(id: string, data: Partial<Ticket>): Observable<Ticket> {
        return this.http.put<Ticket>(`${this.apiUrl}/${id}`, data);
    }

    transitionStatus(id: string, status: string, comment?: string): Observable<Ticket> {
        return this.http.post<Ticket>(`${this.apiUrl}/${id}/transition`, { status, comment });
    }

    getStatusHistory(id: string): Observable<StatusHistoryEntry[]> {
        return this.http.get<StatusHistoryEntry[]>(`${this.apiUrl}/${id}/history`);
    }

    getStats(): Observable<DashboardStats> {
        return this.http.get<DashboardStats>(`${this.apiUrl}/stats`);
    }

    // Comments
    getComments(ticketId: string): Observable<Comment[]> {
        return this.http.get<Comment[]>(`${this.apiUrl}/${ticketId}/comments`);
    }

    addComment(ticketId: string, content: string, isInternal = false): Observable<Comment> {
        return this.http.post<Comment>(`${this.apiUrl}/${ticketId}/comments`, { content, isInternal });
    }

    // Attachments
    getAttachments(ticketId: string): Observable<Attachment[]> {
        return this.http.get<Attachment[]>(`${this.apiUrl}/${ticketId}/attachments`);
    }

    uploadAttachment(ticketId: string, file: File): Observable<Attachment> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<Attachment>(`${this.apiUrl}/${ticketId}/attachments`, formData);
    }

    downloadAttachment(ticketId: string, attachmentId: string): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${ticketId}/attachments/${attachmentId}/download`, {
            responseType: 'blob'
        });
    }
}
