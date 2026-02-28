import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TicketService } from '../../../core/services/ticket.service';
import { AdminService } from '../../../core/services/admin.service';
import { Category } from '../../../core/models';

@Component({
    selector: 'app-ticket-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatSnackBarModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Create New Ticket</h1>
      </div>

      <div class="form-card glass-card animate-fade-in">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title" placeholder="Brief summary of the issue" id="ticket-title">
            @if (form.get('title')?.hasError('required') && form.get('title')?.touched) {
              <mat-error>Title is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="5" placeholder="Detailed description..." id="ticket-description"></textarea>
            @if (form.get('description')?.hasError('required') && form.get('description')?.touched) {
              <mat-error>Description is required</mat-error>
            }
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Category</mat-label>
              <mat-select formControlName="categoryId" id="ticket-category">
                @for (cat of categories(); track cat.id) {
                  <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Priority</mat-label>
              <mat-select formControlName="priority" id="ticket-priority">
                <mat-option value="low">Low</mat-option>
                <mat-option value="medium">Medium</mat-option>
                <mat-option value="high">High</mat-option>
                <mat-option value="critical">Critical</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <div class="form-actions">
            <button mat-button routerLink="/tickets" type="button">Cancel</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || isSubmitting" class="submit-btn" id="submit-ticket">
              @if (isSubmitting) { Creating... } @else { Create Ticket }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
    styles: [`
    .form-card { max-width: 700px; padding: 32px; }
    .full-width { width: 100%; }
    .form-row { display: flex; gap: 16px; }
    .half-width { flex: 1; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 16px; }
    .submit-btn {
      border-radius: var(--radius-sm) !important;
      background: var(--gradient-primary) !important;
      color: #fff !important;
    }
  `],
})
export class TicketFormComponent implements OnInit {
    form: FormGroup;
    categories = signal<Category[]>([]);
    isSubmitting = false;

    constructor(
        private fb: FormBuilder,
        private ticketService: TicketService,
        private adminService: AdminService,
        private router: Router,
        private snackBar: MatSnackBar,
    ) {
        this.form = this.fb.group({
            title: ['', Validators.required],
            description: ['', Validators.required],
            categoryId: [null, Validators.required],
            priority: ['medium'],
        });
    }

    ngOnInit(): void {
        this.adminService.getCategories().subscribe(cats => this.categories.set(cats));
    }

    onSubmit(): void {
        if (this.form.invalid) return;
        this.isSubmitting = true;
        this.ticketService.createTicket(this.form.value).subscribe({
            next: (ticket) => {
                this.snackBar.open('Ticket created successfully', 'OK', { duration: 3000 });
                this.router.navigate(['/tickets', ticket.id]);
            },
            error: () => {
                this.isSubmitting = false;
                this.snackBar.open('Failed to create ticket', 'OK', { duration: 3000 });
            },
        });
    }
}
