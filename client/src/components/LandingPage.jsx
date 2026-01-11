import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import createGlobe from 'cobe';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

// ... ScrollReveal component ...

// Simulated Multi-Market Data Hook
const useMultiMarketData = (activeMarket) => {
    const [data, setData] = useState([]);

    // Market configurations
    const markets = {
        'cct': { base: 25, vol: 2, min: 20 },
        'eu_ets': { base: 85, vol: 1.5, min: 80 },
        'ca_ct': { base: 35, vol: 1, min: 30 }
    };

    useEffect(() => {
        setData([]); // Clear on switch

        // Initial Data Generation
        const config = markets[activeMarket];
        const initialData = Array.from({ length: 20 }, (_, i) => ({
            time: new Date(Date.now() - (20 - i) * 1000).toLocaleTimeString([], { hour12: false }),
            price: config.base + (Math.random() - 0.5) * 5
        }));
        setData(initialData);

        const interval = setInterval(() => {
            setData(prev => {
                if (prev.length === 0) return prev;
                const lastPrice = prev[prev.length - 1].price;
                const change = (Math.random() - 0.5) * config.vol;
                const newPrice = Math.max(config.min, lastPrice + change);

                const newPoint = {
                    time: new Date().toLocaleTimeString([], { hour12: false }),
                    price: newPrice
                };
                return [...prev.slice(1), newPoint];
            });
        }, 2000);

        return () => clearInterval(interval);
    }, [activeMarket]);

    return data;
};

const MarketGraph = () => {
    const [activeMarket, setActiveMarket] = useState('cct');
    const data = useMultiMarketData(activeMarket);

    const marketInfo = {
        'cct': {
            name: "Voluntary Carbon Credit",
            code: "CCT",
            desc: "Global aggregated index for nature-based avoidance offsets.",
            vol: "2.4M"
        },
        'eu_ets': {
            name: "EU Emissions Trading",
            code: "EUA",
            desc: "European Union Allowance prices for mandatory compliance.",
            vol: "12.8M"
        },
        'ca_ct': {
            name: "California Cap-and-Trade",
            code: "CCA",
            desc: "California Carbon Allowances for industrial compliance.",
            vol: "5.1M"
        }
    };

    const currentInfo = marketInfo[activeMarket];
    const currentPrice = data[data.length - 1]?.price.toFixed(2) || "0.00";
    const trend = data.length > 5 && data[data.length - 1]?.price > data[data.length - 5]?.price ? 'up' : 'down';

    return (
        <div className="tech-card glass-panel chart-container">
            <div className="chart-controls">
                <button
                    className={`market-tab ${activeMarket === 'cct' ? 'active' : ''}`}
                    onClick={() => setActiveMarket('cct')}
                >
                    Voluntary
                </button>
                <button
                    className={`market-tab ${activeMarket === 'eu_ets' ? 'active' : ''}`}
                    onClick={() => setActiveMarket('eu_ets')}
                >
                    EU ETS
                </button>
                <button
                    className={`market-tab ${activeMarket === 'ca_ct' ? 'active' : ''}`}
                    onClick={() => setActiveMarket('ca_ct')}
                >
                    California
                </button>
            </div>

            <div className="chart-header">
                <div>
                    <h4>{currentInfo.name} ({currentInfo.code})</h4>
                    <div className="live-pill"><span className="dot"></span> LIVE</div>
                </div>
                <div className="price-tag">
                    <span className="currency">$</span>{currentPrice}
                    <span className={`trend ${trend}`}>{trend === 'up' ? '▲' : '▼'}</span>
                </div>
            </div>

            <div style={{ width: '100%', height: 200, minWidth: 0, position: 'relative' }}>
                <ResponsiveContainer width="99%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                        <XAxis dataKey="time" hide />
                        <YAxis domain={['auto', 'auto']} hide />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }}
                            itemStyle={{ color: '#4ade80' }}
                            formatter={(value) => [`$${value.toFixed(2)}`, 'Price']}
                            labelStyle={{ display: 'none' }}
                        />
                        <Area type="monotone" dataKey="price" stroke="#4ade80" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" isAnimationActive={false} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="market-footer">
                <span style={{ fontSize: '0.8rem', color: '#999', maxWidth: '60%' }}>{currentInfo.desc}</span>
                <span>24h Vol: <span className="val">{currentInfo.vol}</span></span>
            </div>
        </div>
    );
};

// ... LandingPage component ...
const ScrollReveal = ({ children, delay = 0, className = '', style = {} }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`reveal-on-scroll ${isVisible ? 'reveal-visible' : ''} ${className}`}
            style={{ transitionDelay: `${delay}ms`, width: '100%', ...style }}
        >
            {children}
        </div>
    );
};

const LandingPage = () => {
    const canvasRef = useRef();

    useEffect(() => {
        let phi = 0;
        let width = 0;

        const onResize = () => canvasRef.current && (width = canvasRef.current.offsetWidth);
        window.addEventListener('resize', onResize);
        onResize();

        const globe = createGlobe(canvasRef.current, {
            devicePixelRatio: 2,
            width: width * 2,
            height: width * 2,
            phi: 0,
            theta: 0.3,
            dark: 1,
            diffuse: 1.2,
            mapSamples: 16000,
            mapBrightness: 6,
            baseColor: [0.1, 0.1, 0.1],
            markerColor: [0.29, 0.87, 0.5], // #4ade80
            glowColor: [0.2, 0.2, 0.2],
            markers: [
                { location: [12.9716, 77.5946], size: 0.1 }, // Bangalore
                { location: [20.5937, 78.9629], size: 0.05 }, // India Center
            ],
            onRender: (state) => {
                state.phi = phi;
                phi += 0.005;
                state.width = width * 2;
                state.height = width * 2;
            },
        });

        return () => {
            globe.destroy();
            window.removeEventListener('resize', onResize);
        };
    }, []);

    return (
        <div className="landing-layout">
            {/* Corner Light Beams */}
            <div className="corner-beam beam-tl"></div>
            <div className="corner-beam beam-tr"></div>
            <div className="corner-beam beam-bl"></div>
            <div className="corner-beam beam-br"></div>
            <div className="beam-center"></div>

            <header className="fixed-header">
                <div className="logo">Carbon<span style={{ color: '#4ade80' }}>Cred</span></div>
                <nav>
                    <Link to="/" className="nav-link">Home</Link>
                    <a href="#methodology" className="nav-link">Methodology</a>
                </nav>
            </header>

            <main className="hero-section">
                <div className="content fade-in">
                    <div className="label">AI-POWERED SATELLITE INTELLIGENCE</div>
                    <h1 className="hero-title">
                        Map the Future of <br />
                        <span className="hollow-text">Green Finance.</span>
                    </h1>
                    <p className="hero-desc">
                        Turn satellite imagery into verifiable carbon credits.
                        Our AI identifies individual trees and estimates biomass density in real-time.
                    </p>

                    <div className="actions">
                        <Link to="/dashboard" className="btn-primary big-btn">
                            Start Earth Scan <span className="arrow">→</span>
                        </Link>
                        <a href="#methodology" className="btn-text">View Methodology</a>
                    </div>
                </div>

                {/* Interactive Globe Background */}
                <div className="globe-container">
                    <canvas
                        ref={canvasRef}
                        style={{
                            width: '100%',
                            height: '100%',
                            maxWidth: '100%',
                            aspectRatio: '1',
                        }}
                    />
                </div>

                <div className="coordinates">
                    <div className="coord">LAT: 12.9716° N</div>
                    <div className="coord">LNG: 77.5946° E</div>
                    <div className="coord status">SYSTEM ONLINE</div>
                </div>
            </main>

            {/* NEW METHODOLOGY SECTION */}
            <section id="methodology" className="methodology-section">
                <div className="container">
                    <div className="section-header">
                        <ScrollReveal>
                            <h2 className="section-title">Operational <span style={{ color: '#4ade80' }}>Methodology</span></h2>
                            <p className="section-desc">
                                Our proprietary engine combines multi-spectral satellite imagery with deep learning to deliver
                                audit-grade carbon stock assessments in milliseconds.
                            </p>
                        </ScrollReveal>
                    </div>

                    <div className="process-grid">
                        <ScrollReveal delay={0}>
                            <div className="process-card">
                                <div className="step-num">01</div>
                                <h3>Spectral Acquisition</h3>
                                <p>Ingesting Sentinel-2 & Landsat optical benchmarks. Analysis of NDVI, EVI, and SAVI indices to determine vegetation health.</p>
                                <div className="tech-badge">Resolution: 10m/px</div>
                            </div>
                        </ScrollReveal>
                        <ScrollReveal delay={200}>
                            <div className="process-card">
                                <div className="step-num">02</div>
                                <h3>Biomass Inference</h3>
                                <p>Convolutional Neural Networks (CNNs) segment tree canopies and estimate biomass density (AGB) based on allometric equations.</p>
                                <div className="tech-badge">Model: ResNet-50</div>
                            </div>
                        </ScrollReveal>
                        <ScrollReveal delay={400}>
                            <div className="process-card">
                                <div className="step-num">03</div>
                                <h3>Market Valuation</h3>
                                <p>Real-time cross-referencing with global carbon registries (Verra, Gold Standard) to project financial yield.</p>
                                <div className="tech-badge">API: Live Pricing</div>
                            </div>
                        </ScrollReveal>
                    </div>

                    <div className="efficiency-metrics">
                        <div className="stat-block">
                            <div className="stat-val">98.5%</div>
                            <div className="stat-label">Stock Accuracy</div>
                        </div>
                        <div className="stat-block">
                            <div className="stat-val">&lt;200ms</div>
                            <div className="stat-label">Inference Speed</div>
                        </div>
                        <div className="stat-block">
                            <div className="stat-val">Zero</div>
                            <div className="stat-label">Field Visits Needed</div>
                        </div>
                    </div>

                    {/* NEW TECHNICAL DEEP DIVE */}
                    <div className="tech-deep-dive" style={{ marginTop: '80px' }}>
                        <ScrollReveal>
                            <h3 className="section-title" style={{ fontSize: '2rem', textAlign: 'center' }}>Technical <span style={{ color: '#4ade80' }}>Deep Dive</span></h3>
                        </ScrollReveal>

                        <div className="deep-dive-grid">
                            {/* EQUATIONS */}
                            <ScrollReveal delay={100}>
                                <div className="tech-card glass-panel">
                                    <h4>Core Equations</h4>
                                    <div className="equation-box">
                                        <div className="eq-label">Normalized Difference Vegetation Index</div>
                                        <code className="eq">NDVI = (NIR - RED) / (NIR + RED)</code>
                                    </div>
                                    <div className="equation-box">
                                        <div className="eq-label">Above-Ground Biomass (AGB)</div>
                                        <code className="eq">AGB = 0.0673 × (ρ × D² × H)^0.976</code>
                                        <div className="eq-note">ρ: Wood Density, D: DBH, H: Height</div>
                                    </div>
                                    <div className="equation-box">
                                        <div className="eq-label">Carbon Stock Calculation</div>
                                        <code className="eq">Carbon = AGB × 0.47 (CF)</code>
                                        <code className="eq">CO₂e = Carbon × 3.67</code>
                                    </div>
                                </div>
                            </ScrollReveal>

                            {/* MODELS & APIS */}
                            <ScrollReveal delay={300}>
                                <div className="tech-card glass-panel">
                                    <h4>Models & Data Sources</h4>
                                    <ul className="tech-list">
                                        <li>
                                            <span className="key">Input Data:</span>
                                            <span className="val">Sentinel-2 (L2A), Landsat 8/9 OLI</span>
                                        </li>
                                        <li>
                                            <span className="key">Resolution:</span>
                                            <span className="val">10m spatial / 5-day temporal</span>
                                        </li>
                                        <li>
                                            <span className="key">Segmentation:</span>
                                            <span className="val">Custom U-Net Architecture (PyTorch)</span>
                                        </li>
                                        <li>
                                            <span className="key">Regression:</span>
                                            <span className="val">XGBoost & Random Forest Ensemble</span>
                                        </li>
                                        <li>
                                            <span className="key">Validation:</span>
                                            <span className="val">k-fold Cross-Validation (k=10)</span>
                                        </li>
                                    </ul>
                                </div>
                            </ScrollReveal>

                            {/* MARKET GRAPH */}
                            <ScrollReveal delay={500} className="span-two">
                                <MarketGraph />
                            </ScrollReveal>
                        </div>
                    </div>

                    <style>{`
                        /* Deep Dive Styles - Embedded locally for component portability */
                        .deep-dive-grid {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 32px;
                            margin-top: 40px;
                        }
                        .tech-card {
                            padding: 32px;
                            border-radius: 12px;
                            height: 100%;
                            background: rgba(10, 10, 10, 0.4);
                            border: 1px solid rgba(255, 255, 255, 0.08);
                        }
                        .tech-card h4 {
                            color: white;
                            font-size: 1.25rem;
                            margin-bottom: 24px;
                            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                            padding-bottom: 12px;
                        }
                        
                        .equation-box {
                            background: rgba(0, 0, 0, 0.3);
                            padding: 16px;
                            border-radius: 8px;
                            margin-bottom: 16px;
                            border: 1px solid rgba(74, 222, 128, 0.1);
                        }
                        .eq-label {
                            color: #888; font-size: 0.8rem; text-transform: uppercase; margin-bottom: 8px;
                        }
                        .eq {
                            font-family: 'JetBrains Mono', monospace;
                            color: #4ade80;
                            display: block;
                            font-size: 0.9rem;
                        }
                        .eq-note {
                            color: #555; font-size: 0.75rem; font-style: italic; margin-top: 4px;
                        }

                        .tech-list { list-style: none; padding: 0; margin: 0; }
                        .tech-list li {
                            display: flex; justify-content: space-between;
                            padding: 12px 0;
                            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                        }
                        .tech-list li:last-child { border-bottom: none; }
                        .tech-list .key { color: #aaa; }
                        .tech-list .val { color: white; font-weight: 500; font-family: 'JetBrains Mono', monospace; font-size: 0.9rem; }

                        @media (max-width: 768px) {
                            .deep-dive-grid { grid-template-columns: 1fr; }
                        }
                        
                        .span-two { grid-column: span 2; }
                        @media (max-width: 768px) {
                            .span-two { grid-column: span 1; }
                        }

                        /* Market Graph Styles */
                        .chart-container {
                            grid-column: span 2; /* Span full width */
                            display: flex; flex-direction: column; justify-content: space-between;
                            min-width: 0; /* Critical for grid/flex children sizing */
                            overflow: hidden; /* Prevent spillover */
                        }
                        .chart-controls {
                            display: flex; gap: 12px; margin-bottom: 24px;
                            border-bottom: 1px solid rgba(255,255,255,0.1);
                            padding-bottom: 16px;
                        }
                        .market-tab {
                            background: transparent; border: none; color: #666; cursor: pointer;
                            font-size: 0.9rem; font-weight: 500; transition: all 0.2s;
                            padding: 4px 8px; border-radius: 4px;
                        }
                        .market-tab:hover { color: white; }
                        .market-tab.active {
                            background: rgba(74, 222, 128, 0.1); color: #4ade80;
                        }

                        .chart-header {
                            display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;
                        }
                        .live-pill {
                            display: inline-flex; align-items: center; gap: 6px;
                            background: rgba(239, 68, 68, 0.2); color: #ef4444;
                            padding: 4px 8px; border-radius: 4px; font-size: 0.7rem; font-weight: 700;
                            border: 1px solid rgba(239, 68, 68, 0.3);
                            margin-top: 8px;
                        }
                        .dot { width: 6px; height: 6px; background: #ef4444; border-radius: 50%; animation: pulse 1s infinite; }
                        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
                        
                        .price-tag { text-align: right; }
                        .currency { color: #888; font-size: 1.5rem; vertical-align: top; }
                        .price-tag { font-size: 2.5rem; font-weight: 700; color: white; line-height: 1; }
                        .trend { display: block; font-size: 1rem; margin-top: 4px; }
                        .trend.up { color: #4ade80; }
                        .trend.down { color: #ef4444; }
                        
                        .market-footer {
                            display: flex; justify-content: space-between;
                            margin-top: 16px; padding-top: 16px;
                            border-top: 1px solid rgba(255, 255, 255, 0.05);
                            font-size: 0.8rem; color: #666;
                        }
                        .market-footer .val { color: white; margin-left: 8px; }
                    `}</style>
                </div>
            </section>

            <style>{`
                .landing-layout {
                    min-height: 100vh;
                    background: #020402; /* Very dark green/black */
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    color: white;
                }

                .fixed-header {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    padding: 32px 40px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    z-index: 10;
                }

                .logo { font-weight: 700; font-size: 1.3rem; letter-spacing: -0.02em; }

                .nav-link { 
                    font-size: 0.9rem; color: #888; margin-right: 32px; transition: color 0.2s;
                }
                .nav-link:hover { color: #4ade80; }
                
                .btn-small {
                    background: rgba(74, 222, 128, 0.1); 
                    color: #4ade80; 
                    padding: 8px 16px; 
                    font-size: 0.85rem; font-weight: 600; border-radius: 4px;
                    border: 1px solid rgba(74, 222, 128, 0.2);
                    transition: all 0.2s;
                }
                .btn-small:hover {
                    background: #4ade80;
                    color: black;
                }

                .hero-section {
                    padding: 0 40px;
                    max-width: 1400px;
                    margin: 0 auto;
                    width: 100%;
                    height: 100vh; /* Full viewport height */
                    display: flex;
                    flex-direction: column;
                    justify-content: center; /* Vertical Center */
                    align-items: center; /* Horizontal Center */
                    text-align: center; /* Center Text */
                    position: relative;
                    z-index: 2;
                }

                .label {
                    color: #4ade80;
                    font-family: monospace;
                    margin-bottom: 24px;
                    letter-spacing: 0.15em;
                    font-size: 0.8rem;
                    display: flex;
                    align-items: center;
                    justify-content: center; /* Center label icon */
                    gap: 10px;
                    text-transform: uppercase;
                }
                .label::before {
                    content: ''; display: block; width: 40px; height: 1px; background: #4ade80;
                }
                .label::after { /* Add symmetrical line */
                    content: ''; display: block; width: 40px; height: 1px; background: #4ade80;
                }

                .hero-desc {
                    color: #999;
                    font-size: 1.25rem;
                    max-width: 600px; /* Readability width */
                    line-height: 1.6;
                    margin-bottom: 48px;
                    margin-left: auto; /* Center block */
                    margin-right: auto;
                }

                .actions { display: flex; align-items: center; justify-content: center; gap: 32px; }

                .big-btn { 
                    background: #4ade80;
                    color: black;
                    padding: 18px 40px; font-size: 1.1rem; 
                    display: flex; align-items: center; gap: 12px;
                    font-weight: 700;
                    border-radius: 4px;
                }
                .big-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 30px -10px rgba(74, 222, 128, 0.5);
                }
                
                .arrow { transition: transform 0.2s; }
                .big-btn:hover .arrow { transform: translateX(4px); }

                .btn-text {
                    background: none; color: white; font-size: 1rem;
                    border-bottom: 1px solid #4ade80; padding: 0 0 4px 0;
                    color: #ccc;
                }
                .btn-text:hover { color: #4ade80; }

                /* Map Background Topography Simulation - REPLACED BY GLOBE */
                .globe-container {
                    position: absolute;
                    top: 50%; left: 50%;
                    transform: translate(-50%, -50%);
                    width: 800px;
                    height: 800px;
                    z-index: -1;
                    opacity: 0.6;
                    pointer-events: none; /* Let clicks pass through if needed, or remove to interact */
                }
                /* Enable interaction for globe if desired, but user said "interactive", so pointer-events: auto */
                .globe-container {
                   pointer-events: auto;
                }

                /* Tech Stats */
                .coordinates {
                    position: absolute;
                    bottom: 40px;
                    right: 40px;
                    text-align: right;
                    font-family: monospace;
                    color: #444;
                    font-size: 0.8rem;
                }
                .status { color: #4ade80; margin-top: 8px; }

                /* Methodology Section Styles */
                .methodology-section {
                    background: #0a0a0a;
                    padding: 140px 40px;
                    border-top: 1px solid #222;
                    position: relative;
                    z-index: 5;
                }
                .container { max-width: 1200px; margin: 0 auto; }
                
                .section-header { text-align: center; margin-bottom: 80px; }
                .section-title { font-size: 3rem; margin-bottom: 24px; color: white; }
                .section-desc { color: #888; max-width: 700px; margin: 0 auto; font-size: 1.1rem; line-height: 1.6; }

                .process-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 32px;
                    margin-bottom: 80px;
                }
                .process-card {
                    background: #111;
                    padding: 40px;
                    border: 1px solid #222;
                    border-radius: 8px;
                    position: relative;
                    transition: transform 0.2s;
                    height: 100%;
                }
                .process-card:hover { transform: translateY(-5px); border-color: #4ade80; }
                
                .step-num { 
                    font-size: 4rem; font-weight: 800; color: #1a1a1a; 
                    position: absolute; top: 20px; right: 20px;
                }
                .process-card h3 { color: white; margin-bottom: 16px; font-size: 1.4rem; position: relative; }
                .process-card p { color: #888; line-height: 1.6; margin-bottom: 24px; font-size: 0.95rem; }
                
                .tech-badge {
                    display: inline-block;
                    background: rgba(74, 222, 128, 0.1);
                    color: #4ade80;
                    padding: 4px 12px;
                    border-radius: 100px;
                    font-size: 0.75rem;
                    font-family: monospace;
                    border: 1px solid rgba(74, 222, 128, 0.2);
                }

                .efficiency-metrics {
                    display: flex;
                    justify-content: space-around;
                    padding: 60px;
                    background: #050505;
                    border: 1px solid #222;
                    border-radius: 16px;
                }
                .stat-block { text-align: center; }
                .stat-val { font-size: 3.5rem; color: white; font-weight: 700; margin-bottom: 8px; }
                .stat-label { color: #666; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.85rem; }

                @media (max-width: 900px) {
                    .process-grid { grid-template-columns: 1fr; }
                    .efficiency-metrics { flex-direction: column; gap: 40px; }
                }

                @media (max-width: 768px) {
                    .fixed-header { padding: 20px; }
                    .logo { font-size: 1.1rem; }
                    .nav-link { display: none; /* Hide links on very small screens, keep button */ }
                    
                    .hero-section { padding: 0 20px; }
                    .hero-title { font-size: 2.5rem; }
                    .hero-desc { font-size: 1rem; margin-bottom: 32px; }
                    
                    .actions { flex-direction: column; gap: 16px; width: 100%; }
                    .big-btn { width: 100%; justify-content: center; }
                    
                    /* Adjust Methodology Section */
                    .section-title { font-size: 2rem; }
                    .process-card { padding: 24px; }
                    .step-num { font-size: 3rem; top: 10px; right: 10px; opacity: 0.1; }
                }
            `}</style>
        </div>
    );
};

export default LandingPage;
