"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractService = void 0;
const connection_1 = require("../database/connection");
class ContractService {
    /**
     * Create a new contract
     */
    static async createContract(contractData, userId) {
        return (0, connection_1.withTransaction)(async (trx) => {
            // Check if contract number already exists
            const existingContract = await trx('contracts')
                .where('contract_number', contractData.contractNumber)
                .whereNull('deleted_at')
                .first();
            if (existingContract) {
                throw new Error('Contract number already exists');
            }
            const contract = {
                contract_number: contractData.contractNumber,
                party_name: contractData.partyName,
                po_number: contractData.poNumber,
                gate_pass_number: contractData.gatePassNumber,
                start_date: new Date(contractData.startDate),
                end_date: contractData.endDate ? new Date(contractData.endDate) : null,
                collection_name: contractData.collectionName,
                status: 'active',
                created_by: userId,
                created_at: new Date(),
                updated_at: new Date(),
            };
            const [inserted] = await trx('contracts')
                .insert(contract)
                .returning('*');
            // Log audit trail
            await (0, connection_1.logAudit)('contracts', inserted.id, 'insert', null, inserted, userId);
            return {
                id: inserted.id,
                contractNumber: inserted.contract_number,
                partyName: inserted.party_name,
                poNumber: inserted.po_number,
                gatePassNumber: inserted.gate_pass_number,
                startDate: inserted.start_date,
                endDate: inserted.end_date,
                collectionName: inserted.collection_name,
                status: inserted.status,
                createdBy: inserted.created_by,
                createdAt: inserted.created_at,
                updatedAt: inserted.updated_at,
            };
        });
    }
    /**
     * Create a design within a contract
     */
    static async createDesign(designData, userId) {
        return (0, connection_1.withTransaction)(async (trx) => {
            // Validate contract exists
            const contract = await trx('contracts')
                .where('id', designData.contractId)
                .whereNull('deleted_at')
                .first();
            if (!contract) {
                throw new Error('Contract not found');
            }
            // Check if design already exists for this contract
            const existingDesign = await trx('designs')
                .where({
                contract_id: designData.contractId,
                design_number: designData.designNumber,
                component: designData.component,
            })
                .whereNull('deleted_at')
                .first();
            if (existingDesign) {
                throw new Error('Design with this number and component already exists for this contract');
            }
            const design = {
                contract_id: designData.contractId,
                design_number: designData.designNumber,
                component: designData.component,
                repeat_type: designData.repeatType,
                repeat_value: designData.repeatValue,
                planned_quantity: designData.plannedQuantity,
                planned_stitch_count: designData.plannedStitchCount,
                status: 'pending',
                created_at: new Date(),
                updated_at: new Date(),
            };
            const [insertedDesign] = await trx('designs')
                .insert(design)
                .returning('*');
            // Create design rate elements (snapshot current rates)
            for (const rateElement of designData.rateElements) {
                const currentRate = await trx('rate_elements')
                    .where('id', rateElement.rateElementId)
                    .first();
                if (currentRate) {
                    await trx('design_rate_elements').insert({
                        design_id: insertedDesign.id,
                        rate_element_id: rateElement.rateElementId,
                        rate_per_stitch: currentRate.rate_per_stitch,
                        is_selected: rateElement.isSelected,
                        created_at: new Date(),
                    });
                }
            }
            // Log audit trail
            await (0, connection_1.logAudit)('designs', insertedDesign.id, 'insert', null, insertedDesign, userId);
            // Get design with rate elements
            const designWithRates = await this.getDesignById(insertedDesign.id);
            return designWithRates;
        });
    }
    /**
     * Get contract by ID with designs
     */
    static async getContractById(contractId) {
        const contract = await (0, connection_1.db)('contracts')
            .where('id', contractId)
            .whereNull('deleted_at')
            .first();
        if (!contract)
            return null;
        return {
            id: contract.id,
            contractNumber: contract.contract_number,
            partyName: contract.party_name,
            poNumber: contract.po_number,
            gatePassNumber: contract.gate_pass_number,
            startDate: contract.start_date,
            endDate: contract.end_date,
            collectionName: contract.collection_name,
            status: contract.status,
            createdBy: contract.created_by,
            createdAt: contract.created_at,
            updatedAt: contract.updated_at,
        };
    }
    /**
     * Get design by ID with rate elements
     */
    static async getDesignById(designId) {
        const design = await (0, connection_1.db)('designs')
            .join('contracts', 'designs.contract_id', 'contracts.id')
            .where('designs.id', designId)
            .whereNull('designs.deleted_at')
            .select('designs.*', 'contracts.contract_number', 'contracts.party_name')
            .first();
        if (!design)
            return null;
        const rateElements = await (0, connection_1.db)('design_rate_elements')
            .join('rate_elements', 'design_rate_elements.rate_element_id', 'rate_elements.id')
            .where('design_rate_elements.design_id', designId)
            .select('design_rate_elements.*', 'rate_elements.name', 'rate_elements.description');
        return {
            id: design.id,
            contractId: design.contract_id,
            designNumber: design.design_number,
            component: design.component,
            repeatType: design.repeat_type,
            repeatValue: design.repeat_value,
            plannedQuantity: design.planned_quantity,
            plannedStitchCount: design.planned_stitch_count,
            status: design.status,
            createdAt: design.created_at,
            updatedAt: design.updated_at,
            contract: {
                id: design.contract_id,
                contractNumber: design.contract_number,
                partyName: design.party_name,
                startDate: new Date(),
                status: 'active',
                createdBy: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            rateElements: rateElements.map(re => ({
                id: re.id,
                designId: re.design_id,
                rateElementId: re.rate_element_id,
                ratePerStitch: parseFloat(re.rate_per_stitch),
                isSelected: re.is_selected,
                createdAt: re.created_at,
                rateElement: {
                    id: re.rate_element_id,
                    name: re.name,
                    description: re.description,
                    ratePerStitch: parseFloat(re.rate_per_stitch),
                    isActive: true,
                    createdBy: 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
            })),
        };
    }
    /**
     * Get all contracts with pagination
     */
    static async getAllContracts(page = 1, limit = 20, status, partyName) {
        let query = (0, connection_1.db)('contracts')
            .whereNull('deleted_at');
        if (status) {
            query = query.where('status', status);
        }
        if (partyName) {
            query = query.where('party_name', 'ilike', `%${partyName}%`);
        }
        const total = await query.clone().count('id as count').first();
        const contracts = await query
            .orderBy('created_at', 'desc')
            .limit(limit)
            .offset((page - 1) * limit);
        return {
            contracts: contracts.map(contract => ({
                id: contract.id,
                contractNumber: contract.contract_number,
                partyName: contract.party_name,
                poNumber: contract.po_number,
                gatePassNumber: contract.gate_pass_number,
                startDate: contract.start_date,
                endDate: contract.end_date,
                collectionName: contract.collection_name,
                status: contract.status,
                createdBy: contract.created_by,
                createdAt: contract.created_at,
                updatedAt: contract.updated_at,
            })),
            total: parseInt(String(total?.count || '0')),
        };
    }
    /**
     * Get designs for a contract
     */
    static async getDesignsByContract(contractId) {
        const designs = await (0, connection_1.db)('designs')
            .join('contracts', 'designs.contract_id', 'contracts.id')
            .where('designs.contract_id', contractId)
            .whereNull('designs.deleted_at')
            .select('designs.*', 'contracts.contract_number', 'contracts.party_name')
            .orderBy('designs.design_number');
        return designs.map(design => ({
            id: design.id,
            contractId: design.contract_id,
            designNumber: design.design_number,
            component: design.component,
            repeatType: design.repeat_type,
            repeatValue: design.repeat_value,
            plannedQuantity: design.planned_quantity,
            plannedStitchCount: design.planned_stitch_count,
            status: design.status,
            createdAt: design.created_at,
            updatedAt: design.updated_at,
            contract: {
                id: design.contract_id,
                contractNumber: design.contract_number,
                partyName: design.party_name,
                startDate: new Date(),
                status: 'active',
                createdBy: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        }));
    }
    /**
     * Update contract status
     */
    static async updateContractStatus(contractId, status, userId) {
        const oldContract = await (0, connection_1.db)('contracts')
            .where('id', contractId)
            .first();
        if (!oldContract) {
            throw new Error('Contract not found');
        }
        await (0, connection_1.db)('contracts')
            .where('id', contractId)
            .update({
            status,
            updated_at: new Date(),
        });
        // Log audit trail
        await (0, connection_1.logAudit)('contracts', contractId, 'update', oldContract, { ...oldContract, status }, userId);
    }
    /**
     * Update design status
     */
    static async updateDesignStatus(designId, status, userId) {
        const oldDesign = await (0, connection_1.db)('designs')
            .where('id', designId)
            .first();
        if (!oldDesign) {
            throw new Error('Design not found');
        }
        await (0, connection_1.db)('designs')
            .where('id', designId)
            .update({
            status,
            updated_at: new Date(),
        });
        // Log audit trail
        await (0, connection_1.logAudit)('designs', designId, 'update', oldDesign, { ...oldDesign, status }, userId);
    }
    /**
     * Search contracts and designs
     */
    static async searchContractsAndDesigns(searchTerm) {
        const contracts = await (0, connection_1.db)('contracts')
            .where(function () {
            this.where('contract_number', 'ilike', `%${searchTerm}%`)
                .orWhere('party_name', 'ilike', `%${searchTerm}%`)
                .orWhere('po_number', 'ilike', `%${searchTerm}%`);
        })
            .whereNull('deleted_at')
            .limit(10);
        const designs = await (0, connection_1.db)('designs')
            .join('contracts', 'designs.contract_id', 'contracts.id')
            .where(function () {
            this.where('designs.design_number', 'ilike', `%${searchTerm}%`)
                .orWhere('designs.component', 'ilike', `%${searchTerm}%`)
                .orWhere('contracts.contract_number', 'ilike', `%${searchTerm}%`);
        })
            .whereNull('designs.deleted_at')
            .select('designs.*', 'contracts.contract_number', 'contracts.party_name')
            .limit(10);
        return {
            contracts: contracts.map(contract => ({
                id: contract.id,
                contractNumber: contract.contract_number,
                partyName: contract.party_name,
                poNumber: contract.po_number,
                gatePassNumber: contract.gate_pass_number,
                startDate: contract.start_date,
                endDate: contract.end_date,
                collectionName: contract.collection_name,
                status: contract.status,
                createdBy: contract.created_by,
                createdAt: contract.created_at,
                updatedAt: contract.updated_at,
            })),
            designs: designs.map(design => ({
                id: design.id,
                contractId: design.contract_id,
                designNumber: design.design_number,
                component: design.component,
                repeatType: design.repeat_type,
                repeatValue: design.repeat_value,
                plannedQuantity: design.planned_quantity,
                plannedStitchCount: design.planned_stitch_count,
                status: design.status,
                createdAt: design.created_at,
                updatedAt: design.updated_at,
                contract: {
                    id: design.contract_id,
                    contractNumber: design.contract_number,
                    partyName: design.party_name,
                    startDate: new Date(),
                    status: 'active',
                    createdBy: 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
            })),
        };
    }
}
exports.ContractService = ContractService;
//# sourceMappingURL=ContractService.js.map