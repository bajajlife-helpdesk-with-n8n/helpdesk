import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { AssignmentRule, Category, User } from '../../../core/models';

@Component({
    selector: 'app-assignment-rules',
    standalone: true,
    imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule, MatSnackBarModule],
    template: `
    <div class="page-container">
      <div class="page-header"><h1>Assignment Rules</h1></div>

      <div class="admin-form glass-card animate-fade-in">
        <h3>Add Assignment Rule</h3>
        <div class="form-row">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Category</mat-label>
            <mat-select [(ngModel)]="formData.categoryId">
              @for (cat of categories(); track cat.id) {
                <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Agent</mat-label>
            <mat-select [(ngModel)]="formData.agentId">
              @for (agent of agents(); track agent.id) {
                <mat-option [value]="agent.id">{{ agent.full_name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline" class="flex-sm">
            <mat-label>Max Load</mat-label>
            <input matInput type="number" [(ngModel)]="formData.maxLoad">
          </mat-form-field>
          <button mat-flat-button color="primary" (click)="save()" [disabled]="!formData.agentId">Add</button>
        </div>
      </div>

      <div class="table-card glass-card animate-fade-in">
        <table mat-table [dataSource]="rules()" class="admin-table">
          <ng-container matColumnDef="category"><th mat-header-cell *matHeaderCellDef>Category</th><td mat-cell *matCellDef="let r">{{ r.category_name }}</td></ng-container>
          <ng-container matColumnDef="agent"><th mat-header-cell *matHeaderCellDef>Agent</th><td mat-cell *matCellDef="let r">{{ r.agent_name }}</td></ng-container>
          <ng-container matColumnDef="maxLoad"><th mat-header-cell *matHeaderCellDef>Max Load</th><td mat-cell *matCellDef="let r">{{ r.max_load }}</td></ng-container>
          <ng-container matColumnDef="active"><th mat-header-cell *matHeaderCellDef>Active</th><td mat-cell *matCellDef="let r">{{ r.is_active ? 'Yes' : 'No' }}</td></ng-container>
          <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th><td mat-cell *matCellDef="let r"><button mat-icon-button color="warn" (click)="delete(r.id)"><mat-icon>delete</mat-icon></button></td></ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        </table>
      </div>
    </div>
  `,
    styles: [`
    .admin-form { padding: 20px; margin-bottom: 16px; h3 { margin-bottom: 12px; font-size: 0.95rem; font-weight: 600; } }
    .form-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .flex-1 { flex: 1; min-width: 150px; }
    .flex-sm { width: 100px; }
    .table-card { padding: 0; overflow: hidden; }
    .admin-table { width: 100%; }
  `],
})
export class AssignmentRulesComponent implements OnInit {
    rules = signal<AssignmentRule[]>([]);
    categories = signal<Category[]>([]);
    agents = signal<User[]>([]);
    formData: any = { categoryId: null, agentId: null, maxLoad: 10 };
    columns = ['category', 'agent', 'maxLoad', 'active', 'actions'];

    constructor(private adminService: AdminService, private snackBar: MatSnackBar) { }

    ngOnInit(): void {
        this.load();
        this.adminService.getCategories().subscribe(c => this.categories.set(c));
        this.adminService.getUsers({ role: 'agent' }).subscribe(u => this.agents.set(u));
    }

    load(): void { this.adminService.getAssignmentRules().subscribe(r => this.rules.set(r)); }

    save(): void {
        this.adminService.createAssignmentRule(this.formData).subscribe(() => {
            this.snackBar.open('Rule created', 'OK', { duration: 2000 });
            this.formData = { categoryId: null, agentId: null, maxLoad: 10 };
            this.load();
        });
    }

    delete(id: number): void {
        this.adminService.deleteAssignmentRule(id).subscribe(() => {
            this.snackBar.open('Deleted', 'OK', { duration: 2000 });
            this.load();
        });
    }
}
