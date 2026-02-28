import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardStats } from '../../../core/models';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Dashboard</h1>
        <button mat-flat-button color="primary" routerLink="/tickets/new" class="create-btn" id="create-ticket-btn">
          <mat-icon>add</mat-icon>
          New Ticket
        </button>
      </div>

      @if (loading()) {
        <div class="loading-center"><mat-spinner></mat-spinner></div>
      } @else {
        <!-- Stats Cards -->
        <div class="stats-grid animate-fade-in">
          <div class="stat-card stat-total">
            <div class="stat-icon-wrapper"><mat-icon>confirmation_number</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats()?.total || 0 }}</span>
              <span class="stat-label">Total Tickets</span>
            </div>
          </div>
          <div class="stat-card stat-open">
            <div class="stat-icon-wrapper"><mat-icon>pending_actions</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats()?.open || 0 }}</span>
              <span class="stat-label">Open Tickets</span>
            </div>
          </div>
          <div class="stat-card stat-progress">
            <div class="stat-icon-wrapper"><mat-icon>autorenew</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats()?.byStatus?.['in_progress'] || 0 }}</span>
              <span class="stat-label">In Progress</span>
            </div>
          </div>
          <div class="stat-card stat-escalated">
            <div class="stat-icon-wrapper"><mat-icon>warning</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ stats()?.byStatus?.['escalated'] || 0 }}</span>
              <span class="stat-label">Escalated</span>
            </div>
          </div>
          <div class="stat-card stat-resolved">
            <div class="stat-icon-wrapper"><mat-icon>check_circle</mat-icon></div>
            <div class="stat-info">
              <span class="stat-value">{{ (stats()?.byStatus?.['resolved'] || 0) + (stats()?.byStatus?.['done'] || 0) }}</span>
              <span class="stat-label">Resolved</span>
            </div>
          </div>
        </div>

        <!-- Priority Breakdown -->
        <div class="section-header"><h2>Priority Breakdown</h2></div>
        <div class="priority-grid animate-fade-in">
          @for (p of priorities; track p.key) {
            <div class="priority-card glass-card">
              <div class="priority-dot" [style.background]="p.color"></div>
              <span class="priority-name">{{ p.label }}</span>
              <span class="priority-count">{{ stats()?.byPriority?.[p.key] || 0 }}</span>
            </div>
          }
        </div>

        <!-- Quick Links -->
        <div class="section-header"><h2>Quick Actions</h2></div>
        <div class="actions-grid animate-fade-in">
          <a routerLink="/tickets" [queryParams]="{ status: 'todo' }" class="action-card glass-card">
            <mat-icon>inbox</mat-icon>
            <span>To Do</span>
          </a>
          <a routerLink="/tickets" [queryParams]="{ status: 'escalated' }" class="action-card glass-card">
            <mat-icon>priority_high</mat-icon>
            <span>Escalated</span>
          </a>
          <a routerLink="/tickets" [queryParams]="{ all: 'true' }" class="action-card glass-card">
            <mat-icon>list_alt</mat-icon>
            <span>All Tickets</span>
          </a>
          @if (auth.isAdmin() || auth.isSupervisor()) {
            <a routerLink="/admin/users" class="action-card glass-card">
              <mat-icon>manage_accounts</mat-icon>
              <span>Manage Users</span>
            </a>
          }
        </div>
      }
    </div>
  `,
    styles: [`
    .loading-center { display: flex; justify-content: center; padding: 80px 0; }
    .create-btn {
      border-radius: var(--radius-sm) !important;
      background: var(--gradient-primary) !important;
      color: #fff !important;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      transition: var(--transition);
      &:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
    }
    .stat-icon-wrapper {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      mat-icon { font-size: 24px; color: #fff; }
    }
    .stat-total .stat-icon-wrapper { background: var(--gradient-primary); }
    .stat-open .stat-icon-wrapper { background: linear-gradient(135deg, #f59e0b, #f97316); }
    .stat-progress .stat-icon-wrapper { background: linear-gradient(135deg, #4f8ff7, #06b6d4); }
    .stat-escalated .stat-icon-wrapper { background: linear-gradient(135deg, #ef4444, #dc2626); }
    .stat-resolved .stat-icon-wrapper { background: var(--gradient-success); }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.5rem; font-weight: 700; }
    .stat-label { font-size: 0.8rem; color: var(--text-secondary); }

    .section-header {
      margin-bottom: 16px;
      h2 { font-size: 1.1rem; font-weight: 600; color: var(--text-secondary); }
    }

    .priority-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 12px;
      margin-bottom: 32px;
    }
    .priority-card {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
    }
    .priority-dot { width: 10px; height: 10px; border-radius: 50%; }
    .priority-name { flex: 1; font-size: 0.85rem; font-weight: 500; text-transform: capitalize; }
    .priority-count { font-size: 1.2rem; font-weight: 700; }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 12px;
    }
    .action-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 24px 16px;
      text-decoration: none;
      color: var(--text-primary);
      cursor: pointer;
      mat-icon { font-size: 28px; width: 28px; height: 28px; color: var(--accent-blue); }
      span { font-size: 0.85rem; font-weight: 500; }
    }
  `],
})
export class DashboardComponent implements OnInit {
    stats = signal<DashboardStats | null>(null);
    loading = signal(true);

    priorities = [
        { key: 'critical', label: 'Critical', color: '#ef4444' },
        { key: 'high', label: 'High', color: '#f59e0b' },
        { key: 'medium', label: 'Medium', color: '#4f8ff7' },
        { key: 'low', label: 'Low', color: '#22c55e' },
    ];

    constructor(private ticketService: TicketService, public auth: AuthService) { }

    ngOnInit(): void {
        this.ticketService.getStats().subscribe({
            next: (data) => { this.stats.set(data); this.loading.set(false); },
            error: () => { this.loading.set(false); },
        });
    }
}
