const mlService = require('../services/mlService');

const retrain = async (req, res) => {
    try {
        const result = await mlService.retrainModel();

        res.json({
            message: 'Model retrained and reloaded successfully',
            stats: result.stats,
            testPrediction: result.testResult
        });
    } catch (error) {
        res.status(500).json({ error: 'Model training failed' });
    }
};

module.exports = { retrain };
