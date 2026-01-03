import Dealer from '../models/Dealer.js';
import Entry from '../models/Entry.js';

/**
 * @desc    Get all dealers
 * @route   GET /api/dealers
 * @access  Private
 */
export const getDealers = async (req, res) => {
    try {
        const {
            type,
            search,
            hasOutstanding,
            isActive = 'true',
            page = 1,
            limit = 50,
            sortBy = 'name',
            sortOrder = 'asc'
        } = req.query;

        let query = { shop: req.shopId };

        // Filter by type
        if (type) {
            query.type = type;
        }

        // Filter by active status
        if (isActive !== 'all') {
            query.isActive = isActive === 'true';
        }

        // Search by name or phone
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        // Build sort
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

        // Execute query with pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [dealers, total] = await Promise.all([
            Dealer.find(query)
                .sort(sort)
                .skip(skip)
                .limit(parseInt(limit)),
            Dealer.countDocuments(query)
        ]);

        // Filter by outstanding if needed (post-query since it's calculated)
        let filteredDealers = dealers;
        if (hasOutstanding === 'true') {
            filteredDealers = dealers.filter(d => d.hasOutstanding);
        }

        res.json({
            success: true,
            count: filteredDealers.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: filteredDealers
        });
    } catch (error) {
        console.error('Get dealers error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get dealers'
        });
    }
};

/**
 * @desc    Get single dealer
 * @route   GET /api/dealers/:id
 * @access  Private
 */
export const getDealer = async (req, res) => {
    try {
        const dealer = await Dealer.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!dealer) {
            return res.status(404).json({
                success: false,
                message: 'Dealer not found'
            });
        }

        res.json({
            success: true,
            data: dealer
        });
    } catch (error) {
        console.error('Get dealer error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get dealer'
        });
    }
};

/**
 * @desc    Create dealer
 * @route   POST /api/dealers
 * @access  Private
 */
export const createDealer = async (req, res) => {
    try {
        const {
            name,
            type,
            phone,
            altPhone,
            email,
            address,
            gstin,
            pan,
            openingBalances,
            creditLimit,
            notes
        } = req.body;

        // Check for duplicate phone
        if (phone) {
            const existing = await Dealer.findOne({
                shop: req.shopId,
                phone
            });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'A dealer with this phone number already exists'
                });
            }
        }

        const dealer = await Dealer.create({
            shop: req.shopId,
            name,
            type,
            phone,
            altPhone,
            email,
            address,
            gstin,
            pan,
            openingBalances: openingBalances || {},
            balances: {
                fineGold: openingBalances?.fineGold || 0,
                fineSilver: openingBalances?.fineSilver || 0,
                cash: openingBalances?.cash || 0
            },
            creditLimit,
            notes
        });

        res.status(201).json({
            success: true,
            message: 'Dealer created successfully',
            data: dealer
        });
    } catch (error) {
        console.error('Create dealer error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create dealer'
        });
    }
};

/**
 * @desc    Update dealer
 * @route   PUT /api/dealers/:id
 * @access  Private
 */
export const updateDealer = async (req, res) => {
    try {
        const dealer = await Dealer.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!dealer) {
            return res.status(404).json({
                success: false,
                message: 'Dealer not found'
            });
        }

        const {
            name,
            type,
            phone,
            altPhone,
            email,
            address,
            gstin,
            pan,
            creditLimit,
            notes,
            isActive
        } = req.body;

        // Check for duplicate phone (if changing)
        if (phone && phone !== dealer.phone) {
            const existing = await Dealer.findOne({
                shop: req.shopId,
                phone,
                _id: { $ne: dealer._id }
            });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'A dealer with this phone number already exists'
                });
            }
        }

        // Update fields
        if (name) dealer.name = name;
        if (type) dealer.type = type;
        if (phone !== undefined) dealer.phone = phone;
        if (altPhone !== undefined) dealer.altPhone = altPhone;
        if (email !== undefined) dealer.email = email;
        if (address) dealer.address = { ...dealer.address, ...address };
        if (gstin !== undefined) dealer.gstin = gstin;
        if (pan !== undefined) dealer.pan = pan;
        if (creditLimit !== undefined) dealer.creditLimit = creditLimit;
        if (notes !== undefined) dealer.notes = notes;
        if (isActive !== undefined) dealer.isActive = isActive;

        await dealer.save();

        res.json({
            success: true,
            message: 'Dealer updated successfully',
            data: dealer
        });
    } catch (error) {
        console.error('Update dealer error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update dealer'
        });
    }
};

/**
 * @desc    Delete dealer (soft delete)
 * @route   DELETE /api/dealers/:id
 * @access  Private
 */
export const deleteDealer = async (req, res) => {
    try {
        const dealer = await Dealer.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!dealer) {
            return res.status(404).json({
                success: false,
                message: 'Dealer not found'
            });
        }

        // Check if dealer has any entries
        const entryCount = await Entry.countDocuments({ dealer: dealer._id });
        if (entryCount > 0) {
            // Soft delete
            dealer.isActive = false;
            await dealer.save();

            return res.json({
                success: true,
                message: 'Dealer deactivated (has existing entries)'
            });
        }

        // Hard delete if no entries
        await dealer.deleteOne();

        res.json({
            success: true,
            message: 'Dealer deleted successfully'
        });
    } catch (error) {
        console.error('Delete dealer error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete dealer'
        });
    }
};

/**
 * @desc    Get dealer account history (entries)
 * @route   GET /api/dealers/:id/account
 * @access  Private
 */
export const getDealerAccount = async (req, res) => {
    try {
        const { startDate, endDate, type, page = 1, limit = 50 } = req.query;

        const dealer = await Dealer.findOne({
            _id: req.params.id,
            shop: req.shopId
        });

        if (!dealer) {
            return res.status(404).json({
                success: false,
                message: 'Dealer not found'
            });
        }

        // Build query for entries
        let entryQuery = {
            dealer: dealer._id,
            isDeleted: { $ne: true }
        };

        if (startDate && endDate) {
            entryQuery.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        if (type) {
            entryQuery.type = type;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [entries, total] = await Promise.all([
            Entry.find(entryQuery)
                .sort({ date: -1, createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .populate('createdBy', 'name'),
            Entry.countDocuments(entryQuery)
        ]);

        res.json({
            success: true,
            data: {
                dealer,
                entries,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Get dealer account error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get dealer account'
        });
    }
};

export default {
    getDealers,
    getDealer,
    createDealer,
    updateDealer,
    deleteDealer,
    getDealerAccount
};
