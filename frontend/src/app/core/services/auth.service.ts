import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, LoginRequest, LoginResponse, RegisterRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly apiUrl = `${environment.apiUrl}/auth`;

    // Signals for reactive state management
    private _currentUser = signal<User | null>(null);
    private _token = signal<string | null>(null);
    private _isAuthenticated = signal<boolean>(false);

    readonly currentUser = this._currentUser.asReadonly();
    readonly token = this._token.asReadonly();
    readonly isAuthenticated = this._isAuthenticated.asReadonly();
    readonly userRole = computed(() => this._currentUser()?.role || '');
    readonly isAdmin = computed(() => this.userRole() === 'admin');
    readonly isSupervisor = computed(() => this.userRole() === 'supervisor');
    readonly isAgent = computed(() => this.userRole() === 'agent');

    constructor(private http: HttpClient, private router: Router) {
        this._loadFromStorage();
    }

    login(credentials: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap(response => {
                this._setAuth(response);
            })
        );
    }

    register(data: RegisterRequest): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}/register`, data);
    }

    logout(): void {
        localStorage.removeItem('hd_token');
        localStorage.removeItem('hd_refresh_token');
        localStorage.removeItem('hd_user');
        this._currentUser.set(null);
        this._token.set(null);
        this._isAuthenticated.set(false);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return this._token();
    }

    refreshToken(): Observable<{ token: string }> {
        const refreshToken = localStorage.getItem('hd_refresh_token');
        return this.http.post<{ token: string }>(`${this.apiUrl}/refresh-token`, { refreshToken }).pipe(
            tap(response => {
                localStorage.setItem('hd_token', response.token);
                this._token.set(response.token);
            })
        );
    }

    hasRole(...roles: string[]): boolean {
        return roles.includes(this.userRole());
    }

    private _setAuth(response: LoginResponse): void {
        localStorage.setItem('hd_token', response.token);
        localStorage.setItem('hd_refresh_token', response.refreshToken);
        localStorage.setItem('hd_user', JSON.stringify(response.user));
        this._currentUser.set(response.user);
        this._token.set(response.token);
        this._isAuthenticated.set(true);
    }

    private _loadFromStorage(): void {
        const token = localStorage.getItem('hd_token');
        const userJson = localStorage.getItem('hd_user');
        if (token && userJson) {
            try {
                this._currentUser.set(JSON.parse(userJson));
                this._token.set(token);
                this._isAuthenticated.set(true);
            } catch {
                this.logout();
            }
        }
    }
}
