const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const logger = require('../config/logger');

class AuthService {
    async register(userData) {
        const existing = await userRepository.findByEmail(userData.email);
        if (existing) {
            const error = new Error('Email already registered');
            error.statusCode = 409;
            throw error;
        }

        const passwordHash = await bcrypt.hash(userData.password, 12);
        const user = await userRepository.create({
            email: userData.email,
            password_hash: passwordHash,
            full_name: userData.fullName,
            role_id: userData.roleId || 4, // Default: requester
            phone: userData.phone,
            department: userData.department,
        });

        logger.info('User registered', { userId: user.id, email: user.email });
        return this._sanitizeUser(user);
    }

    async login(email, password) {
        const user = await userRepository.findByEmail(email);
        if (!user || !user.is_active) {
            const error = new Error('Invalid credentials');
            error.statusCode = 401;
            throw error;
        }

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            const error = new Error('Invalid credentials');
            error.statusCode = 401;
            throw error;
        }

        const token = this._generateToken(user);
        const refreshToken = this._generateRefreshToken(user);

        logger.info('User logged in', { userId: user.id });
        return { user: this._sanitizeUser(user), token, refreshToken };
    }

    async refreshToken(refreshToken) {
        try {
            const decoded = jwt.verify(refreshToken, config.jwt.secret);
            const user = await userRepository.findById(decoded.id);
            if (!user || !user.is_active) {
                throw new Error('User not found');
            }
            const token = this._generateToken(user);
            return { token };
        } catch (err) {
            const error = new Error('Invalid refresh token');
            error.statusCode = 401;
            throw error;
        }
    }

    _generateToken(user) {
        return jwt.sign(
            { id: user.id, email: user.email, role: user.role, fullName: user.full_name },
            config.jwt.secret,
            { expiresIn: config.jwt.expiresIn }
        );
    }

    _generateRefreshToken(user) {
        return jwt.sign(
            { id: user.id, type: 'refresh' },
            config.jwt.secret,
            { expiresIn: config.jwt.refreshExpiresIn }
        );
    }

    _sanitizeUser(user) {
        const { password_hash, ...safe } = user;
        return safe;
    }
}

module.exports = new AuthService();
