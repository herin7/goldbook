import Decimal from 'decimal.js';
import { CARATS, RATE_UNITS } from './constants';

// Configure Decimal.js
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

/**
 * Safe decimal operations
 */
export const decimal = {
    from(value) {
        if (value === null || value === undefined) return new Decimal(0);
        if (value instanceof Decimal) return value;
        return new Decimal(value);
    },
    add(...nums) {
        return nums.reduce((sum, n) => sum.plus(this.from(n)), new Decimal(0));
    },
    subtract(a, b) {
        return this.from(a).minus(this.from(b));
    },
    multiply(a, b) {
        return this.from(a).times(this.from(b));
    },
    divide(a, b) {
        return this.from(a).dividedBy(this.from(b));
    },
    round(value, places = 3) {
        return this.from(value).toDecimalPlaces(places);
    },
    toNumber(value) {
        return this.from(value).toNumber();
    }
};

/**
 * Calculate fine weight from net weight and carat
 */
export const calculateFineWeight = (netWeight, carat = '22K') => {
    const purity = CARATS[carat]?.purity || 91.67;
    const result = decimal.multiply(netWeight, decimal.divide(purity, 100));
    return decimal.toNumber(decimal.round(result, 3));
};

/**
 * Calculate metal value
 */
export const calculateMetalValue = (fineWeight, rate, metal = 'Gold') => {
    const rateUnit = metal === 'Gold' ? RATE_UNITS.GOLD : RATE_UNITS.SILVER;
    const ratePerGram = decimal.divide(rate, rateUnit);
    const value = decimal.multiply(fineWeight, ratePerGram);
    return decimal.toNumber(decimal.round(value, 2));
};

/**
 * Calculate labour amount
 */
export const calculateLabour = (weight, rate, type = 'PerGram', pieces = 1) => {
    let amount;
    switch (type) {
        case 'PerPiece':
            amount = decimal.multiply(pieces, rate);
            break;
        case 'Fixed':
            amount = decimal.from(rate);
            break;
        default:
            amount = decimal.multiply(weight, rate);
    }
    return decimal.toNumber(decimal.round(amount, 2));
};

/**
 * Calculate complete item values
 */
export const calculateItemValues = (item, metalRate, metal = 'Gold') => {
    const netWeight = parseFloat(item.netWeight) || parseFloat(item.grossWeight) || 0;
    const pieces = parseInt(item.pieces) || 1;

    const fineWeight = metal === 'Gold'
        ? calculateFineWeight(netWeight, item.carat || '22K')
        : decimal.toNumber(decimal.multiply(netWeight, 0.999));

    const metalValue = calculateMetalValue(fineWeight, metalRate, metal);

    const labourAmount = calculateLabour(
        netWeight,
        parseFloat(item.labourRate) || 0,
        item.labourRateType || 'PerGram',
        pieces
    );

    const totalAmount = decimal.toNumber(decimal.add(metalValue, labourAmount));

    return { fineWeight, metalValue, labourAmount, totalAmount };
};
