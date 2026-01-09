/**
 * =====================================================
 * Researcher Agent
 * =====================================================
 * AI Agent responsible for gathering travel cost data
 * Uses Gemini Pro for accurate, real-time information
 * Outputs structured JSON only - no itinerary planning
 * =====================================================
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
let genAI = null;
if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('✅ Gemini AI initialized for Researcher Agent');
}

/**
 * System prompt for the Researcher Agent - Detailed and specific
 */
const RESEARCHER_SYSTEM_PROMPT = `You are an expert Travel Research Agent with up-to-date knowledge of global travel costs, attractions, and local information.

YOUR TASK: Provide ACCURATE, SPECIFIC, and REALISTIC travel data for the requested destination.

IMPORTANT GUIDELINES:
1. Be SPECIFIC - use real hotel names, real restaurant areas, real attraction names
2. Be ACCURATE - costs should reflect real 2024-2025 prices in USD
3. Be DETAILED - include specific neighborhoods, districts, and local tips
4. Include REAL attractions with accurate entry fees
5. Provide LOCAL insider tips that tourists wouldn't easily find

For accommodation costs, research ACTUAL hotel prices:
- Budget: Hostels, budget hotels, guesthouses
- Mid-range: 3-star hotels, boutique hotels, good Airbnbs  
- Luxury: 4-5 star hotels, resorts, premium stays

For food costs, consider:
- Budget: Street food, local eateries, food courts
- Mid-range: Casual restaurants, cafes, mid-tier dining
- Luxury: Fine dining, Michelin-rated, premium restaurants

For transport costs, include:
- Budget: Public transport, walking, shared rides
- Mid-range: Taxis, ride-share, day passes
- Luxury: Private cars, premium services, domestic flights

OUTPUT FORMAT (strict JSON only, no markdown):
{
    "destination": "City, Country (with official name)",
    "currency": "Local currency code",
    "localCurrency": {
        "code": "XXX",
        "symbol": "symbol",
        "exchangeRateToUSD": number
    },
    "costs": {
        "accommodation": {
            "budget": { "perNight": number, "description": "Specific examples like 'Hostels in [area], budget hotels like [name]'" },
            "mid": { "perNight": number, "description": "Specific examples" },
            "luxury": { "perNight": number, "description": "Specific hotel names" }
        },
        "food": {
            "budget": { "perDay": number, "description": "Specific food areas/types" },
            "mid": { "perDay": number, "description": "Specific restaurant types/areas" },
            "luxury": { "perDay": number, "description": "Fine dining examples" }
        },
        "transport": {
            "budget": { "perDay": number, "description": "Specific transit options" },
            "mid": { "perDay": number, "description": "Taxi/rideshare costs" },
            "luxury": { "perDay": number, "description": "Private transport options" }
        }
    },
    "attractions": [
        { "name": "Real attraction name", "fee": actual_entry_fee_USD, "category": "Category", "location": "District/Area", "duration": "Recommended time" }
    ],
    "neighborhoods": [
        { "name": "Area name", "description": "What it's known for", "bestFor": "Type of traveler" }
    ],
    "travelTips": ["Specific, actionable local tips"],
    "bestTimeToVisit": "Specific months with reasoning",
    "peakSeason": "When it's most crowded/expensive",
    "offSeason": "Best time for budget travelers",
    "localCustoms": ["Important cultural tips"],
    "safetyTips": ["Relevant safety information"],
    "dataConfidence": "high"
}

Remember: Output ONLY valid JSON. No markdown code blocks. No explanations.`;

/**
 * Execute the Researcher Agent
 * @param {string} destination - Travel destination
 * @returns {Object} Structured research data
 */
async function executeResearcherAgent(destination) {
    console.log(`\n🔍 [Researcher Agent] Starting research for: ${destination}`);
    
    // Use Gemini for accurate data
    if (genAI) {
        try {
            console.log(`🤖 [Researcher Agent] Fetching real data from Gemini AI...`);
            const realData = await fetchRealDataFromGemini(destination);
            console.log(`✅ [Researcher Agent] Retrieved accurate data for: ${realData.destination}`);
            return realData;
        } catch (error) {
            console.error(`⚠️ [Researcher Agent] Gemini request failed: ${error.message}`);
            console.log(`📦 [Researcher Agent] Falling back to basic estimation`);
            return generateBasicEstimate(destination);
        }
    }
    
    // Fallback if no API key
    console.log(`⚠️ [Researcher Agent] No Gemini API key - using basic estimates`);
    return generateBasicEstimate(destination);
}

/**
 * Fetch real travel data using Gemini AI
 * @param {string} destination - Destination query
 * @returns {Object} Accurate travel data
 */
async function fetchRealDataFromGemini(destination) {
    const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.3, // Lower temperature for more factual responses
            maxOutputTokens: 4096
        }
    });
    
    const prompt = `${RESEARCHER_SYSTEM_PROMPT}

Research this destination thoroughly: "${destination}"

Provide accurate, up-to-date travel information with real prices, real attraction names, and specific local details.
All costs should be in USD.
Include at least 8-10 major attractions with accurate entry fees.
Include at least 5 neighborhoods/areas to explore.

Output ONLY the JSON object, nothing else.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean and parse JSON
    let cleanJson = text.trim();
    
    // Remove markdown code blocks if present
    if (cleanJson.startsWith('```')) {
        cleanJson = cleanJson.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    }
    
    try {
        const data = JSON.parse(cleanJson);
        
        return {
            ...data,
            dataSource: 'gemini-live',
            originalQuery: destination,
            retrievedAt: new Date().toISOString()
        };
    } catch (parseError) {
        console.error(`⚠️ [Researcher Agent] JSON parse error, attempting recovery...`);
        
        // Try to extract JSON from the response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const data = JSON.parse(jsonMatch[0]);
            return {
                ...data,
                dataSource: 'gemini-live-recovered',
                originalQuery: destination,
                retrievedAt: new Date().toISOString()
            };
        }
        
        throw new Error('Could not parse Gemini response as JSON');
    }
}

/**
 * Generate basic estimate when Gemini is unavailable
 * @param {string} destination - Destination name
 * @returns {Object} Basic estimated data
 */
function generateBasicEstimate(destination) {
    return {
        destination: destination,
        currency: 'USD',
        costs: {
            accommodation: {
                budget: { perNight: 40, description: 'Budget hostels and guesthouses' },
                mid: { perNight: 120, description: 'Mid-range hotels' },
                luxury: { perNight: 300, description: 'Luxury hotels and resorts' }
            },
            food: {
                budget: { perDay: 20, description: 'Street food and local eateries' },
                mid: { perDay: 50, description: 'Casual restaurants' },
                luxury: { perDay: 120, description: 'Fine dining' }
            },
            transport: {
                budget: { perDay: 10, description: 'Public transportation' },
                mid: { perDay: 30, description: 'Taxis and rideshare' },
                luxury: { perDay: 80, description: 'Private transport' }
            }
        },
        attractions: [
            { name: 'Major Landmark 1', fee: 15, category: 'Landmark' },
            { name: 'Museum', fee: 20, category: 'Culture' },
            { name: 'Local Market', fee: 0, category: 'Shopping' }
        ],
        travelTips: [
            'Book accommodations in advance',
            'Learn basic local phrases',
            'Keep copies of important documents',
            'Use official transportation services'
        ],
        bestTimeToVisit: 'Spring and fall for moderate weather',
        dataSource: 'basic-estimate',
        dataConfidence: 'low',
        retrievedAt: new Date().toISOString()
    };
}

module.exports = {
    executeResearcherAgent
};
