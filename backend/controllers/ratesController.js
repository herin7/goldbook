import MetalRate from '../models/MetalRate.js';

/**
 * @desc    Get today's metal rates
 * @route   GET /api/rates
 * @access  Private
 */
export const getTodayRates = async (req, res) => {
    try {
        const rate = await MetalRate.getTodayRate(req.shopId);

        if (!rate) {
            return res.json({
                success: true,
                data: null,
                message: 'No rates set yet. Please set today\'s rates.'
            });
        }

        res.json({
            success: true,
            data: rate
        });
    } catch (error) {
        console.error('Get rates error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get metal rates'
        });
    }
};

/**
 * @desc    Set today's metal rates
 * @route   POST /api/rates
 * @access  Private
 */
export const setRates = async (req, res) => {
    try {
        const { goldRate24K, silverRate, notes } = req.body;

        if (!goldRate24K || !silverRate) {
            return res.status(400).json({
                success: false,
                message: 'Both gold and silver rates are required'
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check if rate exists for today
        let rate = await MetalRate.findOne({
            shop: req.shopId,
            date: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        if (rate) {
            // Update existing rate
            rate.goldRate24K = goldRate24K;
            rate.silverRate = silverRate;
            rate.notes = notes;
            rate.createdBy = req.user._id;
            await rate.save();
        } else {
            // Create new rate
            rate = await MetalRate.create({
                shop: req.shopId,
                date: today,
                goldRate24K,
                silverRate,
                isManualOverride: true,
                source: 'Manual',
                notes,
                createdBy: req.user._id
            });
        }

        res.status(201).json({
            success: true,
            message: 'Rates updated successfully',
            data: rate
        });
    } catch (error) {
        console.error('Set rates error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to set rates'
        });
    }
};

/**
 * @desc    Get rate history
 * @route   GET /api/rates/history
 * @access  Private
 */
export const getRateHistory = async (req, res) => {
    try {
        const { days = 30, startDate, endDate } = req.query;

        let query = { shop: req.shopId };

        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        } else {
            // Last N days
            const fromDate = new Date();
            fromDate.setDate(fromDate.getDate() - parseInt(days));
            query.date = { $gte: fromDate };
        }

        const rates = await MetalRate.find(query)
            .sort({ date: -1 })
            .limit(100);

        res.json({
            success: true,
            count: rates.length,
            data: rates
        });
    } catch (error) {
        console.error('Get rate history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get rate history'
        });
    }
};

/**
 * @desc    Get rate for a specific date
 * @route   GET /api/rates/date/:date
 * @access  Private
 */
export const getRateForDate = async (req, res) => {
    try {
        const { date } = req.params;

        const rate = await MetalRate.getRateForDate(req.shopId, date);

        if (!rate) {
            return res.status(404).json({
                success: false,
                message: 'No rate found for this date'
            });
        }

        res.json({
            success: true,
            data: rate
        });
    } catch (error) {
        console.error('Get rate for date error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get rate'
        });
    }
};

export default { getTodayRates, setRates, getRateHistory, getRateForDate };
