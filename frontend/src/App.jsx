import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Search from './pages/Search';
import Recommendations from './pages/Recommendations';
import Compare from './pages/Compare';
import PricePredictions from './pages/PricePredictions';
import OwnershipCost from './pages/OwnershipCost';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-[var(--color-bg-base)] text-[var(--color-text-primary)] font-sans overflow-hidden">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/predictions" element={<PricePredictions />} />
          <Route path="/cost" element={<OwnershipCost />} />
          
          {/* Placeholders for coming soon features */}
          <Route path="/specs" element={<PlaceholderPage title="Find by Specs" />} />
          <Route path="/saved" element={<PlaceholderPage title="Saved Cars" />} />
          <Route path="/alerts" element={<PlaceholderPage title="Price & AI Alerts" />} />
          
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
