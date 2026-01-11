const synaptic = require('synaptic');
const fs = require('fs');
const path = require('path');
const { Network } = synaptic;
const { trainModel } = require('../../ml/train-model');

let treeNetwork = null;
const MODEL_PATH = path.join(__dirname, '../../ml/tree-model.json');

const loadModel = () => {
    try {
        if (fs.existsSync(MODEL_PATH)) {
            const modelJson = JSON.parse(fs.readFileSync(MODEL_PATH));
            treeNetwork = Network.fromJSON(modelJson);
            console.log("🧠 ML Model Loaded Successfully!");
            return true;
        }
    } catch (error) {
        console.error("Scale Error: Could not load ML model.", error);
    }
    return false;
};

// Initial Load
loadModel();

const satelliteService = require('./satelliteService');

const generateSatelliteData = async (lat, lng, area = 1) => {
    // 1. Fetch Real Satellite/weather Data
    const realData = await satelliteService.fetchRealData(lat, lng);

    let ndvi, soil;

    if (realData) {
        console.log("🌍 Using Real Satellite Data Inputs");
        ndvi = realData.ndvi;
        soil = realData.soil;
    } else {
        // Fallback: Simulate
        const seed = Math.abs(lat + lng);
        ndvi = 0.3 + (seed % 0.5);
        soil = 0.2 + (seed % 0.6);
    }

    // 2. AI Inference (If model loaded)
    let predictedDensity = 0;
    if (treeNetwork) {
        // Activate Network: [NDVI, Soil] -> [Density (0-1)]
        const output = treeNetwork.activate([ndvi, soil]);
        predictedDensity = output[0];
    } else {
        // Fallback if no model
        predictedDensity = (ndvi * 0.7) + (soil * 0.3);
    }

    // Denormalize: Max density approx 1500 trees/ha for this region
    // Ensure we don't get negative values
    const densityFactor = Math.max(0, predictedDensity);
    const estimatedTrees = Math.floor(densityFactor * 1500 * area);

    // --- Scientific Metrics for AGB Calculation ---
    // Simulating average tree characteristics based on 'maturity' (inferred from NDVI/Density)
    // Higher Density/NDVI usually implies older/healthier forest in this model context

    // Height (H) in meters: Young forest ~5m, Mature ~25m
    const avgTreeHeight = 5 + (densityFactor * 20);

    // Diameter at Breast Height (DBH) in cm: Young ~10cm, Mature ~60cm
    // Converted to meters for formula if needed, but standard Allometric often uses cm. 
    // Let's assume the formula needs cm.
    const avgDBH = 10 + (densityFactor * 50);

    // Wood Density (rho) in g/cm3. Tropical/Subtropical average.
    const woodDensity = 0.6;

    // --- AGB Calculation (Chave et al. 2014) ---
    // AGB_est (kg) = 0.0673 * (rho * DBH^2 * H)^0.976
    // Note: DBH in cm, H in m, rho in g/cm3
    const AGB_kg = 0.0673 * Math.pow(woodDensity * Math.pow(avgDBH, 2) * avgTreeHeight, 0.976);

    // Total Biomass in Tonnes
    const totalAGB_tonnes = (AGB_kg * estimatedTrees) / 1000;

    // Carbon Stock (Tonnes) = AGB * 0.47 (IPCC fraction)
    const totalCarbonStock = totalAGB_tonnes * 0.47;

    // Carbon Stock per Hectare
    const carbonStockPerHa = area > 0 ? totalCarbonStock / area : 0;

    return {
        ndvi: ndvi,
        soilMoisture: soil,
        forestCover: parseFloat((densityFactor * 100).toFixed(1)), // % cover based on density

        // Detailed scientific metrics for transparency
        avgTreeHeight: parseFloat(avgTreeHeight.toFixed(2)),
        avgDBH: parseFloat(avgDBH.toFixed(2)),
        woodDensity: woodDensity,

        // Scientific Result
        carbonStock: parseFloat(carbonStockPerHa.toFixed(2)), // tons/ha

        treeCount: estimatedTrees,
        analyzedAt: new Date().toISOString(),
        isRealData: !!realData
    };
};

const retrainModel = async () => {
    console.log("🔄 Triggering ML Model Retraining...");
    try {
        const result = await trainModel();

        // Reload model into memory
        if (fs.existsSync(result.modelPath)) {
            const modelJson = JSON.parse(fs.readFileSync(result.modelPath));
            treeNetwork = Network.fromJSON(modelJson);
            console.log("🧠 ML Model Reloaded Successfully!");
        }
        return result;
    } catch (error) {
        console.error("Training failed:", error);
        throw error;
    }
};

module.exports = {
    loadModel,
    generateSatelliteData,
    retrainModel
};
