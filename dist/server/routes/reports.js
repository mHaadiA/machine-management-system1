"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportsRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const connection_1 = require("../../database/connection");
const router = (0, express_1.Router)();
exports.reportsRouter = router;
router.use(auth_1.authenticateToken);
/**
 * GET /api/reports/dashboard
 * Get dashboard statistics
 */
router.get('/dashboard', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const [machineStats, todayProduction, pendingBilling, activeContracts,] = await Promise.all([
        // Machine statistics
        (0, connection_1.db)('machines')
            .select(connection_1.db.raw('COUNT(*) as total_machines'), connection_1.db.raw('COUNT(CASE WHEN is_active = true THEN 1 END) as active_machines'))
            .first(),
        // Today's production
        (0, connection_1.db)('production_entries')
            .where('production_date', today)
            .whereNull('deleted_at')
            .sum('actual_stitches as total_stitches')
            .first(),
        // Pending billing
        (0, connection_1.db)('billing_records')
            .where('is_approved', false)
            .count('id as count')
            .first(),
        // Active contracts
        (0, connection_1.db)('contracts')
            .where('status', 'active')
            .whereNull('deleted_at')
            .count('id as count')
            .first(),
    ]);
    res.json({
        data: {
            totalMachines: parseInt(machineStats?.total_machines || '0'),
            activeMachines: parseInt(machineStats?.active_machines || '0'),
            todayProduction: parseInt(todayProduction?.total_stitches || '0'),
            pendingBilling: parseInt(pendingBilling?.count || '0'),
            activeContracts: parseInt(activeContracts?.count || '0'),
        },
    });
}));
/**
 * GET /api/reports/machine-production
 * Machine production report for date range
 */
router.get('/machine-production', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate are required' });
    }
    const report = await (0, connection_1.db)('production_entries')
        .join('machines', 'production_entries.machine_id', 'machines.id')
        .join('billing_records', function () {
        this.on('billing_records.machine_id', '=', 'production_entries.machine_id')
            .andOn('billing_records.billing_date', '=', 'production_entries.production_date')
            .andOn('billing_records.shift', '=', 'production_entries.shift');
    })
        .whereBetween('production_entries.production_date', [startDate, endDate])
        .whereNull('production_entries.deleted_at')
        .groupBy([
        'machines.id',
        'machines.machine_number',
        'machines.master_group',
        'production_entries.shift'
    ])
        .select('machines.machine_number', 'machines.master_group', 'production_entries.shift', connection_1.db.raw('SUM(production_entries.actual_stitches) as total_stitches'), connection_1.db.raw('SUM(billing_records.total_amount) as total_amount'), connection_1.db.raw('COUNT(DISTINCT production_entries.production_date) as working_days'))
        .orderBy(['machines.machine_number', 'production_entries.shift']);
    res.json({ data: report });
}));
/**
 * GET /api/reports/contract-profitability
 * Contract profitability report
 */
router.get('/contract-profitability', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    let query = (0, connection_1.db)('billing_records')
        .join('contracts', 'billing_records.contract_id', 'contracts.id')
        .groupBy(['contracts.id', 'contracts.contract_number', 'contracts.party_name'])
        .select('contracts.id as contract_id', 'contracts.contract_number', 'contracts.party_name', connection_1.db.raw('SUM(billing_records.total_stitches) as total_stitches'), connection_1.db.raw('SUM(billing_records.total_amount) as total_billing'), connection_1.db.raw('COUNT(billing_records.id) as billing_entries'));
    if (startDate && endDate) {
        query = query.whereBetween('billing_records.billing_date', [startDate, endDate]);
    }
    const report = await query.orderBy('total_billing', 'desc');
    res.json({ data: report });
}));
/**
 * GET /api/reports/inventory-status
 * Current inventory status report
 */
router.get('/inventory-status', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const report = await (0, connection_1.db)('gate_passes')
        .leftJoin('inventory_movements', 'gate_passes.id', 'inventory_movements.gate_pass_id')
        .where('gate_passes.status', 'finalized')
        .whereNull('gate_passes.deleted_at')
        .groupBy(['gate_passes.party_name'])
        .select('gate_passes.party_name', connection_1.db.raw(`
        SUM(CASE WHEN gate_passes.pass_type = 'in' 
            THEN gate_passes.total_gazana 
            ELSE 0 END) as total_received
      `), connection_1.db.raw(`
        SUM(CASE WHEN gate_passes.pass_type = 'out' 
            THEN gate_passes.total_gazana 
            ELSE 0 END) as total_shipped
      `), connection_1.db.raw(`
        SUM(CASE WHEN gate_passes.pass_type = 'in' 
            THEN gate_passes.total_gazana 
            ELSE -gate_passes.total_gazana END) as remaining_gazana
      `))
        .orderBy('remaining_gazana', 'desc');
    res.json({ data: report });
}));
/**
 * GET /api/reports/audit-trail
 * Audit trail report with filters
 */
router.get('/audit-trail', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const tableName = req.query.tableName;
    const action = req.query.action;
    const userId = req.query.userId;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    let query = (0, connection_1.db)('audit_logs')
        .leftJoin('users', 'audit_logs.user_id', 'users.id')
        .select('audit_logs.*', 'users.username');
    if (tableName) {
        query = query.where('audit_logs.table_name', tableName);
    }
    if (action) {
        query = query.where('audit_logs.action', action);
    }
    if (userId) {
        query = query.where('audit_logs.user_id', userId);
    }
    if (startDate && endDate) {
        query = query.whereBetween('audit_logs.created_at', [startDate, endDate]);
    }
    const total = await query.clone().count('audit_logs.id as count').first();
    const auditLogs = await query
        .orderBy('audit_logs.created_at', 'desc')
        .limit(limit)
        .offset((page - 1) * limit);
    res.json({
        data: auditLogs,
        pagination: {
            page,
            limit,
            total: parseInt(total?.count || '0'),
            totalPages: Math.ceil(parseInt(total?.count || '0') / limit),
        },
    });
}));
/**
 * GET /api/reports/override-summary
 * Stitch override summary report
 */
router.get('/override-summary', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    let query = (0, connection_1.db)('stitch_overrides')
        .join('production_entries', 'stitch_overrides.production_entry_id', 'production_entries.id')
        .join('machines', 'production_entries.machine_id', 'machines.id')
        .join('designs', 'production_entries.design_id', 'designs.id')
        .join('contracts', 'designs.contract_id', 'contracts.id')
        .join('users', 'stitch_overrides.override_by', 'users.id')
        .select('stitch_overrides.*', 'machines.machine_number', 'contracts.contract_number', 'designs.design_number', 'users.username', 'production_entries.production_date');
    if (startDate && endDate) {
        query = query.whereBetween('stitch_overrides.override_at', [startDate, endDate]);
    }
    const overrides = await query.orderBy('stitch_overrides.override_at', 'desc');
    res.json({ data: overrides });
}));
//# sourceMappingURL=reports.js.map