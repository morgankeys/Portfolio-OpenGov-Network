import { Search } from "lucide-react";
import { Municipality } from "../data/municipalities";
import { MunicipalityList } from "./MunicipalityList";
import { RangeSlider } from "./RangeSlider";
import { Sparkline } from "./Sparkline";
import { formatCurrency, formatNumber } from "../utils/formatters";

interface SearchFilterPanelProps {
  municipalities: Municipality[];
  allMunicipalities: Municipality[];
  searchTerm: string;
  onSearchChange: (term: string) => void;
  populationRange: [number, number];
  onPopulationRangeChange: (range: [number, number]) => void;
  revenueRange: [number, number];
  onRevenueRangeChange: (range: [number, number]) => void;
  minPopulation: number;
  maxPopulation: number;
  minRevenue: number;
  maxRevenue: number;
  onSelectMunicipality: (municipality: Municipality) => void;
  selectedId?: string;
  sortBy: "name" | "population" | "revenue";
  onSortChange: (sortBy: "name" | "population" | "revenue") => void;
}

export function SearchFilterPanel({
  municipalities,
  allMunicipalities,
  searchTerm,
  onSearchChange,
  populationRange,
  onPopulationRangeChange,
  revenueRange,
  onRevenueRangeChange,
  minPopulation,
  maxPopulation,
  minRevenue,
  maxRevenue,
  onSelectMunicipality,
  selectedId,
  sortBy,
  onSortChange
}: SearchFilterPanelProps) {
  const allPopulations = allMunicipalities.map(m => m.Population);
  const allRevenues = allMunicipalities.map(m => m.General_Fund_Revenue);
  
  const handleResetFilters = () => {
    onSearchChange("");
    onPopulationRangeChange([minPopulation, maxPopulation]);
    onRevenueRangeChange([minRevenue, maxRevenue]);
  };
  
  return (
    <div className="h-screen w-full max-w-[400px] bg-white shadow-xl flex flex-col relative z-50">
      {/* Filters section */}
      <div className="p-6 border-b border-slate-200 space-y-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search municipalities..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Population range */}
        <div className="space-y-2">
          <RangeSlider
            min={minPopulation}
            max={maxPopulation}
            value={populationRange}
            onChange={onPopulationRangeChange}
            label="Population"
            formatValue={formatNumber}
            useLogScale={true}
          />
          <Sparkline
            data={allPopulations}
            min={minPopulation}
            max={maxPopulation}
            highlightRange={populationRange}
            useLogScale={true}
          />
        </div>
        
        {/* Revenue range */}
        <div className="space-y-2">
          <RangeSlider
            min={minRevenue}
            max={maxRevenue}
            value={revenueRange}
            onChange={onRevenueRangeChange}
            label="General Fund Revenue"
            formatValue={formatCurrency}
            useLogScale={true}
          />
          <Sparkline
            data={allRevenues}
            min={minRevenue}
            max={maxRevenue}
            highlightRange={revenueRange}
            useLogScale={true}
          />
        </div>
        
        {/* Count and Reset */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">
            Showing {municipalities.length} municipalities
          </span>
          <button
            onClick={handleResetFilters}
            className="text-blue-500 hover:text-blue-700 transition-colors"
          >
            Reset filters
          </button>
        </div>
      </div>
      
      {/* List section */}
      <div className="flex-1 overflow-hidden">
        <MunicipalityList
          municipalities={municipalities}
          onSelect={onSelectMunicipality}
          selectedId={selectedId}
          sortBy={sortBy}
          onSortChange={onSortChange}
        />
      </div>
    </div>
  );
}