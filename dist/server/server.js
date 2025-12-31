"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const config_1 = require("../config");
const connection_1 = require("../database/connection");
const auth_1 = require("./routes/auth");
const contracts_1 = require("./routes/contracts");
const production_1 = require("./routes/production");
const billing_1 = require("./routes/billing");
const gatePasses_1 = require("./routes/gatePasses");
const reports_1 = require("./routes/reports");
const admin_1 = require("./routes/admin");
const errorHandler_1 = require("./middleware/errorHandler");
const logger_1 = require("../utils/logger");
const app = (0, express_1.default)();
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)(config_1.config.cors));
// Body parsing middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Request logging
app.use((req, res, next) => {
    logger_1.logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
    });
    next();
});
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
// API routes
app.use('/api/auth', auth_1.authRouter);
app.use('/api/contracts', contracts_1.contractRouter);
app.use('/api/production', production_1.productionRouter);
app.use('/api/billing', billing_1.billingRouter);
app.use('/api/gate-passes', gatePasses_1.gatePassRouter);
app.use('/api/reports', reports_1.reportsRouter);
app.use('/api/admin', admin_1.adminRouter);
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.originalUrl} not found`,
    });
});
// Error handling middleware
app.use(errorHandler_1.errorHandler);
// Start server
const startServer = async () => {
    try {
        // Test database connection
        const dbConnected = await (0, connection_1.testConnection)();
        if (!dbConnected) {
            logger_1.logger.error('Failed to connect to database');
            process.exit(1);
        }
        app.listen(config_1.config.port, () => {
            logger_1.logger.info(`Server running on port ${config_1.config.port}`);
            logger_1.logger.info(`Environment: ${config_1.config.nodeEnv}`);
        });
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
// Graceful shutdown
process.on('SIGTERM', () => {
    logger_1.logger.info('SIGTERM received, shutting down gracefully');
    process.exit(0);
});
process.on('SIGINT', () => {
    logger_1.logger.info('SIGINT received, shutting down gracefully');
    process.exit(0);
});
startServer();
exports.default = app;
//# sourceMappingURL=server.js.map