import { useState, useEffect } from "react";

interface RangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  label: string;
  formatValue: (value: number) => string;
  useLogScale?: boolean;
}

export function RangeSlider({ min, max, value, onChange, label, formatValue, useLogScale = false }: RangeSliderProps) {
  const [localValue, setLocalValue] = useState(value);
  
  useEffect(() => {
    setLocalValue(value);
  }, [value]);
  
  // Helper functions for log transformation
  const toLog = (val: number) => {
    if (!useLogScale) return val;
    return Math.log10(Math.max(val, 1));
  };
  
  const fromLog = (logVal: number) => {
    if (!useLogScale) return logVal;
    return Math.pow(10, logVal);
  };
  
  // Convert min/max to log scale for slider
  const sliderMin = toLog(min);
  const sliderMax = toLog(max);
  const sliderValue: [number, number] = [toLog(localValue[0]), toLog(localValue[1])];
  
  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLogMin = Number(e.target.value);
    const newMin = Math.round(fromLog(newLogMin));
    const newValue: [number, number] = [newMin, Math.max(newMin, localValue[1])];
    setLocalValue(newValue);
    onChange(newValue);
  };
  
  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLogMax = Number(e.target.value);
    const newMax = Math.round(fromLog(newLogMax));
    const newValue: [number, number] = [Math.min(localValue[0], newMax), newMax];
    setLocalValue(newValue);
    onChange(newValue);
  };
  
  const minPercent = ((sliderValue[0] - sliderMin) / (sliderMax - sliderMin)) * 100;
  const maxPercent = ((sliderValue[1] - sliderMin) / (sliderMax - sliderMin)) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-slate-700">{label}</label>
        <span className="text-slate-500 text-sm">
          {formatValue(localValue[0])} - {formatValue(localValue[1])}
        </span>
      </div>
      
      <div className="relative h-2">
        {/* Track */}
        <div className="absolute w-full h-2 bg-slate-200 rounded-full" />
        
        {/* Highlighted range */}
        <div 
          className="absolute h-2 bg-blue-500 rounded-full"
          style={{
            left: `${minPercent}%`,
            right: `${100 - maxPercent}%`
          }}
        />
        
        {/* Min slider */}
        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={useLogScale ? 0.01 : 1}
          value={sliderValue[0]}
          onChange={handleMinChange}
          className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-blue-500 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:shadow-md"
        />
        
        {/* Max slider */}
        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={useLogScale ? 0.01 : 1}
          value={sliderValue[1]}
          onChange={handleMaxChange}
          className="absolute w-full h-2 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-blue-500 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:shadow-md"
        />
      </div>
    </div>
  );
}