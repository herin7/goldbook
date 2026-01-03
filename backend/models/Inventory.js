import mongoose from 'mongoose';
import { METALS } from '../config/constants.js';

const inventorySchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    metal: {
        type: String,
        enum: Object.values(METALS),
        required: true
    },
    // Current stock values (shop's own stock, not party balances)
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
    fineWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    pieces: {
        type: Number,
        default: 0
    },
    // Opening balance
    openingGrossWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    openingFineWeight: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0,
        get: v => v ? parseFloat(v.toString()) : 0
    },
    openingPieces: {
        type: Number,
        default: 0
    },
    openingDate: {
        type: Date,
        default: Date.now
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

// Unique constraint: one inventory record per metal per shop
inventorySchema.index({ shop: 1, metal: 1 }, { unique: true });

// Method to update stock
inventorySchema.methods.adjustStock = async function (grossChange, fineChange, piecesChange) {
    this.grossWeight = parseFloat(this.grossWeight) + parseFloat(grossChange || 0);
    this.netWeight = parseFloat(this.netWeight) + parseFloat(grossChange || 0);
    this.fineWeight = parseFloat(this.fineWeight) + parseFloat(fineChange || 0);
    this.pieces = this.pieces + (piecesChange || 0);
    this.lastUpdated = new Date();
    return this.save();
};

// Static: Get or create inventory for a shop/metal
inventorySchema.statics.getOrCreate = async function (shopId, metal) {
    let inventory = await this.findOne({ shop: shopId, metal });

    if (!inventory) {
        inventory = await this.create({
            shop: shopId,
            metal,
            grossWeight: 0,
            netWeight: 0,
            fineWeight: 0,
            pieces: 0
        });
    }

    return inventory;
};

const Inventory = mongoose.model('Inventory', inventorySchema);

export default Inventory;
