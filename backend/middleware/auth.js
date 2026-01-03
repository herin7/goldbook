import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Authentication middleware - verifies JWT token
 */
export const protect = async (req, res, next) => {
    try {
        let token;

        // Check for token in Authorization header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - No token provided'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from token
        const user = await User.findById(decoded.id).select('-password').populate('shop');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - User not found'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - User account is deactivated'
            });
        }

        // Attach user and shop to request
        req.user = user;
        req.shopId = user.shop._id;

        next();
    } catch (error) {
        console.error('Auth middleware error:', error);

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - Invalid token'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - Token expired'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Server error during authentication'
        });
    }
};

/**
 * Owner-only middleware - restricts to shop owners
 */
export const ownerOnly = (req, res, next) => {
    if (req.user.role !== 'Owner') {
        return res.status(403).json({
            success: false,
            message: 'Access denied - Owner privileges required'
        });
    }
    next();
};

/**
 * Generate JWT token
 */
export const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

export default { protect, ownerOnly, generateToken };
