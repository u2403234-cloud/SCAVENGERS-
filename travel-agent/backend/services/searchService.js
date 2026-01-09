/**
 * =====================================================
 * Search Service - Web Search & Mock Data Provider
 * =====================================================
 * Provides travel cost data either from web search
 * or mock data when API keys are not available
 * =====================================================
 */

/**
 * Mock travel data for popular destinations
 * Used when web search API is not available
 */
const mockTravelData = {
    // Asia
    'tokyo': {
        destination: 'Tokyo, Japan',
        currency: 'USD',
        hotels: { budget: 60, mid: 150, luxury: 400 },
        foodPerDay: { budget: 25, mid: 60, luxury: 150 },
        transportPerDay: { budget: 10, mid: 25, luxury: 80 },
        attractions: [
            { name: 'Tokyo Skytree', fee: 18 },
            { name: 'Senso-ji Temple', fee: 0 },
            { name: 'teamLab Borderless', fee: 30 },
            { name: 'Meiji Shrine', fee: 0 },
            { name: 'Tokyo Disneyland', fee: 75 },
            { name: 'Tsukiji Outer Market', fee: 0 },
            { name: 'Imperial Palace East Gardens', fee: 0 },
            { name: 'Shibuya Crossing', fee: 0 }
        ]
    },
    'bangkok': {
        destination: 'Bangkok, Thailand',
        currency: 'USD',
        hotels: { budget: 25, mid: 80, luxury: 250 },
        foodPerDay: { budget: 10, mid: 30, luxury: 80 },
        transportPerDay: { budget: 5, mid: 15, luxury: 50 },
        attractions: [
            { name: 'Grand Palace', fee: 15 },
            { name: 'Wat Pho', fee: 8 },
            { name: 'Wat Arun', fee: 3 },
            { name: 'Chatuchak Weekend Market', fee: 0 },
            { name: 'Jim Thompson House', fee: 6 },
            { name: 'Floating Markets', fee: 10 },
            { name: 'Khao San Road', fee: 0 }
        ]
    },
    'singapore': {
        destination: 'Singapore',
        currency: 'USD',
        hotels: { budget: 80, mid: 180, luxury: 450 },
        foodPerDay: { budget: 20, mid: 50, luxury: 120 },
        transportPerDay: { budget: 8, mid: 20, luxury: 60 },
        attractions: [
            { name: 'Gardens by the Bay', fee: 20 },
            { name: 'Marina Bay Sands SkyPark', fee: 23 },
            { name: 'Singapore Zoo', fee: 35 },
            { name: 'Sentosa Island', fee: 0 },
            { name: 'Universal Studios Singapore', fee: 80 },
            { name: 'Merlion Park', fee: 0 },
            { name: 'Orchard Road', fee: 0 }
        ]
    },
    'bali': {
        destination: 'Bali, Indonesia',
        currency: 'USD',
        hotels: { budget: 20, mid: 70, luxury: 300 },
        foodPerDay: { budget: 8, mid: 25, luxury: 70 },
        transportPerDay: { budget: 10, mid: 25, luxury: 60 },
        attractions: [
            { name: 'Uluwatu Temple', fee: 5 },
            { name: 'Tegallalang Rice Terraces', fee: 3 },
            { name: 'Sacred Monkey Forest', fee: 5 },
            { name: 'Tanah Lot Temple', fee: 5 },
            { name: 'Mount Batur Sunrise Trek', fee: 40 },
            { name: 'Tirta Empul Temple', fee: 3 },
            { name: 'Ubud Art Market', fee: 0 }
        ]
    },
    'dubai': {
        destination: 'Dubai, UAE',
        currency: 'USD',
        hotels: { budget: 70, mid: 180, luxury: 500 },
        foodPerDay: { budget: 25, mid: 60, luxury: 150 },
        transportPerDay: { budget: 10, mid: 30, luxury: 100 },
        attractions: [
            { name: 'Burj Khalifa', fee: 40 },
            { name: 'Dubai Mall', fee: 0 },
            { name: 'Palm Jumeirah', fee: 0 },
            { name: 'Desert Safari', fee: 60 },
            { name: 'Dubai Frame', fee: 15 },
            { name: 'Gold Souk', fee: 0 },
            { name: 'Dubai Marina', fee: 0 },
            { name: 'Aquaventure Waterpark', fee: 90 }
        ]
    },
    // Europe
    'paris': {
        destination: 'Paris, France',
        currency: 'USD',
        hotels: { budget: 80, mid: 200, luxury: 600 },
        foodPerDay: { budget: 30, mid: 70, luxury: 200 },
        transportPerDay: { budget: 12, mid: 25, luxury: 80 },
        attractions: [
            { name: 'Eiffel Tower', fee: 28 },
            { name: 'Louvre Museum', fee: 17 },
            { name: 'Notre-Dame Cathedral', fee: 0 },
            { name: 'Arc de Triomphe', fee: 13 },
            { name: 'Palace of Versailles', fee: 20 },
            { name: 'Montmartre', fee: 0 },
            { name: 'Champs-Élysées', fee: 0 },
            { name: 'Seine River Cruise', fee: 15 }
        ]
    },
    'london': {
        destination: 'London, UK',
        currency: 'USD',
        hotels: { budget: 90, mid: 220, luxury: 650 },
        foodPerDay: { budget: 35, mid: 80, luxury: 180 },
        transportPerDay: { budget: 15, mid: 30, luxury: 90 },
        attractions: [
            { name: 'Tower of London', fee: 33 },
            { name: 'British Museum', fee: 0 },
            { name: 'Buckingham Palace', fee: 30 },
            { name: 'London Eye', fee: 32 },
            { name: 'Westminster Abbey', fee: 27 },
            { name: 'Hyde Park', fee: 0 },
            { name: 'Tower Bridge', fee: 12 },
            { name: 'Big Ben', fee: 0 }
        ]
    },
    'rome': {
        destination: 'Rome, Italy',
        currency: 'USD',
        hotels: { budget: 60, mid: 160, luxury: 450 },
        foodPerDay: { budget: 25, mid: 60, luxury: 150 },
        transportPerDay: { budget: 8, mid: 20, luxury: 70 },
        attractions: [
            { name: 'Colosseum', fee: 18 },
            { name: 'Vatican Museums', fee: 20 },
            { name: 'Trevi Fountain', fee: 0 },
            { name: 'Pantheon', fee: 5 },
            { name: 'Roman Forum', fee: 16 },
            { name: 'Spanish Steps', fee: 0 },
            { name: 'St. Peter\'s Basilica', fee: 0 },
            { name: 'Sistine Chapel', fee: 20 }
        ]
    },
    'barcelona': {
        destination: 'Barcelona, Spain',
        currency: 'USD',
        hotels: { budget: 55, mid: 140, luxury: 380 },
        foodPerDay: { budget: 22, mid: 55, luxury: 130 },
        transportPerDay: { budget: 8, mid: 18, luxury: 60 },
        attractions: [
            { name: 'Sagrada Familia', fee: 26 },
            { name: 'Park Güell', fee: 10 },
            { name: 'La Rambla', fee: 0 },
            { name: 'Casa Batlló', fee: 35 },
            { name: 'Gothic Quarter', fee: 0 },
            { name: 'Camp Nou', fee: 28 },
            { name: 'La Boqueria Market', fee: 0 },
            { name: 'Barceloneta Beach', fee: 0 }
        ]
    },
    'amsterdam': {
        destination: 'Amsterdam, Netherlands',
        currency: 'USD',
        hotels: { budget: 70, mid: 170, luxury: 420 },
        foodPerDay: { budget: 28, mid: 65, luxury: 140 },
        transportPerDay: { budget: 10, mid: 22, luxury: 65 },
        attractions: [
            { name: 'Anne Frank House', fee: 16 },
            { name: 'Van Gogh Museum', fee: 22 },
            { name: 'Rijksmuseum', fee: 22 },
            { name: 'Canal Cruise', fee: 15 },
            { name: 'Vondelpark', fee: 0 },
            { name: 'Royal Palace', fee: 12 },
            { name: 'Jordaan District', fee: 0 },
            { name: 'Heineken Experience', fee: 23 }
        ]
    },
    // Americas
    'new york': {
        destination: 'New York City, USA',
        currency: 'USD',
        hotels: { budget: 120, mid: 280, luxury: 700 },
        foodPerDay: { budget: 40, mid: 90, luxury: 200 },
        transportPerDay: { budget: 15, mid: 35, luxury: 100 },
        attractions: [
            { name: 'Statue of Liberty', fee: 24 },
            { name: 'Empire State Building', fee: 44 },
            { name: 'Central Park', fee: 0 },
            { name: 'Times Square', fee: 0 },
            { name: 'Metropolitan Museum', fee: 30 },
            { name: '9/11 Memorial', fee: 26 },
            { name: 'Brooklyn Bridge', fee: 0 },
            { name: 'Top of the Rock', fee: 40 }
        ]
    },
    'cancun': {
        destination: 'Cancun, Mexico',
        currency: 'USD',
        hotels: { budget: 50, mid: 150, luxury: 400 },
        foodPerDay: { budget: 20, mid: 50, luxury: 120 },
        transportPerDay: { budget: 8, mid: 25, luxury: 70 },
        attractions: [
            { name: 'Chichen Itza', fee: 35 },
            { name: 'Xcaret Park', fee: 120 },
            { name: 'Isla Mujeres', fee: 15 },
            { name: 'Tulum Ruins', fee: 10 },
            { name: 'Cenote Ik Kil', fee: 12 },
            { name: 'Playa Delfines', fee: 0 },
            { name: 'Cozumel', fee: 20 },
            { name: 'Xel-Há', fee: 100 }
        ]
    },
    // Oceania
    'sydney': {
        destination: 'Sydney, Australia',
        currency: 'USD',
        hotels: { budget: 80, mid: 200, luxury: 500 },
        foodPerDay: { budget: 30, mid: 70, luxury: 160 },
        transportPerDay: { budget: 12, mid: 28, luxury: 80 },
        attractions: [
            { name: 'Sydney Opera House', fee: 25 },
            { name: 'Sydney Harbour Bridge Climb', fee: 180 },
            { name: 'Bondi Beach', fee: 0 },
            { name: 'Taronga Zoo', fee: 47 },
            { name: 'The Rocks', fee: 0 },
            { name: 'Darling Harbour', fee: 0 },
            { name: 'Blue Mountains', fee: 30 },
            { name: 'Royal Botanic Garden', fee: 0 }
        ]
    },
    // Default fallback for unknown destinations
    'default': {
        destination: 'Unknown Destination',
        currency: 'USD',
        hotels: { budget: 50, mid: 120, luxury: 300 },
        foodPerDay: { budget: 20, mid: 50, luxury: 120 },
        transportPerDay: { budget: 10, mid: 25, luxury: 70 },
        attractions: [
            { name: 'City Tour', fee: 25 },
            { name: 'Local Museum', fee: 15 },
            { name: 'Historic Site', fee: 10 },
            { name: 'Market Visit', fee: 0 },
            { name: 'Nature Park', fee: 8 },
            { name: 'Cultural Center', fee: 12 }
        ]
    }
};

/**
 * Search for travel data for a destination
 * Uses mock data - in production, this could integrate with real APIs
 * @param {string} destination - The travel destination
 * @returns {Object} Travel cost data
 */
function searchTravelData(destination) {
    const normalizedDest = destination.toLowerCase().trim();
    
    // Find matching destination from mock data
    let data = mockTravelData['default'];
    
    for (const key of Object.keys(mockTravelData)) {
        if (normalizedDest.includes(key) || key.includes(normalizedDest)) {
            data = { ...mockTravelData[key] };
            break;
        }
    }
    
    // If no match found, customize the default with the destination name
    if (data.destination === 'Unknown Destination') {
        data = {
            ...data,
            destination: destination.charAt(0).toUpperCase() + destination.slice(1)
        };
    }
    
    return {
        ...data,
        dataSource: 'mock',
        retrievedAt: new Date().toISOString()
    };
}

/**
 * Format search results as structured data for the AI agent
 * @param {string} destination - The travel destination
 * @returns {Object} Formatted travel research data
 */
function getResearchData(destination) {
    const data = searchTravelData(destination);
    
    return {
        destination: data.destination,
        currency: data.currency,
        costs: {
            accommodation: {
                budget: { perNight: data.hotels.budget, description: 'Hostels, budget hotels' },
                mid: { perNight: data.hotels.mid, description: 'Mid-range hotels, Airbnb' },
                luxury: { perNight: data.hotels.luxury, description: 'Luxury hotels, resorts' }
            },
            food: {
                budget: { perDay: data.foodPerDay.budget, description: 'Street food, local eateries' },
                mid: { perDay: data.foodPerDay.mid, description: 'Casual restaurants, cafes' },
                luxury: { perDay: data.foodPerDay.luxury, description: 'Fine dining, high-end restaurants' }
            },
            transport: {
                budget: { perDay: data.transportPerDay.budget, description: 'Public transport, walking' },
                mid: { perDay: data.transportPerDay.mid, description: 'Mix of public and taxi' },
                luxury: { perDay: data.transportPerDay.luxury, description: 'Private car, premium services' }
            }
        },
        attractions: data.attractions,
        dataSource: data.dataSource,
        retrievedAt: data.retrievedAt
    };
}

module.exports = {
    searchTravelData,
    getResearchData,
    mockTravelData
};
