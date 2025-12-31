import knex from 'knex';
export declare const db: knex.Knex<any, unknown[]>;
export declare const testConnection: () => Promise<boolean>;
export declare const closeConnection: () => Promise<void>;
export declare const withTransaction: <T>(callback: (trx: knex.Knex.Transaction) => Promise<T>) => Promise<T>;
export declare const logAudit: (tableName: string, recordId: number, action: "insert" | "update" | "delete" | "override", oldValues?: any, newValues?: any, userId?: number, ipAddress?: string, userAgent?: string) => Promise<void>;
export default db;
//# sourceMappingURL=connection.d.ts.map