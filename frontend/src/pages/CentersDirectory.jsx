import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CENTERS = [
  { name: 'Greenline Recycling Co-op', distance: '2.1 km', tags: ['e-waste', 'metal'], address: 'Sector 14, near Metro Depot' },
  { name: 'Blue Bin Materials', distance: '4.6 km', tags: ['plastics', 'glass'], address: 'Tonk Road Industrial Belt' },
  { name: 'ReForm Salvage Yard', distance: '7.3 km', tags: ['furniture', 'wood'], address: 'Jhotwara Extension' },
  { name: 'Circular City Depot', distance: '9.8 km', tags: ['e-waste', 'plastics'], address: 'Vidyadhar Nagar' },
];

const CentersDirectory = () => {
  const [query, setQuery] = useState('');

  const filtered = CENTERS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.tags.some((t) => t.includes(query.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-green-20 text-ink font-sans">
      <Navbar />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-full mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span>
          find centers
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">Recycling centers near you</h1>
        <p className="text-ink-soft mb-8 max-w-xl">
          Browse partner centers by material type and distance.
        </p>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or material, e.g. metal"
          className="w-full max-w-md border border-ink/15 rounded-lg px-4 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 mb-10"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((center) => (
            <div key={center.name} className="bg-white border border-ink/10 rounded-2xl p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-base font-semibold">{center.name}</h3>
                <span className="font-mono text-xs font-semibold text-slate bg-slate-tint px-2.5 py-1 rounded-full whitespace-nowrap">
                  {center.distance}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {center.tags.map((tag) => (
                  <span key={tag} className="text-xs text-ink-soft bg-green-20 border border-ink/10 px-2.5 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-sm text-ink-soft">{center.address}</p>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-ink-soft col-span-full text-center py-10">No centers match that search.</p>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CentersDirectory;