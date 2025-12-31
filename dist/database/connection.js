"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAudit = exports.withTransaction = exports.closeConnection = exports.testConnection = exports.db = void 0;
const knex_1 = __importDefault(require("knex"));
const config_1 = require("../config");
// Database connection configuration
const dbConfig = {
    client: 'postgresql',
    connection: {
        host: config_1.config.database.host,
        port: config_1.config.database.port,
        user: config_1.config.database.user,
        password: config_1.config.database.password,
        database: config_1.config.database.name,
    },
    pool: {
        min: 2,
        max: 10,
        acquireTimeoutMillis: 30000,
        createTimeoutMillis: 30000,
        destroyTimeoutMillis: 5000,
        idleTimeoutMillis: 30000,
        reapIntervalMillis: 1000,
        createRetryIntervalMillis: 100,
    },
    migrations: {
        directory: './migrations',
        tableName: 'knex_migrations',
    },
    seeds: {
        directory: './seeds',
    },
};
// Create database instance
exports.db = (0, knex_1.default)(dbConfig);
// Test database connection
const testConnection = async () => {
    try {
        await exports.db.raw('SELECT 1');
        console.log('Database connection successful');
        return true;
    }
    catch (error) {
        console.error('Database connection failed:', error);
        return false;
    }
};
exports.testConnection = testConnection;
// Graceful shutdown
const closeConnection = async () => {
    await exports.db.destroy();
    console.log('Database connection closed');
};
exports.closeConnection = closeConnection;
// Transaction wrapper for data integrity
const withTransaction = async (callback) => {
    const trx = await exports.db.transaction();
    try {
        const result = await callback(trx);
        await trx.commit();
        return result;
    }
    catch (error) {
        await trx.rollback();
        throw error;
    }
};
exports.withTransaction = withTransaction;
// Audit logging helper
const logAudit = async (tableName, recordId, action, oldValues, newValues, userId, ipAddress, userAgent) => {
    await (0, exports.db)('audit_logs').insert({
        table_name: tableName,
        record_id: recordId,
        action,
        old_values: oldValues ? JSON.stringify(oldValues) : null,
        new_values: newValues ? JSON.stringify(newValues) : null,
        user_id: userId,
        ip_address: ipAddress,
        user_agent: userAgent,
        created_at: new Date(),
    });
};
exports.logAudit = logAudit;
exports.default = exports.db;
//# sourceMappingURL=connection.js.map