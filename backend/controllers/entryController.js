import Entry from '../models/Entry.js';
import Dealer from '../models/Dealer.js';
import MetalRate from '../models/MetalRate.js';
import calculationService from '../services/calculationService.js';
import { generateEntryNumber } from '../utils/generators.js';
import { ENTRY_TYPES, METALS } from '../config/constants.js';
import decimal from '../utils/decimal.js';

/**
 * @desc    Get all entries
 * @route   GET /api/entries
 * @access  Private
 */
export const getEntries = async (req, res) => {
    try {
        const {
            dealer,
            type,
            startDate,
            endDate,
            isFinalized,
            page = 1,
            limit = 50
        } = req.query;

        let query = {
            shop: req.shopId,
            isDeleted: { $ne: true }
        };

        if (dealer) query.dealer = dealer;
        if (type) query.type = type;
        if (isFinalized !== undefined) query.isFinalized = isFinalized === 'true';

        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [entries, total] = await Promise.all([
            Entry.find(query)
                .sort({ date: -1, createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .populate('dealer', 'name type phone')
                .populate('createdBy', 'name'),
            Entry.countDocuments(query)
        ]);

        res.json({
            success: true,
            count: entries.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: entries
        });
    } catch (error) {
        console.error('Get entries error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get entries'
        });
    }
};

/**
 * @desc    Get single entry
 * @route   GET /api/entries/:id
 * @access  Private
 */
export const getEntry = async (req, res) => {
    try {
        const entry = await Entry.findOne({
            _id: req.params.id,
            shop: req.shopId
        })
            .populate('dealer')
            .populate('createdBy', 'name')
            .populate('items.product');

        if (!entry) {
            return res.status(404).json({
                success: false,
                message: 'Entry not found'
            });
        }

        res.json({
            success: true,
            data: entry
        });
    } catch (error) {
        console.error('Get entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get entry'
        });
    }
};

/**
 * @desc    Create entry
 * @route   POST /api/entries
 * @access  Private
 */
export const createEntry = async (req, res) => {
    try {
        const {
            dealer: dealerId,
            date,
            type,
            items,
            narration,
            adjustmentReason,
            includeGst = false,
            gstType = 'CGST+SGST'
        } = req.body;

        // Validate dealer
        const dealer = await Dealer.findOne({
            _id: dealerId,
            shop: req.shopId
        });

        if (!dealer) {
            return res.status(404).json({
                success: false,
                message: 'Dealer not found'
            });
        }

        // Get current metal rate
        const entryDate = date ? new Date(date) : new Date();
        const metalRate = await MetalRate.getRateForDate(req.shopId, entryDate);

        if (!metalRate) {
            return res.status(400).json({
                success: false,
                message: 'Please set metal rates before creating entries'
            });
        }

        // Process items - calculate fine weight and values
        const processedItems = items.map((item, index) => {
            const metal = item.metal || METALS.GOLD;
            const rate = metal === METALS.GOLD ? metalRate.goldRate24K : metalRate.silverRate;

            const calculated = calculationService.calculateItemValues(item, rate, metal);

            return {
                ...item,
                sno: index + 1,
                metal,
                fineWeight: calculated.fineWeight,
                purity: calculated.purity,
                metalValue: calculated.metalValue,
                labourAmount: calculated.labourAmount,
                totalAmount: calculated.totalAmount
            };
        });

        // Calculate totals
        const totals = calculationService.calculateEntryTotals(processedItems, {
            includeGst,
            gstType
        });

        // Determine balance changes based on entry type
        let fineGoldChange = 0;
        let fineSilverChange = 0;
        let cashChange = 0;

        // Sum up fine weights by metal
        const goldItems = processedItems.filter(i => i.metal === METALS.GOLD);
        const silverItems = processedItems.filter(i => i.metal === METALS.SILVER);

        const totalGoldFineWeight = goldItems.reduce((sum, i) => sum + (i.fineWeight || 0), 0);
        const totalSilverFineWeight = silverItems.reduce((sum, i) => sum + (i.fineWeight || 0), 0);

        switch (type) {
            case ENTRY_TYPES.GOLD_GIVEN:
                fineGoldChange = -totalGoldFineWeight; // We gave, so negative (they owe us)
                break;
            case ENTRY_TYPES.GOLD_TAKEN:
                fineGoldChange = totalGoldFineWeight; // We took, so positive (we owe them)
                break;
            case ENTRY_TYPES.SILVER_GIVEN:
                fineSilverChange = -totalSilverFineWeight;
                break;
            case ENTRY_TYPES.SILVER_TAKEN:
                fineSilverChange = totalSilverFineWeight;
                break;
            case ENTRY_TYPES.CASH_RECEIVED:
                cashChange = -totals.grandTotal; // They paid, so decrease their debt
                break;
            case ENTRY_TYPES.CASH_PAID:
                cashChange = totals.grandTotal; // We paid, so increase their balance
                break;
            case ENTRY_TYPES.SALE_BILL:
                // Sale: we gave items, they owe us cash
                fineGoldChange = -totalGoldFineWeight;
                fineSilverChange = -totalSilverFineWeight;
                cashChange = totals.grandTotal;
                break;
            case ENTRY_TYPES.PURCHASE_BILL:
                // Purchase: they gave items, we owe them cash
                fineGoldChange = totalGoldFineWeight;
                fineSilverChange = totalSilverFineWeight;
                cashChange = -totals.grandTotal;
                break;
            case ENTRY_TYPES.JOB_GIVEN:
                fineGoldChange = -totalGoldFineWeight;
                fineSilverChange = -totalSilverFineWeight;
                break;
            case ENTRY_TYPES.JOB_RECEIVED:
                fineGoldChange = totalGoldFineWeight;
                fineSilverChange = totalSilverFineWeight;
                break;
            case ENTRY_TYPES.ADJUSTMENT:
                // For adjustments, use values from request
                fineGoldChange = req.body.fineGoldChange || 0;
                fineSilverChange = req.body.fineSilverChange || 0;
                cashChange = req.body.cashChange || 0;
                break;
        }

        // Generate entry number
        const entryNumber = await generateEntryNumber();

        // Create entry
        const entry = await Entry.create({
            shop: req.shopId,
            entryNumber,
            dealer: dealer._id,
            date: entryDate,
            type,
            items: processedItems,
            metalRateUsed: {
                goldRate: metalRate.goldRate24K,
                silverRate: metalRate.silverRate,
                rateId: metalRate._id
            },
            fineGoldChange,
            fineSilverChange,
            cashChange,
            totalGrossWeight: totals.totalGrossWeight,
            totalFineWeight: totals.totalFineWeight,
            totalLabourAmount: totals.totalLabourAmount,
            totalMetalValue: totals.totalMetalValue,
            gstDetails: totals.gstDetails,
            grandTotal: totals.grandTotal,
            narration,
            adjustmentReason,
            createdBy: req.user._id,
            isFinalized: false
        });

        await entry.populate('dealer', 'name type phone');

        res.status(201).json({
            success: true,
            message: 'Entry created successfully',
            data: entry
        });
    } catch (error) {
        console.error('Create entry error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create entry'
        });
    }
};

/**
 * @desc    Finalize entry (applies to dealer balance)
 * @route   POST /api/entries/:id/finalize
 * @access  Private
 */
export const finalizeEntry = async (req, res) => {
    try {
        const entry = await Entry.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!entry) {
            return res.status(404).json({
                success: false,
                message: 'Entry not found'
            });
        }

        if (entry.isFinalized) {
            return res.status(400).json({
                success: false,
                message: 'Entry is already finalized'
            });
        }

        // Get dealer and update balance
        const dealer = await Dealer.findById(entry.dealer);

        if (!dealer) {
            return res.status(404).json({
                success: false,
                message: 'Dealer not found'
            });
        }

        // Update dealer balance
        dealer.balances.fineGold = decimal.toNumber(
            decimal.add(dealer.balances.fineGold, entry.fineGoldChange)
        );
        dealer.balances.fineSilver = decimal.toNumber(
            decimal.add(dealer.balances.fineSilver, entry.fineSilverChange)
        );
        dealer.balances.cash = decimal.toNumber(
            decimal.add(dealer.balances.cash, entry.cashChange)
        );

        await dealer.save();

        // Finalize entry
        entry.isFinalized = true;
        entry.finalizedAt = new Date();
        await entry.save();

        await entry.populate('dealer', 'name type phone balances');

        res.json({
            success: true,
            message: 'Entry finalized successfully',
            data: entry
        });
    } catch (error) {
        console.error('Finalize entry error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to finalize entry'
        });
    }
};

/**
 * @desc    Delete entry (soft delete - only if not finalized)
 * @route   DELETE /api/entries/:id
 * @access  Private
 */
export const deleteEntry = async (req, res) => {
    try {
        const { reason } = req.body;

        const entry = await Entry.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!entry) {
            return res.status(404).json({
                success: false,
                message: 'Entry not found'
            });
        }

        if (entry.isFinalized) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete a finalized entry. Create a reverse entry instead.'
            });
        }

        entry.isDeleted = true;
        entry.deletedAt = new Date();
        entry.deleteReason = reason || 'Deleted by user';
        await entry.save();

        res.json({
            success: true,
            message: 'Entry deleted successfully'
        });
    } catch (error) {
        console.error('Delete entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete entry'
        });
    }
};

export default { getEntries, getEntry, createEntry, finalizeEntry, deleteEntry };
