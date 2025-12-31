"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productionRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const ProductionService_1 = require("../../services/ProductionService");
const productionValidators_1 = require("../validators/productionValidators");
const connection_1 = require("../../database/connection");
const router = (0, express_1.Router)();
exports.productionRouter = router;
// All routes require authentication
router.use(auth_1.authenticateToken);
/**
 * GET /api/production/daily/:date
 * Get daily production for all machines
 */
router.get('/daily/:date', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const date = req.params.date;
    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }
    const entries = await ProductionService_1.ProductionService.getDailyProduction(date);
    res.json({ data: entries });
}));
/**
 * POST /api/production/entry
 * Create a single production entry
 */
router.post('/entry', auth_1.requireOperator, productionValidators_1.validateProductionEntry, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const entry = await ProductionService_1.ProductionService.createProductionEntry(req.body, req.user.id);
    res.status(201).json({ data: entry });
}));
/**
 * POST /api/production/bulk
 * Create multiple production entries (for 22 machines daily entry)
 */
router.post('/bulk', auth_1.requireOperator, productionValidators_1.validateBulkProduction, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { entries } = req.body;
    const results = await ProductionService_1.ProductionService.createBulkProductionEntries(entries, req.user.id);
    res.status(201).json({
        data: results,
        message: `Successfully created ${results.length} production entries`
    });
}));
/**
 * POST /api/production/override-stitch
 * Override stitch count with audit trail
 */
router.post('/override-stitch', auth_1.requireOperator, productionValidators_1.validateStitchOverride, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const override = await ProductionService_1.ProductionService.overrideStitchCount(req.body, req.user.id);
    res.status(201).json({
        data: override,
        message: 'Stitch count overridden successfully. Billing has been recalculated.'
    });
}));
/**
 * GET /api/production/entry/:id
 * Get production entry with override history
 */
router.get('/entry/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const entryId = parseInt(req.params.id);
    const entry = await ProductionService_1.ProductionService.getProductionWithOverrides(entryId);
    if (!entry) {
        return res.status(404).json({ error: 'Production entry not found' });
    }
    res.json({ data: entry });
}));
/**
 * GET /api/production/summary
 * Get production summary by machine for date range
 */
router.get('/summary', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate are required' });
    }
    // Validate date formats
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }
    const summary = await ProductionService_1.ProductionService.getProductionSummary(startDate, endDate);
    res.json({ data: summary });
}));
/**
 * GET /api/production/machines
 * Get all machines with their current status
 */
router.get('/machines', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const machines = await (0, connection_1.db)('machines')
        .where('is_active', true)
        .orderBy('machine_number');
    res.json({
        data: machines.map(machine => ({
            id: machine.id,
            machineNumber: machine.machine_number,
            masterGroup: machine.master_group,
            dayShiftCapacity: machine.day_shift_capacity,
            nightShiftCapacity: machine.night_shift_capacity,
            isActive: machine.is_active,
            createdAt: machine.created_at,
        }))
    });
}));
/**
 * GET /api/production/designs/active
 * Get all active designs for production entry
 */
router.get('/designs/active', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const designs = await (0, connection_1.db)('designs')
        .join('contracts', 'designs.contract_id', 'contracts.id')
        .where('designs.status', 'in_progress')
        .whereNull('designs.deleted_at')
        .whereNull('contracts.deleted_at')
        .where('contracts.status', 'active')
        .select('designs.id', 'designs.design_number', 'designs.component', 'designs.planned_quantity', 'designs.planned_stitch_count', 'contracts.id as contract_id', 'contracts.contract_number', 'contracts.party_name')
        .orderBy(['contracts.contract_number', 'designs.design_number']);
    res.json({ data: designs });
}));
//# sourceMappingURL=production.js.map