import mongoose from 'mongoose';

const metalRateSchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    // Gold rate per 10 grams (24K base)
    goldRate24K: {
        type: mongoose.Schema.Types.Decimal128,
        required: true,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Silver rate per kg
    silverRate: {
        type: mongoose.Schema.Types.Decimal128,
        required: true,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Is this a manual override or fetched from API
    isManualOverride: {
        type: Boolean,
        default: true
    },
    // Source of the rate (API name or 'Manual')
    source: {
        type: String,
        default: 'Manual'
    },
    // Who set this rate
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    notes: {
        type: String,
        maxlength: 500
    }
}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Compound index for shop + date (one rate per day per shop)
metalRateSchema.index({ shop: 1, date: -1 });

// Unique constraint: one rate per shop per date
metalRateSchema.index({ shop: 1, date: 1 }, { unique: true });

// Static method to get today's rate
metalRateSchema.statics.getTodayRate = async function (shopId) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    let rate = await this.findOne({
        shop: shopId,
        date: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ createdAt: -1 });

    // If no rate for today, get the most recent rate
    if (!rate) {
        rate = await this.findOne({ shop: shopId })
            .sort({ date: -1 })
            .limit(1);
    }

    return rate;
};

// Static method to get rate for a specific date
metalRateSchema.statics.getRateForDate = async function (shopId, date) {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    let rate = await this.findOne({
        shop: shopId,
        date: { $gte: targetDate, $lte: endOfDay }
    });

    // If no rate for that date, get the most recent rate before that date
    if (!rate) {
        rate = await this.findOne({
            shop: shopId,
            date: { $lte: endOfDay }
        }).sort({ date: -1 });
    }

    return rate;
};

const MetalRate = mongoose.model('MetalRate', metalRateSchema);

export default MetalRate;
