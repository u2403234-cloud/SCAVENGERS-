/**
 * =====================================================
 * Agentic AI Travel Planner - Main Server
 * =====================================================
 * Express server that orchestrates the AI agents
 * for travel planning and cost estimation
 * =====================================================
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const planRoute = require('./routes/planRoute');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// ===== Request Logging =====
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ===== Routes =====
app.use('/api/plan', planRoute);

// ===== Health Check =====
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        geminiConfigured: !!process.env.GEMINI_API_KEY
    });
});

// ===== Error Handler =====
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ 
        error: 'Internal server error', 
        message: err.message 
    });
});

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(`\n🚀 Travel Planner API Server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔑 Gemini API: ${process.env.GEMINI_API_KEY ? 'Configured' : 'Not configured (using mock data)'}\n`);
});
