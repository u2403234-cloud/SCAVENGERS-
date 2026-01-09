/**
 * =====================================================
 * Planner Agent
 * =====================================================
 * AI Agent responsible for generating day-wise itineraries
 * Uses Gemini Pro - NO web access
 * Consumes only Researcher Agent output
 * Outputs day-wise plan with cost summary
 * =====================================================
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI (if API key available)
let genAI = null;
if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * System prompt for the Planner Agent
 */
const PLANNER_SYSTEM_PROMPT = `You are a Travel Planner Agent. Your job is to create optimized day-wise travel itineraries.

IMPORTANT RULES:
1. You can ONLY use the data provided by the Researcher Agent
2. You have NO web access - do not make up attractions or costs
3. Optimize the itinerary for:
   - The selected travel tier (Budget/Mid-range/Luxury)
   - Logical geographical flow (minimize travel between attractions)
   - User interests (if provided)
4. Each day should have 2-4 activities
5. Include morning, afternoon, and evening suggestions
6. Account for travel time between locations

OUTPUT FORMAT (strict JSON only):
{
    "tripOverview": {
        "destination": "string",
        "duration": "X days",
        "tier": "budget" | "mid" | "luxury",
        "theme": "string describing trip style"
    },
    "itinerary": [
        {
            "day": 1,
            "title": "Day title/theme",
            "activities": [
                {
                    "time": "Morning" | "Afternoon" | "Evening",
                    "activity": "Activity name",
                    "description": "Brief description",
                    "duration": "X hours",
                    "cost": number,
                    "tips": "Optional tips"
                }
            ],
            "meals": {
                "breakfast": "Suggestion based on tier",
                "lunch": "Suggestion based on tier",
                "dinner": "Suggestion based on tier"
            },
            "dailyCost": number
        }
    ],
    "recommendations": ["string"],
    "packingTips": ["string"]
}`;

/**
 * Execute the Planner Agent
 * @param {Object} researchData - Data from Researcher Agent
 * @param {Object} userParams - User parameters (days, people, tier, interests)
 * @returns {Object} Day-wise itinerary
 */
async function executePlannerAgent(researchData, userParams) {
    console.log(`\n📅 [Planner Agent] Creating itinerary for ${userParams.days} days`);
    
    const { days, people, tier, interests, maxBudget } = userParams;
    
    // If Gemini is available, generate AI itinerary
    if (genAI) {
        try {
            console.log(`🤖 [Planner Agent] Generating AI-powered itinerary...`);
            const itinerary = await generateGeminiItinerary(researchData, userParams);
            return itinerary;
        } catch (error) {
            console.error(`⚠️ [Planner Agent] Gemini generation failed: ${error.message}`);
            console.log(`📦 [Planner Agent] Falling back to template itinerary`);
            return generateTemplateItinerary(researchData, userParams);
        }
    }
    
    // Fallback to template-based itinerary
    console.log(`📦 [Planner Agent] Generating template itinerary (no Gemini API key)`);
    return generateTemplateItinerary(researchData, userParams);
}

/**
 * Generate itinerary using Gemini AI
 * @param {Object} researchData - Research data
 * @param {Object} userParams - User parameters
 * @returns {Object} AI-generated itinerary
 */
async function generateGeminiItinerary(researchData, userParams) {
    const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: {
            temperature: 0.7, // Slightly creative for itineraries
            maxOutputTokens: 8192
        }
    });
    
    const prompt = `${PLANNER_SYSTEM_PROMPT}

Create a detailed ${userParams.days}-day itinerary for ${researchData.destination}.

TRAVEL PARAMETERS:
- Duration: ${userParams.days} days
- Travelers: ${userParams.people} people
- Travel Tier: ${userParams.tier} (${userParams.tier === 'budget' ? 'economical choices' : userParams.tier === 'luxury' ? 'premium experiences' : 'balanced comfort'})
- Interests: ${userParams.interests || 'General sightseeing, local culture, food'}
- Budget: ${userParams.maxBudget ? `$${userParams.maxBudget} maximum total` : 'Flexible'}

DESTINATION DATA FROM RESEARCHER:
${JSON.stringify(researchData, null, 2)}

REQUIREMENTS:
1. Use SPECIFIC attraction names and locations from the research data
2. Create a logical geographical flow each day (minimize transit time)
3. Include realistic time allocations
4. Match meal suggestions to the selected tier
5. Account for the specific neighborhood/area for each activity
6. Include estimated costs for each activity
7. Add practical local tips for each day
8. Consider opening hours and best times to visit

Output ONLY valid JSON, no markdown code blocks, no explanations.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON response
    try {
        let cleanJson = text.trim();
        if (cleanJson.startsWith('```')) {
            cleanJson = cleanJson.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        }
        const itinerary = JSON.parse(cleanJson);
        
        return {
            ...itinerary,
            generatedBy: 'gemini-ai',
            generatedAt: new Date().toISOString()
        };
    } catch (parseError) {
        console.error(`⚠️ [Planner Agent] Failed to parse Gemini response, attempting recovery...`);
        
        // Try to extract JSON
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const itinerary = JSON.parse(jsonMatch[0]);
            return {
                ...itinerary,
                generatedBy: 'gemini-ai-recovered',
                generatedAt: new Date().toISOString()
            };
        }
        
        throw new Error('Invalid JSON from Gemini');
    }
}

/**
 * Generate template-based itinerary when AI is not available
 * @param {Object} researchData - Research data
 * @param {Object} userParams - User parameters
 * @returns {Object} Template itinerary
 */
function generateTemplateItinerary(researchData, userParams) {
    const { days, people, tier, interests } = userParams;
    const attractions = researchData.attractions || [];
    const costs = researchData.costs;
    
    // Get tier-specific costs
    const tierKey = tier.toLowerCase();
    const foodCost = costs.food[tierKey]?.perDay || costs.food.mid.perDay;
    const transportCost = costs.transport[tierKey]?.perDay || costs.transport.mid.perDay;
    
    // Create day-wise itinerary
    const itinerary = [];
    let attractionIndex = 0;
    
    for (let day = 1; day <= days; day++) {
        const dayAttractions = [];
        const times = ['Morning', 'Afternoon', 'Evening'];
        
        // Assign attractions to time slots
        for (let i = 0; i < 3 && attractionIndex < attractions.length; i++) {
            const attraction = attractions[attractionIndex % attractions.length];
            dayAttractions.push({
                time: times[i],
                activity: attraction.name,
                description: `Visit ${attraction.name}${attraction.category ? ` - ${attraction.category}` : ''}`,
                duration: attraction.fee > 20 ? '3 hours' : '2 hours',
                cost: attraction.fee,
                tips: attraction.fee === 0 ? 'Free entry!' : `Entry fee: $${attraction.fee} per person`
            });
            attractionIndex++;
        }
        
        // Calculate daily cost
        const activityCost = dayAttractions.reduce((sum, a) => sum + (a.cost * people), 0);
        const dailyCost = activityCost + foodCost + transportCost;
        
        itinerary.push({
            day,
            title: getDayTitle(day, days),
            activities: dayAttractions,
            meals: getMealSuggestions(tier, researchData.destination),
            dailyCost: Math.round(dailyCost)
        });
    }
    
    return {
        tripOverview: {
            destination: researchData.destination,
            duration: `${days} days`,
            tier: tier,
            theme: getTripTheme(tier, interests)
        },
        itinerary,
        recommendations: [
            'Start early to avoid crowds at popular attractions',
            'Keep some buffer time for unexpected discoveries',
            'Stay hydrated and take breaks during sightseeing',
            'Download offline maps before your trip',
            'Learn a few basic phrases in the local language'
        ],
        packingTips: [
            'Comfortable walking shoes',
            'Weather-appropriate clothing',
            'Power adapter for the destination',
            'Reusable water bottle',
            'Small daypack for daily excursions'
        ],
        generatedBy: 'template',
        generatedAt: new Date().toISOString()
    };
}

/**
 * Get a title for the day
 */
function getDayTitle(day, totalDays) {
    if (day === 1) return 'Arrival & First Impressions';
    if (day === totalDays) return 'Final Exploration & Departure';
    if (day === 2) return 'Cultural Discovery';
    if (day === 3) return 'Local Experiences';
    return `Day ${day} Adventures`;
}

/**
 * Get meal suggestions based on tier
 */
function getMealSuggestions(tier, destination) {
    const tierLower = tier.toLowerCase();
    
    if (tierLower === 'budget') {
        return {
            breakfast: 'Local bakery or hotel breakfast',
            lunch: 'Street food or local eatery',
            dinner: 'Budget-friendly restaurant'
        };
    } else if (tierLower === 'luxury') {
        return {
            breakfast: 'Hotel fine dining or upscale brunch spot',
            lunch: 'Acclaimed local restaurant',
            dinner: 'Fine dining experience'
        };
    }
    
    return {
        breakfast: 'Café or hotel breakfast',
        lunch: 'Casual restaurant',
        dinner: 'Mid-range local restaurant'
    };
}

/**
 * Get trip theme based on tier and interests
 */
function getTripTheme(tier, interests) {
    const tierLower = tier.toLowerCase();
    const interestStr = interests ? ` focused on ${interests}` : '';
    
    if (tierLower === 'budget') return `Budget-friendly adventure${interestStr}`;
    if (tierLower === 'luxury') return `Premium luxury experience${interestStr}`;
    return `Balanced exploration${interestStr}`;
}

module.exports = {
    executePlannerAgent
};
