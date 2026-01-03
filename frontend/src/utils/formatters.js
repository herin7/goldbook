import { format, parseISO, isValid } from 'date-fns';

/**
 * Format currency (INR)
 */
export const formatCurrency = (value, showSymbol = true) => {
    const num = parseFloat(value) || 0;
    const formatted = new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(Math.abs(num));

    const sign = num < 0 ? '-' : '';
    return showSymbol ? `${sign}₹${formatted}` : `${sign}${formatted}`;
};

/**
 * Format weight (grams)
 */
export const formatWeight = (value, decimals = 3) => {
    const num = parseFloat(value) || 0;
    return `${num.toFixed(decimals)}g`;
};

/**
 * Format fine weight with color class
 */
export const formatBalance = (value) => {
    const num = parseFloat(value) || 0;
    if (num === 0) return { value: '0.000', className: 'balance-zero' };
    if (num > 0) return { value: `+${num.toFixed(3)}`, className: 'balance-positive' };
    return { value: num.toFixed(3), className: 'balance-negative' };
};

/**
 * Format cash balance with color
 */
export const formatCashBalance = (value) => {
    const num = parseFloat(value) || 0;
    if (num === 0) return { value: '₹0.00', className: 'balance-zero' };
    if (num > 0) return { value: `₹${num.toFixed(2)}`, className: 'balance-positive' };
    return { value: `-₹${Math.abs(num).toFixed(2)}`, className: 'balance-negative' };
};

/**
 * Format date
 */
export const formatDate = (date, formatStr = 'dd MMM yyyy') => {
    if (!date) return '-';
    const d = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(d)) return '-';
    return format(d, formatStr);
};

/**
 * Format date time
 */
export const formatDateTime = (date) => {
    return formatDate(date, 'dd MMM yyyy, hh:mm a');
};

/**
 * Format metal rate
 */
export const formatRate = (rate, metal = 'Gold') => {
    const num = parseFloat(rate) || 0;
    const unit = metal === 'Gold' ? '/10g' : '/kg';
    return `₹${new Intl.NumberFormat('en-IN').format(num)}${unit}`;
};

/**
 * Format percentage
 */
export const formatPercentage = (value, decimals = 2) => {
    const num = parseFloat(value) || 0;
    return `${num.toFixed(decimals)}%`;
};

/**
 * Format phone number
 */
export const formatPhone = (phone) => {
    if (!phone) return '-';
    if (phone.length === 10) {
        return `${phone.slice(0, 5)} ${phone.slice(5)}`;
    }
    return phone;
};

/**
 * Truncate text
 */
export const truncate = (text, length = 30) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return `${text.slice(0, length)}...`;
};
