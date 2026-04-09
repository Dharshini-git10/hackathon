// ===== IMPORT DEPENDENCIES =====
const http = require('http');
const url = require('url');

// ===== INITIALIZE HTTP SERVER =====
const PORT = 3000;

// ===== MIDDLEWARE =====
// Manual CORS headers
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Parse JSON request bodies manually
function parseJsonBody(req, callback) {
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });
  req.on('end', () => {
    try {
      const data = JSON.parse(body);
      callback(null, data);
    } catch (error) {
      callback(error);
    }
  });
}

// ===== SAMPLE DATA FOR ITINERARY GENERATION =====
const activitiesDatabase = {
  adventure: {
    outdoor: [
      {
        name: 'Mountain Hiking',
        description: 'Explore scenic trails with breathtaking views',
        time: '6:00 AM - 12:00 PM',
        costEstimate: 50
      },
      {
        name: 'Rock Climbing',
        description: 'Challenge yourself with an exciting climbing experience',
        time: '8:00 AM - 4:00 PM',
        costEstimate: 80
      },
      {
        name: 'Water Sports',
        description: 'Try surfing, kayaking, or paddleboarding in pristine waters',
        time: '9:00 AM - 5:00 PM',
        costEstimate: 100
      },
      {
        name: 'Zip-lining Adventure',
        description: 'Experience the thrill of zip-lining through forests',
        time: '10:00 AM - 3:00 PM',
        costEstimate: 75
      },
      {
        name: 'Mountain Biking',
        description: 'Ride through challenging and scenic trails',
        time: '7:00 AM - 2:00 PM',
        costEstimate: 60
      },
      {
        name: 'Paragliding',
        description: 'Soar through the sky with panoramic views',
        time: '8:00 AM - 11:00 AM',
        costEstimate: 150
      }
    ],
    indoor: [
      {
        name: 'Indoor Rock Climbing',
        description: 'Practice climbing in a safe, climate-controlled facility',
        time: '2:00 PM - 6:00 PM',
        costEstimate: 40
      },
      {
        name: 'Escape Room Challenge',
        description: 'Solve puzzles and uncover mysteries in an escape room',
        time: '3:00 PM - 5:00 PM',
        costEstimate: 30
      },
      {
        name: 'Obstacle Course',
        description: 'Complete an intense indoor obstacle course challenge',
        time: '10:00 AM - 1:00 PM',
        costEstimate: 45
      },
      {
        name: 'Indoor Skydiving',
        description: 'Experience the sensation of skydiving indoors',
        time: '11:00 AM - 2:00 PM',
        costEstimate: 120
      }
    ]
  },
  culture: {
    outdoor: [
      {
        name: 'Museum & Art Gallery Tour',
        description: 'Explore world-class museums and contemporary art galleries',
        time: '9:00 AM - 4:00 PM',
        costEstimate: 30
      },
      {
        name: 'Historical Walking Tour',
        description: 'Guided tour through historical landmarks and heritage sites',
        time: '10:00 AM - 2:00 PM',
        costEstimate: 40
      },
      {
        name: 'Temple & Sacred Site Visit',
        description: 'Visit ancient temples and experience spiritual culture',
        time: '6:00 AM - 12:00 PM',
        costEstimate: 25
      },
      {
        name: 'Local Market Exploration',
        description: 'Experience authentic local culture and traditions',
        time: '8:00 AM - 12:00 PM',
        costEstimate: 35
      },
      {
        name: 'Heritage Site Tour',
        description: 'Discover UNESCO World Heritage sites and cultural landmarks',
        time: '10:00 AM - 3:00 PM',
        costEstimate: 50
      },
      {
        name: 'Street Art & Graffiti Tour',
        description: 'Discover vibrant street art and cultural murals',
        time: '11:00 AM - 2:00 PM',
        costEstimate: 30
      }
    ],
    indoor: [
      {
        name: 'Fine Art Gallery Visit',
        description: 'Browse contemporary and classical art collections',
        time: '10:00 AM - 5:00 PM',
        costEstimate: 25
      },
      {
        name: 'Traditional Craft Workshop',
        description: 'Learn traditional crafts and cultural skills from experts',
        time: '2:00 PM - 5:00 PM',
        costEstimate: 60
      },
      {
        name: 'Theater & Performance Show',
        description: 'Enjoy traditional or modern theatrical performances',
        time: '7:00 PM - 9:00 PM',
        costEstimate: 80
      },
      {
        name: 'Pottery & Ceramics Class',
        description: 'Create your own pottery pieces with expert guidance',
        time: '2:00 PM - 5:00 PM',
        costEstimate: 50
      }
    ]
  },
  relaxation: {
    outdoor: [
      {
        name: 'Beach Relaxation',
        description: 'Relax on pristine sandy beaches with crystal waters',
        time: '8:00 AM - 5:00 PM',
        costEstimate: 0
      },
      {
        name: 'Morning Yoga Session',
        description: 'Start your day with peaceful yoga in nature',
        time: '6:00 AM - 8:00 AM',
        costEstimate: 20
      },
      {
        name: 'Nature Walking',
        description: 'Peaceful walks through scenic nature trails',
        time: '9:00 AM - 11:00 AM',
        costEstimate: 0
      },
      {
        name: 'Picnic in Paradise',
        description: 'Enjoy a leisurely picnic in a scenic location',
        time: '12:00 PM - 3:00 PM',
        costEstimate: 40
      },
      {
        name: 'Sunset Viewing',
        description: 'Watch a spectacular sunset from a beautiful viewpoint',
        time: '5:00 PM - 7:00 PM',
        costEstimate: 0
      },
      {
        name: 'Garden Meditation',
        description: 'Meditate in peaceful botanical gardens',
        time: '7:00 AM - 9:00 AM',
        costEstimate: 15
      }
    ],
    indoor: [
      {
        name: 'Spa & Massage Treatment',
        description: 'Rejuvenating spa treatments and therapeutic massages',
        time: '10:00 AM - 2:00 PM',
        costEstimate: 100
      },
      {
        name: 'Meditation Retreat',
        description: 'Guided meditation and mindfulness session',
        time: '2:00 PM - 4:00 PM',
        costEstimate: 50
      },
      {
        name: 'Movie Marathon',
        description: 'Relax with a movie at a luxury cinema',
        time: '2:00 PM - 7:00 PM',
        costEstimate: 20
      },
      {
        name: 'Sound Bath Therapy',
        description: 'Experience healing through sound vibrations',
        time: '3:00 PM - 4:30 PM',
        costEstimate: 60
      }
    ]
  },
  food: {
    outdoor: [
      {
        name: 'Street Food Tour',
        description: 'Taste authentic local street food delicacies',
        time: '10:00 AM - 1:00 PM',
        costEstimate: 35
      },
      {
        name: 'Local Food Market Visit',
        description: 'Explore farmers markets and food stalls',
        time: '8:00 AM - 12:00 PM',
        costEstimate: 40
      },
      {
        name: 'Outdoor BBQ Experience',
        description: 'Enjoy traditional BBQ in outdoor setting',
        time: '6:00 PM - 8:00 PM',
        costEstimate: 60
      },
      {
        name: 'Farm-to-Table Dining',
        description: 'Dine at farms with fresh local produce',
        time: '12:00 PM - 3:00 PM',
        costEstimate: 75
      },
      {
        name: 'Food Festival Exploration',
        description: 'Experience local food festivals and culinary events',
        time: '11:00 AM - 6:00 PM',
        costEstimate: 50
      },
      {
        name: 'Fruit Picking & Tasting',
        description: 'Pick fresh fruits directly from orchards',
        time: '9:00 AM - 12:00 PM',
        costEstimate: 35
      }
    ],
    indoor: [
      {
        name: 'Fine Dining Experience',
        description: 'Enjoy Michelin-star quality cuisine',
        time: '7:00 PM - 10:00 PM',
        costEstimate: 150
      },
      {
        name: 'Cooking Class',
        description: 'Learn to cook authentic local cuisine from chefs',
        time: '10:00 AM - 1:00 PM',
        costEstimate: 80
      },
      {
        name: 'Wine & Cheese Tasting',
        description: 'Sophisticated tasting experience with expert pairing',
        time: '3:00 PM - 5:00 PM',
        costEstimate: 100
      },
      {
        name: 'Chocolate Making Workshop',
        description: 'Create your own chocolates with professional guidance',
        time: '2:00 PM - 4:00 PM',
        costEstimate: 70
      }
    ]
  }
};

// ===== HELPER FUNCTION: SIMULATE WEATHER =====
/**
 * Simulates random weather conditions
 * @returns {Object} Contains weather type and description
 */
function simulateWeather() {
  const random = Math.random();
  if (random < 0.5) {
    return {
      condition: 'rainy',
      description: '⛈️ Rainy weather expected',
      message: 'Due to rain, your itinerary has been adjusted with indoor activities.'
    };
  } else {
    return {
      condition: 'sunny',
      description: '☀️ Sunny weather expected',
      message: 'Perfect weather for outdoor adventures!'
    };
  }
}

// ===== HELPER FUNCTION: GET ACTIVITIES BASED ON WEATHER =====
/**
 * Selects appropriate activities based on weather conditions
 * @param {String} interest - User's interest category
 * @param {String} weatherCondition - Weather type (sunny/rainy)
 * @returns {Array} Array of activities suitable for weather
 */
function getActivitiesByWeather(interest, weatherCondition) {
  const activityType = weatherCondition === 'rainy' ? 'indoor' : 'outdoor';
  const activities = activitiesDatabase[interest][activityType];
  
  // Shuffle and return random activities
  return activities.sort(() => Math.random() - 0.5);
}

// ===== HELPER FUNCTION: FILTER ACTIVITIES BY ENERGY LEVEL =====
/**
 * Filters activities based on user's energy level
 * @param {Array} activities - Array of activities
 * @param {Number} energyLevel - Energy level (1-10)
 * @returns {Array} Filtered activities
 */
function filterByEnergyLevel(activities, energyLevel) {
  let maxActivities = 2;
  
  if (energyLevel <= 3) {
    maxActivities = 1; // Low energy - fewer activities
  } else if (energyLevel >= 7) {
    maxActivities = 3; // High energy - more activities
  }
  
  return activities.slice(0, maxActivities);
}

// ===== HELPER FUNCTION: CALCULATE COST ESTIMATE =====
/**
 * Calculates estimated cost for activities
 * @param {Array} dayPlans - Array of day plans
 * @returns {Number} Total estimated cost
 */
function calculateTotalCost(dayPlans) {
  return dayPlans.reduce((total, day) => {
    const dayCost = day.activities.reduce((sum, activity) => sum + activity.costEstimate, 0);
    return total + dayCost;
  }, 0);
}

// ===== MAIN FUNCTION: GENERATE ITINERARY =====
/**
 * Generates a complete 3-day travel itinerary
 * @param {Object} userPreferences - User's travel preferences
 * @returns {Object} Complete itinerary with activities and weather info
 */
function generateItinerary(userPreferences) {
  const { destination, budget, interests, travelDates, energyLevel } = userPreferences;
  
  // Simulate weather
  const weather = simulateWeather();
  
  // Get activities suitable for weather
  const allActivities = getActivitiesByWeather(interests, weather.condition);
  
  // Create 3-day plan
  const dayPlans = [];
  const dailyBudget = Math.floor(budget / 3);
  
  for (let day = 1; day <= 3; day++) {
    // Filter activities based on energy level
    const dayActivities = filterByEnergyLevel(allActivities, energyLevel);
    
    // Get diverse activities for each day
    const activitiesForDay = dayActivities.slice((day - 1) % dayActivities.length, day % dayActivities.length + 2);
    
    dayPlans.push({
      day: day,
      activities: activitiesForDay.length > 0 ? activitiesForDay : dayActivities.slice(0, 2),
      estimatedDailyCost: dailyBudget
    });
  }
  
  // Calculate total cost
  const totalEstimatedCost = calculateTotalCost(dayPlans);
  
  // Return complete itinerary
  return {
    success: true,
    destination: destination,
    travelDates: travelDates,
    interests: interests,
    energyLevel: energyLevel,
    weather: {
      condition: weather.condition,
      description: weather.description,
      adaptationMessage: weather.message
    },
    itinerary: dayPlans,
    budgetInfo: {
      totalBudget: budget,
      estimatedSpending: totalEstimatedCost,
      dailyBudget: Math.floor(budget / 3),
      budgetBreakdown: dayPlans.map((day, index) => ({
        day: index + 1,
        estimatedCost: day.estimatedDailyCost
      }))
    },
    timestamp: new Date().toISOString()
  };
}

// ===== REQUEST HANDLER =====
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const path = parsedUrl.pathname;

  // Set CORS headers for all requests
  setCorsHeaders(res);

  // Handle preflight OPTIONS requests
  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // ===== API ENDPOINT 1: HEALTH CHECK =====
  if (method === 'GET' && path === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'success',
      message: 'Server is running',
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // ===== API ENDPOINT 2: GENERATE ITINERARY =====
  if (method === 'POST' && path === '/generate-itinerary') {
    parseJsonBody(req, (error, body) => {
      if (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          message: 'Invalid JSON in request body'
        }));
        return;
      }

      try {
        // Extract user preferences from request
        const { destination, budget, interests, travelDates, energyLevel } = body;

        // Validate required fields
        if (!destination || !budget || !interests || !travelDates || !energyLevel) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            success: false,
            message: 'Missing required fields',
            requiredFields: ['destination', 'budget', 'interests', 'travelDates', 'energyLevel']
          }));
          return;
        }

        // Validate interests
        const validInterests = ['adventure', 'culture', 'relaxation', 'food'];
        if (!validInterests.includes(interests)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            success: false,
            message: 'Invalid interest. Must be one of: adventure, culture, relaxation, food'
          }));
          return;
        }

        // Validate budget
        if (budget < 100) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            success: false,
            message: 'Budget must be at least $100'
          }));
          return;
        }

        // Validate energy level
        if (energyLevel < 1 || energyLevel > 10) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            success: false,
            message: 'Energy level must be between 1 and 10'
          }));
          return;
        }

        // Generate itinerary
        const itinerary = generateItinerary({
          destination,
          budget,
          interests,
          travelDates,
          energyLevel
        });

        // Log the request
        console.log(`✅ Itinerary generated for ${destination} (Energy: ${energyLevel}, Weather: ${itinerary.weather.condition})`);

        // Send response
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(itinerary));

      } catch (error) {
        console.error('❌ Error generating itinerary:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          message: 'Error generating itinerary',
          error: error.message
        }));
      }
    });
    return;
  }

  // ===== FALLBACK ROUTE =====
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      'GET /health',
      'POST /generate-itinerary'
    ]
  }));
});

// ===== START SERVER =====
server.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║   🚀 Travel Itinerary Backend Server Started   ║');
  console.log(`║   🌐 Server running on http://localhost:${PORT}         ║`);
  console.log('║   📝 Available Endpoints:                       ║');
  console.log('║      • GET  /health                            ║');
  console.log('║      • POST /generate-itinerary                ║');
  console.log('╚════════════════════════════════════════════════╝');
  console.log('');
});

// ===== GRACEFUL SHUTDOWN =====
process.on('SIGTERM', () => {
  console.log('✋ SIGTERM signal received: closing HTTP server');
  process.exit(0);
});