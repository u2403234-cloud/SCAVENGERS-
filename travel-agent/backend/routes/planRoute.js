/**
 * =====================================================
 * Plan Route - Travel Planning API Endpoints
 * =====================================================
 * Orchestrates the AI agents and returns complete
 * travel plans with itineraries and cost breakdowns
 * =====================================================
 */

const express = require('express');
const router = express.Router();

const { executeResearcherAgent } = require('../agents/researcherAgent');
const { executePlannerAgent } = require('../agents/plannerAgent');
const { 
    calculateTripCost, 
    calculateTierComparison, 
    checkBudgetWarning,
    generateCostSummary 
} = require('../services/costCalculator');
const { 
    getAvailableCurrencies, 
    convertCostBreakdown 
} = require('../services/currencyService');

/**
 * POST /api/plan
 * Main endpoint for generating travel plans
 * 
 * Request body:
 * {
 *   destination: string (required),
 *   days: number (required),
 *   people: number (required),
 *   tier: 'budget' | 'mid' | 'luxury' (required),
 *   interests: string (optional),
 *   maxBudget: number (optional)
 * }
 */
router.post('/', async (req, res) => {
    try {
        const { destination, days, people, tier, interests, maxBudget, currency = 'USD' } = req.body;
        
        // ===== Input Validation =====
        if (!destination || !days || !people || !tier) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['destination', 'days', 'people', 'tier'],
                received: { destination, days, people, tier }
            });
        }
        
        // Validate numeric inputs
        if (days < 1 || days > 30) {
            return res.status(400).json({ error: 'Days must be between 1 and 30' });
        }
        if (people < 1 || people > 20) {
            return res.status(400).json({ error: 'People must be between 1 and 20' });
        }
        if (!['budget', 'mid', 'luxury'].includes(tier.toLowerCase())) {
            return res.status(400).json({ error: 'Tier must be budget, mid, or luxury' });
        }
        
        console.log(`\n${'='.repeat(50)}`);
        console.log(`🌍 New Travel Plan Request`);
        console.log(`${'='.repeat(50)}`);
        console.log(`📍 Destination: ${destination}`);
        console.log(`📅 Duration: ${days} days`);
        console.log(`👥 Travelers: ${people} people`);
        console.log(`💎 Tier: ${tier}`);
        console.log(`❤️ Interests: ${interests || 'Not specified'}`);
        console.log(`💰 Max Budget: ${maxBudget ? `${maxBudget}` : 'Not specified'}`);
        console.log(`💱 Currency: ${currency}`);
        console.log(`${'='.repeat(50)}\n`);
        
        // ===== Step 1: Execute Researcher Agent =====
        console.log('🔬 Phase 1: Research');
        const researchData = await executeResearcherAgent(destination);
        
        // ===== Step 2: Calculate Costs =====
        console.log('\n💰 Phase 2: Cost Calculation');
        const userParams = { days, people, tier, interests, maxBudget };
        
        const costData = calculateTripCost(researchData, userParams);
        console.log(`✅ Total estimated cost: $${costData.totalCost}`);
        
        const tierComparison = calculateTierComparison(researchData, userParams);
        console.log(`📊 Tier comparison calculated`);
        
        const budgetWarning = checkBudgetWarning(costData.totalCost, maxBudget);
        if (budgetWarning.hasWarning) {
            console.log(`⚠️ Budget warning: ${budgetWarning.message}`);
        }
        
        const costSummary = generateCostSummary(costData, tierComparison, budgetWarning);
        
        // ===== Step 3: Execute Planner Agent =====
        console.log('\n📅 Phase 3: Itinerary Planning');
        const itinerary = await executePlannerAgent(researchData, userParams);
        
        // ===== Step 4: Compile Final Response =====
        console.log('\n✨ Phase 4: Compiling Results');
        // Convert costs to selected currency
        const convertedCosts = convertCostBreakdown(costSummary, currency);
        
        const response = {
            success: true,
            request: {
                destination,
                days,
                people,
                tier,
                interests: interests || null,
                maxBudget: maxBudget || null,
                currency
            },
            research: {
                destination: researchData.destination,
                attractions: researchData.attractions,
                travelTips: researchData.travelTips,
                bestTimeToVisit: researchData.bestTimeToVisit,
                dataSource: researchData.dataSource,
                dataConfidence: researchData.dataConfidence
            },
            costs: convertedCosts,
            itinerary: itinerary,
            generatedAt: new Date().toISOString()
        };
        
        console.log(`\n✅ Travel plan generated successfully!`);
        console.log(`${'='.repeat(50)}\n`);
        
        res.json(response);
        
    } catch (error) {
        console.error('❌ Error generating travel plan:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate travel plan',
            message: error.message
        });
    }
});

/**
 * GET /api/plan/currencies
 * Get list of available currencies
 */
router.get('/currencies', (req, res) => {
    res.json({
        success: true,
        currencies: getAvailableCurrencies()
    });
});

/**
 * GET /api/plan/destinations
 * Get list of supported destinations with preview data
 */
router.get('/destinations', (req, res) => {
    const { mockTravelData } = require('../services/searchService');
    
    const destinations = Object.keys(mockTravelData)
        .filter(key => key !== 'default')
        .map(key => ({
            id: key,
            name: mockTravelData[key].destination,
            budgetRange: {
                min: mockTravelData[key].hotels.budget,
                max: mockTravelData[key].hotels.luxury
            },
            attractionCount: mockTravelData[key].attractions.length
        }));
    
    res.json({
        success: true,
        count: destinations.length,
        destinations
    });
});

/**
 * POST /api/plan/estimate
 * Quick cost estimate without full itinerary
 */
router.post('/estimate', async (req, res) => {
    try {
        const { destination, days, people, tier } = req.body;
        
        if (!destination || !days || !people || !tier) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const researchData = await executeResearcherAgent(destination);
        const costData = calculateTripCost(researchData, { days, people, tier });
        const tierComparison = calculateTierComparison(researchData, { days, people, tier });
        
        res.json({
            success: true,
            destination: researchData.destination,
            estimate: costData,
            comparison: tierComparison.comparison
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
