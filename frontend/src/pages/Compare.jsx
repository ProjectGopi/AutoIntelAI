import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Search, Sparkles, Check, X } from 'lucide-react';
import Topbar from '../components/Topbar';
import { getCars, compareCars } from '../services/api';

const Compare = () => {
  const [allCars, setAllCars] = useState([]);
  const [selectedCarIds, setSelectedCarIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const data = await getCars();
      setAllCars(data);
    } catch (error) {
      console.error('Error fetching cars:', error);
    }
  };

  const toggleCarSelection = (id) => {
    setSelectedCarIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(carId => carId !== id);
      } else {
        if (prev.length >= 3) return prev; // Limit to 3 cars
        return [...prev, id];
      }
    });
  };

  const handleCompare = async () => {
    if (selectedCarIds.length < 2) return;
    
    setLoading(true);
    try {
      const data = await compareCars(selectedCarIds);
      setComparisonData(data);
    } catch (error) {
      console.error('Error comparing cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCars = allCars.filter(car => 
    car.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    car.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetComparison = () => {
    setComparisonData(null);
    setSelectedCarIds([]);
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-black/40">
      <Topbar />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 border border-purple-500/30">
              <ArrowLeftRight size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white leading-tight">AI Vehicle Comparison</h1>
              <p className="text-sm text-[var(--color-text-secondary)]">Side-by-side spec analysis and ML-generated insights.</p>
            </div>
          </div>

          {!comparisonData ? (
            <div className="flex flex-col md:flex-row gap-8">
               {/* Left Side - Selection */}
               <div className="w-full md:w-2/3 glass-panel p-6">
                  <h2 className="text-lg font-bold text-white mb-4">Select 2-3 Cars to Compare</h2>
                  
                  <div className="relative mb-6">
                    <Search size={18} className="absolute left-3 top-3 text-gray-500" />
                    <input 
                      type="text" 
                      placeholder="Search cars by name or brand..." 
                      className="w-full bg-[#11131a] border border-[var(--color-border)] rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:border-[var(--color-primary)] outline-none"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredCars.map(car => {
                      const isSelected = selectedCarIds.includes(car.id);
                      return (
                        <div 
                          key={car.id} 
                          onClick={() => toggleCarSelection(car.id)}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-purple-500 bg-purple-500/10' : 'border-[var(--color-border)] bg-[#11131a] hover:border-gray-600'}`}
                        >
                           <div className="w-16 h-12 rounded bg-gray-800 shrink-0 overflow-hidden">
                             <img src={car.image_url} alt={car.name} className="w-full h-full object-cover" />
                           </div>
                           <div className="flex-1 min-w-0">
                             <h4 className="text-sm font-bold text-white truncate">{car.name}</h4>
                             <div className="text-xs text-gray-400">₹{car.price}L • {car.fuel_type}</div>
                           </div>
                           <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'bg-purple-500 border-purple-500' : 'border-gray-600'}`}>
                              {isSelected && <Check size={12} className="text-white" />}
                           </div>
                        </div>
                      )
                    })}
                  </div>
               </div>

               {/* Right Side - Selected Items */}
               <div className="w-full md:w-1/3">
                  <div className="glass-panel p-6 sticky top-6">
                     <h2 className="text-lg font-bold text-white mb-4">Selected Cars</h2>
                     
                     <div className="space-y-3 mb-6">
                        {[0, 1, 2].map(index => {
                          const carId = selectedCarIds[index];
                          const car = carId ? allCars.find(c => c.id === carId) : null;
                          
                          return (
                            <div key={index} className={`h-16 rounded-xl border border-dashed flex items-center justify-center relative ${car ? 'border-purple-500/50 bg-purple-500/5' : 'border-gray-700 bg-gray-800/20'}`}>
                               {car ? (
                                 <div className="flex items-center w-full px-3 gap-3">
                                   <img src={car.image_url} alt={car.name} className="w-12 h-8 object-cover rounded" />
                                   <div className="flex-1 text-sm font-bold text-white truncate">{car.name}</div>
                                   <button onClick={() => toggleCarSelection(car.id)} className="text-gray-500 hover:text-white shrink-0"><X size={16}/></button>
                                 </div>
                               ) : (
                                 <span className="text-xs text-gray-500">Select a car</span>
                               )}
                            </div>
                          )
                        })}
                     </div>

                     <button 
                       onClick={handleCompare}
                       disabled={selectedCarIds.length < 2 || loading}
                       className={`w-full py-3 rounded-xl font-bold transition-all shadow-lg flex justify-center items-center gap-2 ${selectedCarIds.length >= 2 ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/20' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
                     >
                       {loading ? <Sparkles size={18} className="animate-spin" /> : 'Compare Now'}
                     </button>
                  </div>
               </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-bold text-white">Comparison Results</h2>
                 <button onClick={resetComparison} className="px-4 py-2 border border-[var(--color-border)] rounded-lg text-sm text-gray-300 hover:bg-gray-800 transition-colors">
                   Compare Different Cars
                 </button>
               </div>

               {/* AI Insights Banner */}
               {comparisonData.insights && comparisonData.insights.length > 0 && (
                 <div className="mb-8 p-6 glass-panel border-purple-500/40 bg-gradient-to-r from-purple-900/20 to-indigo-900/20 shadow-[0_0_20px_rgba(168,85,247,0.15)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                       <Sparkles size={100} />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles size={20} className="text-purple-400" />
                        <h3 className="text-lg font-bold text-white">AI Verdict</h3>
                      </div>
                      <ul className="space-y-3">
                        {comparisonData.insights.map((insight, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                              <Check size={12} className="text-purple-400" />
                            </div>
                            <span className="text-gray-200 text-sm">{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                 </div>
               )}

               {/* Spec Table */}
               <div className="glass-panel overflow-x-auto">
                 <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th className="p-4 border-b border-[var(--color-border)] bg-gray-900/50 w-48 text-gray-400 font-medium">Specification</th>
                        {comparisonData.cars.map(car => (
                          <th key={car.id} className="p-4 border-b border-[var(--color-border)] bg-gray-900/50 min-w-[200px]">
                            <div className="flex flex-col items-center text-center">
                              <img src={car.image_url} alt={car.name} className="w-32 h-20 object-cover rounded-lg mb-3 shadow-md" />
                              <span className="text-base font-bold text-white">{car.name}</span>
                              <span className="text-xs text-purple-400 mt-1">₹{car.price} Lakhs</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                       {[
                         { label: 'Brand', key: 'brand' },
                         { label: 'Body Type', key: 'body_type' },
                         { label: 'Fuel Type', key: 'fuel_type' },
                         { label: 'Transmission', key: 'transmission' },
                         { label: 'Engine CC', key: 'engine_cc' },
                         { label: 'Mileage', key: 'mileage', suffix: ' km/l' },
                         { label: 'Safety Rating', key: 'safety_rating', suffix: ' Stars' },
                         { label: 'Boot Space', key: 'boot_space', suffix: ' Liters' },
                         { label: 'Ground Clearance', key: 'ground_clearance', suffix: ' mm' },
                       ].map(spec => (
                         <tr key={spec.key} className="hover:bg-white/5 transition-colors">
                           <td className="p-4 text-gray-400 font-medium bg-gray-900/20">{spec.label}</td>
                           {comparisonData.cars.map(car => (
                             <td key={`${car.id}-${spec.key}`} className="p-4 text-gray-200 text-center font-medium">
                               {car[spec.key] ? `${car[spec.key]}${spec.suffix || ''}` : 'N/A'}
                             </td>
                           ))}
                         </tr>
                       ))}
                    </tbody>
                 </table>
               </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default Compare;
