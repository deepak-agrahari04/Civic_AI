import React from 'react';
import { Sparkles, MapPin, Search, Layers, RefreshCw, BarChart3, Bell, Shield } from 'lucide-react';

export default function Features() {
  const featuresList = [
    {
      title: 'Multimodal Input Pipeline',
      desc: 'Seamlessly accepts photographs, recorded video, voice notes with live waveform, and typed descriptions.',
      icon: Layers,
    },
    {
      title: 'Intelligent AI Classification',
      desc: 'Instantly identifies potholes, streetlights, garbage, water leaks, and signals with suggested confidence score.',
      icon: Sparkles,
    },
    {
      title: 'Duplicate & Proximity Engine',
      desc: 'Leverages Haversine spatial calculations and token similarity to flag reports within 300m without auto-merging.',
      icon: Search,
    },
    {
      title: 'Interactive Leaflet Geospatial View',
      desc: 'Full-featured map with drag-and-drop location pinning, reverse geocoding, and clustering.',
      icon: MapPin,
    },
    {
      title: 'Before/After Resolution Verification',
      desc: 'Mandatory resolution photo evidence evaluated by AI advisory checks before sending verification to citizen.',
      icon: RefreshCw,
    },
    {
      title: 'Hotspot & Spatial Clustering',
      desc: 'Identifies recurring civic infrastructure failure density clusters to guide preventative municipal funding.',
      icon: BarChart3,
    },
    {
      title: 'Real-Time Notification Center',
      desc: 'Automatic alerts at every status transition (assignment, work started, resolution evidence, closure).',
      icon: Bell,
    },
    {
      title: 'Government Integration Abstraction',
      desc: 'Decoupled architecture ready to interface with municipal backends or prototype mock services.',
      icon: Shield,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Platform Features & Capabilities
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
          Engineered for high usability, deterministic accountability, and civic transparency.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {featuresList.map((f, idx) => {
          const Icon = f.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-civic-50 text-civic-700 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{f.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
