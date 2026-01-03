import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

import connectDB from '../config/db.js';
import User from '../models/User.js';
import Shop from '../models/Shop.js';
import Dealer from '../models/Dealer.js';
import Product from '../models/Product.js';
import MetalRate from '../models/MetalRate.js';
import Inventory from '../models/Inventory.js';
import Entry from '../models/Entry.js';
import { DEALER_TYPES, METALS, PRODUCT_CATEGORIES, USER_ROLES } from '../config/constants.js';

const seedData = async () => {
    try {
        await connectDB();

        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Shop.deleteMany({});
        await Dealer.deleteMany({});
        await Product.deleteMany({});
        await MetalRate.deleteMany({});
        await Inventory.deleteMany({});
        await Entry.deleteMany({});

        console.log('🏪 Creating shop...');
        const shop = await Shop.create({
            name: 'Shree Ganesh Jewellers',
            ownerName: 'Rajesh Kumar',
            gstNumber: '27AABCU9603R1ZM',
            address: {
                street: '123 Jewellers Market',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400001'
            },
            contact: {
                phone: '9876543210',
                email: 'info@ganeshjevellers.com'
            }
        });

        console.log('👤 Creating owner user...');
        const owner = await User.create({
            name: 'Rajesh Kumar',
            email: 'rajesh@goldbook.com',
            password: 'password123',
            role: USER_ROLES.OWNER,
            shop: shop._id
        });

        console.log('💰 Setting today\'s metal rates...');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        await MetalRate.create({
            shop: shop._id,
            date: today,
            goldRate24K: 62500, // ₹62,500 per 10g
            silverRate: 75000,   // ₹75,000 per kg
            isManualOverride: true,
            source: 'Manual',
            createdBy: owner._id
        });

        console.log('👥 Creating sample dealers...');
        const dealers = await Dealer.insertMany([
            {
                shop: shop._id,
                name: 'Mohan Jewellers',
                type: DEALER_TYPES.DEALER,
                phone: '9876543211',
                address: { city: 'Mumbai', state: 'Maharashtra' },
                gstin: '27AABCU9603R1ZM',
                balances: { fineGold: 50.5, fineSilver: 0, cash: -125000 },
                openingBalances: { fineGold: 50.5, fineSilver: 0, cash: -125000, asOfDate: today }
            },
            {
                shop: shop._id,
                name: 'Sita Gold Works',
                type: DEALER_TYPES.JOB_WORKER,
                phone: '9876543212',
                address: { city: 'Pune', state: 'Maharashtra' },
                balances: { fineGold: -125.75, fineSilver: 0, cash: 0 },
                openingBalances: { fineGold: -125.75, fineSilver: 0, cash: 0, asOfDate: today }
            },
            {
                shop: shop._id,
                name: 'Ram Silversmith',
                type: DEALER_TYPES.DEALER,
                phone: '9876543213',
                address: { city: 'Nashik', state: 'Maharashtra' },
                balances: { fineGold: 0, fineSilver: 2500, cash: -50000 },
                openingBalances: { fineGold: 0, fineSilver: 2500, cash: -50000, asOfDate: today }
            },
            {
                shop: shop._id,
                name: 'Lakshmi Customers',
                type: DEALER_TYPES.CUSTOMER,
                phone: '9876543214',
                address: { city: 'Mumbai', state: 'Maharashtra' },
                balances: { fineGold: 0, fineSilver: 0, cash: 75000 }
            },
            {
                shop: shop._id,
                name: 'Ganesh Crafts',
                type: DEALER_TYPES.JOB_WORKER,
                phone: '9876543215',
                address: { city: 'Mumbai', state: 'Maharashtra' },
                balances: { fineGold: -200.25, fineSilver: -500, cash: 15000 }
            }
        ]);

        console.log('📿 Creating sample products...');
        await Product.insertMany([
            {
                shop: shop._id,
                serialNumber: 'PRD-RING01',
                name: 'Wedding Ring',
                category: 'Ring',
                metal: METALS.GOLD,
                carat: '22K',
                defaultLabourRate: 400,
                labourRateType: 'PerGram',
                hsnCode: '7113'
            },
            {
                shop: shop._id,
                serialNumber: 'PRD-CHAIN01',
                name: 'Rope Chain',
                category: 'Chain',
                metal: METALS.GOLD,
                carat: '22K',
                defaultLabourRate: 350,
                labourRateType: 'PerGram'
            },
            {
                shop: shop._id,
                serialNumber: 'PRD-BANGLE01',
                name: 'Traditional Bangle',
                category: 'Bangle',
                metal: METALS.GOLD,
                carat: '22K',
                defaultLabourRate: 500,
                labourRateType: 'PerPiece'
            },
            {
                shop: shop._id,
                serialNumber: 'PRD-NECK01',
                name: 'Mangalsutra',
                category: 'Mangalsutra',
                metal: METALS.GOLD,
                carat: '22K',
                defaultLabourRate: 450,
                labourRateType: 'PerGram'
            },
            {
                shop: shop._id,
                serialNumber: 'PRD-SILVER01',
                name: 'Silver Anklet',
                category: 'Anklet',
                metal: METALS.SILVER,
                defaultLabourRate: 50,
                labourRateType: 'PerGram'
            },
            {
                shop: shop._id,
                serialNumber: 'PRD-COIN01',
                name: 'Gold Coin 10g',
                category: 'Coin',
                metal: METALS.GOLD,
                carat: '24K',
                defaultLabourRate: 100,
                labourRateType: 'Fixed'
            }
        ]);

        console.log('📦 Creating inventory...');
        await Inventory.insertMany([
            {
                shop: shop._id,
                metal: METALS.GOLD,
                grossWeight: 500,
                netWeight: 500,
                fineWeight: 458.35, // Approx 22K equivalent
                pieces: 50,
                openingGrossWeight: 500,
                openingFineWeight: 458.35,
                openingPieces: 50
            },
            {
                shop: shop._id,
                metal: METALS.SILVER,
                grossWeight: 10000,
                netWeight: 10000,
                fineWeight: 9990,
                pieces: 100,
                openingGrossWeight: 10000,
                openingFineWeight: 9990,
                openingPieces: 100
            }
        ]);

        console.log(`
✅ Seed data created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 Login: rajesh@goldbook.com
🔑 Password: password123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedData();
