import { useState, useRef, useCallback, useEffect } from "react";
import { Municipality } from "../data/municipalities";
import { formatCurrency, formatNumber } from "../utils/formatters";

const ITEM_HEIGHT = 72;
const OVERSCAN = 5;

interface MunicipalityListProps {
  municipalities: Municipality[];
  onSelect: (municipality: Municipality) => void;
  selectedId?: string;
  sortBy: "name" | "population" | "revenue";
  onSortChange: (sortBy: "name" | "population" | "revenue") => void;
}

export function MunicipalityList({
  municipalities,
  onSelect,
  selectedId,
  sortBy,
  onSortChange,
}: MunicipalityListProps) {
  const sorted = [...municipalities].sort((a, b) => {
    switch (sortBy) {
      case "population": return b.Population - a.Population;
      case "revenue":    return b.General_Fund_Revenue - a.General_Fund_Revenue;
      default:           return a.Jurisdiction.localeCompare(b.Jurisdiction);
    }
  });

  return (
    <div className="flex flex-col h-full">
      {/* Sort controls */}
      <div className="flex border-b border-slate-200 px-6 py-3">
        <div className="inline-flex rounded-md shadow-sm" role="group">
          {(["name", "population", "revenue"] as const).map((key, i, arr) => (
            <button
              key={key}
              onClick={() => onSortChange(key)}
              className={`px-2.5 py-1 text-sm border transition-colors ${
                i === 0 ? "rounded-l-md" : i === arr.length - 1 ? "rounded-r-md -ml-px" : "border-t border-b -ml-px"
              } ${
                sortBy === key
                  ? "bg-blue-500 text-white border-blue-500 z-10"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Virtualized list */}
      <div className="flex-1 mt-3 min-h-0">
        {sorted.length === 0 ? (
          <div className="text-center text-slate-500 py-8">No municipalities found</div>
        ) : (
          <VirtualList items={sorted} selectedId={selectedId} onSelect={onSelect} />
        )}
      </div>
    </div>
  );
}

function VirtualList({
  items,
  selectedId,
  onSelect,
}: {
  items: Municipality[];
  selectedId?: string;
  onSelect: (m: Municipality) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const totalHeight = items.length * ITEM_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN);
  const endIndex = Math.min(items.length - 1, Math.ceil((scrollTop + height) / ITEM_HEIGHT) + OVERSCAN);

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto"
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: totalHeight, position: "relative" }}>
        <div style={{ position: "absolute", top: startIndex * ITEM_HEIGHT, left: 0, right: 0 }}>
          {items.slice(startIndex, endIndex + 1).map((m) => (
            <div key={m.Jurisdiction_ID} style={{ height: ITEM_HEIGHT }} className="px-3 flex items-center">
              <button
                onClick={() => onSelect(m)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  selectedId === m.Jurisdiction_ID
                    ? "bg-blue-50 border border-blue-200"
                    : "hover:bg-slate-50 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-slate-500 text-xs font-medium uppercase">{m.State}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-slate-900">{m.Jurisdiction},</span>
                      <span className="text-slate-500 text-sm">{m.State}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-sm text-slate-600">
                      <span>Pop: {formatNumber(m.Population)}</span>
                      <span className="text-slate-300">•</span>
                      <span>Rev: {formatCurrency(m.General_Fund_Revenue)}</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
