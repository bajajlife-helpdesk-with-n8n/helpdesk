// ── User & Auth Models ─────────────────────────
export interface User {
    id: string;
    email: string;
    full_name: string;
    role: string;
    role_id: number;
    is_active: boolean;
    department?: string;
    phone?: string;
    avatar_url?: string;
    created_at: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: User;
    token: string;
    refreshToken: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;
    roleId?: number;
    phone?: string;
    department?: string;
}

// ── Ticket Models ──────────────────────────────
export type TicketStatus = 'todo' | 'in_progress' | 'resolved' | 'escalated' | 'done' | 'reopen' | 'review';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type EscalationLevel = 'none' | 'level_1' | 'level_2' | 'level_3';

export interface Ticket {
    id: string;
    ticket_number: number;
    title: string;
    description: string;
    priority: TicketPriority;
    status: TicketStatus;
    category_id: number;
    category_name?: string;
    requester_id: string;
    requester_name?: string;
    requester_email?: string;
    assignee_id?: string;
    assignee_name?: string;
    assignee_email?: string;
    sla_deadline?: string;
    escalation_level: EscalationLevel;
    escalated_at?: string;
    resolved_at?: string;
    closed_at?: string;
    resolution_notes?: string;
    tags: string[];
    created_at: string;
    updated_at: string;
}

export interface TicketCreateRequest {
    title: string;
    description: string;
    priority?: TicketPriority;
    categoryId: number;
    tags?: string[];
}

export interface TicketListResponse {
    tickets: Ticket[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface StatusHistoryEntry {
    id: string;
    ticket_id: string;
    from_status: TicketStatus | null;
    to_status: TicketStatus;
    changed_by: string;
    changed_by_name: string;
    comment: string;
    created_at: string;
}

// ── Comment & Attachment Models ────────────────
export interface Comment {
    id: string;
    ticket_id: string;
    user_id: string;
    user_name: string;
    user_email: string;
    content: string;
    is_internal: boolean;
    created_at: string;
}

export interface Attachment {
    id: string;
    ticket_id: string;
    filename: string;
    mimetype: string;
    size_bytes: number;
    uploaded_by_name: string;
    created_at: string;
}

// ── Admin Models ───────────────────────────────
export interface Category {
    id: number;
    name: string;
    description: string;
    is_active: boolean;
}

export interface AssignmentRule {
    id: number;
    category_id: number;
    category_name: string;
    agent_id: string;
    agent_name: string;
    priority: number;
    max_load: number;
    is_active: boolean;
}

export interface SlaConfig {
    id: number;
    priority: TicketPriority;
    response_hours: number;
    resolution_hours: number;
}

export interface Role {
    id: number;
    name: string;
    description: string;
}

// ── Dashboard Models ───────────────────────────
export interface DashboardStats {
    total: number;
    open: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
}
