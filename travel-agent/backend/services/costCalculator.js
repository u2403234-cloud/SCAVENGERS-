/**
 * =====================================================
 * Cost Calculator Service
 * =====================================================
 * Handles all cost calculations for travel planning
 * including tier comparisons and budget warnings
 * =====================================================
 */

/**
 * Calculate total trip cost based on research data and user parameters
 * @param {Object} researchData - Data from researcher agent
 * @param {Object} params - User parameters
 * @returns {Object} Detailed cost breakdown
 */
function calculateTripCost(researchData, params) {
    const { days, people, tier } = params;
    const nights = days - 1 > 0 ? days - 1 : 1; // At least 1 night
    
    const costs = researchData.costs;
    const tierKey = tier.toLowerCase();
    
    // Get costs for selected tier
    const hotelCost = costs.accommodation[tierKey]?.perNight || costs.accommodation.mid.perNight;
    const foodCost = costs.food[tierKey]?.perDay || costs.food.mid.perDay;
    const transportCost = costs.transport[tierKey]?.perDay || costs.transport.mid.perDay;
    
    // Calculate attraction fees (assume visiting ~2 attractions per day)
    const attractions = researchData.attractions || [];
    const avgAttractionFee = attractions.reduce((sum, a) => sum + a.fee, 0) / Math.max(attractions.length, 1);
    const attractionsPerDay = 2;
    const totalAttractionFees = avgAttractionFee * attractionsPerDay * days;
    
    // Calculate component costs
    const accommodationTotal = hotelCost * nights * people;
    const foodTotal = foodCost * days * people;
    const transportTotal = transportCost * days; // Transport usually shared
    const attractionsTotal = totalAttractionFees * people;
    
    // Total cost
    const totalCost = accommodationTotal + foodTotal + transportTotal + attractionsTotal;
    
    return {
        tier: tier,
        currency: researchData.currency || 'USD',
        breakdown: {
            accommodation: {
                perNight: hotelCost,
                nights: nights,
                people: people,
                total: Math.round(accommodationTotal)
            },
            food: {
                perDay: foodCost,
                days: days,
                people: people,
                total: Math.round(foodTotal)
            },
            transport: {
                perDay: transportCost,
                days: days,
                total: Math.round(transportTotal)
            },
            attractions: {
                estimatedPerPerson: Math.round(totalAttractionFees),
                people: people,
                total: Math.round(attractionsTotal)
            }
        },
        totalCost: Math.round(totalCost),
        perPerson: Math.round(totalCost / people)
    };
}

/**
 * Calculate costs for all tiers for comparison
 * @param {Object} researchData - Data from researcher agent
 * @param {Object} params - User parameters
 * @returns {Object} Cost comparison across all tiers
 */
function calculateTierComparison(researchData, params) {
    const tiers = ['budget', 'mid', 'luxury'];
    const comparison = {};
    
    for (const tier of tiers) {
        const tierParams = { ...params, tier };
        comparison[tier] = calculateTripCost(researchData, tierParams);
    }
    
    return {
        comparison,
        savings: {
            budgetVsMid: comparison.mid.totalCost - comparison.budget.totalCost,
            midVsLuxury: comparison.luxury.totalCost - comparison.mid.totalCost,
            budgetVsLuxury: comparison.luxury.totalCost - comparison.budget.totalCost
        }
    };
}

/**
 * Check if estimated cost exceeds user budget
 * @param {number} estimatedCost - Calculated trip cost
 * @param {number} maxBudget - User's maximum budget
 * @returns {Object} Budget warning information
 */
function checkBudgetWarning(estimatedCost, maxBudget) {
    if (!maxBudget || maxBudget <= 0) {
        return { hasWarning: false, message: null };
    }
    
    const difference = estimatedCost - maxBudget;
    const percentOver = ((difference / maxBudget) * 100).toFixed(1);
    
    if (difference > 0) {
        return {
            hasWarning: true,
            type: 'over_budget',
            message: `Estimated cost exceeds your budget by $${Math.round(difference)} (${percentOver}% over)`,
            estimatedCost,
            maxBudget,
            difference: Math.round(difference),
            suggestions: [
                'Consider traveling during off-peak season',
                'Reduce the number of days',
                'Switch to a lower travel tier',
                'Look for accommodation deals or hostels',
                'Use public transport instead of taxis'
            ]
        };
    } else if (difference > -maxBudget * 0.1) {
        // Within 10% of budget
        return {
            hasWarning: true,
            type: 'near_budget',
            message: `Estimated cost is close to your budget limit (within 10%)`,
            estimatedCost,
            maxBudget,
            remaining: Math.round(Math.abs(difference))
        };
    }
    
    return {
        hasWarning: false,
        message: `You're within budget with $${Math.round(Math.abs(difference))} to spare`,
        estimatedCost,
        maxBudget,
        remaining: Math.round(Math.abs(difference))
    };
}

/**
 * Generate a cost summary report
 * @param {Object} costData - Calculated cost data
 * @param {Object} tierComparison - Tier comparison data
 * @param {Object} budgetWarning - Budget warning data
 * @returns {Object} Complete cost summary
 */
function generateCostSummary(costData, tierComparison, budgetWarning) {
    return {
        selectedTier: costData,
        tierComparison: tierComparison.comparison,
        potentialSavings: tierComparison.savings,
        budgetStatus: budgetWarning,
        tips: generateCostSavingTips(costData.tier, tierComparison)
    };
}

/**
 * Generate cost saving tips based on selected tier
 * @param {string} selectedTier - User's selected tier
 * @param {Object} tierComparison - Tier comparison data
 * @returns {Array} List of cost saving tips
 */
function generateCostSavingTips(selectedTier, tierComparison) {
    const tips = [];
    
    if (selectedTier === 'luxury') {
        tips.push(`Switching to mid-range could save you $${tierComparison.savings.midVsLuxury}`);
    } else if (selectedTier === 'mid') {
        tips.push(`Budget option available - save $${tierComparison.savings.budgetVsMid}`);
    }
    
    tips.push('Book accommodations in advance for better rates');
    tips.push('Consider visiting during shoulder season for lower prices');
    tips.push('Look for city passes that bundle attraction tickets');
    
    return tips;
}

module.exports = {
    calculateTripCost,
    calculateTierComparison,
    checkBudgetWarning,
    generateCostSummary
};
