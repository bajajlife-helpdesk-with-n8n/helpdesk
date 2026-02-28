-- ============================================
-- Seed Data for Help-Desk System
-- ============================================

-- Roles
INSERT INTO roles (name, description) VALUES
    ('admin', 'System Administrator with full access'),
    ('supervisor', 'Team Supervisor with oversight capabilities'),
    ('agent', 'Support Agent handling tickets'),
    ('requester', 'End user who creates tickets');

-- Default Admin User (password: Admin@123)
INSERT INTO users (email, password_hash, full_name, role_id) VALUES
    ('admin@helpdesk.com', '$2a$12$LJ3m4ys3Lk0TSwHBPOCMwOcGJwRNDVMgU9N6q5M.PKhGRoXdVqLWi', 'System Admin', 1);

-- Sample Supervisor
INSERT INTO users (email, password_hash, full_name, role_id) VALUES
    ('supervisor@helpdesk.com', '$2a$12$LJ3m4ys3Lk0TSwHBPOCMwOcGJwRNDVMgU9N6q5M.PKhGRoXdVqLWi', 'Team Supervisor', 2);

-- Sample Agents
INSERT INTO users (email, password_hash, full_name, role_id, department) VALUES
    ('agent1@helpdesk.com', '$2a$12$LJ3m4ys3Lk0TSwHBPOCMwOcGJwRNDVMgU9N6q5M.PKhGRoXdVqLWi', 'Agent One', 3, 'IT Support'),
    ('agent2@helpdesk.com', '$2a$12$LJ3m4ys3Lk0TSwHBPOCMwOcGJwRNDVMgU9N6q5M.PKhGRoXdVqLWi', 'Agent Two', 3, 'IT Support'),
    ('agent3@helpdesk.com', '$2a$12$LJ3m4ys3Lk0TSwHBPOCMwOcGJwRNDVMgU9N6q5M.PKhGRoXdVqLWi', 'Agent Three', 3, 'Customer Support');

-- Sample Requester
INSERT INTO users (email, password_hash, full_name, role_id) VALUES
    ('user@helpdesk.com', '$2a$12$LJ3m4ys3Lk0TSwHBPOCMwOcGJwRNDVMgU9N6q5M.PKhGRoXdVqLWi', 'Demo User', 4);

-- Categories
INSERT INTO categories (name, description) VALUES
    ('Hardware', 'Hardware related issues and requests'),
    ('Software', 'Software installation, bugs, and configuration'),
    ('Network', 'Network connectivity and access issues'),
    ('Account', 'Account creation, access, and permissions'),
    ('General', 'General inquiries and requests');

-- SLA Configurations
INSERT INTO sla_configs (priority, response_hours, resolution_hours) VALUES
    ('critical', 1, 4),
    ('high', 4, 8),
    ('medium', 8, 24),
    ('low', 24, 72);

-- Default Assignment Rules
INSERT INTO assignment_rules (category_id, agent_id, priority, max_load) VALUES
    (1, (SELECT id FROM users WHERE email = 'agent1@helpdesk.com'), 1, 10),
    (2, (SELECT id FROM users WHERE email = 'agent1@helpdesk.com'), 1, 10),
    (3, (SELECT id FROM users WHERE email = 'agent2@helpdesk.com'), 1, 10),
    (4, (SELECT id FROM users WHERE email = 'agent2@helpdesk.com'), 1, 10),
    (5, (SELECT id FROM users WHERE email = 'agent3@helpdesk.com'), 1, 15);
