import { Contract, Design, CreateContractRequest, CreateDesignRequest } from '../types';
export declare class ContractService {
    /**
     * Create a new contract
     */
    static createContract(contractData: CreateContractRequest, userId: number): Promise<Contract>;
    /**
     * Create a design within a contract
     */
    static createDesign(designData: CreateDesignRequest, userId: number): Promise<Design>;
    /**
     * Get contract by ID with designs
     */
    static getContractById(contractId: number): Promise<Contract | null>;
    /**
     * Get design by ID with rate elements
     */
    static getDesignById(designId: number): Promise<Design | null>;
    /**
     * Get all contracts with pagination
     */
    static getAllContracts(page?: number, limit?: number, status?: string, partyName?: string): Promise<{
        contracts: Contract[];
        total: number;
    }>;
    /**
     * Get designs for a contract
     */
    static getDesignsByContract(contractId: number): Promise<Design[]>;
    /**
     * Update contract status
     */
    static updateContractStatus(contractId: number, status: 'active' | 'completed' | 'cancelled', userId: number): Promise<void>;
    /**
     * Update design status
     */
    static updateDesignStatus(designId: number, status: 'pending' | 'in_progress' | 'completed', userId: number): Promise<void>;
    /**
     * Search contracts and designs
     */
    static searchContractsAndDesigns(searchTerm: string): Promise<{
        contracts: Contract[];
        designs: Design[];
    }>;
}
//# sourceMappingURL=ContractService.d.ts.map