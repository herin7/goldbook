import { randomBytes } from 'crypto';

/**
 * Generate unique IDs and serial numbers
 */

// Counter for bill numbers (in production, this would be from DB)
let billCounter = 0;
let entryCounter = 0;

/**
 * Generate a unique bill number
 * Format: GB-YYYYMMDD-XXXX (e.g., GB-20241231-0001)
 */
export const generateBillNumber = async (prefix = 'GB') => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    billCounter++;
    const counter = String(billCounter).padStart(4, '0');
    return `${prefix}-${dateStr}-${counter}`;
};

/**
 * Generate a unique entry number
 * Format: ENT-YYYYMMDD-XXXX
 */
export const generateEntryNumber = async () => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    entryCounter++;
    const counter = String(entryCounter).padStart(4, '0');
    return `ENT-${dateStr}-${counter}`;
};

/**
 * Generate a unique product serial number
 * Format: PRD-XXXXXX
 */
export const generateProductSerial = () => {
    const hex = randomBytes(3).toString('hex').toUpperCase();
    return `PRD-${hex}`;
};

/**
 * Generate a random alphanumeric string
 */
export const generateRandomString = (length = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    const bytes = randomBytes(length);
    for (let i = 0; i < length; i++) {
        result += chars[bytes[i] % chars.length];
    }
    return result;
};

/**
 * Reset counters (for testing or new day)
 */
export const resetCounters = () => {
    billCounter = 0;
    entryCounter = 0;
};

/**
 * Set counters from DB values
 */
export const setCounters = (bills, entries) => {
    billCounter = bills;
    entryCounter = entries;
};

export default {
    generateBillNumber,
    generateEntryNumber,
    generateProductSerial,
    generateRandomString,
    resetCounters,
    setCounters
};
