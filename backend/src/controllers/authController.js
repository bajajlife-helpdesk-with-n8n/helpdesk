const authService = require('../services/authService');
const userRepository = require('../repositories/userRepository');

class AuthController {
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password are required' });
            }
            const result = await authService.login(email, password);
            res.json(result);
        } catch (err) {
            next(err);
        }
    }

    async register(req, res, next) {
        try {
            const { email, password, fullName, roleId, phone, department } = req.body;
            if (!email || !password || !fullName) {
                return res.status(400).json({ error: 'Email, password, and full name are required' });
            }
            const user = await authService.register({ email, password, fullName, roleId, phone, department });
            res.status(201).json(user);
        } catch (err) {
            next(err);
        }
    }

    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ error: 'Refresh token is required' });
            }
            const result = await authService.refreshToken(refreshToken);
            res.json(result);
        } catch (err) {
            next(err);
        }
    }

    async getProfile(req, res, next) {
        try {
            const user = await userRepository.findById(req.user.id);
            if (!user) return res.status(404).json({ error: 'User not found' });
            const { password_hash, ...safe } = user;
            res.json(safe);
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new AuthController();
