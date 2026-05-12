import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import Topbar from '../components/Topbar';
import CarCard from '../components/CarCard';
import { getRecommendations } from '../services/api';

const Recommendations = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  
  const [preferences, setPreferences] = useState({
    budget: 15,
    body_type: '',
    fuel_preference: '',
    usage: 'mixed',
    priority: 'value'
  });

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else submitPreferences();
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const submitPreferences = async () => {
    setLoading(true);
    try {
      const data = await getRecommendations(preferences);
      setResults(data);
    } catch (error) {
      console.error('Error getting recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setResults(null);
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-black/40">
      <Topbar />
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 border border-indigo-500/30">
              <Sparkles size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white leading-tight">AI Recommendation Engine</h1>
              <p className="text-sm text-[var(--color-text-secondary)]">Let our KMeans clustering model find your perfect match.</p>
            </div>
          </div>

          {!results ? (
            <div className="glass-panel max-w-3xl mx-auto p-8 relative overflow-hidden">
               {/* Progress Bar */}
               <div className="flex items-center justify-between mb-10 relative">
                 <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-800 -z-10"></div>
                 <div className="absolute top-1/2 left-0 h-0.5 bg-[var(--color-primary)] -z-10 transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
                 
                 {[1, 2, 3, 4].map((i) => (
                   <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${step >= i ? 'bg-[var(--color-primary)] text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
                     {step > i ? <CheckCircle2 size={16} /> : i}
                   </div>
                 ))}
               </div>

               {/* Wizard Content */}
               <div className="min-h-[250px]">
                 {step === 1 && (
                   <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                     <h2 className="text-xl font-bold text-white mb-2">What's your maximum budget?</h2>
                     <p className="text-sm text-gray-400 mb-8">Move the slider to set your budget limit in Lakhs.</p>
                     
                     <div className="flex flex-col items-center">
                        <div className="text-4xl font-bold text-indigo-400 mb-6">₹{preferences.budget} Lakhs</div>
                        <input 
                          type="range" 
                          min="5" 
                          max="50" 
                          step="1"
                          value={preferences.budget}
                          onChange={(e) => setPreferences({...preferences, budget: e.target.value})}
                          className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                        <div className="flex justify-between w-full text-xs text-gray-500 mt-2">
                           <span>₹5L</span>
                           <span>₹50L+</span>
                        </div>
                     </div>
                   </div>
                 )}

                 {step === 2 && (
                   <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                     <h2 className="text-xl font-bold text-white mb-2">What type of car do you prefer?</h2>
                     <p className="text-sm text-gray-400 mb-6">You can skip this if you're open to any body type.</p>
                     
                     <div className="grid grid-cols-3 gap-4">
                        {['SUV', 'Sedan', 'Hatchback'].map(type => (
                           <div 
                             key={type}
                             onClick={() => setPreferences({...preferences, body_type: type})}
                             className={`p-4 rounded-xl border cursor-pointer text-center transition-all ${preferences.body_type === type ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-gray-800 bg-[#11131a] hover:border-gray-600'}`}
                           >
                             <div className="text-3xl mb-2">{type === 'SUV' ? '🚙' : type === 'Sedan' ? '🚗' : '🚕'}</div>
                             <div className={`font-semibold ${preferences.body_type === type ? 'text-indigo-300' : 'text-gray-300'}`}>{type}</div>
                           </div>
                        ))}
                     </div>
                     <div className="text-center mt-4">
                        <button onClick={() => setPreferences({...preferences, body_type: ''})} className="text-xs text-gray-500 hover:text-white underline">I'm open to anything</button>
                     </div>
                   </div>
                 )}

                 {step === 3 && (
                   <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                     <h2 className="text-xl font-bold text-white mb-2">How will you mostly use it?</h2>
                     <p className="text-sm text-gray-400 mb-6">This helps us optimize for city traffic vs highway cruising.</p>
                     
                     <div className="grid grid-cols-1 gap-3">
                        {[
                          { id: 'city', label: 'City Commute', desc: 'Heavy traffic, short trips, need good low-end efficiency' },
                          { id: 'highway', label: 'Highway Cruising', desc: 'Long drives, high speeds, need stability and high-speed mileage' },
                          { id: 'mixed', label: 'Mixed Usage', desc: 'A balance of both city and highway driving' }
                        ].map(usage => (
                           <div 
                             key={usage.id}
                             onClick={() => setPreferences({...preferences, usage: usage.id})}
                             className={`p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all ${preferences.usage === usage.id ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-gray-800 bg-[#11131a] hover:border-gray-600'}`}
                           >
                             <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${preferences.usage === usage.id ? 'border-indigo-400' : 'border-gray-600'}`}>
                                {preferences.usage === usage.id && <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>}
                             </div>
                             <div>
                                <div className={`font-bold ${preferences.usage === usage.id ? 'text-indigo-300' : 'text-gray-200'}`}>{usage.label}</div>
                                <div className="text-xs text-gray-500 mt-0.5">{usage.desc}</div>
                             </div>
                           </div>
                        ))}
                     </div>
                   </div>
                 )}

                 {step === 4 && (
                   <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                     <h2 className="text-xl font-bold text-white mb-2">What's your top priority?</h2>
                     <p className="text-sm text-gray-400 mb-6">We will adjust the ML scoring weights based on what matters most to you.</p>
                     
                     <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: 'value', label: 'Overall Value', icon: '💎' },
                          { id: 'mileage', label: 'Fuel Efficiency', icon: '⛽' },
                          { id: 'safety', label: 'Safety', icon: '🛡️' },
                          { id: 'ownership', label: 'Low Maintenance', icon: '🔧' }
                        ].map(priority => (
                           <div 
                             key={priority.id}
                             onClick={() => setPreferences({...preferences, priority: priority.id})}
                             className={`p-4 rounded-xl border cursor-pointer text-center transition-all ${preferences.priority === priority.id ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-gray-800 bg-[#11131a] hover:border-gray-600'}`}
                           >
                             <div className="text-2xl mb-1">{priority.icon}</div>
                             <div className={`font-semibold text-sm ${preferences.priority === priority.id ? 'text-indigo-300' : 'text-gray-300'}`}>{priority.label}</div>
                           </div>
                        ))}
                     </div>
                   </div>
                 )}
               </div>

               {/* Navigation Buttons */}
               <div className="flex justify-between mt-8 pt-6 border-t border-gray-800">
                 <button 
                   onClick={handleBack}
                   disabled={step === 1 || loading}
                   className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${step === 1 ? 'opacity-0' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
                 >
                   Back
                 </button>
                 <button 
                   onClick={handleNext}
                   disabled={loading}
                   className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white px-8 py-2.5 rounded-lg text-sm font-bold transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)] flex items-center gap-2"
                 >
                   {loading ? <Sparkles size={18} className="animate-spin" /> : step === 4 ? 'Find My Car' : 'Next Step'}
                   {!loading && step < 4 && <ArrowRight size={16} />}
                 </button>
               </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Your AI Recommendations</h2>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      Ranked based on ML Similarity + Priority Weights ({preferences.priority})
                    </p>
                  </div>
                  <button onClick={resetWizard} className="text-xs px-4 py-2 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors text-gray-300">
                    Start Over
                  </button>
               </div>
               
               {results.notes && results.notes.length > 0 && (
                 <div className="mb-6 p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-xl">
                   <h4 className="text-xs font-bold text-indigo-400 mb-1 flex items-center gap-2"><Sparkles size={14}/> ML Engine Notes:</h4>
                   <ul className="text-xs text-indigo-200 list-disc list-inside space-y-1">
                     {results.notes.map((note, i) => <li key={i}>{note}</li>)}
                   </ul>
                 </div>
               )}

               {results.recommendations.length > 0 ? (
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top match gets special treatment */}
                    <div className="lg:col-span-2 glass-panel p-6 border border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.15)] flex flex-col md:flex-row gap-6">
                       <div className="w-full md:w-1/3 aspect-[4/3] rounded-xl overflow-hidden bg-gray-900">
                         <img src={results.recommendations[0].car.image_url} alt={results.recommendations[0].car.name} className="w-full h-full object-cover opacity-90" />
                       </div>
                       <div className="flex-1 flex flex-col justify-between">
                         <div>
                            <div className="flex items-start justify-between mb-2">
                               <div>
                                 <div className="text-xs text-indigo-400 font-bold mb-1 tracking-wider uppercase">#1 Best Match</div>
                                 <h3 className="text-2xl font-bold text-white">{results.recommendations[0].car.name}</h3>
                                 <p className="text-sm text-gray-400">{results.recommendations[0].car.description}</p>
                               </div>
                               <div className="text-right">
                                 <div className="text-2xl font-bold text-white">₹{results.recommendations[0].car.price}L</div>
                                 <div className="text-xs text-green-400">Match: {Math.round(results.recommendations[0].score)}%</div>
                               </div>
                            </div>
                            
                            <div className="mt-4 grid grid-cols-2 gap-2">
                               {results.recommendations[0].reasons.map((reason, i) => (
                                 <div key={i} className="flex items-start gap-2 text-xs text-gray-300 bg-[#11131a] p-2 rounded-lg border border-gray-800">
                                   <CheckCircle2 size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                                   <span>{reason}</span>
                                 </div>
                               ))}
                            </div>
                         </div>
                         <div className="mt-6 flex items-center justify-between border-t border-gray-800 pt-4">
                            <div className="text-xs text-gray-400">
                               ML Cluster ID: <span className="text-gray-200 font-mono">{results.recommendations[0].cluster}</span>
                            </div>
                            <button className="text-sm text-indigo-400 font-semibold hover:text-indigo-300 flex items-center gap-1">
                               View Full Details <ChevronRight size={16} />
                            </button>
                         </div>
                       </div>
                    </div>

                    {/* Rest of matches */}
                    {results.recommendations.slice(1, 5).map((item, index) => (
                       <div key={index} className="glass-panel p-4 flex gap-4">
                         <div className="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-gray-900">
                            <img src={item.car.image_url} alt={item.car.name} className="w-full h-full object-cover" />
                         </div>
                         <div className="flex-1 flex flex-col justify-between">
                            <div>
                               <div className="flex justify-between items-start">
                                  <h4 className="font-bold text-white text-lg">{item.car.name}</h4>
                                  <div className="bg-indigo-500/20 text-indigo-300 text-[10px] px-2 py-0.5 rounded font-bold border border-indigo-500/30">
                                     #{index + 2}
                                  </div>
                               </div>
                               <div className="text-sm font-semibold text-gray-300 mb-2">₹{item.car.price} Lakhs</div>
                               <div className="text-xs text-gray-400 line-clamp-1">{item.reasons[0]}</div>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                               <div className="text-xs font-semibold text-green-400">{Math.round(item.score)}% Match</div>
                            </div>
                         </div>
                       </div>
                    ))}
                 </div>
               ) : (
                 <div className="glass-panel p-10 text-center">
                    <p className="text-gray-400">No recommendations found for these highly specific criteria. Try broadening your budget or body type.</p>
                 </div>
               )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default Recommendations;
