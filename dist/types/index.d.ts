export interface User {
    id: number;
    username: string;
    email: string;
    role: 'admin' | 'programmer' | 'operator' | 'inventory_clerk' | 'auditor';
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
export interface RateElement {
    id: number;
    name: string;
    description?: string;
    ratePerStitch: number;
    isActive: boolean;
    createdBy: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface BaseRate {
    id: number;
    ratePerStitch: number;
    effectiveFrom: Date;
    effectiveTo?: Date;
    isActive: boolean;
    createdBy: number;
    createdAt: Date;
}
export interface Contract {
    id: number;
    contractNumber: string;
    partyName: string;
    poNumber?: string;
    gatePassNumber?: string;
    startDate: Date;
    endDate?: Date;
    collectionName?: string;
    status: 'active' | 'completed' | 'cancelled';
    createdBy: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
export interface Design {
    id: number;
    contractId: number;
    designNumber: string;
    component: string;
    repeatType: 'yards' | 'pieces';
    repeatValue?: number;
    plannedQuantity: number;
    plannedStitchCount?: number;
    status: 'pending' | 'in_progress' | 'completed';
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    contract?: Contract;
    rateElements?: DesignRateElement[];
}
export interface DesignRateElement {
    id: number;
    designId: number;
    rateElementId: number;
    ratePerStitch: number;
    isSelected: boolean;
    createdAt: Date;
    rateElement?: RateElement;
}
export interface Machine {
    id: number;
    machineNumber: number;
    masterGroup: 1 | 2 | 3;
    dayShiftCapacity: number;
    nightShiftCapacity: number;
    isActive: boolean;
    createdAt: Date;
}
export interface ProgrammingAssignment {
    id: number;
    designId: number;
    machineId: number;
    estimatedDays: number;
    estimatedDayStitches?: number;
    estimatedNightStitches?: number;
    assignedBy: number;
    assignedAt: Date;
    status: 'assigned' | 'in_progress' | 'completed';
    design?: Design;
    machine?: Machine;
}
export interface ProductionEntry {
    id: number;
    machineId: number;
    designId: number;
    productionDate: Date;
    shift: 'day' | 'night';
    actualStitches: number;
    genuineStitches?: number;
    repeatsCompleted: number;
    operatorName: string;
    notes?: string;
    isBilled: boolean;
    createdBy: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    machine?: Machine;
    design?: Design;
    overrides?: StitchOverride[];
}
export interface StitchOverride {
    id: number;
    productionEntryId: number;
    originalStitches: number;
    newStitches: number;
    reason: string;
    overrideBy: number;
    overrideAt: Date;
    user?: User;
}
export interface GatePass {
    id: number;
    gatePassNumber: string;
    partyName: string;
    poNumber?: string;
    contractId?: number;
    passType: 'in' | 'out';
    totalGazana: number;
    passDate: Date;
    status: 'pending' | 'approved' | 'finalized';
    finalizedBy?: number;
    finalizedAt?: Date;
    createdBy: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    contract?: Contract;
    movements?: InventoryMovement[];
}
export interface InventoryMovement {
    id: number;
    gatePassId: number;
    movementType: 'in' | 'out';
    gazanaQuantity: number;
    movementDate: Date;
    createdBy: number;
    createdAt: Date;
}
export interface BillingRecord {
    id: number;
    contractId: number;
    machineId: number;
    billingDate: Date;
    shift: 'day' | 'night';
    totalStitches: number;
    baseRate: number;
    elementRates: number;
    effectiveRate: number;
    totalAmount: number;
    gatePassId?: number;
    isApproved: boolean;
    approvedBy?: number;
    approvedAt?: Date;
    createdAt: Date;
    contract?: Contract;
    machine?: Machine;
    gatePass?: GatePass;
}
export interface ReconciliationRecord {
    id: number;
    contractId: number;
    reconciliationDate: Date;
    totalProductionValue: number;
    totalShippedValue: number;
    discrepancyAmount: number;
    status: 'pending' | 'resolved' | 'escalated';
    notes?: string;
    reconciledBy?: number;
    createdAt: Date;
    updatedAt: Date;
    contract?: Contract;
}
export interface AuditLog {
    id: number;
    tableName: string;
    recordId: number;
    action: 'insert' | 'update' | 'delete' | 'override';
    oldValues?: any;
    newValues?: any;
    userId?: number;
    ipAddress?: string;
    userAgent?: string;
    createdAt: Date;
    user?: User;
}
export interface CreateContractRequest {
    contractNumber: string;
    partyName: string;
    poNumber?: string;
    gatePassNumber?: string;
    startDate: string;
    endDate?: string;
    collectionName?: string;
}
export interface CreateDesignRequest {
    contractId: number;
    designNumber: string;
    component: string;
    repeatType: 'yards' | 'pieces';
    repeatValue?: number;
    plannedQuantity: number;
    plannedStitchCount?: number;
    rateElements: {
        rateElementId: number;
        isSelected: boolean;
    }[];
}
export interface ProductionEntryRequest {
    machineId: number;
    designId: number;
    productionDate: string;
    shift: 'day' | 'night';
    actualStitches: number;
    genuineStitches?: number;
    repeatsCompleted: number;
    operatorName: string;
    notes?: string;
}
export interface StitchOverrideRequest {
    productionEntryId: number;
    newStitches: number;
    reason: string;
}
export interface BulkProductionEntry {
    entries: ProductionEntryRequest[];
}
export interface DashboardStats {
    totalMachines: number;
    activeMachines: number;
    todayProduction: number;
    pendingBilling: number;
    activeContracts: number;
}
export interface MachineProductionSummary {
    machineId: number;
    machineNumber: number;
    masterGroup: number;
    dayShiftStitches: number;
    nightShiftStitches: number;
    totalStitches: number;
    dayShiftAmount: number;
    nightShiftAmount: number;
    totalAmount: number;
}
export interface ContractProfitability {
    contractId: number;
    contractNumber: string;
    partyName: string;
    totalProduction: number;
    totalBilling: number;
    profitMargin: number;
}
export interface ApiError {
    message: string;
    code: string;
    details?: any;
}
export interface ValidationError {
    field: string;
    message: string;
}
export interface PaginationParams {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
//# sourceMappingURL=index.d.ts.map