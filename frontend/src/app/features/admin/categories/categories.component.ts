import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { Category } from '../../../core/models';

@Component({
    selector: 'app-categories',
    standalone: true,
    imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatTableModule, MatSnackBarModule],
    template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Categories</h1>
      </div>

      <div class="admin-form glass-card animate-fade-in">
        <h3>{{ editing ? 'Edit' : 'Add' }} Category</h3>
        <div class="form-row">
          <mat-form-field appearance="outline" class="flex-1">
            <mat-label>Name</mat-label>
            <input matInput [(ngModel)]="formData.name" id="category-name">
          </mat-form-field>
          <mat-form-field appearance="outline" class="flex-2">
            <mat-label>Description</mat-label>
            <input matInput [(ngModel)]="formData.description" id="category-desc">
          </mat-form-field>
          <button mat-flat-button color="primary" (click)="save()" [disabled]="!formData.name" id="save-category">
            {{ editing ? 'Update' : 'Add' }}
          </button>
          @if (editing) {
            <button mat-button (click)="cancelEdit()">Cancel</button>
          }
        </div>
      </div>

      <div class="table-card glass-card animate-fade-in">
        <table mat-table [dataSource]="categories()" class="admin-table">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let cat">{{ cat.name }}</td>
          </ng-container>
          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let cat">{{ cat.description }}</td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let cat">
              <span [class]="cat.is_active ? 'active-badge' : 'inactive-badge'">{{ cat.is_active ? 'Active' : 'Inactive' }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let cat">
              <button mat-icon-button (click)="edit(cat)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="delete(cat.id)"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </div>
    </div>
  `,
    styles: [`
    .admin-form { padding: 20px; margin-bottom: 16px; h3 { margin-bottom: 12px; font-size: 0.95rem; font-weight: 600; } }
    .form-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .flex-1 { flex: 1; min-width: 150px; }
    .flex-2 { flex: 2; min-width: 200px; }
    .table-card { padding: 0; overflow: hidden; }
    .admin-table { width: 100%; }
    .active-badge { color: var(--accent-green); font-size: 0.8rem; font-weight: 600; }
    .inactive-badge { color: var(--text-muted); font-size: 0.8rem; font-weight: 600; }
  `],
})
export class CategoriesComponent implements OnInit {
    categories = signal<Category[]>([]);
    formData: Partial<Category> = { name: '', description: '' };
    editing = false;
    editId: number | null = null;
    displayedColumns = ['name', 'description', 'status', 'actions'];

    constructor(private adminService: AdminService, private snackBar: MatSnackBar) { }

    ngOnInit(): void { this.load(); }

    load(): void {
        this.adminService.getCategories().subscribe(cats => this.categories.set(cats));
    }

    save(): void {
        if (this.editing && this.editId) {
            this.adminService.updateCategory(this.editId, this.formData).subscribe(() => {
                this.snackBar.open('Updated', 'OK', { duration: 2000 });
                this.cancelEdit();
                this.load();
            });
        } else {
            this.adminService.createCategory(this.formData).subscribe(() => {
                this.snackBar.open('Created', 'OK', { duration: 2000 });
                this.formData = { name: '', description: '' };
                this.load();
            });
        }
    }

    edit(cat: Category): void {
        this.editing = true;
        this.editId = cat.id;
        this.formData = { name: cat.name, description: cat.description };
    }

    cancelEdit(): void {
        this.editing = false;
        this.editId = null;
        this.formData = { name: '', description: '' };
    }

    delete(id: number): void {
        this.adminService.deleteCategory(id).subscribe(() => {
            this.snackBar.open('Deleted', 'OK', { duration: 2000 });
            this.load();
        });
    }
}
