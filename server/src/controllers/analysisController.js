const mlService = require('../services/mlService');
const calculationUtils = require('../utils/calculationUtils');

const analyze = async (req, res) => {
    const { lat, lng, area } = req.body; // Expect area in hectares
    if (!lat || !lng) {
        return res.status(400).json({ error: 'Coordinates required' });
    }

    console.log(`Analyzing region: ${lat}, ${lng} (Area: ${area || 1} ha)`);
    // Simulate processing delay (reduced, since we have real network latency now)
    setTimeout(async () => {
        try {
            const data = await mlService.generateSatelliteData(lat, lng, area || 1);
            res.json(data);
        } catch (error) {
            console.error("Analysis Error", error);
            res.status(500).json({ error: "Analysis failed" });
        }
    }, 500);
};

const calculate = (req, res) => {
    const { area, treeCount, carbonStock } = req.body;

    if (!area || !treeCount || !carbonStock) {
        return res.status(400).json({ error: 'Missing parameters for calculation' });
    }

    const valuation = calculationUtils.calculateCredits(area, treeCount, carbonStock);
    res.json(valuation);
};

const getMarketTrends = (req, res) => {
    // Mock historical data
    const trends = [
        { month: 'Jan', price: 650 },
        { month: 'Feb', price: 680 },
        { month: 'Mar', price: 720 },
        { month: 'Apr', price: 710 },
        { month: 'May', price: 750 },
        { month: 'Jun', price: 780 }
    ];
    res.json(trends);
};

module.exports = { analyze, calculate, getMarketTrends };
