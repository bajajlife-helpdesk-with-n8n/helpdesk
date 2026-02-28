import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { User, Role } from '../../../core/models';

@Component({
    selector: 'app-users',
    standalone: true,
    imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatIconModule, MatSelectModule, MatFormFieldModule, MatSlideToggleModule, MatSnackBarModule],
    template: `
    <div class="page-container">
      <div class="page-header"><h1>User Management</h1></div>

      <div class="table-card glass-card animate-fade-in">
        <table mat-table [dataSource]="users()" class="admin-table">
          <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let u">{{ u.full_name }}</td></ng-container>
          <ng-container matColumnDef="email"><th mat-header-cell *matHeaderCellDef>Email</th><td mat-cell *matCellDef="let u">{{ u.email }}</td></ng-container>
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef>Role</th>
            <td mat-cell *matCellDef="let u">
              <mat-form-field appearance="outline" class="role-select">
                <mat-select [value]="u.role" (selectionChange)="updateRole(u.id, $event.value)">
                  @for (r of roles(); track r.id) {
                    <mat-option [value]="r.name">{{ r.name | titlecase }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </td>
          </ng-container>
          <ng-container matColumnDef="department"><th mat-header-cell *matHeaderCellDef>Department</th><td mat-cell *matCellDef="let u">{{ u.department || '-' }}</td></ng-container>
          <ng-container matColumnDef="active">
            <th mat-header-cell *matHeaderCellDef>Active</th>
            <td mat-cell *matCellDef="let u">
              <mat-slide-toggle [checked]="u.is_active" (change)="toggleActive(u.id, $event.checked)"></mat-slide-toggle>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        </table>
      </div>
    </div>
  `,
    styles: [`
    .table-card { padding: 0; overflow: hidden; }
    .admin-table { width: 100%; }
    .role-select { width: 120px; }
  `],
})
export class UsersComponent implements OnInit {
    users = signal<User[]>([]);
    roles = signal<Role[]>([]);
    columns = ['name', 'email', 'role', 'department', 'active'];

    constructor(private adminService: AdminService, private snackBar: MatSnackBar) { }

    ngOnInit(): void {
        this.adminService.getUsers().subscribe(u => this.users.set(u));
        this.adminService.getRoles().subscribe(r => this.roles.set(r));
    }

    updateRole(userId: string, roleName: string): void {
        const role = this.roles().find(r => r.name === roleName);
        if (role) {
            this.adminService.updateUser(userId, { roleId: role.id }).subscribe(() => {
                this.snackBar.open('Role updated', 'OK', { duration: 2000 });
            });
        }
    }

    toggleActive(userId: string, isActive: boolean): void {
        this.adminService.updateUser(userId, { isActive }).subscribe(() => {
            this.snackBar.open('User updated', 'OK', { duration: 2000 });
        });
    }
}
