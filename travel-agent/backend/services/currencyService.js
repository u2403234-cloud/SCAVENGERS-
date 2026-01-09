/**
 * =====================================================
 * Currency Service
 * =====================================================
 * Handles currency conversion and formatting
 * =====================================================
 */

// Exchange rates relative to USD (updated periodically)
const exchangeRates = {
    USD: 1.00,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 149.50,
    INR: 83.12,
    AUD: 1.53,
    CAD: 1.36,
    SGD: 1.34,
    AED: 3.67,
    THB: 35.20,
    MYR: 4.72,
    CHF: 0.88,
    CNY: 7.24,
    KRW: 1320.00,
    NZD: 1.64
};

// Currency symbols and formatting
const currencyInfo = {
    USD: { symbol: '$', name: 'US Dollar', locale: 'en-US' },
    EUR: { symbol: '€', name: 'Euro', locale: 'de-DE' },
    GBP: { symbol: '£', name: 'British Pound', locale: 'en-GB' },
    JPY: { symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
    INR: { symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
    AUD: { symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU' },
    CAD: { symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA' },
    SGD: { symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG' },
    AED: { symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE' },
    THB: { symbol: '฿', name: 'Thai Baht', locale: 'th-TH' },
    MYR: { symbol: 'RM', name: 'Malaysian Ringgit', locale: 'ms-MY' },
    CHF: { symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH' },
    CNY: { symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN' },
    KRW: { symbol: '₩', name: 'South Korean Won', locale: 'ko-KR' },
    NZD: { symbol: 'NZ$', name: 'New Zealand Dollar', locale: 'en-NZ' }
};

/**
 * Convert amount from USD to target currency
 */
function convertFromUSD(amountUSD, targetCurrency) {
    const rate = exchangeRates[targetCurrency] || 1;
    return Math.round(amountUSD * rate);
}

/**
 * Format currency amount with proper symbol
 */
function formatCurrency(amount, currencyCode) {
    const info = currencyInfo[currencyCode] || currencyInfo.USD;
    
    try {
        return new Intl.NumberFormat(info.locale, {
            style: 'currency',
            currency: currencyCode,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    } catch {
        return `${info.symbol}${amount.toLocaleString()}`;
    }
}

/**
 * Get list of available currencies
 */
function getAvailableCurrencies() {
    return Object.keys(currencyInfo).map(code => ({
        code,
        ...currencyInfo[code],
        rate: exchangeRates[code]
    }));
}

/**
 * Convert entire cost breakdown to target currency
 */
function convertCostBreakdown(costs, targetCurrency) {
    if (targetCurrency === 'USD') return costs;
    
    const convert = (obj) => {
        if (typeof obj === 'number') {
            return convertFromUSD(obj, targetCurrency);
        }
        if (Array.isArray(obj)) {
            return obj.map(convert);
        }
        if (typeof obj === 'object' && obj !== null) {
            const converted = {};
            for (const key of Object.keys(obj)) {
                // Skip non-numeric fields
                if (['tier', 'currency', 'type', 'message', 'suggestions', 'tips'].includes(key)) {
                    converted[key] = obj[key];
                } else {
                    converted[key] = convert(obj[key]);
                }
            }
            return converted;
        }
        return obj;
    };
    
    const converted = convert(costs);
    converted.currency = targetCurrency;
    return converted;
}

module.exports = {
    exchangeRates,
    currencyInfo,
    convertFromUSD,
    formatCurrency,
    getAvailableCurrencies,
    convertCostBreakdown
};
