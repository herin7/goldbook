import Decimal from 'decimal.js';

// Configure Decimal.js for financial accuracy
Decimal.set({
    precision: 20,
    rounding: Decimal.ROUND_HALF_UP
});

/**
 * Safe decimal arithmetic to avoid floating-point errors
 */
export const decimal = {
    /**
     * Create a new Decimal from a value
     */
    from(value) {
        if (value === null || value === undefined) return new Decimal(0);
        if (value instanceof Decimal) return value;
        if (typeof value === 'object' && value.$numberDecimal) {
            return new Decimal(value.$numberDecimal);
        }
        return new Decimal(value);
    },

    /**
     * Add two or more numbers
     */
    add(...numbers) {
        return numbers.reduce((sum, n) => sum.plus(this.from(n)), new Decimal(0));
    },

    /**
     * Subtract b from a
     */
    subtract(a, b) {
        return this.from(a).minus(this.from(b));
    },

    /**
     * Multiply two numbers
     */
    multiply(a, b) {
        return this.from(a).times(this.from(b));
    },

    /**
     * Divide a by b
     */
    divide(a, b) {
        const divisor = this.from(b);
        if (divisor.isZero()) {
            throw new Error('Division by zero');
        }
        return this.from(a).dividedBy(divisor);
    },

    /**
     * Round to specified decimal places
     */
    round(value, places = 3) {
        return this.from(value).toDecimalPlaces(places, Decimal.ROUND_HALF_UP);
    },

    /**
     * Convert to number (use with caution - only for display)
     */
    toNumber(value) {
        return this.from(value).toNumber();
    },

    /**
     * Convert to string
     */
    toString(value, places = 3) {
        return this.round(value, places).toFixed(places);
    },

    /**
     * Compare two values: returns -1, 0, or 1
     */
    compare(a, b) {
        return this.from(a).comparedTo(this.from(b));
    },

    /**
     * Check if value is zero
     */
    isZero(value) {
        return this.from(value).isZero();
    },

    /**
     * Check if value is positive
     */
    isPositive(value) {
        return this.from(value).isPositive();
    },

    /**
     * Check if value is negative
     */
    isNegative(value) {
        return this.from(value).isNegative();
    },

    /**
     * Get absolute value
     */
    abs(value) {
        return this.from(value).abs();
    },

    /**
     * Negate a value
     */
    negate(value) {
        return this.from(value).negated();
    }
};

export default decimal;
