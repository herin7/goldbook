import Dealer from '../models/Dealer.js';
import Entry from '../models/Entry.js';
import Inventory from '../models/Inventory.js';
import MetalRate from '../models/MetalRate.js';
import { METALS, ENTRY_TYPES } from '../config/constants.js';
import decimal from '../utils/decimal.js';

/**
 * @desc    Get dashboard summary
 * @route   GET /api/reports/dashboard
 * @access  Private
 */
export const getDashboard = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get today's rate
        const todayRate = await MetalRate.getTodayRate(req.shopId);

        // Get inventory
        const [goldInventory, silverInventory] = await Promise.all([
            Inventory.getOrCreate(req.shopId, METALS.GOLD),
            Inventory.getOrCreate(req.shopId, METALS.SILVER)
        ]);

        // Get dealer stats
        const dealerStats = await Dealer.aggregate([
            { $match: { shop: req.shopId, isActive: true } },
            {
                $group: {
                    _id: null,
                    count: { $sum: 1 },
                    totalFineGold: { $sum: { $toDouble: '$balances.fineGold' } },
                    totalFineSilver: { $sum: { $toDouble: '$balances.fineSilver' } },
                    totalCash: { $sum: { $toDouble: '$balances.cash' } }
                }
            }
        ]);

        // Get today's entries count
        const todayEntriesCount = await Entry.countDocuments({
            shop: req.shopId,
            date: { $gte: today },
            isDeleted: { $ne: true }
        });

        // Get recent entries
        const recentEntries = await Entry.find({
            shop: req.shopId,
            isDeleted: { $ne: true }
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('dealer', 'name');

        res.json({
            success: true,
            data: {
                rates: todayRate,
                inventory: {
                    gold: goldInventory,
                    silver: silverInventory
                },
                dealerStats: dealerStats[0] || {
                    count: 0,
                    totalFineGold: 0,
                    totalFineSilver: 0,
                    totalCash: 0
                },
                todayEntriesCount,
                recentEntries
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get dashboard data'
        });
    }
};

/**
 * @desc    Get outstanding balances report
 * @route   GET /api/reports/outstanding
 * @access  Private
 */
export const getOutstandingReport = async (req, res) => {
    try {
        const { type, balanceType } = req.query;

        let query = { shop: req.shopId, isActive: true };
        if (type) query.type = type;

        const dealers = await Dealer.find(query).sort({ name: 1 });

        // Filter by balance type if specified
        let filteredDealers = dealers;
        if (balanceType) {
            filteredDealers = dealers.filter(d => {
                switch (balanceType) {
                    case 'gold':
                        return d.balances.fineGold !== 0;
                    case 'silver':
                        return d.balances.fineSilver !== 0;
                    case 'cash':
                        return d.balances.cash !== 0;
                    default:
                        return d.hasOutstanding;
                }
            });
        } else {
            filteredDealers = dealers.filter(d => d.hasOutstanding);
        }

        // Calculate totals
        const totals = filteredDealers.reduce((acc, d) => ({
            fineGold: decimal.toNumber(decimal.add(acc.fineGold, d.balances.fineGold)),
            fineSilver: decimal.toNumber(decimal.add(acc.fineSilver, d.balances.fineSilver)),
            cash: decimal.toNumber(decimal.add(acc.cash, d.balances.cash))
        }), { fineGold: 0, fineSilver: 0, cash: 0 });

        res.json({
            success: true,
            count: filteredDealers.length,
            totals,
            data: filteredDealers.map(d => ({
                id: d._id,
                name: d.name,
                type: d.type,
                phone: d.phone,
                balances: d.balances
            }))
        });
    } catch (error) {
        console.error('Outstanding report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get outstanding report'
        });
    }
};

/**
 * @desc    Get daily summary report
 * @route   GET /api/reports/daily
 * @access  Private
 */
export const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;

        const targetDate = date ? new Date(date) : new Date();
        targetDate.setHours(0, 0, 0, 0);
        const endDate = new Date(targetDate);
        endDate.setHours(23, 59, 59, 999);

        // Get rate for the day
        const rate = await MetalRate.getRateForDate(req.shopId, targetDate);

        // Get entries for the day
        const entries = await Entry.find({
            shop: req.shopId,
            date: { $gte: targetDate, $lte: endDate },
            isDeleted: { $ne: true }
        }).populate('dealer', 'name');

        // Summarize by type
        const summary = {};
        Object.values(ENTRY_TYPES).forEach(type => {
            summary[type] = {
                count: 0,
                fineGoldChange: 0,
                fineSilverChange: 0,
                cashChange: 0
            };
        });

        entries.forEach(entry => {
            if (summary[entry.type]) {
                summary[entry.type].count++;
                summary[entry.type].fineGoldChange = decimal.toNumber(
                    decimal.add(summary[entry.type].fineGoldChange, entry.fineGoldChange)
                );
                summary[entry.type].fineSilverChange = decimal.toNumber(
                    decimal.add(summary[entry.type].fineSilverChange, entry.fineSilverChange)
                );
                summary[entry.type].cashChange = decimal.toNumber(
                    decimal.add(summary[entry.type].cashChange, entry.cashChange)
                );
            }
        });

        res.json({
            success: true,
            data: {
                date: targetDate,
                rate,
                entriesCount: entries.length,
                summary,
                entries
            }
        });
    } catch (error) {
        console.error('Daily report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get daily report'
        });
    }
};

/**
 * @desc    Get stock report
 * @route   GET /api/reports/stock
 * @access  Private
 */
export const getStockReport = async (req, res) => {
    try {
        // Get shop inventory
        const [goldInventory, silverInventory] = await Promise.all([
            Inventory.getOrCreate(req.shopId, METALS.GOLD),
            Inventory.getOrCreate(req.shopId, METALS.SILVER)
        ]);

        // Get total dealer balances (what we owe to dealers)
        const dealerTotals = await Dealer.aggregate([
            { $match: { shop: req.shopId } },
            {
                $group: {
                    _id: null,
                    totalFineGold: { $sum: { $toDouble: '$balances.fineGold' } },
                    totalFineSilver: { $sum: { $toDouble: '$balances.fineSilver' } },
                    totalCash: { $sum: { $toDouble: '$balances.cash' } }
                }
            }
        ]);

        const totals = dealerTotals[0] || {
            totalFineGold: 0,
            totalFineSilver: 0,
            totalCash: 0
        };

        res.json({
            success: true,
            data: {
                shopStock: {
                    gold: goldInventory,
                    silver: silverInventory
                },
                dealerBalances: totals,
                netPosition: {
                    gold: decimal.toNumber(
                        decimal.subtract(goldInventory.fineWeight, totals.totalFineGold)
                    ),
                    silver: decimal.toNumber(
                        decimal.subtract(silverInventory.fineWeight, totals.totalFineSilver)
                    ),
                    cash: totals.totalCash
                }
            }
        });
    } catch (error) {
        console.error('Stock report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get stock report'
        });
    }
};

export default { getDashboard, getOutstandingReport, getDailyReport, getStockReport };
