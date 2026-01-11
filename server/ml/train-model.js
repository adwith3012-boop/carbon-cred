const synaptic = require('synaptic');
const fs = require('fs');
const path = require('path');
const { Layer, Network, Trainer } = synaptic;

// 1. Generate Synthetic Satellite Data
const generateData = (samples) => {
    const data = [];
    for (let i = 0; i < samples; i++) {
        const ndvi = Math.random() * 0.5 + 0.3; // 0.3 to 0.8
        const soil = Math.random() * 0.6 + 0.2;

        // Logic: Higher NDVI + Higher Soil Moisture = More Trees
        let treeDensity = (ndvi * 0.7) + (soil * 0.3);

        // Add noise
        treeDensity += (Math.random() - 0.5) * 0.1;

        // Clamp to 0-1
        treeDensity = Math.max(0, Math.min(1, treeDensity));

        data.push({
            input: [ndvi, soil],
            output: [treeDensity]
        });
    }
    return data;
};

const trainModel = async () => {
    console.log("🌱 Initializing CarbonCred ML Training Pipeline (Synaptic)...");

    const trainingData = generateData(1000);
    console.log(`📊 Generated ${trainingData.length} synthetic training samples.`);

    // 2. Configure Neural Network (2 inputs -> 4 hidden -> 1 output)
    const inputLayer = new Layer(2);
    const hiddenLayer = new Layer(4);
    const outputLayer = new Layer(1);

    inputLayer.project(hiddenLayer);
    hiddenLayer.project(outputLayer);

    const myNetwork = new Network({
        input: inputLayer,
        hidden: [hiddenLayer],
        output: outputLayer
    });

    // 3. Train
    console.log("🧠 Training Neural Network...");
    const trainer = new Trainer(myNetwork);
    const stats = trainer.train(trainingData, {
        rate: 0.1,
        iterations: 2000,
        error: 0.005,
        shuffle: true,
        log: 100,
        cost: Trainer.cost.MSE
    });

    console.log(`✅ Training Complete! Final Error: ${stats.error}`);

    // 4. Save Model
    const modelPath = path.join(__dirname, 'tree-model.json');
    const exported = myNetwork.toJSON();
    fs.writeFileSync(modelPath, JSON.stringify(exported));

    console.log(`💾 Model saved to: ${modelPath}`);

    // 5. Test Prediction
    const testInput = [0.75, 0.6]; // High NDVI, High Soil
    const output = myNetwork.activate(testInput);
    // Denormalize: Let's say max density is 2000 trees/ha
    const predictedTrees = output[0] * 2000;

    console.log(`🧪 Test Prediction (NDVI 0.75): ${predictedTrees.toFixed(0)} est. trees/ha`);

    return {
        stats,
        modelPath,
        testResult: predictedTrees
    };
};

module.exports = { trainModel };

