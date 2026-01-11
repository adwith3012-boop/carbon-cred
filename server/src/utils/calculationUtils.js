const calculateCredits = (area, treeCount, carbonStock) => {
    // 1 Carbon Credit = 1 Ton of CO2
    // Carbon Stock provided is in Tonnes/ha (Scientific AGB estimate)
    const totalCarbon = carbonStock * area;

    // CO2 Equivalent = Carbon * 3.67 (molecular weight ratio 44/12)
    const co2_sequestered = totalCarbon * 3.67;

    // Conservative crediting (buffer of 10% for uncertainty)
    const creditable_co2 = co2_sequestered * 0.90;

    const credits = Math.floor(creditable_co2);

    // Market Price in INR (Mock)
    const pricePerCredit = 750; // INR
    const totalValue = credits * pricePerCredit;

    return {
        credits,
        pricePerCredit,
        currency: 'INR',
        totalValue,
        description: `Scientific AGB Model: ${area}ha, ~${treeCount} trees. Buffer -10%.`
    };
};

module.exports = { calculateCredits };
