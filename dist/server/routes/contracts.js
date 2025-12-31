"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contractRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const errorHandler_1 = require("../middleware/errorHandler");
const ContractService_1 = require("../../services/ContractService");
const contractValidators_1 = require("../validators/contractValidators");
const router = (0, express_1.Router)();
exports.contractRouter = router;
// All routes require authentication
router.use(auth_1.authenticateToken);
/**
 * GET /api/contracts
 * Get all contracts with pagination and filtering
 */
router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const status = req.query.status;
    const partyName = req.query.partyName;
    const result = await ContractService_1.ContractService.getAllContracts(page, limit, status, partyName);
    res.json({
        data: result.contracts,
        pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit),
        },
    });
}));
/**
 * POST /api/contracts
 * Create a new contract
 */
router.post('/', auth_1.requireOperator, contractValidators_1.validateContract, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const contract = await ContractService_1.ContractService.createContract(req.body, req.user.id);
    res.status(201).json({ data: contract });
}));
/**
 * GET /api/contracts/:id
 * Get contract by ID
 */
router.get('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const contractId = parseInt(req.params.id);
    const contract = await ContractService_1.ContractService.getContractById(contractId);
    if (!contract) {
        return res.status(404).json({ error: 'Contract not found' });
    }
    res.json({ data: contract });
}));
/**
 * PUT /api/contracts/:id/status
 * Update contract status
 */
router.put('/:id/status', auth_1.requireOperator, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const contractId = parseInt(req.params.id);
    const { status } = req.body;
    if (!['active', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }
    await ContractService_1.ContractService.updateContractStatus(contractId, status, req.user.id);
    res.json({ message: 'Contract status updated successfully' });
}));
/**
 * GET /api/contracts/:id/designs
 * Get all designs for a contract
 */
router.get('/:id/designs', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const contractId = parseInt(req.params.id);
    const designs = await ContractService_1.ContractService.getDesignsByContract(contractId);
    res.json({ data: designs });
}));
/**
 * POST /api/contracts/:id/designs
 * Create a new design for a contract
 */
router.post('/:id/designs', auth_1.requireOperator, contractValidators_1.validateDesign, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const contractId = parseInt(req.params.id);
    const designData = { ...req.body, contractId };
    const design = await ContractService_1.ContractService.createDesign(designData, req.user.id);
    res.status(201).json({ data: design });
}));
/**
 * GET /api/contracts/designs/:designId
 * Get design by ID with rate elements
 */
router.get('/designs/:designId', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const designId = parseInt(req.params.designId);
    const design = await ContractService_1.ContractService.getDesignById(designId);
    if (!design) {
        return res.status(404).json({ error: 'Design not found' });
    }
    res.json({ data: design });
}));
/**
 * PUT /api/contracts/designs/:designId/status
 * Update design status
 */
router.put('/designs/:designId/status', auth_1.requireOperator, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const designId = parseInt(req.params.designId);
    const { status } = req.body;
    if (!['pending', 'in_progress', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }
    await ContractService_1.ContractService.updateDesignStatus(designId, status, req.user.id);
    res.json({ message: 'Design status updated successfully' });
}));
/**
 * GET /api/contracts/search
 * Search contracts and designs
 */
router.get('/search', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const searchTerm = req.query.q;
    if (!searchTerm || searchTerm.length < 2) {
        return res.status(400).json({ error: 'Search term must be at least 2 characters' });
    }
    const results = await ContractService_1.ContractService.searchContractsAndDesigns(searchTerm);
    res.json({ data: results });
}));
//# sourceMappingURL=contracts.js.map