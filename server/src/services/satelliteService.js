// Native fetch is available in Node 18+

const fetchRealData = async (lat, lng) => {
    try {
        // Open-Meteo API (Free, Copernicus Data)
        // Switch to DAILY data to ensure we get consistent results regardless of time of day (Night vs Day)
        // using soil_moisture_0_to_1cm_mean and shortwave_radiation_sum
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=soil_moisture_0_to_1cm_mean,shortwave_radiation_sum&timezone=auto&forecast_days=1`;

        console.log(`🛰️ Fetching Satellite Data: ${url}`);
        const response = await global.fetch(url);

        if (!response.ok) throw new Error(`API Error: ${response.status}`);

        const data = await response.json();

        if (!data.daily) throw new Error("No daily data available");

        // Normalize Data for ML Model (Inputs expected around 0.0 - 1.0)

        // Soil Moisture Mean: m³/m³. Range 0.0 - 0.6 usually.
        let soilRaw = data.daily.soil_moisture_0_to_1cm_mean[0];
        let soilNormalized = Math.min(1, Math.max(0, soilRaw / 0.6));

        // Radiation Sum: MJ/m². Range 0 - 30 usually.
        // Higher radiation = more potential for photosynthesis (assuming water exists)
        let sunRaw = data.daily.shortwave_radiation_sum[0];
        let sunNormalized = Math.min(1, Math.max(0, sunRaw / 25)); // Normalize against 25 MJ/m²

        // NDVI Proxy: Combination of moisture and sun (simplified physics)
        // High sun + High moisture = High Greenery
        let ndviProxy = (soilNormalized * 0.6) + (sunNormalized * 0.4);

        return {
            soil: soilNormalized,
            ndvi: ndviProxy,
            raw: {
                soil: soilRaw,
                sun: sunRaw
            }
        };

    } catch (error) {
        console.error("⚠️ Satellite API Failed, switching to simulation:", error.message);
        return null; // Signal to use fallback
    }
};

module.exports = { fetchRealData };
