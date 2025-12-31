"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const connection_1 = require("../../database/connection");
const config_1 = require("../../config");
const errorHandler_1 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
exports.authRouter = router;
const loginSchema = joi_1.default.object({
    username: joi_1.default.string().required(),
    password: joi_1.default.string().required(),
});
const registerSchema = joi_1.default.object({
    username: joi_1.default.string().min(3).max(50).required(),
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required(),
    role: joi_1.default.string().valid('admin', 'programmer', 'operator', 'inventory_clerk', 'auditor').required(),
});
/**
 * POST /api/auth/login
 * User login
 */
router.post('/login', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error } = loginSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: 'Invalid input' });
    }
    const { username, password } = req.body;
    // Find user
    const user = await (0, connection_1.db)('users')
        .where({ username, is_active: true })
        .whereNull('deleted_at')
        .first();
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    // Verify password
    const isValidPassword = await bcryptjs_1.default.compare(password, user.password_hash);
    if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    // Generate JWT token
    const token = jsonwebtoken_1.default.sign({ userId: user.id }, config_1.config.jwt.secret, { expiresIn: config_1.config.jwt.expiresIn });
    res.json({
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        },
    });
}));
/**
 * POST /api/auth/register
 * User registration (Admin only in production)
 */
router.post('/register', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error } = registerSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            error: 'Validation failed',
            details: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
            })),
        });
    }
    const { username, email, password, role } = req.body;
    // Check if user already exists
    const existingUser = await (0, connection_1.db)('users')
        .where(function () {
        this.where('username', username).orWhere('email', email);
    })
        .whereNull('deleted_at')
        .first();
    if (existingUser) {
        return res.status(409).json({ error: 'Username or email already exists' });
    }
    // Hash password
    const passwordHash = await bcryptjs_1.default.hash(password, config_1.config.bcrypt.saltRounds);
    // Create user
    const [newUser] = await (0, connection_1.db)('users')
        .insert({
        username,
        email,
        password_hash: passwordHash,
        role,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
    })
        .returning(['id', 'username', 'email', 'role']);
    res.status(201).json({
        message: 'User created successfully',
        user: newUser,
    });
}));
/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', auth_1.authenticateToken, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    res.json({ user: req.user });
}));
/**
 * POST /api/auth/change-password
 * Change user password
 */
router.post('/change-password', auth_1.authenticateToken, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current password and new password are required' });
    }
    if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    // Get current user with password
    const user = await (0, connection_1.db)('users')
        .where('id', req.user.id)
        .first();
    // Verify current password
    const isValidPassword = await bcryptjs_1.default.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
    }
    // Hash new password
    const newPasswordHash = await bcryptjs_1.default.hash(newPassword, config_1.config.bcrypt.saltRounds);
    // Update password
    await (0, connection_1.db)('users')
        .where('id', req.user.id)
        .update({
        password_hash: newPasswordHash,
        updated_at: new Date(),
    });
    res.json({ message: 'Password changed successfully' });
}));
//# sourceMappingURL=auth.js.map