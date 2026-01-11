import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, useMapEvents, Circle, Popup, useMap, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const icon = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png';
const iconShadow = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper to generate random tree particles
const generateTreeParticles = (centerLat, centerLng, radiusMeters = 2000) => {
    // Approx conversion: 1 degree lat ~= 111km -> 111000m
    const radiusDeg = radiusMeters / 111000;

    // Scale particle count based on area (roughly) relative to default 2000m
    const baseArea = Math.PI * 2000 * 2000;
    const newArea = Math.PI * radiusMeters * radiusMeters;
    const scaleFactor = newArea / baseArea;

    const particleCount = Math.floor(300 * Math.max(0.2, scaleFactor));

    const particles = [];

    for (let i = 0; i < particleCount; i++) {
        // Random distribution within circle
        const r = radiusDeg * Math.sqrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;

        const lat = centerLat + r * Math.cos(theta);
        const lng = centerLng + r * Math.sin(theta);

        // Simulating "Confidence" of detection
        const confidence = Math.random();

        particles.push({
            pos: [lat, lng],
            opacity: 0, // Start invisible for animation
            delay: Math.random() * 2000, // Random staggered start
            color: confidence > 0.8 ? '#4ade80' : '#22c55e' // Varying greens
        });
    }
    return particles;
};

// Controller to handle programmatic map moves
function MapController({ targetLocation, onAnalyze, setParticles, setScanning, setCenter, radius }) {
    const map = useMap();

    useEffect(() => {
        if (targetLocation && targetLocation.lat && targetLocation.lng) {
            const { lat, lng } = targetLocation;
            const latlng = { lat, lng };

            // Fly to location
            map.flyTo(latlng, 14, { duration: 2 });
            setCenter(latlng);

            // Trigger customized analysis animation sequence
            setScanning(true);
            setParticles([]);

            // Simulate "finding" logic
            setTimeout(() => {
                const newParticles = generateTreeParticles(lat, lng, radius);
                setParticles(newParticles);
                setScanning(false);
            }, 1000);
        }
    }, [targetLocation, map, onAnalyze, setParticles, setScanning, setCenter, radius]);

    return null;
}

// Track map center moves
function CenterTracker({ onCenterChange }) {
    const map = useMap();

    useEffect(() => {
        const handler = () => {
            // Debounce: verify if function exists before calling
            if (onCenterChange) onCenterChange(map.getCenter());
        };

        // Listen to 'moveend' which is less frequent than 'move'
        map.on('moveend', handler);

        // Initial
        if (onCenterChange) onCenterChange(map.getCenter());

        return () => {
            map.off('moveend', handler);
        };
    }, [map, onCenterChange]);

    return null;
}

function InteractionLayer({ onAnalyze, setParticles, setScanning, radius }) {
    const map = useMap();

    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            onAnalyze(e.latlng);
            setScanning(true);
            setParticles([]); // Clear old

            map.flyTo(e.latlng, 14, { duration: 2 });

            // Delay particle generation to match "Scanning" phase
            setTimeout(() => {
                const newParticles = generateTreeParticles(lat, lng, radius);
                setParticles(newParticles);
                setScanning(false);
            }, 1000);
        },
    });
    return null;
}

const MapExplorer = ({ onRegionSelect, targetLocation, radius = 2000, onCenterChange }) => {
    const [particles, setParticles] = useState([]);
    const [scanning, setScanning] = useState(false);
    const [center, setCenter] = useState(null);

    // Animation Loop for Particles
    useEffect(() => {
        if (particles.length === 0) return;

        let animationFrame;
        const startTime = Date.now();

        const animate = () => {
            const now = Date.now();
            setParticles(prev => prev.map(p => {
                // If time passed > delay, fade in
                if (now - startTime > p.delay && p.opacity < 0.8) {
                    return { ...p, opacity: Math.min(0.8, p.opacity + 0.05) };
                }
                return p;
            }));
            animationFrame = requestAnimationFrame(animate);
        };

        animate();
        return () => cancelAnimationFrame(animationFrame);
    }, [particles.length]); // Re-run when particles are reset

    return (
        <div className="map-wrapper">
            <MapContainer
                center={[12.9716, 77.5946]} // Default India Tech Hub
                zoom={6}
                zoomControl={false}
                style={{ height: '100%', width: '100%' }}
            >
                {/* Real Satellite Layer */}
                <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                />

                {/* Dark Overlay for UI Contrast */}
                <div className="map-overlay" />

                {onCenterChange && <CenterTracker onCenterChange={onCenterChange} />}

                <InteractionLayer
                    onAnalyze={(latlng) => {
                        onRegionSelect(latlng);
                        setCenter(latlng);
                    }}
                    setParticles={setParticles}
                    setScanning={setScanning}
                    radius={radius}
                />

                <MapController
                    targetLocation={targetLocation}
                    onAnalyze={onRegionSelect}
                    setParticles={setParticles}
                    setScanning={setScanning}
                    setCenter={setCenter}
                    radius={radius}
                />

                {/* Radar Scan Effect */}
                {scanning && center && (
                    <Circle
                        center={center}
                        radius={radius}
                        pathOptions={{ className: 'radar-scan' }}
                    />
                )}

                {/* Tree Particles */}
                {particles.map((p, idx) => (
                    p.opacity > 0.05 && (
                        <CircleMarker
                            key={idx}
                            center={p.pos}
                            radius={1.5}
                            pathOptions={{
                                stroke: false,
                                fillColor: p.color,
                                fillOpacity: p.opacity
                            }}
                        />
                    )
                ))}

            </MapContainer>

            <style>{`
                .map-wrapper {
                    height: 100%;
                    width: 100%;
                    background: #050505;
                    position: relative;
                }
                /* This overlay sits ON TOP of tiles via CSS but Leaflet renders layers inside SVG/Canvas usually. 
                   Leaflet doesn't easily support external CSS overlays acting as layers *between* map and markers.
                   We'll use a hack or just rely on the brightness of the satellite image.
                   Actually, let's keep it raw for realism as requested. */
                
                .radar-scan {
                    animation: pulse-radar 2s infinite;
                    fill-color: #10b981;
                    fill-opacity: 0.1;
                    color: #10b981;
                    weight: 1;
                }

                @keyframes pulse-radar {
                    0% { transform: scale(0.1); opacity: 0.8; }
                    100% { transform: scale(3); opacity: 0; }
                }
            `}</style>
        </div>
    );
};

export default MapExplorer;
