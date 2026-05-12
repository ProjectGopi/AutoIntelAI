import React from 'react';
import { Heart, Droplet, Fuel } from 'lucide-react';
import { formatPrice } from '../utils/helpers';

const CarCard = ({ car }) => {
  return (
    <div className="glass-panel p-3 flex flex-col group cursor-pointer transition-transform hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
      <div className="relative w-full h-36 rounded-lg overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 mb-3">
        <div className="absolute top-2 right-2 z-10">
          <button className="p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white hover:text-red-500 transition-colors">
            <Heart size={16} />
          </button>
        </div>
        <img 
          src={car.image_url || `https://source.unsplash.com/400x300/?${car.brand.toLowerCase()},car`} 
          alt={car.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=400';
          }}
        />
      </div>
      
      <div className="flex justify-between items-start mb-1">
        <h3 className="font-bold text-base truncate pr-2">{car.name}</h3>
        {car.safety_rating && (
           <div className="flex items-center gap-1 bg-green-900/30 text-green-400 px-1.5 py-0.5 rounded text-[10px] font-bold border border-green-800/50">
             {car.safety_rating}★
           </div>
        )}
      </div>
      
      <div className="flex items-end gap-2 mb-3">
        <span className="text-lg font-bold text-white">{formatPrice(car.price)}</span>
        <span className="text-xs text-[var(--color-text-secondary)] mb-1">On-Road, Hyderabad</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mt-auto pt-3 border-t border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-[var(--color-bg-base)] text-[var(--color-text-secondary)]">
            <Droplet size={14} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-white">{car.mileage ? `${car.mileage} kmpl` : 'N/A'}</span>
            <span className="text-[10px] text-[var(--color-text-secondary)]">Mileage</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-[var(--color-bg-base)] text-[var(--color-text-secondary)]">
            <Fuel size={14} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-white">{car.fuel_type}</span>
            <span className="text-[10px] text-[var(--color-text-secondary)]">Fuel Type</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarCard;
