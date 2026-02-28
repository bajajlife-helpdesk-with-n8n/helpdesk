-- ============================================
-- Help-Desk Ticketing System — PostgreSQL Schema
-- ============================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- ENUM TYPES
-- ============================================
CREATE TYPE ticket_status AS ENUM (
    'todo', 'in_progress', 'resolved', 'escalated', 'done', 'reopen', 'review'
);

CREATE TYPE ticket_priority AS ENUM (
    'low', 'medium', 'high', 'critical'
);

CREATE TYPE escalation_level AS ENUM (
    'none', 'level_1', 'level_2', 'level_3'
);

-- ============================================
-- ROLES TABLE
-- ============================================
CREATE TABLE roles (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255),
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(150) NOT NULL,
    role_id       INT NOT NULL REFERENCES roles(id),
    is_active     BOOLEAN DEFAULT TRUE,
    avatar_url    VARCHAR(500),
    phone         VARCHAR(30),
    department    VARCHAR(100),
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_active ON users(is_active);

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(500),
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TICKETS TABLE
-- ============================================
CREATE TABLE tickets (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number    SERIAL UNIQUE,
    title            VARCHAR(500) NOT NULL,
    description      TEXT NOT NULL,
    priority         ticket_priority DEFAULT 'medium',
    status           ticket_status DEFAULT 'todo',
    category_id      INT REFERENCES categories(id),
    requester_id     UUID NOT NULL REFERENCES users(id),
    assignee_id      UUID REFERENCES users(id),
    sla_deadline     TIMESTAMPTZ,
    escalation_level escalation_level DEFAULT 'none',
    escalated_at     TIMESTAMPTZ,
    resolved_at      TIMESTAMPTZ,
    closed_at        TIMESTAMPTZ,
    resolution_notes TEXT,
    tags             TEXT[],
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_assignee ON tickets(assignee_id);
CREATE INDEX idx_tickets_requester ON tickets(requester_id);
CREATE INDEX idx_tickets_category ON tickets(category_id);
CREATE INDEX idx_tickets_created ON tickets(created_at DESC);
CREATE INDEX idx_tickets_sla ON tickets(sla_deadline) WHERE sla_deadline IS NOT NULL;
CREATE INDEX idx_tickets_escalation ON tickets(escalation_level) WHERE escalation_level != 'none';

-- ============================================
-- TICKET STATUS HISTORY
-- ============================================
CREATE TABLE ticket_status_history (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id   UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    from_status ticket_status,
    to_status   ticket_status NOT NULL,
    changed_by  UUID NOT NULL REFERENCES users(id),
    comment     TEXT,
    metadata    JSONB,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_status_history_ticket ON ticket_status_history(ticket_id);
CREATE INDEX idx_status_history_created ON ticket_status_history(created_at DESC);

-- ============================================
-- TICKET COMMENTS
-- ============================================
CREATE TABLE ticket_comments (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id   UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id),
    content     TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_ticket ON ticket_comments(ticket_id);
CREATE INDEX idx_comments_created ON ticket_comments(created_at DESC);

-- ============================================
-- ATTACHMENTS
-- ============================================
CREATE TABLE attachments (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id   UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    comment_id  UUID REFERENCES ticket_comments(id) ON DELETE SET NULL,
    filename    VARCHAR(255) NOT NULL,
    filepath    VARCHAR(1000) NOT NULL,
    mimetype    VARCHAR(100),
    size_bytes  BIGINT,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_attachments_ticket ON attachments(ticket_id);

-- ============================================
-- ASSIGNMENT RULES
-- ============================================
CREATE TABLE assignment_rules (
    id          SERIAL PRIMARY KEY,
    category_id INT REFERENCES categories(id) ON DELETE CASCADE,
    agent_id    UUID NOT NULL REFERENCES users(id),
    priority    INT DEFAULT 0,
    max_load    INT DEFAULT 10,
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_assignment_rules_category ON assignment_rules(category_id);
CREATE INDEX idx_assignment_rules_agent ON assignment_rules(agent_id);

-- ============================================
-- ESCALATION LOGS
-- ============================================
CREATE TABLE escalation_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id       UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    level           escalation_level NOT NULL,
    reason          VARCHAR(500) NOT NULL,
    escalated_at    TIMESTAMPTZ DEFAULT NOW(),
    notified_user_id UUID REFERENCES users(id)
);

CREATE INDEX idx_escalation_ticket ON escalation_logs(ticket_id);
CREATE INDEX idx_escalation_date ON escalation_logs(escalated_at DESC);

-- ============================================
-- AUDIT LOGS
-- ============================================
CREATE TABLE audit_logs (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type   VARCHAR(50) NOT NULL,
    entity_id     VARCHAR(100) NOT NULL,
    action        VARCHAR(50) NOT NULL,
    old_values    JSONB,
    new_values    JSONB,
    performed_by  UUID REFERENCES users(id),
    ip_address    VARCHAR(45),
    user_agent    TEXT,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_performer ON audit_logs(performed_by);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ============================================
-- SLA CONFIGURATIONS
-- ============================================
CREATE TABLE sla_configs (
    id               SERIAL PRIMARY KEY,
    priority         ticket_priority UNIQUE NOT NULL,
    response_hours   INT NOT NULL,
    resolution_hours INT NOT NULL,
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON ticket_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_assignment_rules_updated_at BEFORE UPDATE ON assignment_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sla_configs_updated_at BEFORE UPDATE ON sla_configs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
