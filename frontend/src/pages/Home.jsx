import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, X, Search as SearchIcon } from 'lucide-react';
import Topbar from '../components/Topbar';
import CarCard from '../components/CarCard';
import { getCars, intelligentSearchCars, predictPrice } from '../services/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Home = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ML State
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [topResult, setTopResult] = useState(null);
  const [aiNotes, setAiNotes] = useState([]);
  const [priceData, setPriceData] = useState([]);

  // Fetch initial top cars
  useEffect(() => {
    fetchInitialCars();
  }, []);

  const fetchInitialCars = async () => {
    setLoading(true);
    try {
      const data = await getCars({ limit: 4 });
      setCars(data);
      if (data.length > 0) {
        await loadPriceTrend(data[0]);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPriceTrend = async (car) => {
    try {
      const years = [1, 2, 3, 4, 5];
      const promises = years.map(year => predictPrice(car.id, year));
      const results = await Promise.all(promises);
      
      const currentYear = new Date().getFullYear();
      const chartData = [
        { name: 'Now', price: car.price },
        ...results.map(r => ({
          name: `${currentYear + r.years_old}`,
          price: r.predicted_value_lakhs
        }))
      ];
      setPriceData(chartData);
      setTopResult({ car, reasons: ["Great overall balance of price and features."] });
    } catch (e) {
      console.error('Error loading price trend:', e);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      fetchInitialCars();
      return;
    }
    
    setIsSearching(true);
    setLoading(true);
    try {
      const data = await intelligentSearchCars(query);
      const searchCars = data.results.map(r => r.car);
      setCars(searchCars.slice(0, 4)); // Show top 4
      
      if (data.results.length > 0) {
        const bestMatch = data.results[0];
        setTopResult(bestMatch);
        setAiNotes(data.notes || []);
        await loadPriceTrend(bestMatch.car);
      }
    } catch (error) {
      console.error('Error searching cars:', error);
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-black/40">
      <Topbar />
      
      <main className="flex-1 overflow-y-auto p-6 flex gap-6">
        {/* Left/Main Column */}
        <div className="flex-1 space-y-6 max-w-5xl">
          
          {/* Hero Section */}
          <div className="relative w-full h-80 rounded-2xl overflow-hidden bg-gradient-to-r from-gray-900 to-[#1a1b3c] border border-[var(--color-border)] shadow-xl group">
             <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-40 group-hover:scale-105 transition-transform duration-1000"></div>
             <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
             
             <div className="relative h-full flex flex-col justify-center p-10 max-w-xl">
               <h1 className="text-5xl font-extrabold text-white mb-2 leading-tight">
                 Drive Smart.<br/>
                 <span className="text-[var(--color-primary)]">Decide Smarter.</span>
               </h1>
               <p className="text-gray-300 text-sm mb-8 max-w-sm">
                 AI-Powered insights to help you find, compare & choose the perfect car.
               </p>
               <button className="flex items-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white w-max px-6 py-2.5 rounded-lg font-medium transition-colors">
                 Explore Cars <ArrowRight size={16} />
               </button>
             </div>

             {/* Stats overlay */}
             <div className="absolute bottom-6 left-10 flex gap-4 hidden md:flex">
                <div className="flex items-center gap-3 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl">
                  <div className="w-8 h-8 rounded bg-purple-500/20 flex items-center justify-center text-purple-400">🚗</div>
                  <div>
                    <div className="text-white font-bold text-sm">1,250+</div>
                    <div className="text-[10px] text-gray-400">Cars Available</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl">
                  <div className="w-8 h-8 rounded bg-teal-500/20 flex items-center justify-center text-teal-400">🧠</div>
                  <div>
                    <div className="text-white font-bold text-sm">AI</div>
                    <div className="text-[10px] text-gray-400">Smart Insights</div>
                  </div>
                </div>
             </div>
          </div>

          {/* Quick Actions Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel p-5">
               <h2 className="text-lg font-bold text-white mb-1">Intelligent AI Search</h2>
               <p className="text-xs text-[var(--color-text-secondary)] mb-4">NLP parsing: Try "Best SUV under 15 lakhs for city driving"</p>
               <div className="flex gap-2">
                 <div className="relative flex-1">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <SearchIcon size={16} className="text-[var(--color-text-secondary)]" />
                   </div>
                   <input 
                     type="text" 
                     className="w-full bg-[#11131a] border border-[var(--color-border)] rounded-lg py-2 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-[var(--color-primary)]" 
                     placeholder="E.g., Safe family sedan under 20 lakhs..." 
                     value={query}
                     onChange={(e) => setQuery(e.target.value)}
                     onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                   />
                 </div>
                 <button 
                   className="bg-[var(--color-primary)] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[var(--color-primary-hover)] transition-colors flex items-center gap-2"
                   onClick={handleSearch}
                   disabled={isSearching}
                 >
                   {isSearching ? <Sparkles size={16} className="animate-spin" /> : 'Search'}
                 </button>
               </div>
               <div className="mt-4 flex items-center gap-2 flex-wrap">
                 <span className="text-xs text-[var(--color-text-secondary)]">Try:</span>
                 <div className="flex gap-2 flex-wrap">
                    {['Best SUV under 20L', 'Electric car for city', 'High mileage hatchback'].map(tag => (
                      <span 
                        key={tag} 
                        onClick={() => { setQuery(tag); setTimeout(handleSearch, 100); }}
                        className="text-xs px-2 py-1 bg-[#11131a] border border-[var(--color-border)] rounded text-[var(--color-primary)] cursor-pointer hover:border-[var(--color-primary)] transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                 </div>
               </div>
            </div>

            <div className="glass-panel p-5">
               <h2 className="text-lg font-bold text-white mb-1">Find Cars by Specifications</h2>
               <p className="text-xs text-[var(--color-text-secondary)] mb-4">Select your preferences and find the best matched cars.</p>
               <div className="grid grid-cols-4 gap-2 mb-4">
                  <div className="flex flex-col items-center justify-center gap-2 p-2 bg-[#11131a] border border-[var(--color-border)] rounded-lg cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                    <div className="text-[var(--color-primary)]">💰</div>
                    <span className="text-[10px] text-gray-300 text-center">Budget<br/>₹5L - ₹50L+</span>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2 p-2 bg-[#11131a] border border-[var(--color-border)] rounded-lg cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                    <div className="text-[var(--color-primary)]">⛽</div>
                    <span className="text-[10px] text-gray-300 text-center">Fuel Type<br/>Petrol, EV</span>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2 p-2 bg-[#11131a] border border-[var(--color-border)] rounded-lg cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                    <div className="text-[var(--color-primary)]">🚙</div>
                    <span className="text-[10px] text-gray-300 text-center">Body Type<br/>SUV, Sedan</span>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-2 p-2 bg-[#11131a] border border-[var(--color-border)] rounded-lg cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                    <div className="text-[var(--color-primary)]">⚙️</div>
                    <span className="text-[10px] text-gray-300 text-center">Trans.<br/>Auto, Manual</span>
                  </div>
               </div>
               <button className="w-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 py-2 rounded-lg text-sm font-medium hover:bg-[var(--color-primary)]/20 transition-colors">
                 Find Cars
               </button>
            </div>
          </div>

          {/* Top Cars Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">Top Cars for You</h2>
                <Sparkles size={18} className="text-purple-400" />
              </div>
              <button className="text-xs px-3 py-1.5 border border-[var(--color-border)] rounded-full text-[var(--color-text-secondary)] hover:text-white hover:bg-[var(--color-bg-surface)] transition-colors">
                View All
              </button>
            </div>
            
            {aiNotes.length > 0 && (
              <div className="mb-4 text-xs text-indigo-300 bg-indigo-900/20 border border-indigo-500/30 p-2 rounded">
                <span className="font-bold">ML Notes:</span> {aiNotes.join(" ")}
              </div>
            )}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {loading ? (
                [1,2,3,4].map(n => <div key={n} className="h-64 glass-panel animate-pulse bg-gray-800/50"></div>)
              ) : cars.length === 0 ? (
                <div className="col-span-4 text-center py-10 text-[var(--color-text-secondary)]">No cars found matching your criteria.</div>
              ) : (
                cars.map(car => <CarCard key={car.id} car={car} />)
              )}
            </div>
          </div>

        </div>

        {/* Right Sidebar */}
        <div className="w-[320px] flex-shrink-0 space-y-6">
          
          {/* AI Insights Section */}
          <div className="glass-panel p-4 bg-gradient-to-br from-[#1a1d27] to-[#16162a] border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-sm font-bold text-white">AI ML Insights</h2>
              <Sparkles size={14} className="text-purple-400" />
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">AutoIntel Engine</span>
            </div>
            
            {topResult ? (
              <>
                <div className="p-3 bg-indigo-950/40 border border-indigo-500/40 rounded-lg mb-4">
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Based on KMeans clustering & Random Forest scoring, <span className="font-bold text-white">{topResult.car.name}</span> is the #1 recommended match.
                  </p>
                </div>
                
                <div className="text-xs text-gray-400 mb-2">Why?</div>
                <div className="flex justify-between items-center">
                  <ul className="space-y-1.5 flex-1 pr-2">
                    {topResult.reasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[11px] text-gray-300">
                        <span className="text-green-400 mt-0.5">✓</span> 
                        <span className="leading-tight">{reason}</span>
                      </li>
                    ))}
                  </ul>
                  {topResult.score && (
                    <div className="relative w-16 h-16 flex items-center justify-center rounded-full border-4 border-indigo-900 border-t-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)] flex-shrink-0">
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-bold text-white">{Math.round(topResult.score)}%</span>
                        <span className="text-[7px] text-indigo-300 leading-none mt-0.5 text-center">Match<br/>Score</span>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-xs text-[var(--color-text-secondary)]">
                <Sparkles size={24} className="mx-auto mb-2 opacity-50" />
                Search for cars to get AI insights.
              </div>
            )}
          </div>

          {/* Price Trend Chart (Random Forest Prediction) */}
          <div className="glass-panel p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-sm font-bold text-white mb-1">Predicted Resale Value</h2>
                <div className="text-[10px] text-[var(--color-text-secondary)]">
                  {topResult ? topResult.car.name : 'Select a car'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs flex items-center justify-end gap-1 text-[var(--color-text-secondary)]">
                  Random Forest ML
                </div>
              </div>
            </div>
            
            <div className="h-40 w-full">
              {priceData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={priceData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#4b5563" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1d27', border: '1px solid #374151', borderRadius: '8px', fontSize: '12px' }}
                      formatter={(value) => [`₹${value}L`, 'Predicted Value']}
                    />
                    <Line type="monotone" dataKey="price" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#0f111a' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-[var(--color-text-secondary)]">
                  Loading prediction model...
                </div>
              )}
            </div>
            <div className="mt-2 text-[10px] text-center text-indigo-300">
              * Projected 5-year depreciation curve
            </div>
          </div>
          
          {/* Compare Section */}
          <div className="glass-panel p-4 opacity-50">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-white">Compare Cars</h2>
            </div>
            <div className="text-xs text-center text-[var(--color-text-secondary)] py-4">
              Select cars from the dashboard to compare them side-by-side using the ML comparison engine.
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Home;
