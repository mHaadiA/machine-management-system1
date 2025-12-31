"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateStitchOverride = exports.validateBulkProduction = exports.validateProductionEntry = void 0;
const joi_1 = __importDefault(require("joi"));
const productionEntrySchema = joi_1.default.object({
    machineId: joi_1.default.number().integer().min(1).required(),
    designId: joi_1.default.number().integer().min(1).required(),
    productionDate: joi_1.default.date().iso().required(),
    shift: joi_1.default.string().valid('day', 'night').required(),
    actualStitches: joi_1.default.number().integer().min(0).required(),
    genuineStitches: joi_1.default.number().integer().min(0).optional(),
    repeatsCompleted: joi_1.default.number().integer().min(0).required(),
    operatorName: joi_1.default.string().min(1).max(100).required(),
    notes: joi_1.default.string().max(500).optional(),
});
const bulkProductionSchema = joi_1.default.object({
    entries: joi_1.default.array().items(productionEntrySchema).min(1).max(50).required(),
});
const stitchOverrideSchema = joi_1.default.object({
    productionEntryId: joi_1.default.number().integer().min(1).required(),
    newStitches: joi_1.default.number().integer().min(0).required(),
    reason: joi_1.default.string().min(5).max(500).required(),
});
const validateProductionEntry = (req, res, next) => {
    const { error } = productionEntrySchema.validate(req.body);
    if (error) {
        res.status(400).json({
            error: 'Validation failed',
            details: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
            })),
        });
        return;
    }
    next();
};
exports.validateProductionEntry = validateProductionEntry;
const validateBulkProduction = (req, res, next) => {
    const { error } = bulkProductionSchema.validate(req.body);
    if (error) {
        res.status(400).json({
            error: 'Validation failed',
            details: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
            })),
        });
        return;
    }
    next();
};
exports.validateBulkProduction = validateBulkProduction;
const validateStitchOverride = (req, res, next) => {
    const { error } = stitchOverrideSchema.validate(req.body);
    if (error) {
        res.status(400).json({
            error: 'Validation failed',
            details: error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message,
            })),
        });
        return;
    }
    next();
};
exports.validateStitchOverride = validateStitchOverride;
//# sourceMappingURL=productionValidators.js.map