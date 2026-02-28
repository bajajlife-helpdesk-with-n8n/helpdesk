import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { Ticket, Comment, StatusHistoryEntry, Attachment } from '../../../core/models';

@Component({
    selector: 'app-ticket-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatDividerModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule, MatTabsModule, MatProgressSpinnerModule, MatSnackBarModule],
    template: `
    <div class="page-container">
      @if (loading()) {
        <div class="loading-center"><mat-spinner></mat-spinner></div>
      } @else if (ticket()) {
        <!-- Header -->
        <div class="detail-header animate-fade-in">
          <div class="header-left">
            <button mat-icon-button routerLink="/tickets" class="back-btn"><mat-icon>arrow_back</mat-icon></button>
            <div>
              <span class="ticket-number">#{{ ticket()!.ticket_number }}</span>
              <h1 class="ticket-title">{{ ticket()!.title }}</h1>
            </div>
          </div>
          <div class="header-right">
            <span class="priority-badge" [ngClass]="ticket()!.priority">{{ ticket()!.priority }}</span>
            <span class="status-badge" [ngClass]="ticket()!.status">{{ formatStatus(ticket()!.status) }}</span>
          </div>
        </div>

        <div class="detail-grid">
          <!-- Main Content -->
          <div class="detail-main">
            <!-- Description -->
            <div class="glass-card section animate-fade-in">
              <h3>Description</h3>
              <p class="description">{{ ticket()!.description }}</p>
            </div>

            <!-- Tabs: Comments, History, Attachments -->
            <mat-tab-group class="detail-tabs animate-fade-in">
              <mat-tab label="Comments ({{ comments().length }})">
                <div class="tab-content">
                  @for (comment of comments(); track comment.id) {
                    <div class="comment" [class.internal]="comment.is_internal">
                      <div class="comment-header">
                        <strong>{{ comment.user_name }}</strong>
                        @if (comment.is_internal) { <span class="internal-tag">Internal</span> }
                        <span class="comment-date">{{ comment.created_at | date:'medium' }}</span>
                      </div>
                      <p>{{ comment.content }}</p>
                    </div>
                  } @empty {
                    <p class="empty-text">No comments yet</p>
                  }

                  <div class="add-comment">
                    <mat-form-field appearance="outline" class="full-width">
                      <mat-label>Add Comment</mat-label>
                      <textarea matInput [(ngModel)]="newComment" rows="3" id="comment-input"></textarea>
                    </mat-form-field>
                    <button mat-flat-button color="primary" (click)="addComment()" [disabled]="!newComment.trim()" id="add-comment-btn">
                      <mat-icon>send</mat-icon> Send
                    </button>
                  </div>
                </div>
              </mat-tab>

              <mat-tab label="History ({{ history().length }})">
                <div class="tab-content">
                  @for (entry of history(); track entry.id) {
                    <div class="history-entry">
                      <div class="history-dot"></div>
                      <div class="history-info">
                        <div class="history-header">
                          <strong>{{ entry.changed_by_name }}</strong>
                          <span class="history-date">{{ entry.created_at | date:'medium' }}</span>
                        </div>
                        <p>
                          @if (entry.from_status) {
                            <span class="status-badge sm" [ngClass]="entry.from_status">{{ formatStatus(entry.from_status) }}</span>
                            →
                          }
                          <span class="status-badge sm" [ngClass]="entry.to_status">{{ formatStatus(entry.to_status) }}</span>
                        </p>
                        @if (entry.comment) { <p class="history-comment">{{ entry.comment }}</p> }
                      </div>
                    </div>
                  } @empty {
                    <p class="empty-text">No history</p>
                  }
                </div>
              </mat-tab>

              <mat-tab label="Attachments ({{ attachments().length }})">
                <div class="tab-content">
                  @for (att of attachments(); track att.id) {
                    <div class="attachment-item">
                      <mat-icon>attach_file</mat-icon>
                      <div class="att-info">
                        <span>{{ att.filename }}</span>
                        <small>{{ att.uploaded_by_name }} · {{ att.created_at | date:'short' }}</small>
                      </div>
                    </div>
                  } @empty {
                    <p class="empty-text">No attachments</p>
                  }
                </div>
              </mat-tab>
            </mat-tab-group>
          </div>

          <!-- Sidebar -->
          <div class="detail-sidebar animate-slide-in">
            <!-- Status Transition -->
            <div class="glass-card section">
              <h3>Transition Status</h3>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>New Status</mat-label>
                <mat-select [(ngModel)]="newStatus" id="status-select">
                  @for (s of getAvailableTransitions(); track s) {
                    <mat-option [value]="s">{{ formatStatus(s) }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              @if (newStatus === 'resolved' || newStatus === 'done') {
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Resolution Comments (required)</mat-label>
                  <textarea matInput [(ngModel)]="transitionComment" rows="2"></textarea>
                </mat-form-field>
              }
              <button mat-flat-button color="primary" (click)="transitionStatus()" [disabled]="!newStatus" class="full-width" id="transition-btn">
                Update Status
              </button>
            </div>

            <!-- Details -->
            <div class="glass-card section">
              <h3>Details</h3>
              <div class="detail-row"><span>Category</span><strong>{{ ticket()!.category_name || 'N/A' }}</strong></div>
              <div class="detail-row"><span>Requester</span><strong>{{ ticket()!.requester_name }}</strong></div>
              <div class="detail-row"><span>Assignee</span><strong>{{ ticket()!.assignee_name || 'Unassigned' }}</strong></div>
              <div class="detail-row"><span>Created</span><strong>{{ ticket()!.created_at | date:'medium' }}</strong></div>
              @if (ticket()!.sla_deadline) {
                <div class="detail-row"><span>SLA Deadline</span><strong>{{ ticket()!.sla_deadline | date:'medium' }}</strong></div>
              }
              @if (ticket()!.resolved_at) {
                <div class="detail-row"><span>Resolved</span><strong>{{ ticket()!.resolved_at | date:'medium' }}</strong></div>
              }
              <div class="detail-row"><span>Escalation</span><strong>{{ ticket()!.escalation_level }}</strong></div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    .loading-center { display: flex; justify-content: center; padding: 80px 0; }
    .detail-header {
      display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; gap: 20px; flex-wrap: wrap;
    }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .back-btn { color: var(--text-muted); }
    .ticket-number { font-size: 0.8rem; color: var(--text-muted); }
    .ticket-title { font-size: 1.4rem; font-weight: 700; margin-top: 2px; }
    .header-right { display: flex; gap: 8px; align-items: center; }

    .detail-grid { display: grid; grid-template-columns: 1fr 320px; gap: 20px; }
    @media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }

    .section { margin-bottom: 16px; h3 { font-size: 0.9rem; font-weight: 600; margin-bottom: 12px; color: var(--text-secondary); } }
    .description { line-height: 1.7; color: var(--text-secondary); font-size: 0.9rem; }
    .full-width { width: 100%; }

    .detail-tabs { margin-top: 8px; }
    .tab-content { padding: 16px 0; }

    .comment {
      padding: 12px 16px;
      background: var(--bg-secondary);
      border-radius: var(--radius-sm);
      margin-bottom: 8px;
      &.internal { border-left: 3px solid var(--accent-orange); }
    }
    .comment-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 0.85rem; }
    .comment-date { color: var(--text-muted); font-size: 0.75rem; margin-left: auto; }
    .internal-tag { font-size: 0.65rem; padding: 1px 6px; background: rgba(245, 158, 11, 0.15); color: var(--accent-orange); border-radius: 4px; }
    .add-comment { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }

    .history-entry { display: flex; gap: 12px; margin-bottom: 16px; }
    .history-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--accent-blue); margin-top: 6px; flex-shrink: 0; }
    .history-info { flex: 1; }
    .history-header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
    .history-date { font-size: 0.75rem; color: var(--text-muted); }
    .history-comment { font-size: 0.85rem; color: var(--text-muted); margin-top: 4px; }
    .status-badge.sm { font-size: 0.65rem; padding: 2px 8px; }

    .attachment-item { display: flex; align-items: center; gap: 10px; padding: 10px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 6px; }
    .att-info { display: flex; flex-direction: column; small { color: var(--text-muted); font-size: 0.75rem; } }

    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border-color); font-size: 0.85rem;
      span { color: var(--text-muted); }
      strong { color: var(--text-primary); font-weight: 500; }
    }

    .empty-text { color: var(--text-muted); font-size: 0.85rem; padding: 20px 0; text-align: center; }
  `],
})
export class TicketDetailComponent implements OnInit {
    ticket = signal<Ticket | null>(null);
    comments = signal<Comment[]>([]);
    history = signal<StatusHistoryEntry[]>([]);
    attachments = signal<Attachment[]>([]);
    loading = signal(true);
    newComment = '';
    newStatus = '';
    transitionComment = '';

    private transitionsMap: Record<string, string[]> = {
        todo: ['in_progress', 'escalated'],
        in_progress: ['resolved', 'done', 'escalated'],
        escalated: ['todo', 'in_progress', 'escalated'],
        resolved: ['reopen', 'done'],
        reopen: ['todo', 'in_progress'],
        review: ['review'],
        done: [],
    };

    constructor(
        private route: ActivatedRoute,
        private ticketService: TicketService,
        public auth: AuthService,
        private snackBar: MatSnackBar,
        private router: Router,
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id')!;
        this.loadTicket(id);
    }

    loadTicket(id: string): void {
        this.loading.set(true);
        this.ticketService.getTicketById(id).subscribe({
            next: (ticket) => {
                this.ticket.set(ticket);
                this.loading.set(false);
                this.loadComments(id);
                this.loadHistory(id);
                this.loadAttachments(id);
            },
            error: () => { this.loading.set(false); this.router.navigate(['/tickets']); },
        });
    }

    loadComments(id: string): void {
        this.ticketService.getComments(id).subscribe(c => this.comments.set(c));
    }

    loadHistory(id: string): void {
        this.ticketService.getStatusHistory(id).subscribe(h => this.history.set(h));
    }

    loadAttachments(id: string): void {
        this.ticketService.getAttachments(id).subscribe(a => this.attachments.set(a));
    }

    addComment(): void {
        if (!this.newComment.trim()) return;
        this.ticketService.addComment(this.ticket()!.id, this.newComment).subscribe({
            next: () => {
                this.newComment = '';
                this.loadComments(this.ticket()!.id);
                this.snackBar.open('Comment added', 'OK', { duration: 2000 });
            },
        });
    }

    transitionStatus(): void {
        if (!this.newStatus) return;
        this.ticketService.transitionStatus(this.ticket()!.id, this.newStatus, this.transitionComment).subscribe({
            next: () => {
                this.snackBar.open('Status updated', 'OK', { duration: 2000 });
                this.newStatus = '';
                this.transitionComment = '';
                this.loadTicket(this.ticket()!.id);
            },
            error: (err) => {
                this.snackBar.open(err.error?.error || 'Transition failed', 'OK', { duration: 3000 });
            },
        });
    }

    getAvailableTransitions(): string[] {
        const status = this.ticket()?.status;
        return status ? (this.transitionsMap[status] || []) : [];
    }

    formatStatus(status: string): string {
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
}
