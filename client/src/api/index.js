const BASE_URL = 'http://localhost:5000/api';

/**
 * Analyzes a region for forest metrics using the backend AI.
 * @param {number} lat 
 * @param {number} lng 
 * @param {number} area - Area in hectares
 * @returns {Promise<Object>} Analysis data
 */
export const analyzeRegion = async (lat, lng, area) => {
    const response = await fetch(`${BASE_URL}/analyze`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ lat, lng, area })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
    }

    return await response.json();
};

/**
 * Calculates financial valuation based on carbon stock.
 * @param {number} area - Area in hectares
 * @param {number} treeCount 
 * @param {number} carbonStock - Tonnes/ha
 * @returns {Promise<Object>} Valuation data
 */
export const calculateValuation = async (area, treeCount, carbonStock) => {
    const response = await fetch(`${BASE_URL}/calculate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            area,
            treeCount,
            carbonStock
        })
    });

    if (!response.ok) {
        throw new Error('Valuation calculation failed');
    }

    return await response.json();
};

/**
 * Fetches address for coordinates using OpenStreetMap (Nominatim).
 * @param {number} lat 
 * @param {number} lng 
 * @returns {Promise<string>} Formatted address or "Unknown Location"
 */
export const fetchAddress = async (lat, lng) => {
    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await res.json();
        if (data && data.display_name) {
            // Shorten address for display: typically first 3 parts
            return data.display_name.split(',').slice(0, 3).join(', ');
        }
        return "Unknown Location";
    } catch (err) {
        console.error("Address lookup failed", err);
        return "Unknown Location";
    }
};
