import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TicketService } from '../../../core/services/ticket.service';
import { Ticket, TicketListResponse } from '../../../core/models';

@Component({
    selector: 'app-ticket-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatChipsModule, MatProgressSpinnerModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Tickets</h1>
        <button mat-flat-button class="create-btn" routerLink="/tickets/new" id="new-ticket-btn">
          <mat-icon>add</mat-icon> New Ticket
        </button>
      </div>

      <!-- Filters -->
      <div class="filters-bar glass-card animate-fade-in">
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Search</mat-label>
          <input matInput [(ngModel)]="filters.search" (keyup.enter)="loadTickets()" placeholder="Search tickets..." id="search-input">
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="filter-field-sm">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filters.status" (selectionChange)="loadTickets()" id="status-filter">
            <mat-option value="">All</mat-option>
            <mat-option value="todo">To Do</mat-option>
            <mat-option value="in_progress">In Progress</mat-option>
            <mat-option value="escalated">Escalated</mat-option>
            <mat-option value="resolved">Resolved</mat-option>
            <mat-option value="done">Done</mat-option>
            <mat-option value="reopen">Reopen</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="filter-field-sm">
          <mat-label>Priority</mat-label>
          <mat-select [(ngModel)]="filters.priority" (selectionChange)="loadTickets()" id="priority-filter">
            <mat-option value="">All</mat-option>
            <mat-option value="low">Low</mat-option>
            <mat-option value="medium">Medium</mat-option>
            <mat-option value="high">High</mat-option>
            <mat-option value="critical">Critical</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-icon-button (click)="clearFilters()" matTooltip="Clear filters"><mat-icon>clear</mat-icon></button>
      </div>

      @if (loading()) {
        <div class="loading-center"><mat-spinner></mat-spinner></div>
      } @else {
        <!-- Ticket Cards -->
        <div class="tickets-list animate-fade-in">
          @for (ticket of data()?.tickets; track ticket.id) {
            <a [routerLink]="['/tickets', ticket.id]" class="ticket-row glass-card">
              <div class="ticket-row-left">
                <span class="ticket-number">#{{ ticket.ticket_number }}</span>
                <div class="ticket-info">
                  <span class="ticket-title">{{ ticket.title }}</span>
                  <span class="ticket-meta">
                    {{ ticket.requester_name }} · {{ ticket.category_name || 'Uncategorized' }} · {{ ticket.created_at | date:'medium' }}
                  </span>
                </div>
              </div>
              <div class="ticket-row-right">
                <span class="priority-badge" [ngClass]="ticket.priority">{{ ticket.priority }}</span>
                <span class="status-badge" [ngClass]="ticket.status">{{ ticket.status | titlecase }}</span>
                @if (ticket.assignee_name) {
                  <span class="assignee-chip">{{ ticket.assignee_name }}</span>
                }
              </div>
            </a>
          } @empty {
            <div class="empty-state">
              <mat-icon>inbox</mat-icon>
              <h3>No tickets found</h3>
              <p>Create your first ticket to get started</p>
            </div>
          }
        </div>

        <!-- Paginator -->
        @if ((data()?.total || 0) > 0) {
          <mat-paginator
            [length]="data()?.total || 0"
            [pageSize]="pageSize"
            [pageIndex]="page - 1"
            [pageSizeOptions]="[10, 20, 50]"
            (page)="onPageChange($event)"
            id="ticket-paginator">
          </mat-paginator>
        }
      }
    </div>
  `,
    styles: [`
    .create-btn {
      border-radius: var(--radius-sm) !important;
      background: var(--gradient-primary) !important;
      color: #fff !important;
    }
    .filters-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .filter-field { flex: 1; min-width: 200px; }
    .filter-field-sm { width: 150px; }
    .loading-center { display: flex; justify-content: center; padding: 80px 0; }

    .tickets-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }

    .ticket-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      text-decoration: none;
      color: var(--text-primary);
      cursor: pointer;
      gap: 16px;
    }
    .ticket-row-left { display: flex; align-items: center; gap: 16px; flex: 1; min-width: 0; }
    .ticket-number {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      min-width: 48px;
    }
    .ticket-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .ticket-title {
      font-weight: 600;
      font-size: 0.9rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ticket-meta { font-size: 0.75rem; color: var(--text-muted); }
    .ticket-row-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .assignee-chip {
      font-size: 0.75rem;
      padding: 2px 10px;
      border-radius: 12px;
      background: rgba(167, 139, 250, 0.12);
      color: var(--accent-purple);
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-muted);
      mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 12px; }
      h3 { font-weight: 600; margin-bottom: 4px; color: var(--text-secondary); }
    }
  `],
})
export class TicketListComponent implements OnInit {
    data = signal<TicketListResponse | null>(null);
    loading = signal(true);
    page = 1;
    pageSize = 20;
    filters: Record<string, string> = { status: '', priority: '', search: '' };

    constructor(private ticketService: TicketService, private route: ActivatedRoute) { }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            if (params['status']) this.filters['status'] = params['status'];
            if (params['priority']) this.filters['priority'] = params['priority'];
            if (params['all']) this.filters['all'] = params['all'];
            this.loadTickets();
        });
    }

    loadTickets(): void {
        this.loading.set(true);
        const activeFilters = Object.fromEntries(Object.entries(this.filters).filter(([_, v]) => v));
        this.ticketService.getTickets(activeFilters, this.page, this.pageSize).subscribe({
            next: (data) => { this.data.set(data); this.loading.set(false); },
            error: () => this.loading.set(false),
        });
    }

    onPageChange(event: PageEvent): void {
        this.page = event.pageIndex + 1;
        this.pageSize = event.pageSize;
        this.loadTickets();
    }

    clearFilters(): void {
        this.filters = { status: '', priority: '', search: '' };
        this.page = 1;
        this.loadTickets();
    }
}
