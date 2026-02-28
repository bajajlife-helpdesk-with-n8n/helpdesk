import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
    {
        path: '',
        loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent),
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
            { path: 'tickets', loadComponent: () => import('./features/tickets/ticket-list/ticket-list.component').then(m => m.TicketListComponent) },
            { path: 'tickets/new', loadComponent: () => import('./features/tickets/ticket-form/ticket-form.component').then(m => m.TicketFormComponent) },
            { path: 'tickets/:id', loadComponent: () => import('./features/tickets/ticket-detail/ticket-detail.component').then(m => m.TicketDetailComponent) },
            {
                path: 'admin',
                canActivate: [roleGuard('admin', 'supervisor')],
                children: [
                    { path: 'categories', loadComponent: () => import('./features/admin/categories/categories.component').then(m => m.CategoriesComponent) },
                    { path: 'assignment-rules', loadComponent: () => import('./features/admin/assignment-rules/assignment-rules.component').then(m => m.AssignmentRulesComponent) },
                    { path: 'sla-config', loadComponent: () => import('./features/admin/sla-config/sla-config.component').then(m => m.SlaConfigComponent) },
                    { path: 'users', loadComponent: () => import('./features/admin/users/users.component').then(m => m.UsersComponent) },
                    { path: '', redirectTo: 'categories', pathMatch: 'full' },
                ],
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        ],
    },
    { path: '**', redirectTo: 'login' },
];
