import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Filter, Sparkles, SlidersHorizontal } from 'lucide-react';
import Topbar from '../components/Topbar';
import CarCard from '../components/CarCard';
import { getCars, intelligentSearchCars } from '../services/api';

const Search = () => {
  const [query, setQuery] = useState('');
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiNotes, setAiNotes] = useState([]);
  const [searched, setSearched] = useState(false);
  
  // Basic filters
  const [filters, setFilters] = useState({
    budget: '',
    bodyType: '',
    fuelType: ''
  });

  useEffect(() => {
    // Load default cars initially
    fetchCars();
  }, []);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const activeFilters = {};
      if (filters.budget) activeFilters.max_price = filters.budget;
      if (filters.bodyType) activeFilters.body_type = filters.bodyType;
      if (filters.fuelType) activeFilters.fuel_type = filters.fuelType;
      
      const data = await getCars(activeFilters);
      setCars(data);
      setAiNotes([]);
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      fetchCars();
      setSearched(false);
      return;
    }
    
    setLoading(true);
    setSearched(true);
    try {
      const data = await intelligentSearchCars(query);
      setCars(data.results.map(r => r.car));
      setAiNotes(data.notes || []);
    } catch (error) {
      console.error('Error in intelligent search:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    setQuery('');
    setSearched(false);
    fetchCars();
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-black/40">
      <Topbar />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Left Sidebar - Filters */}
            <div className="w-full md:w-64 flex-shrink-0 glass-panel p-5 space-y-6">
              <div className="flex items-center gap-2 text-white font-bold pb-4 border-b border-[var(--color-border)]">
                <SlidersHorizontal size={18} />
                <h3>Filters</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Max Budget (Lakhs)</label>
                  <select 
                    name="budget" 
                    value={filters.budget} 
                    onChange={handleFilterChange}
                    className="w-full bg-[#11131a] border border-[var(--color-border)] rounded-lg p-2 text-sm text-white focus:border-[var(--color-primary)] outline-none"
                  >
                    <option value="">Any Budget</option>
                    <option value="10">Under 10 Lakhs</option>
                    <option value="15">Under 15 Lakhs</option>
                    <option value="25">Under 25 Lakhs</option>
                    <option value="40">Under 40 Lakhs</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Body Type</label>
                  <select 
                    name="bodyType" 
                    value={filters.bodyType} 
                    onChange={handleFilterChange}
                    className="w-full bg-[#11131a] border border-[var(--color-border)] rounded-lg p-2 text-sm text-white focus:border-[var(--color-primary)] outline-none"
                  >
                    <option value="">Any Body Type</option>
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Fuel Type</label>
                  <select 
                    name="fuelType" 
                    value={filters.fuelType} 
                    onChange={handleFilterChange}
                    className="w-full bg-[#11131a] border border-[var(--color-border)] rounded-lg p-2 text-sm text-white focus:border-[var(--color-primary)] outline-none"
                  >
                    <option value="">Any Fuel Type</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
                
                <button 
                  onClick={applyFilters}
                  className="w-full bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg text-sm transition-colors border border-gray-700"
                >
                  Apply Filters
                </button>
              </div>
            </div>

            {/* Right Side - Search & Results */}
            <div className="flex-1 space-y-6 w-full">
              
              <div className="glass-panel p-2">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <SearchIcon size={18} className="text-[var(--color-primary)]" />
                    </div>
                    <input 
                      type="text" 
                      className="w-full bg-transparent border-none py-3 pl-11 pr-4 text-white focus:outline-none text-lg placeholder-gray-500" 
                      placeholder="NLP AI Search: e.g. 'Safe SUV under 20 lakhs for highway'" 
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <button 
                    type="submit"
                    className="bg-[var(--color-primary)] text-white px-8 rounded-lg text-sm font-bold hover:bg-[var(--color-primary-hover)] transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                  >
                    {loading ? <Sparkles size={18} className="animate-spin" /> : 'Search'}
                  </button>
                </form>
              </div>
              
              {aiNotes.length > 0 && (
                <div className="flex items-start gap-3 p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-xl">
                  <Sparkles size={20} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-indigo-300 mb-1">AI Search Analysis</h4>
                    <p className="text-xs text-indigo-200/80 leading-relaxed">
                      {aiNotes.join(" ")}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-white">
                    {searched ? 'AI Search Results' : 'Explore Cars'} <span className="text-sm font-normal text-gray-500 ml-2">({cars.length} found)</span>
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {loading ? (
                    [1,2,3,4,5,6,7,8].map(n => <div key={n} className="h-64 glass-panel animate-pulse bg-gray-800/50"></div>)
                  ) : cars.length === 0 ? (
                    <div className="col-span-full py-20 text-center glass-panel">
                      <SearchIcon size={40} className="mx-auto text-gray-600 mb-4" />
                      <h3 className="text-lg font-bold text-white mb-2">No cars found</h3>
                      <p className="text-gray-400 text-sm">Try adjusting your filters or search query.</p>
                      <button onClick={() => { setFilters({budget:'', bodyType:'', fuelType:''}); setQuery(''); fetchCars(); }} className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm underline">
                        Clear all filters
                      </button>
                    </div>
                  ) : (
                    cars.map(car => <CarCard key={car.id} car={car} />)
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Search;
