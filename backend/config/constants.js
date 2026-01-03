// Metal Types
export const METALS = {
    GOLD: 'Gold',
    SILVER: 'Silver'
};

// Carat values and their purity percentages
export const CARATS = {
    '24K': { value: 24, purity: 99.9 },
    '23K': { value: 23, purity: 95.83 },
    '22K': { value: 22, purity: 91.67 },
    '21K': { value: 21, purity: 87.5 },
    '20K': { value: 20, purity: 83.33 },
    '18K': { value: 18, purity: 75.0 },
    '14K': { value: 14, purity: 58.33 },
    '10K': { value: 10, purity: 41.67 },
    '9K': { value: 9, purity: 37.5 }
};

// Silver purity (standard)
export const SILVER_PURITY = 99.9; // Fine silver

// GST Rates (India)
export const GST_RATES = {
    GOLD: 3,      // 3% GST on gold
    SILVER: 3,    // 3% GST on silver
    MAKING: 5     // 5% GST on making charges
};

// Dealer/Party Types
export const DEALER_TYPES = {
    DEALER: 'Dealer',
    CUSTOMER: 'Customer',
    JOB_WORKER: 'JobWorker'
};

// Entry Types (what affects dealer accounts)
export const ENTRY_TYPES = {
    // Gold movements
    GOLD_GIVEN: 'GoldGiven',       // We gave gold to party
    GOLD_TAKEN: 'GoldTaken',       // We took gold from party
    // Silver movements
    SILVER_GIVEN: 'SilverGiven',   // We gave silver to party
    SILVER_TAKEN: 'SilverTaken',   // We took silver from party
    // Cash movements
    CASH_RECEIVED: 'CashReceived', // Party paid us cash
    CASH_PAID: 'CashPaid',         // We paid party cash
    // Bills
    SALE_BILL: 'SaleBill',         // Sale to party
    PURCHASE_BILL: 'PurchaseBill', // Purchase from party
    // Job work
    JOB_GIVEN: 'JobGiven',         // Job work given out
    JOB_RECEIVED: 'JobReceived',   // Job work received back
    // Adjustments
    ADJUSTMENT: 'Adjustment'       // Manual adjustment with reason
};

// Bill Types
export const BILL_TYPES = {
    GOLD_SALE: 'GoldSale',
    GOLD_PURCHASE: 'GoldPurchase',
    SILVER_SALE: 'SilverSale',
    SILVER_PURCHASE: 'SilverPurchase',
    JOB_WORK: 'JobWork'
};

// Product Categories
export const PRODUCT_CATEGORIES = [
    'Ring',
    'Chain',
    'Bracelet',
    'Necklace',
    'Earrings',
    'Pendant',
    'Bangle',
    'Mangalsutra',
    'Anklet',
    'Nose Pin',
    'Coin',
    'Bar',
    'Other'
];

// User Roles
export const USER_ROLES = {
    OWNER: 'Owner',
    STAFF: 'Staff'
};

// Default rate base (per 10 grams for gold, per kg for silver)
export const RATE_UNITS = {
    GOLD: 10,    // Rate per 10 grams
    SILVER: 1000 // Rate per 1 kg
};

export default {
    METALS,
    CARATS,
    SILVER_PURITY,
    GST_RATES,
    DEALER_TYPES,
    ENTRY_TYPES,
    BILL_TYPES,
    PRODUCT_CATEGORIES,
    USER_ROLES,
    RATE_UNITS
};
