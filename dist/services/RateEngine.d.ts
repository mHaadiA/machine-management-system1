import { BaseRate, RateElement, BillingRecord } from '../types';
export declare class RateEngine {
    /**
     * Calculate effective rate for a design based on selected rate elements
     */
    static calculateEffectiveRate(designId: number): Promise<number>;
    /**
     * Get current active base rate
     */
    static getCurrentBaseRate(): Promise<BaseRate>;
    /**
     * Calculate billing amount for production entry
     */
    static calculateBillingAmount(designId: number, actualStitches: number): Promise<{
        baseRate: number;
        elementRates: number;
        effectiveRate: number;
        totalAmount: number;
    }>;
    /**
     * Create billing record for production entry
     */
    static createBillingRecord(contractId: number, machineId: number, designId: number, billingDate: Date, shift: 'day' | 'night', actualStitches: number, gatePassId?: number, userId?: number): Promise<BillingRecord>;
    /**
     * Recalculate billing after stitch override
     */
    static recalculateBillingAfterOverride(productionEntryId: number, newStitches: number, userId: number): Promise<void>;
    /**
     * Approve billing record (makes it immutable)
     */
    static approveBillingRecord(billingRecordId: number, approvedBy: number): Promise<void>;
    /**
     * Get all rate elements
     */
    static getAllRateElements(): Promise<RateElement[]>;
    /**
     * Create or update rate element (Admin only)
     */
    static upsertRateElement(element: Partial<RateElement>, userId: number): Promise<RateElement>;
}
//# sourceMappingURL=RateEngine.d.ts.map