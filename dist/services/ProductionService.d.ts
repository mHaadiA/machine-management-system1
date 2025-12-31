import { ProductionEntry, StitchOverride, ProductionEntryRequest, StitchOverrideRequest } from '../types';
export declare class ProductionService {
    /**
     * Create a single production entry
     */
    static createProductionEntry(entryData: ProductionEntryRequest, userId: number): Promise<ProductionEntry>;
    /**
     * Create multiple production entries (bulk entry for 22 machines)
     */
    static createBulkProductionEntries(entries: ProductionEntryRequest[], userId: number): Promise<ProductionEntry[]>;
    /**
     * Override stitch count with audit trail
     */
    static overrideStitchCount(overrideData: StitchOverrideRequest, userId: number): Promise<StitchOverride>;
    /**
     * Get daily production for all machines
     */
    static getDailyProduction(date: string): Promise<ProductionEntry[]>;
    /**
     * Get production summary by machine for a date range
     */
    static getProductionSummary(startDate: string, endDate: string): Promise<any[]>;
    /**
     * Get production entries with overrides
     */
    static getProductionWithOverrides(productionEntryId: number): Promise<ProductionEntry | null>;
}
//# sourceMappingURL=ProductionService.d.ts.map