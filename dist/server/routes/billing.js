"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.billingRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const RateEngine_1 = require("../../services/RateEngine");
const connection_1 = require("../../database/connection");
const router = (0, express_1.Router)();
exports.billingRouter = router;
router.use(auth_1.authenticateToken);
/**
 * GET /api/billing/daily/:date
 * Get daily billing records
 */
router.get('/daily/:date', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const date = req.params.date;
    const billingRecords = await (0, connection_1.db)('billing_records')
        .join('contracts', 'billing_records.contract_id', 'contracts.id')
        .join('machines', 'billing_records.machine_id', 'machines.id')
        .where('billing_records.billing_date', date)
        .select('billing_records.*', 'contracts.contract_number', 'contracts.party_name', 'machines.machine_number', 'machines.master_group')
        .orderBy(['machines.machine_number', 'billing_records.shift']);
    res.json({ data: billingRecords });
}));
/**
 * POST /api/billing/approve/:id
 * Approve billing record (makes it immutable)
 */
router.post('/approve/:id', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const billingRecordId = parseInt(req.params.id);
    await RateEngine_1.RateEngine.approveBillingRecord(billingRecordId, req.user.id);
    res.json({ message: 'Billing record approved successfully' });
}));
/**
 * GET /api/billing/summary
 * Get billing summary for date range
 */
router.get('/summary', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    const contractId = req.query.contractId;
    if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate are required' });
    }
    let query = (0, connection_1.db)('billing_records')
        .join('contracts', 'billing_records.contract_id', 'contracts.id')
        .join('machines', 'billing_records.machine_id', 'machines.id')
        .whereBetween('billing_records.billing_date', [startDate, endDate]);
    if (contractId) {
        query = query.where('billing_records.contract_id', contractId);
    }
    const summary = await query
        .groupBy([
        'contracts.id',
        'contracts.contract_number',
        'contracts.party_name',
        'machines.machine_number',
        'billing_records.shift'
    ])
        .select('contracts.contract_number', 'contracts.party_name', 'machines.machine_number', 'billing_records.shift', connection_1.db.raw('SUM(billing_records.total_stitches) as total_stitches'), connection_1.db.raw('SUM(billing_records.total_amount) as total_amount'), connection_1.db.raw('COUNT(billing_records.id) as record_count'))
        .orderBy(['contracts.contract_number', 'machines.machine_number']);
    res.json({ data: summary });
}));
//# sourceMappingURL=billing.js.map