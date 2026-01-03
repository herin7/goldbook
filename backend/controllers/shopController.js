import Shop from '../models/Shop.js';

/**
 * @desc    Get shop details
 * @route   GET /api/shop
 * @access  Private
 */
export const getShop = async (req, res) => {
    try {
        const shop = await Shop.findById(req.shopId);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: 'Shop not found'
            });
        }

        res.json({
            success: true,
            data: shop
        });
    } catch (error) {
        console.error('Get shop error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get shop details'
        });
    }
};

/**
 * @desc    Update shop details
 * @route   PUT /api/shop
 * @access  Private (Owner only)
 */
export const updateShop = async (req, res) => {
    try {
        const {
            name,
            ownerName,
            gstNumber,
            address,
            contact,
            logo,
            settings
        } = req.body;

        const shop = await Shop.findById(req.shopId);

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: 'Shop not found'
            });
        }

        // Update fields
        if (name) shop.name = name;
        if (ownerName) shop.ownerName = ownerName;
        if (gstNumber !== undefined) shop.gstNumber = gstNumber;
        if (address) shop.address = { ...shop.address, ...address };
        if (contact) shop.contact = { ...shop.contact, ...contact };
        if (logo) shop.logo = logo;
        if (settings) shop.settings = { ...shop.settings, ...settings };

        await shop.save();

        res.json({
            success: true,
            message: 'Shop updated successfully',
            data: shop
        });
    } catch (error) {
        console.error('Update shop error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update shop'
        });
    }
};

export default { getShop, updateShop };
