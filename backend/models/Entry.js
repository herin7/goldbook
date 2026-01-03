import mongoose from 'mongoose';
import { ENTRY_TYPES, METALS, CARATS } from '../config/constants.js';

// Schema for individual items in an entry
const entryItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    },
    productName: {
        type: String,
        trim: true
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
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    netWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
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
    // Calculated fine weight
    fineWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Labour/Making charges
    labourRate: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    labourAmount: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Item-level metal value
    metalValue: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    // Total for this item
    totalAmount: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    }
}, {
    _id: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Main Entry Schema
const entrySchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    // Auto-generated entry number
    entryNumber: {
        type: String,
        required: true
    },
    // The dealer/party this entry affects
    dealer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Dealer',
        required: [true, 'Dealer is required']
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    type: {
        type: String,
        enum: Object.values(ENTRY_TYPES),
        required: [true, 'Entry type is required']
    },
    // Items in this entry
    items: [entryItemSchema],

    // Metal rate used (locked at entry time)
    metalRateUsed: {
        goldRate: {
            type: mongoose.Schema.Types.Decimal128,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        silverRate: {
            type: mongoose.Schema.Types.Decimal128,
            get: v => v ? parseFloat(v.toString()) : 0
        },
        rateId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'MetalRate'
        }
    },

    // ====== BALANCE CHANGES ======
    // These values indicate how this entry affects the dealer's account
    fineGoldChange: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    fineSilverChange: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    cashChange: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },

    // Totals
    totalGrossWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    totalFineWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    totalLabourAmount: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    totalMetalValue: {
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

    // Grand total (metal value + labour + GST)
    grandTotal: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },

    // Narration / Notes
    narration: {
        type: String,
        maxlength: 500
    },

    // For adjustments, reason is mandatory
    adjustmentReason: {
        type: String,
        maxlength: 500
    },

    // Linked bill (if this entry created a bill)
    linkedBill: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bill'
    },

    // Status
    isFinalized: {
        type: Boolean,
        default: false
    },
    finalizedAt: {
        type: Date
    },

    // Soft delete
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date
    },
    deleteReason: {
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
entrySchema.index({ shop: 1, entryNumber: 1 }, { unique: true });
entrySchema.index({ shop: 1, dealer: 1, date: -1 });
entrySchema.index({ shop: 1, type: 1, date: -1 });
entrySchema.index({ shop: 1, date: -1 });
entrySchema.index({ dealer: 1, date: -1 });

// Pre-save: Prevent modification of finalized entries
entrySchema.pre('save', function (next) {
    if (this.isFinalized && this.isModified() && !this.isNew) {
        // Allow only specific fields to be modified after finalization
        const allowedMods = ['linkedBill', 'isDeleted', 'deletedAt', 'deleteReason'];
        const modifiedPaths = this.modifiedPaths();
        const hasDisallowedMod = modifiedPaths.some(p => !allowedMods.includes(p));

        if (hasDisallowedMod) {
            const err = new Error('Cannot modify a finalized entry');
            return next(err);
        }
    }
    next();
});

const Entry = mongoose.model('Entry', entrySchema);

export default Entry;
