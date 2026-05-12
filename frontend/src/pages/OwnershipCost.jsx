import React, { useState, useEffect } from 'react';
import { Wallet, Search, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import Topbar from '../components/Topbar';
import { getCars, estimateOwnershipCost } from '../services/api';

const OwnershipCost = () => {
  const [cars, setCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [costData, setCostData] = useState(null);
  const [annualKm, setAnnualKm] = useState(12000);

  useEffect(() => {
    const fetchInitialCars = async () => {
      try {
        const data = await getCars();
        setCars(data);
        if (data.length > 0) {
          handleSelectCar(data[0], 12000);
        }
      } catch (error) {
        console.error('Error fetching cars:', error);
      }
    };
    fetchInitialCars();
  }, []);

  const handleSelectCar = async (car, km = annualKm) => {
    setSelectedCar(car);
    setLoading(true);
    try {
      // Get 5 years of ownership cost
      const data = await estimateOwnershipCost(car.id, km, 5);
      
      // Transform data for stacked bar chart
      const chartData = data.annual_breakdown.map(year => ({
        name: `Year ${year.year}`,
        fuel: year.fuel_cost,
        maintenance: year.maintenance,
        insurance: year.insurance,
        total: year.total
      }));
      
      setCostData({
        ...data,
        chartData
      });
    } catch (e) {
      console.error('Error loading ownership cost:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleKmChange = (e) => {
    const newKm = parseInt(e.target.value);
    setAnnualKm(newKm);
    if (selectedCar) {
      handleSelectCar(selectedCar, newKm);
    }
  };

  const filteredCars = cars.filter(car => 
    car.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    car.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-black/40">
      <Topbar />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">
          
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400 border border-orange-500/30">
              <Wallet size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white leading-tight">Total Cost of Ownership</h1>
              <p className="text-sm text-[var(--color-text-secondary)]">Estimate fuel, maintenance, and insurance costs over time.</p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Sidebar - Car Selection */}
            <div className="w-full lg:w-80 flex-shrink-0 glass-panel p-5 flex flex-col h-[600px]">
              <div className="relative mb-4 shrink-0">
                <Search size={16} className="absolute left-3 top-2.5 text-gray-500" />
                <input 
                  type="text" 
                  placeholder="Find car to analyze..." 
                  className="w-full bg-[#11131a] border border-[var(--color-border)] rounded-lg py-2 pl-9 pr-3 text-sm text-white focus:border-orange-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="mb-6 shrink-0">
                 <label className="block text-xs text-gray-400 mb-2 font-bold">Annual Driving Distance</label>
                 <div className="flex items-center gap-4">
                   <input 
                     type="range" 
                     min="5000" 
                     max="30000" 
                     step="1000" 
                     value={annualKm} 
                     onChange={handleKmChange}
                     className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
                   />
                   <span className="text-sm font-bold text-white whitespace-nowrap">{annualKm} km</span>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2">
                {filteredCars.map(car => (
                  <div 
                    key={car.id} 
                    onClick={() => handleSelectCar(car)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selectedCar?.id === car.id ? 'border-orange-500 bg-orange-500/10' : 'border-transparent hover:bg-gray-800'}`}
                  >
                     <div className="w-12 h-12 shrink-0 rounded bg-gray-900 overflow-hidden">
                       <img src={car.image_url} alt={car.name} className="w-full h-full object-cover" />
                     </div>
                     <div>
                       <div className="text-sm font-bold text-white leading-tight">{car.name}</div>
                       <div className="text-[10px] text-gray-400 mt-1">{car.fuel_type} • {car.mileage ? `${car.mileage} km/l` : 'EV'}</div>
                     </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side - Analysis Dashboard */}
            <div className="flex-1 space-y-6">
              {selectedCar && costData ? (
                <>
                  {/* Top Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                     <div className="glass-panel p-5 bg-gradient-to-br from-orange-900/10 to-transparent border-orange-500/20">
                        <div className="text-xs text-gray-400 mb-1">5-Year Total Cost</div>
                        <div className="text-3xl font-bold text-white">₹{(costData.total_cost / 100000).toFixed(2)}L</div>
                        <div className="text-xs text-gray-500 mt-2">Fuel + Maintenance + Insurance</div>
                     </div>
                     <div className="glass-panel p-5">
                        <div className="text-xs text-gray-400 mb-1">Estimated Fuel Cost (5Y)</div>
                        <div className="text-2xl font-bold text-orange-400">₹{(costData.fuel_cost_total / 100000).toFixed(2)}L</div>
                        <div className="text-xs text-gray-500 mt-2">Based on {annualKm} km/yr</div>
                     </div>
                     <div className="glass-panel p-5">
                        <div className="text-xs text-gray-400 mb-1">Cost Per Km</div>
                        <div className="text-2xl font-bold text-green-400">₹{((costData.total_cost) / (annualKm * 5)).toFixed(2)}</div>
                        <div className="text-xs text-gray-500 mt-2">Effective running cost</div>
                     </div>
                  </div>

                  {/* Main Chart */}
                  <div className="glass-panel p-6 h-[400px] flex flex-col">
                     <div className="flex justify-between items-center mb-6">
                       <div>
                         <h2 className="text-lg font-bold text-white">Annual Cost Breakdown</h2>
                         <p className="text-xs text-gray-400">Projected over 5 years</p>
                       </div>
                       {selectedCar.fuel_type === 'Electric' && (
                         <div className="flex items-center gap-2 text-xs bg-green-500/10 text-green-400 px-3 py-1.5 rounded-lg border border-green-500/20">
                           <AlertCircle size={14} /> Low running cost advantage
                         </div>
                       )}
                     </div>
                     
                     <div className="flex-1 w-full">
                       {loading ? (
                         <div className="w-full h-full flex items-center justify-center text-orange-500">
                           <TrendingUp size={32} className="animate-spin" />
                         </div>
                       ) : (
                         <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={costData.chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                             <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                             <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                             <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={val => `₹${val/1000}k`} />
                             <Tooltip 
                               contentStyle={{ backgroundColor: '#11131a', border: '1px solid #374151', borderRadius: '8px' }}
                               itemStyle={{ fontSize: '13px' }}
                               formatter={(value) => [`₹${value.toLocaleString()}`, '']}
                             />
                             <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                             <Bar dataKey="fuel" name="Fuel/Energy" stackId="a" fill="#f97316" radius={[0, 0, 4, 4]} />
                             <Bar dataKey="maintenance" name="Maintenance" stackId="a" fill="#3b82f6" />
                             <Bar dataKey="insurance" name="Insurance" stackId="a" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                           </BarChart>
                         </ResponsiveContainer>
                       )}
                     </div>
                  </div>
                </>
              ) : (
                <div className="glass-panel h-full flex flex-col items-center justify-center p-10 text-center">
                   <Wallet size={48} className="text-gray-600 mb-4" />
                   <h2 className="text-xl font-bold text-white mb-2">Select a vehicle</h2>
                   <p className="text-gray-400">Choose a car to see its projected 5-year ownership costs.</p>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OwnershipCost;
