// Carat values and purity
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

// Metal types
export const METALS = {
    GOLD: 'Gold',
    SILVER: 'Silver'
};

// Dealer types
export const DEALER_TYPES = {
    DEALER: 'Dealer',
    CUSTOMER: 'Customer',
    JOB_WORKER: 'JobWorker'
};

// Entry types
export const ENTRY_TYPES = {
    GOLD_GIVEN: 'GoldGiven',
    GOLD_TAKEN: 'GoldTaken',
    SILVER_GIVEN: 'SilverGiven',
    SILVER_TAKEN: 'SilverTaken',
    CASH_RECEIVED: 'CashReceived',
    CASH_PAID: 'CashPaid',
    SALE_BILL: 'SaleBill',
    PURCHASE_BILL: 'PurchaseBill',
    JOB_GIVEN: 'JobGiven',
    JOB_RECEIVED: 'JobReceived',
    ADJUSTMENT: 'Adjustment'
};

// Entry type labels
export const ENTRY_TYPE_LABELS = {
    GoldGiven: 'Gold Given',
    GoldTaken: 'Gold Taken',
    SilverGiven: 'Silver Given',
    SilverTaken: 'Silver Taken',
    CashReceived: 'Cash Received',
    CashPaid: 'Cash Paid',
    SaleBill: 'Sale Bill',
    PurchaseBill: 'Purchase Bill',
    JobGiven: 'Job Given',
    JobReceived: 'Job Received',
    Adjustment: 'Adjustment'
};

// Product categories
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

// Rate units
export const RATE_UNITS = {
    GOLD: 10,    // per 10g
    SILVER: 1000 // per kg
};

// GST rates
export const GST_RATES = {
    GOLD: 3,
    SILVER: 3,
    MAKING: 5
};
