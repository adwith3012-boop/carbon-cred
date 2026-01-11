import React, { useState, useEffect } from 'react';
import MapExplorer from './MapExplorer';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { analyzeRegion, calculateValuation, fetchAddress as getAddress } from '../api';

const generatePDFReport = (data, valuation) => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(22);
    doc.setTextColor(33, 33, 33);
    doc.text("Carbon Stock Analysis Report", 20, 20);

    // Timestamp
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);

    // Analysis Data Table
    doc.setFontSize(14);
    doc.setTextColor(33, 33, 33);
    doc.text("1. Satellite Analysis Data", 20, 45);

    autoTable(doc, {
        startY: 50,
        head: [['Metric', 'Value', 'Unit']],
        body: [
            ['Estimated Tree Count', data.treeCount.toLocaleString(), 'Trees'],
            ['Average NDVI', Number(data.ndvi).toFixed(3), 'Index (0-1)'],
            ['Forest Cover Density', Number(data.forestCover).toFixed(1), '%'],
            ['Total Carbon Stock', Number(data.carbonStock).toFixed(2), 'Tonnes/ha']
        ],
        theme: 'grid',
        headStyles: { fillColor: [74, 222, 128], textColor: [0, 0, 0] }
    });

    // Financial Valuation Table
    doc.text("2. Financial Valuation Model", 20, doc.lastAutoTable.finalY + 20);

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 25,
        head: [['Financial Metric', 'Projection']],
        body: [
            ['Total Carbon Credits', valuation?.credits || 'N/A'],
            ['Market Price per Credit', valuation?.pricePerCredit ? `INR ${valuation.pricePerCredit}` : 'N/A'],
            ['Gross Estimated Revenue', valuation?.totalValue ? `INR ${valuation.totalValue.toLocaleString()}` : 'N/A']
        ],
        theme: 'striped',
        headStyles: { fillColor: [22, 163, 74] }
    });

    // 3. Calculation Methodology (New Section)
    let finalY = doc.lastAutoTable.finalY + 25;

    // Check if new page is needed
    if (finalY > 220) {
        doc.addPage();
        finalY = 20;
    }

    doc.setFontSize(14);
    doc.setTextColor(33, 33, 33);
    doc.text("3. Calculation Methodology", 20, finalY);

    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);

    const steps = [
        "Step 1: Vegetation Indexing (NDVI)",
        "   Formula: NDVI = (NIR - RED) / (NIR + RED)",
        "   We analyze spectral bands from Sentinel-2 L2A imagery. NIR (Band 8) and Red (Band 4) are used to isolate chlorophyll activity.",
        "",
        "Step 2: Biomass Estimation (AGB)",
        "   Formula: AGB = 0.0673 * (rho * D^2 * H)^0.976",
        "   Where rho = Wood Density (avg 0.6g/cm3), D = Diameter at Breast Height (inferred via allometry), H = Tree Height.",
        "",
        "Step 3: Carbon Stock & CO2e",
        "   Carbon Stock = AGB * 0.47 (Carbon Fraction default IPPC)",
        "   CO2 Equivalent (Credits) = Carbon Stock * 3.67 (Ratio of CO2 molecular weight to C)"
    ];

    let currentY = finalY + 10;
    steps.forEach(line => {
        if (currentY > 270) {
            doc.addPage();
            currentY = 20;
        }

        if (line.startsWith("Step")) {
            doc.setFont("helvetica", "bold");
            doc.text(line, 20, currentY);
        } else if (line.trim().startsWith("Formula")) {
            doc.setFont("courier", "normal"); // Monospace for formula
            doc.text(line, 20, currentY);
        } else {
            doc.setFont("helvetica", "normal");
            const splitText = doc.splitTextToSize(line, 170); // Wrap text
            doc.text(splitText, 20, currentY);
            currentY += (splitText.length - 1) * 5; // Adjust for wrapping
        }
        currentY += 6;
    });

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("Verified by CarbonCred AI Satellite Verification Standard.", 20, 280);

    // Save
    doc.save(`CarbonCred_Report_${Date.now()}.pdf`);
};


// Simple CountUp Hook
const useCountUp = (end, duration = 2000) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let startTime;
        let animationFrame;
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            setCount(Math.floor(progress * end));
            if (progress < 1) {
                animationFrame = requestAnimationFrame(step);
            }
        };
        animationFrame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(animationFrame);
    }, [end, duration]);
    return count;
};

const AnimatedNumber = ({ value }) => {
    const count = useCountUp(value);
    return <span>{count.toLocaleString()}</span>;
};

const Dashboard = () => {
    const [analysisData, setAnalysisData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [valuation, setValuation] = useState(null);
    const [manualLat, setManualLat] = useState("");
    const [manualLng, setManualLng] = useState("");
    const [activeLocation, setActiveLocation] = useState(null);
    const [mapCenter, setMapCenter] = useState(null); // Track map center
    const [address, setAddress] = useState("");
    const [radius, setRadius] = useState(2000); // Default 2km

    const fetchAddress = async (lat, lng) => {
        const addr = await getAddress(lat, lng);
        setAddress(addr);
    };

    const handleManualAnalyze = () => {
        if (!manualLat || !manualLng) return;
        const lat = parseFloat(manualLat);
        const lng = parseFloat(manualLng);
        if (isNaN(lat) || isNaN(lng)) return;

        const loc = { lat, lng };
        setActiveLocation(loc); // Triggers map flyTo
        handleRegionSelect(loc);
    };

    // New handler for "Analyze Region" button
    const handleAnalyzeRegion = () => {
        if (mapCenter) {
            handleRegionSelect(mapCenter);
        }
    };

    const handleRegionSelect = async (latlng) => {
        setLoading(true);
        setAnalysisData(null);
        setValuation(null);
        setAddress("Locating...");

        try {
            // Area calculation: A = (PI * r^2) / 10000 (for hectares)
            const areaHectares = (Math.PI * Math.pow(radius, 2)) / 10000;

            // Parallel address lookup
            fetchAddress(latlng.lat, latlng.lng);

            // Step 1: Analyze
            // Using centralized API
            const data = await analyzeRegion(latlng.lat, latlng.lng, areaHectares);

            // Validate data structure
            if (!data || typeof data.treeCount !== 'number') {
                console.error("Invalid analysis data:", data);
                alert("Received invalid data from server.");
                setLoading(false);
                return;
            }

            setAnalysisData(data);

            // Step 2: Calculate
            if (data) {
                // Using centralized API
                const valData = await calculateValuation(
                    Math.round(areaHectares),
                    data.treeCount,
                    data.carbonStock
                );
                setValuation(valData);
            }

        } catch (error) {
            console.error("Analysis failed:", error);
            alert(`Analysis Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="layout-split">
            {/* LEFT SIDEBAR */}
            <aside className="sidebar">
                <header className="sidebar-header">
                    <Link to="/" className="brand">CarbonCred</Link>
                    <Link to="/" className="btn-icon" title="Back to Home">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                            <polyline points="9 22 9 12 15 12 15 22"></polyline>
                        </svg>
                    </Link>
                </header>

                <div className="sidebar-content">
                    <div className="section">
                        <h3>AI Satellite Analysis</h3>
                        <p className="helper-text">Our deep learning model identifies individual trees and biomass density from satellite imagery.</p>

                        <div className="status-box">
                            <div className={`status-led ${loading ? 'busy' : 'idle'}`}></div>
                            <span>{loading ? 'Scanning & Identifying Trees...' : 'System Ready'}</span>
                        </div>
                    </div>

                    <div className="section">
                        <h3>Manual Coordinates</h3>
                        <div className="manual-input-group">
                            <div className="input-row">
                                <input
                                    type="text"
                                    placeholder="Lat (e.g. 12.97)"
                                    className="dark-input"
                                    value={manualLat}
                                    onChange={(e) => setManualLat(e.target.value)}
                                />
                                <input
                                    type="text"
                                    placeholder="Lng (e.g. 77.59)"
                                    className="dark-input"
                                    value={manualLng}
                                    onChange={(e) => setManualLng(e.target.value)}
                                />
                            </div>
                            <button className="btn-secondary" onClick={handleManualAnalyze} disabled={loading}>
                                {loading ? 'Analyzing...' : 'Analyze Coordinates'}
                            </button>
                        </div>
                    </div>

                    {/* ADDRESS RESULT */}
                    {address && (
                        <div className="section">
                            <div className="address-box">
                                <span className="icon">📍</span>
                                <span className="text">{address}</span>
                            </div>
                        </div>
                    )}

                    <div className="section">
                        <h3>Analysis Settings</h3>
                        <label className="slider-label">Scan Radius: {(radius / 1000).toFixed(1)} km</label>
                        <input
                            type="range"
                            min="500"
                            max="10000"
                            step="500"
                            value={radius}
                            onChange={(e) => setRadius(Number(e.target.value))}
                            className="radius-slider"
                        />
                    </div>

                    <div className="divider"></div>

                    {/* RESULTS SECTION */}
                    {analysisData && (
                        <div className="results-feed fade-in">


                            <div className="metric-row">
                                <div className="metric">
                                    <label>Est. Trees</label>
                                    <div className="val text-glow" style={{ color: '#4ade80' }}>
                                        <AnimatedNumber value={analysisData.treeCount} />
                                    </div>
                                </div>
                                <div className="metric">
                                    <label>Vegetation Index</label>
                                    <div className="val">{Number(analysisData.ndvi).toFixed(3)}</div>
                                </div>
                            </div>

                            <div className="metric-large">
                                <label>Total Carbon Stock</label>
                                <div className="val-large text-glow">
                                    <AnimatedNumber value={Number(analysisData.carbonStock)} />
                                    <span className="unit">t/ha</span>
                                </div>
                            </div>

                            {valuation && (
                                <div className="valuation-card">
                                    <div className="val-header">Projected Value</div>
                                    <div className="money">₹{valuation.totalValue.toLocaleString()}</div>
                                    <div className="val-sub">
                                        Potential revenue from {valuation.credits} Carbon Credits
                                    </div>
                                </div>
                            )}
                            <button
                                className="btn-primary full-width"
                                onClick={() => generatePDFReport(analysisData, valuation)}
                                style={{ marginTop: '16px' }}
                            >
                                Generate PDF Report
                            </button>
                        </div>
                    )}

                    {!analysisData && !loading && (
                        <div className="empty-placeholder">
                            <div className="icon">🛰️</div>
                            <p>Select a forest region to begin scanning</p>
                        </div>
                    )}

                    <div className="heatmap-legend">
                        <h4>Visualization Key</h4>
                        <div className="legend-items">
                            <div className="item">
                                <span className="color c-tree"></span>
                                <span className="label">Identified Tree (High Confidence)</span>
                            </div>
                            <div className="item">
                                <span className="color c-scan"></span>
                                <span className="label">Scanning Region</span>
                            </div>
                        </div>
                    </div>


                    <div className="section" style={{ marginTop: '20px' }}>
                        <button
                            className="btn-analyze-region"
                            onClick={handleAnalyzeRegion}
                            disabled={loading}
                        >
                            {loading ? 'Scanning...' : 'Analyze Current View'}
                        </button>
                    </div>

                </div>
            </aside >

            {/* RIGHT MAIN */}
            < main className="map-canvas" >
                <MapExplorer
                    onRegionSelect={handleRegionSelect}
                    targetLocation={activeLocation}
                    radius={radius}
                    onCenterChange={setMapCenter}
                />
            </main >

            <style>{`
                .layout-split {
                    display: flex;
                    height: 100vh;
                    width: 100vw;
                    overflow: hidden;
                    background: #050505;
                }

                .sidebar {
                    width: 400px;
                    flex-shrink: 0;
                    background: rgba(10, 10, 10, 0.6); /* Translucent */
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border-right: 1px solid rgba(255, 255, 255, 0.05);
                    display: flex;
                    flex-direction: column;
                    z-index: 10;
                }

                .sidebar-header {
                    padding: 24px;
                    border-bottom: 1px solid #222;
                }
                .brand { font-weight: 700; font-size: 1.2rem; color: white; letter-spacing: -0.02em; text-decoration: none; }
                .btn-icon {
                    color: #666; font-size: 1.5rem; text-decoration: none;
                    transition: color 0.2s;
                    width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
                    border-radius: 4px; border: 1px solid transparent;
                }
                .btn-icon:hover { color: #4ade80; border-color: #333; background: #111; }

                /* Smooth Transitions */
                button, input, .btn-icon, .metric, .status-box {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .sidebar-content {
                    padding: 24px;
                    overflow-y: auto;
                    flex: 1;
                }

                .section { margin-bottom: 24px; }
                h3 { font-size: 1rem; color: white; margin-bottom: 8px; }
                .helper-text { color: #666; font-size: 0.85rem; line-height: 1.5; }

                .status-box {
                    margin-top: 16px;
                    background: #111;
                    padding: 12px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    font-size: 0.85rem;
                    color: #aaa;
                    border: 1px solid #222;
                }
                .status-led { width: 8px; height: 8px; border-radius: 50%; }
                .status-led.idle { 
                    background: #4ade80; 
                    box-shadow: 0 0 8px #4ade80;
                }
                .status-led.busy { background: #fbbf24; animation: pulse 0.5s infinite; }
                @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.3; } 100% { opacity: 1; } }

                .manual-input-group { display: flex; flex-direction: column; gap: 8px; }
                .input-row { display: flex; gap: 8px; }
                .dark-input {
                    background: #111; border: 1px solid #333; color: white; padding: 8px;
                    border-radius: 4px; width: 100%; font-size: 0.9rem;
                }
                .dark-input:focus { outline: none; border-color: #4ade80; }
                
                .address-box {
                    background: #1e1e1e; padding: 12px; border-radius: 6px;
                    display: flex; gap: 8px; align-items: flex-start;
                    font-size: 0.9rem; color: #ddd; border: 1px solid #333;
                }
                .radius-slider {
                    width: 100%; margin-top: 8px; cursor: pointer;
                    accent-color: #4ade80;
                }
                .slider-label { color: #888; font-size: 0.8rem; display: block; margin-bottom: 4px; }

                .btn-secondary {
                    background: #222; color: #ccc; border: 1px solid #333;
                    padding: 8px; border-radius: 4px; cursor: pointer; transition: all 0.2s;
                    font-size: 0.85rem; font-weight: 500;
                }
                .btn-secondary:hover { background: #333; color: white; border-color: #555; }
                .btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }

                .btn-analyze-region {
                    background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
                    color: black;
                    border: none;
                    padding: 12px;
                    border-radius: 8px;
                    width: 100%;
                    font-weight: 600;
                    font-size: 0.95rem;
                    cursor: pointer;
                    box-shadow: 0 4px 12px rgba(74, 222, 128, 0.2);
                }
                .btn-analyze-region:hover {
                    box-shadow: 0 6px 16px rgba(74, 222, 128, 0.4);
                    transform: translateY(-1px);
                }
                .btn-analyze-region:disabled {
                    opacity: 0.7;
                    cursor: wait;
                    transform: none;
                    filter: grayscale(0.5);
                }
            
                .divider { height: 1px; background: #222; margin: 24px 0; }

                .metric-row { display: flex; gap: 16px; margin-bottom: 24px; }
                .metric { flex: 1; background: #111; padding: 16px; border-radius: 8px; border: 1px solid #222; }
                .metric label { display: block; color: #666; font-size: 0.75rem; margin-bottom: 4px; text-transform: uppercase; }
                .metric .val { font-size: 1.25rem; color: white; font-weight: 600; }

                .metric-large { margin-bottom: 32px; }
                .metric-large label { color: #888; font-size: 0.9rem; }
                .val-large { font-size: 2.5rem; color: white; font-weight: 300; margin-top: 4px; }
                .unit { color: #555; font-size: 1rem; }

                .valuation-card {
                    background: linear-gradient(145deg, #4ade8010, transparent);
                    border: 1px solid #4ade8030;
                    padding: 24px;
                    border-radius: 12px;
                }
                .val-header { color: #4ade80; font-size: 0.85rem; font-weight: 600; text-transform: uppercase; margin-bottom: 8px; }
                .money { font-size: 2rem; color: white; font-weight: 700; letter-spacing: -0.02em; }
                .val-sub { color: #666; font-size: 0.85rem; margin-top: 4px; margin-bottom: 20px; }
                
                .empty-placeholder { text-align: center; color: #444; margin-top: 40px; }
                .empty-placeholder .icon { font-size: 2rem; opacity: 0.3; margin-bottom: 12px; }

                .heatmap-legend { margin-top: auto; padding-top: 40px; }
                .heatmap-legend h4 { font-size: 0.8rem; color: #666; margin-bottom: 12px; text-transform: uppercase; }
                .item { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: #888; margin-bottom: 6px; }
                .color { width: 12px; height: 12px; border-radius: 50%; }
                .c-tree { background: #4ade80; box-shadow: 0 0 8px #4ade8060; }
                .c-scan { 
                    background: transparent; 
                    border: 1px solid #4ade80;
                    animation: pulse 1.5s infinite; /* Working animation */
                }
                .label { color: #888; }

                .map-canvas {
                    flex: 1;
                    background: #000;
                    position: relative;
                }

                @media (max-width: 768px) {
                    .layout-split { flex-direction: column-reverse; }
                    .sidebar { 
                        width: 100%; 
                        height: 50%; /* Half screen for controls */
                        border-right: none;
                        border-top: 1px solid #222;
                    }
                    .map-canvas { height: 50%; }
                    .metric-row { flex-direction: column; gap: 12px; }
                    .brand { font-size: 1rem; }
                    .btn-icon { width: 28px; height: 28px; }
                    .sidebar-header { padding: 16px; }
                    .sidebar-content { padding: 16px; }
                    
                    /* Adjust valuation card for small screens */
                    .money { font-size: 1.75rem; }
                    .val-sub { margin-bottom: 12px; }
                }
            `}</style>
        </div >
    );
};

export default Dashboard;
