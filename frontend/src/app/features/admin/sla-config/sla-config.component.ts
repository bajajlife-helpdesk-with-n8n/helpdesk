import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { SlaConfig } from '../../../core/models';

@Component({
    selector: 'app-sla-config',
    standalone: true,
    imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
    template: `
    <div class="page-container">
      <div class="page-header"><h1>SLA Configuration</h1></div>

      <div class="sla-grid animate-fade-in">
        @for (config of configs(); track config.priority) {
          <div class="glass-card sla-card">
            <div class="sla-header">
              <span class="priority-badge" [ngClass]="config.priority">{{ config.priority }}</span>
            </div>
            <div class="sla-fields">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Response Time (hours)</mat-label>
                <input matInput type="number" [(ngModel)]="config.response_hours">
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Resolution Time (hours)</mat-label>
                <input matInput type="number" [(ngModel)]="config.resolution_hours">
              </mat-form-field>
            </div>
            <button mat-flat-button color="primary" (click)="save(config)" class="full-width">
              <mat-icon>save</mat-icon> Save
            </button>
          </div>
        }
      </div>
    </div>
  `,
    styles: [`
    .sla-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    .sla-card { padding: 20px; }
    .sla-header { margin-bottom: 16px; }
    .sla-fields { margin-bottom: 12px; }
    .full-width { width: 100%; }
  `],
})
export class SlaConfigComponent implements OnInit {
    configs = signal<SlaConfig[]>([]);

    constructor(private adminService: AdminService, private snackBar: MatSnackBar) { }

    ngOnInit(): void {
        this.adminService.getSlaConfigs().subscribe(c => this.configs.set(c));
    }

    save(config: SlaConfig): void {
        this.adminService.upsertSlaConfig({
            priority: config.priority,
            responseHours: config.response_hours,
            resolutionHours: config.resolution_hours,
        }).subscribe(() => {
            this.snackBar.open('SLA updated', 'OK', { duration: 2000 });
        });
    }
}
