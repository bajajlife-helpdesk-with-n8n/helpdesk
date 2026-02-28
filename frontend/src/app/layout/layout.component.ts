import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../core/services/auth.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule, MatMenuModule, MatDividerModule],
    template: `
    <div class="layout-container">
      <!-- Sidebar -->
      <nav class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <mat-icon class="logo-icon">confirmation_number</mat-icon>
            <span class="logo-text">HelpDesk</span>
          </div>
        </div>

        <div class="nav-section">
          <span class="nav-label">Main</span>
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <mat-icon>dashboard</mat-icon>
            <span>Dashboard</span>
          </a>
          <a routerLink="/tickets" routerLinkActive="active" class="nav-item">
            <mat-icon>receipt_long</mat-icon>
            <span>Tickets</span>
          </a>
        </div>

        @if (auth.isAdmin() || auth.isSupervisor()) {
          <div class="nav-section">
            <span class="nav-label">Administration</span>
            <a routerLink="/admin/categories" routerLinkActive="active" class="nav-item">
              <mat-icon>category</mat-icon>
              <span>Categories</span>
            </a>
            <a routerLink="/admin/assignment-rules" routerLinkActive="active" class="nav-item">
              <mat-icon>assignment_ind</mat-icon>
              <span>Assignment Rules</span>
            </a>
            <a routerLink="/admin/sla-config" routerLinkActive="active" class="nav-item">
              <mat-icon>timer</mat-icon>
              <span>SLA Config</span>
            </a>
            <a routerLink="/admin/users" routerLinkActive="active" class="nav-item">
              <mat-icon>people</mat-icon>
              <span>Users</span>
            </a>
          </div>
        }
      </nav>

      <!-- Main Content Area -->
      <div class="main-area">
        <!-- Top Bar -->
        <header class="topbar">
          <div class="topbar-left">
            <h2 class="page-title">Enterprise Help Desk</h2>
          </div>
          <div class="topbar-right">
            <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-avatar-btn">
              <div class="user-avatar">{{ getInitials() }}</div>
            </button>
            <mat-menu #userMenu="matMenu">
              <div class="user-menu-header">
                <strong>{{ auth.currentUser()?.full_name }}</strong>
                <small>{{ auth.currentUser()?.email }}</small>
                <span class="role-tag">{{ auth.userRole() | uppercase }}</span>
              </div>
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="auth.logout()">
                <mat-icon>logout</mat-icon>
                <span>Logout</span>
              </button>
            </mat-menu>
          </div>
        </header>

        <!-- Page Content -->
        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
    styles: [`
    .layout-container {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    .sidebar {
      width: 260px;
      background: var(--bg-secondary);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      flex-shrink: 0;
    }

    .sidebar-header {
      padding: 20px 16px;
      border-bottom: 1px solid var(--border-color);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .logo-text {
      font-size: 1.3rem;
      font-weight: 700;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .nav-section {
      padding: 16px 12px 8px;
    }

    .nav-label {
      display: block;
      font-size: 0.65rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--text-muted);
      padding: 0 12px 8px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      transition: var(--transition);
      margin-bottom: 2px;

      mat-icon { font-size: 20px; width: 20px; height: 20px; }

      &:hover {
        background: rgba(79, 143, 247, 0.08);
        color: var(--text-primary);
      }

      &.active {
        background: rgba(79, 143, 247, 0.12);
        color: var(--accent-blue);

        mat-icon { color: var(--accent-blue); }
      }
    }

    .main-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .topbar {
      height: 64px;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      flex-shrink: 0;
    }

    .page-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-avatar-btn { padding: 0; }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 700;
      color: #fff;
    }

    .user-menu-header {
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 2px;

      strong { font-size: 0.9rem; }
      small { color: var(--text-muted); font-size: 0.75rem; }
      .role-tag {
        margin-top: 4px;
        display: inline-block;
        padding: 2px 8px;
        background: rgba(79, 143, 247, 0.15);
        color: var(--accent-blue);
        border-radius: 4px;
        font-size: 0.65rem;
        font-weight: 700;
        width: fit-content;
      }
    }

    .content {
      flex: 1;
      overflow-y: auto;
      background: var(--bg-primary);
    }
  `],
})
export class LayoutComponent {
    constructor(public auth: AuthService) { }

    getInitials(): string {
        const name = this.auth.currentUser()?.full_name || '';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
}
