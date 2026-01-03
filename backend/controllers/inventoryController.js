import Inventory from '../models/Inventory.js';
import { METALS } from '../config/constants.js';

/**
 * @desc    Get shop inventory
 * @route   GET /api/inventory
 * @access  Private
 */
export const getInventory = async (req, res) => {
    try {
        // Get or create inventory records for both metals
        const [goldInventory, silverInventory] = await Promise.all([
            Inventory.getOrCreate(req.shopId, METALS.GOLD),
            Inventory.getOrCreate(req.shopId, METALS.SILVER)
        ]);

        res.json({
            success: true,
            data: {
                gold: goldInventory,
                silver: silverInventory
            }
        });
    } catch (error) {
        console.error('Get inventory error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get inventory'
        });
    }
};

/**
 * @desc    Adjust inventory
 * @route   POST /api/inventory/adjust
 * @access  Private
 */
export const adjustInventory = async (req, res) => {
    try {
        const {
            metal,
            grossWeightChange,
            fineWeightChange,
            piecesChange,
            reason
        } = req.body;

        if (!metal || !Object.values(METALS).includes(metal)) {
            return res.status(400).json({
                success: false,
                message: 'Valid metal type is required (Gold or Silver)'
            });
        }

        if (!reason) {
            return res.status(400).json({
                success: false,
                message: 'Reason for adjustment is required'
            });
        }

        const inventory = await Inventory.getOrCreate(req.shopId, metal);

        await inventory.adjustStock(
            grossWeightChange || 0,
            fineWeightChange || 0,
            piecesChange || 0
        );

        res.json({
            success: true,
            message: 'Inventory adjusted successfully',
            data: inventory
        });
    } catch (error) {
        console.error('Adjust inventory error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to adjust inventory'
        });
    }
};

/**
 * @desc    Set opening inventory
 * @route   POST /api/inventory/opening
 * @access  Private
 */
export const setOpeningInventory = async (req, res) => {
    try {
        const {
            metal,
            grossWeight,
            fineWeight,
            pieces,
            asOfDate
        } = req.body;

        if (!metal || !Object.values(METALS).includes(metal)) {
            return res.status(400).json({
                success: false,
                message: 'Valid metal type is required'
            });
        }

        let inventory = await Inventory.findOne({
            shop: req.shopId,
            metal
        });

        if (inventory) {
            // Update existing
            inventory.openingGrossWeight = grossWeight || 0;
            inventory.openingFineWeight = fineWeight || 0;
            inventory.openingPieces = pieces || 0;
            inventory.openingDate = asOfDate || new Date();
            inventory.grossWeight = grossWeight || 0;
            inventory.netWeight = grossWeight || 0;
            inventory.fineWeight = fineWeight || 0;
            inventory.pieces = pieces || 0;
        } else {
            // Create new
            inventory = new Inventory({
                shop: req.shopId,
                metal,
                openingGrossWeight: grossWeight || 0,
                openingFineWeight: fineWeight || 0,
                openingPieces: pieces || 0,
                openingDate: asOfDate || new Date(),
                grossWeight: grossWeight || 0,
                netWeight: grossWeight || 0,
                fineWeight: fineWeight || 0,
                pieces: pieces || 0
            });
        }

        await inventory.save();

        res.json({
            success: true,
            message: 'Opening inventory set successfully',
            data: inventory
        });
    } catch (error) {
        console.error('Set opening inventory error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to set opening inventory'
        });
    }
};

export default { getInventory, adjustInventory, setOpeningInventory };
