import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, AssignmentRule, SlaConfig, User, Role } from '../models';

@Injectable({ providedIn: 'root' })
export class AdminService {
    private readonly apiUrl = `${environment.apiUrl}/admin`;

    constructor(private http: HttpClient) { }

    // Categories
    getCategories(): Observable<Category[]> {
        return this.http.get<Category[]>(`${this.apiUrl}/categories`);
    }
    createCategory(data: Partial<Category>): Observable<Category> {
        return this.http.post<Category>(`${this.apiUrl}/categories`, data);
    }
    updateCategory(id: number, data: Partial<Category>): Observable<Category> {
        return this.http.put<Category>(`${this.apiUrl}/categories/${id}`, data);
    }
    deleteCategory(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/categories/${id}`);
    }

    // Assignment Rules
    getAssignmentRules(): Observable<AssignmentRule[]> {
        return this.http.get<AssignmentRule[]>(`${this.apiUrl}/assignment-rules`);
    }
    createAssignmentRule(data: any): Observable<AssignmentRule> {
        return this.http.post<AssignmentRule>(`${this.apiUrl}/assignment-rules`, data);
    }
    updateAssignmentRule(id: number, data: any): Observable<AssignmentRule> {
        return this.http.put<AssignmentRule>(`${this.apiUrl}/assignment-rules/${id}`, data);
    }
    deleteAssignmentRule(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/assignment-rules/${id}`);
    }

    // SLA Configs
    getSlaConfigs(): Observable<SlaConfig[]> {
        return this.http.get<SlaConfig[]>(`${this.apiUrl}/sla-configs`);
    }
    upsertSlaConfig(data: any): Observable<SlaConfig> {
        return this.http.post<SlaConfig>(`${this.apiUrl}/sla-configs`, data);
    }

    // Users
    getUsers(filters?: any): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/users`, { params: filters });
    }
    updateUser(id: string, data: any): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/users/${id}`, data);
    }
    getRoles(): Observable<Role[]> {
        return this.http.get<Role[]>(`${this.apiUrl}/roles`);
    }
}
