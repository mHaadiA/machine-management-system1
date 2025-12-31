"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuditor = exports.requireInventoryClerk = exports.requireOperator = exports.requireProgrammer = exports.requireAdmin = exports.requireRole = exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../config");
const connection_1 = require("../../database/connection");
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        res.status(401).json({ error: 'Access token required' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwt.secret);
        // Get user from database
        const user = await (0, connection_1.db)('users')
            .where({ id: decoded.userId, is_active: true })
            .whereNull('deleted_at')
            .first();
        if (!user) {
            res.status(401).json({ error: 'Invalid token' });
            return;
        }
        req.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            isActive: user.is_active,
            createdAt: user.created_at,
            updatedAt: user.updated_at,
        };
        next();
    }
    catch (error) {
        res.status(403).json({ error: 'Invalid token' });
    }
};
exports.authenticateToken = authenticateToken;
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({ error: 'Insufficient permissions' });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
exports.requireAdmin = (0, exports.requireRole)(['admin']);
exports.requireProgrammer = (0, exports.requireRole)(['admin', 'programmer']);
exports.requireOperator = (0, exports.requireRole)(['admin', 'programmer', 'operator']);
exports.requireInventoryClerk = (0, exports.requireRole)(['admin', 'inventory_clerk']);
exports.requireAuditor = (0, exports.requireRole)(['admin', 'auditor']);
//# sourceMappingURL=auth.js.map