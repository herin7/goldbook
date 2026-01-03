import decimal from '../utils/decimal.js';
import { CARATS, SILVER_PURITY, GST_RATES, RATE_UNITS } from '../config/constants.js';

/**
 * Calculation service for gold & silver weight and value calculations
 * All calculations use decimal.js for precision
 */
const calculationService = {
    /**
     * Get purity percentage from carat
     * @param {string} carat - Carat value (e.g., '22K', '18K')
     * @returns {number} Purity percentage
     */
    getPurityFromCarat(carat) {
        if (CARATS[carat]) {
            return CARATS[carat].purity;
        }
        // Default to 22K if not found
        return CARATS['22K'].purity;
    },

    /**
     * Calculate fine weight from gross/net weight and purity
     * Fine Weight = Net Weight × (Purity / 100)
     * @param {number} netWeight - Net weight in grams
     * @param {string|number} caratOrPurity - Carat string or purity percentage
     * @returns {number} Fine weight in grams (rounded to 3 decimals)
     */
    calculateFineWeight(netWeight, caratOrPurity) {
        let purity;

        if (typeof caratOrPurity === 'string' && CARATS[caratOrPurity]) {
            purity = CARATS[caratOrPurity].purity;
        } else {
            purity = parseFloat(caratOrPurity) || CARATS['22K'].purity;
        }

        const result = decimal.multiply(
            decimal.from(netWeight),
            decimal.divide(purity, 100)
        );

        return decimal.toNumber(decimal.round(result, 3));
    },

    /**
     * Calculate fine weight for silver
     * @param {number} netWeight - Net weight in grams
     * @param {number} purity - Purity percentage (default 99.9)
     * @returns {number} Fine weight in grams
     */
    calculateSilverFineWeight(netWeight, purity = SILVER_PURITY) {
        const result = decimal.multiply(
            decimal.from(netWeight),
            decimal.divide(purity, 100)
        );
        return decimal.toNumber(decimal.round(result, 3));
    },

    /**
     * Calculate metal value from fine weight and rate
     * Metal Value = Fine Weight × (Rate / Rate Unit)
     * For Gold: Rate is per 10 grams
     * For Silver: Rate is per kg (1000 grams)
     * @param {number} fineWeight - Fine weight in grams
     * @param {number} rate - Current metal rate
     * @param {string} metal - 'Gold' or 'Silver'
     * @returns {number} Metal value in INR
     */
    calculateMetalValue(fineWeight, rate, metal = 'Gold') {
        const rateUnit = metal === 'Gold' ? RATE_UNITS.GOLD : RATE_UNITS.SILVER;

        // Rate per gram = Rate / Rate Unit
        const ratePerGram = decimal.divide(rate, rateUnit);

        // Metal value = Fine Weight × Rate per gram
        const value = decimal.multiply(fineWeight, ratePerGram);

        return decimal.toNumber(decimal.round(value, 2));
    },

    /**
     * Calculate labour charges
     * @param {number} weight - Weight for calculation (net or gross)
     * @param {number} labourRate - Rate (per gram or fixed)
     * @param {string} type - 'PerGram', 'PerPiece', 'Fixed', 'Percentage'
     * @param {number} pieces - Number of pieces (for PerPiece)
     * @param {number} metalValue - Metal value (for Percentage)
     * @returns {number} Labour amount
     */
    calculateLabour(weight, labourRate, type = 'PerGram', pieces = 1, metalValue = 0) {
        let amount;

        switch (type) {
            case 'PerGram':
                amount = decimal.multiply(weight, labourRate);
                break;
            case 'PerPiece':
                amount = decimal.multiply(pieces, labourRate);
                break;
            case 'Fixed':
                amount = decimal.from(labourRate);
                break;
            case 'Percentage':
                amount = decimal.multiply(metalValue, decimal.divide(labourRate, 100));
                break;
            default:
                amount = decimal.multiply(weight, labourRate);
        }

        return decimal.toNumber(decimal.round(amount, 2));
    },

    /**
     * Calculate GST
     * @param {number} taxableAmount - Amount on which GST is calculated
     * @param {string} gstType - 'CGST+SGST' (intra-state) or 'IGST' (inter-state)
     * @param {string} itemType - 'metal' or 'making' (different rates)
     * @returns {object} GST details
     */
    calculateGST(taxableAmount, gstType = 'CGST+SGST', itemType = 'metal') {
        const rate = itemType === 'making' ? GST_RATES.MAKING : GST_RATES.GOLD;

        let cgstPercent = 0, sgstPercent = 0, igstPercent = 0;
        let cgstAmount = 0, sgstAmount = 0, igstAmount = 0;

        if (gstType === 'IGST') {
            igstPercent = rate;
            igstAmount = decimal.toNumber(
                decimal.round(decimal.multiply(taxableAmount, decimal.divide(rate, 100)), 2)
            );
        } else {
            // CGST + SGST (each is half of total rate)
            cgstPercent = rate / 2;
            sgstPercent = rate / 2;
            cgstAmount = decimal.toNumber(
                decimal.round(decimal.multiply(taxableAmount, decimal.divide(cgstPercent, 100)), 2)
            );
            sgstAmount = decimal.toNumber(
                decimal.round(decimal.multiply(taxableAmount, decimal.divide(sgstPercent, 100)), 2)
            );
        }

        const totalGst = decimal.toNumber(
            decimal.add(cgstAmount, sgstAmount, igstAmount)
        );

        return {
            cgstPercent,
            cgstAmount,
            sgstPercent,
            sgstAmount,
            igstPercent,
            igstAmount,
            totalGst
        };
    },

    /**
     * Calculate complete item values
     * @param {object} item - Item details
     * @param {number} metalRate - Current metal rate
     * @param {string} metal - 'Gold' or 'Silver'
     * @returns {object} Calculated item values
     */
    calculateItemValues(item, metalRate, metal = 'Gold') {
        const netWeight = parseFloat(item.netWeight) || parseFloat(item.grossWeight) || 0;
        const pieces = parseInt(item.pieces) || 1;

        // Calculate fine weight
        let fineWeight;
        if (metal === 'Gold') {
            fineWeight = this.calculateFineWeight(netWeight, item.carat || '22K');
        } else {
            fineWeight = this.calculateSilverFineWeight(netWeight, item.purity || SILVER_PURITY);
        }

        // Calculate metal value
        const metalValue = this.calculateMetalValue(fineWeight, metalRate, metal);

        // Calculate labour
        const labourAmount = this.calculateLabour(
            netWeight,
            parseFloat(item.labourRate) || 0,
            item.labourRateType || 'PerGram',
            pieces,
            metalValue
        );

        // Total for item
        const totalAmount = decimal.toNumber(decimal.add(metalValue, labourAmount));

        return {
            fineWeight,
            metalValue,
            labourAmount,
            totalAmount,
            purity: metal === 'Gold'
                ? this.getPurityFromCarat(item.carat || '22K')
                : (item.purity || SILVER_PURITY)
        };
    },

    /**
     * Calculate entry totals
     * @param {array} items - Array of items with calculated values
     * @param {object} options - Calculation options (includeGst, gstType)
     * @returns {object} Entry totals
     */
    calculateEntryTotals(items, options = {}) {
        const { includeGst = false, gstType = 'CGST+SGST' } = options;

        let totalGrossWeight = 0;
        let totalNetWeight = 0;
        let totalFineWeight = 0;
        let totalMetalValue = 0;
        let totalLabourAmount = 0;

        items.forEach(item => {
            totalGrossWeight = decimal.toNumber(decimal.add(totalGrossWeight, item.grossWeight || 0));
            totalNetWeight = decimal.toNumber(decimal.add(totalNetWeight, item.netWeight || 0));
            totalFineWeight = decimal.toNumber(decimal.add(totalFineWeight, item.fineWeight || 0));
            totalMetalValue = decimal.toNumber(decimal.add(totalMetalValue, item.metalValue || 0));
            totalLabourAmount = decimal.toNumber(decimal.add(totalLabourAmount, item.labourAmount || 0));
        });

        const subTotal = decimal.toNumber(decimal.add(totalMetalValue, totalLabourAmount));

        // Calculate GST if needed
        let gstDetails = {
            cgstPercent: 0,
            cgstAmount: 0,
            sgstPercent: 0,
            sgstAmount: 0,
            igstPercent: 0,
            igstAmount: 0,
            totalGst: 0
        };

        if (includeGst) {
            // GST on metal value at 3%
            const metalGst = this.calculateGST(totalMetalValue, gstType, 'metal');
            // GST on making charges at 5%
            const makingGst = this.calculateGST(totalLabourAmount, gstType, 'making');

            gstDetails = {
                cgstPercent: metalGst.cgstPercent + makingGst.cgstPercent,
                cgstAmount: decimal.toNumber(decimal.add(metalGst.cgstAmount, makingGst.cgstAmount)),
                sgstPercent: metalGst.sgstPercent + makingGst.sgstPercent,
                sgstAmount: decimal.toNumber(decimal.add(metalGst.sgstAmount, makingGst.sgstAmount)),
                igstPercent: metalGst.igstPercent + makingGst.igstPercent,
                igstAmount: decimal.toNumber(decimal.add(metalGst.igstAmount, makingGst.igstAmount)),
                totalGst: decimal.toNumber(decimal.add(metalGst.totalGst, makingGst.totalGst))
            };
        }

        const grandTotal = decimal.toNumber(decimal.add(subTotal, gstDetails.totalGst));

        return {
            totalGrossWeight: decimal.toNumber(decimal.round(totalGrossWeight, 3)),
            totalNetWeight: decimal.toNumber(decimal.round(totalNetWeight, 3)),
            totalFineWeight: decimal.toNumber(decimal.round(totalFineWeight, 3)),
            totalMetalValue: decimal.toNumber(decimal.round(totalMetalValue, 2)),
            totalLabourAmount: decimal.toNumber(decimal.round(totalLabourAmount, 2)),
            subTotal: decimal.toNumber(decimal.round(subTotal, 2)),
            gstDetails,
            grandTotal: decimal.toNumber(decimal.round(grandTotal, 2))
        };
    },

    /**
     * Convert fine weight to equivalent value at current rate
     */
    fineWeightToValue(fineWeight, rate, metal = 'Gold') {
        return this.calculateMetalValue(fineWeight, rate, metal);
    },

    /**
     * Convert value to equivalent fine weight at current rate
     */
    valueToFineWeight(value, rate, metal = 'Gold') {
        const rateUnit = metal === 'Gold' ? RATE_UNITS.GOLD : RATE_UNITS.SILVER;
        const ratePerGram = decimal.divide(rate, rateUnit);
        const weight = decimal.divide(value, ratePerGram);
        return decimal.toNumber(decimal.round(weight, 3));
    }
};

export default calculationService;
