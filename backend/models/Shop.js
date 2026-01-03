import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Shop name is required'],
        trim: true,
        maxlength: [200, 'Shop name cannot exceed 200 characters']
    },
    ownerName: {
        type: String,
        required: [true, 'Owner name is required'],
        trim: true,
        maxlength: [100, 'Owner name cannot exceed 100 characters']
    },
    gstNumber: {
        type: String,
        trim: true,
        uppercase: true,
        match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Please enter a valid GST number'],
        sparse: true
    },
    address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        pincode: { type: String, trim: true, match: [/^[0-9]{6}$/, 'Please enter a valid 6-digit pincode'] }
    },
    contact: {
        phone: {
            type: String,
            trim: true,
            match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number']
        },
        altPhone: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true }
    },
    // Shop logo (base64 or URL)
    logo: {
        type: String
    },
    // Settings
    settings: {
        // Default rates unit preference
        goldRateUnit: { type: Number, default: 10 }, // per 10 grams
        silverRateUnit: { type: Number, default: 1000 }, // per kg
        // Default GST settings
        includeGst: { type: Boolean, default: true },
        // Currency symbol
        currencySymbol: { type: String, default: '₹' },
        // Financial year start month (April = 4 for India)
        fyStartMonth: { type: Number, default: 4 }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Virtual: Full address
shopSchema.virtual('fullAddress').get(function () {
    const addr = this.address;
    if (!addr) return '';
    return [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ');
});

// Ensure virtuals are included in JSON
shopSchema.set('toJSON', { virtuals: true });
shopSchema.set('toObject', { virtuals: true });

const Shop = mongoose.model('Shop', shopSchema);

export default Shop;
