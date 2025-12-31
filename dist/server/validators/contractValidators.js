"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDesign = exports.validateContract = void 0;
const joi_1 = __importDefault(require("joi"));
const contractSchema = joi_1.default.object({
    contractNumber: joi_1.default.string().required().min(1).max(50),
    partyName: joi_1.default.string().required().min(1).max(100),
    poNumber: joi_1.default.string().optional().max(50),
    gatePassNumber: joi_1.default.string().optional().max(50),
    startDate: joi_1.default.date().iso().required(),
    endDate: joi_1.default.date().iso().optional().greater(joi_1.default.ref('startDate')),
    collectionName: joi_1.default.string().optional().max(100),
});
const designSchema = joi_1.default.object({
    designNumber: joi_1.default.string().required().min(1).max(50),
    component: joi_1.default.string().required().min(1).max(50),
    repeatType: joi_1.default.string().valid('yards', 'pieces').required(),
    repeatValue: joi_1.default.number().integer().min(1).when('repeatType', {
        is: 'yards',
        then: joi_1.default.required(),
        otherwise: joi_1.default.optional(),
    }),
    plannedQuantity: joi_1.default.number().integer().min(1).required(),
    plannedStitchCount: joi_1.default.number().integer().min(0).optional(),
    rateElements: joi_1.default.array().items(joi_1.default.object({
        rateElementId: joi_1.default.number().integer().required(),
        isSelected: joi_1.default.boolean().required(),
    })).required(),
});
const validateContract = (req, res, next) => {
    const { error } = contractSchema.validate(req.body);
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
exports.validateContract = validateContract;
const validateDesign = (req, res, next) => {
    const { error } = designSchema.validate(req.body);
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
exports.validateDesign = validateDesign;
//# sourceMappingURL=contractValidators.js.map