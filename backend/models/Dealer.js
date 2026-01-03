import mongoose from 'mongoose';
import { DEALER_TYPES } from '../config/constants.js';

const dealerSchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Dealer/Party name is required'],
        trim: true,
        maxlength: [200, 'Name cannot exceed 200 characters']
    },
    type: {
        type: String,
        enum: Object.values(DEALER_TYPES),
        default: DEALER_TYPES.DEALER
    },
    // Contact Information
    phone: {
        type: String,
        trim: true,
        match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number']
    },
    altPhone: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    // Address
    address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        pincode: { type: String, trim: true }
    },
    // GST Information
    gstin: {
        type: String,
        trim: true,
        uppercase: true,
        match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Please enter a valid GST number'],
        sparse: true
    },
    // PAN Number
    pan: {
        type: String,
        trim: true,
        uppercase: true,
        match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Please enter a valid PAN number']
    },

    // ====== INDEPENDENT ACCOUNT BALANCES ======
    // These are the running balances for this dealer's account
    balances: {
        // Fine gold balance (in grams)
        // Positive = We owe them gold (they gave us gold)
        // Negative = They owe us gold (we gave them gold)
        fineGold: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        // Fine silver balance (in grams)
        fineSilver: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        // Cash balance (in INR)
        // Positive = They owe us cash
        // Negative = We owe them cash
        cash: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        }
    },

    // Opening balances (set at the time of creation/migration)
    openingBalances: {
        fineGold: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        fineSilver: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        cash: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        asOfDate: {
            type: Date,
            default: Date.now
        }
    },

    // Credit limit (optional)
    creditLimit: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },

    notes: {
        type: String,
        maxlength: 1000
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Indexes for better query performance
dealerSchema.index({ shop: 1, name: 1 });
dealerSchema.index({ shop: 1, type: 1 });
dealerSchema.index({ shop: 1, isActive: 1 });

// Virtual: Full address
dealerSchema.virtual('fullAddress').get(function () {
    const addr = this.address;
    if (!addr) return '';
    return [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ');
});

// Virtual: Has outstanding balance
dealerSchema.virtual('hasOutstanding').get(function () {
    return this.balances.fineGold !== 0 ||
        this.balances.fineSilver !== 0 ||
        this.balances.cash !== 0;
});

// Method to update balance (called from Entry creation)
dealerSchema.methods.updateBalance = async function (fineGoldChange, fineSilverChange, cashChange) {
    // Use Decimal128 for precise arithmetic
    const Decimal128 = mongoose.Schema.Types.Decimal128;

    this.balances.fineGold = parseFloat(this.balances.fineGold) + parseFloat(fineGoldChange || 0);
    this.balances.fineSilver = parseFloat(this.balances.fineSilver) + parseFloat(fineSilverChange || 0);
    this.balances.cash = parseFloat(this.balances.cash) + parseFloat(cashChange || 0);

    return this.save();
};

const Dealer = mongoose.model('Dealer', dealerSchema);

export default Dealer;
