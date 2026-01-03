import mongoose from 'mongoose';
import { BILL_TYPES, METALS, CARATS } from '../config/constants.js';

// Bill item schema (similar to entry items but for formal billing)
const billItemSchema = new mongoose.Schema({
    sno: {
        type: Number
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    },
    productName: {
        type: String,
        trim: true
    },
    hsnCode: {
        type: String,
        default: '7113'
    },
    description: {
        type: String,
        trim: true
    },
    metal: {
        type: String,
        enum: Object.values(METALS)
    },
    pieces: {
        type: Number,
        default: 1
    },
    grossWeight: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    netWeight: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    carat: {
        type: String,
        enum: Object.keys(CARATS)
    },
    purity: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    fineWeight: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    rate: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    metalValue: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    labourRate: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    labourAmount: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    totalAmount: {
        type: mongoose.Schema.Types.Decimal128,
        get: v => v ? parseFloat(v.toString()) : 0
    }
}, {
    _id: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

const billSchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    // Auto-generated bill number
    billNumber: {
        type: String,
        required: true
    },
    billType: {
        type: String,
        enum: Object.values(BILL_TYPES),
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    // Dealer/Party
    dealer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Dealer',
        required: true
    },
    // Snapshot of dealer info at bill time
    dealerSnapshot: {
        name: String,
        address: String,
        gstin: String,
        phone: String
    },
    // Snapshot of shop info at bill time
    shopSnapshot: {
        name: String,
        address: String,
        gstNumber: String,
        phone: String
    },

    // Bill items
    items: [billItemSchema],

    // Metal rate used (locked)
    metalRate: {
        goldRate: {
            type: mongoose.Schema.Types.Decimal128,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        silverRate: {
            type: mongoose.Schema.Types.Decimal128,
            get: v => v ? parseFloat(v.toString()) : 0
        }
    },

    // Sub-totals
    subTotalMetalValue: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    subTotalLabour: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    subTotal: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },

    // GST Details
    gstDetails: {
        cgstPercent: { type: Number, default: 0 },
        cgstAmount: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        sgstPercent: { type: Number, default: 0 },
        sgstAmount: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        igstPercent: { type: Number, default: 0 },
        igstAmount: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        totalGst: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        }
    },

    // Grand total
    grandTotal: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },

    // Adjustments against balance
    adjustments: {
        // Cash adjustment (payment received/made)
        cashAdjust: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        // Gold adjustment (weight given against bill)
        goldAdjust: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        goldAdjustValue: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        // Silver adjustment
        silverAdjust: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        silverAdjustValue: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            get: v => v ? parseFloat(v.toString()) : 0
        }
    },

    // Net payable after adjustments
    netPayable: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },

    // Linked entry
    linkedEntry: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Entry'
    },

    // Notes
    notes: {
        type: String,
        maxlength: 500
    },
    termsAndConditions: {
        type: String,
        maxlength: 1000
    },

    // Bill status
    isLocked: {
        type: Boolean,
        default: false
    },
    lockedAt: {
        type: Date
    },

    // Cancelled
    isCancelled: {
        type: Boolean,
        default: false
    },
    cancelledAt: {
        type: Date
    },
    cancelReason: {
        type: String
    },

    // Created by
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Indexes
billSchema.index({ shop: 1, billNumber: 1 }, { unique: true });
billSchema.index({ shop: 1, dealer: 1, date: -1 });
billSchema.index({ shop: 1, billType: 1, date: -1 });
billSchema.index({ shop: 1, date: -1 });

const Bill = mongoose.model('Bill', billSchema);

export default Bill;
