import { useState, useMemo, useEffect } from "react";
import {
  municipalities,
  Municipality,
} from "./data/municipalities";
import { SearchFilterPanel } from "./components/SearchFilterPanel";
import { MapView } from "./components/MapView";
import { MunicipalityDetail } from "./components/MunicipalityDetail";
import { Header } from "./components/Header";

export default function App() {
  const [municipalityData, setMunicipalityData] = useState<
    Municipality[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingFallbackData, setUsingFallbackData] =
    useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<
    "name" | "population" | "revenue"
  >("name");
  const [selectedMunicipality, setSelectedMunicipality] =
    useState<Municipality | null>(null);

  // Configuration: Set to true to attempt GitHub fetch, false to use demo data directly
  const USE_GITHUB_DATA = true;
  const GITHUB_URL =
    "https://raw.githubusercontent.com/morgankeys/figma_make_prototyping/main/data/og_network/municipal_data.json";

  // Fetch data from GitHub
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // If not using GitHub, go straight to demo data
        if (!USE_GITHUB_DATA) {
          const demoData = generateMockData();
          setMunicipalityData(demoData);
          setError(null);
          setUsingFallbackData(false);
          setLoading(false);
          return;
        }

        // Attempt to fetch from GitHub
        const response = await fetch(GITHUB_URL);

        if (!response.ok) {
          throw new Error(
            `Failed to fetch from GitHub (${response.status})`,
          );
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
          throw new Error(
            "Invalid data format received from GitHub",
          );
        }

        setMunicipalityData(data);
        setError(null);
        setUsingFallbackData(false);
      } catch (err) {
        console.warn(
          "GitHub fetch failed, using demo data:",
          err,
        );

        // Use fallback mock data
        const fallbackData = generateMockData();
        setMunicipalityData(fallbackData);
        setError(
          "Could not connect to GitHub. Using demo data instead.",
        );
        setUsingFallbackData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Generate mock data as fallback
  const generateMockData = (): Municipality[] => {
    const states = [
      "CA",
      "TX",
      "FL",
      "NY",
      "IL",
      "PA",
      "OH",
      "GA",
      "NC",
      "MI",
    ];
    const types = ["City", "Town", "Village", "Municipality"];
    const bondRatings = [
      "AAA",
      "AA+",
      "AA",
      "AA-",
      "A+",
      "A",
      "A-",
      "BBB+",
      "BBB",
    ];
    const govTypes = [
      "Mayor-Council",
      "Council-Manager",
      "Commission",
      "Town Meeting",
    ];

    return Array.from({ length: 50 }, (_, i) => {
      const pop = Math.floor(Math.random() * 500000) + 10000;
      const area = Math.floor(Math.random() * 100) + 5;
      const state =
        states[Math.floor(Math.random() * states.length)];

      return {
        Jurisdiction_ID: `DEMO-${String(i + 1).padStart(4, "0")}`,
        Jurisdiction: `${["Spring", "River", "Lake", "Oak", "Pine", "Maple", "Cedar", "Elm"][i % 8]}${["field", "ville", "ton", "burg", "dale", "wood", "port", "ford"][Math.floor(i / 8) % 8]}`,
        State: state,
        Type: types[Math.floor(Math.random() * types.length)],
        Latitude: 25 + Math.random() * 24,
        Longitude: -125 + Math.random() * 58,
        Population: pop,
        Land_Area_Sq_Miles: area,
        Population_Density: Math.floor(pop / area),
        Median_Household_Income:
          Math.floor(Math.random() * 80000) + 35000,
        General_Fund_Revenue: Math.floor(
          pop * (Math.random() * 2000 + 1000),
        ),
        Unemployment_Rate: Math.random() * 10 + 2,
        Violent_Crime_Rate: Math.random() * 500 + 100,
        Property_Crime_Rate: Math.random() * 3000 + 500,
        Total_Crime_Rate: Math.random() * 3500 + 600,
        Poverty_Rate: Math.random() * 25 + 5,
        Bachelor_Degree_or_Higher_Pct: Math.random() * 40 + 20,
        Median_Age: Math.random() * 20 + 30,
        Homeownership_Rate: Math.random() * 40 + 40,
        Bond_Rating:
          bondRatings[
            Math.floor(Math.random() * bondRatings.length)
          ],
        Government_Type:
          govTypes[Math.floor(Math.random() * govTypes.length)],
        Number_of_Employees: Math.floor(
          (pop / 100) * (Math.random() * 2 + 1),
        ),
      };
    });
  };

  // Calculate min/max for sliders
  const {
    minPopulation,
    maxPopulation,
    minRevenue,
    maxRevenue,
  } = useMemo(() => {
    if (municipalityData.length === 0) {
      return {
        minPopulation: 0,
        maxPopulation: 100000,
        minRevenue: 0,
        maxRevenue: 1000000000,
      };
    }

    const populations = municipalityData.map(
      (m) => m.Population,
    );
    const revenues = municipalityData.map(
      (m) => m.General_Fund_Revenue,
    );

    return {
      minPopulation: Math.min(...populations),
      maxPopulation: Math.max(...populations),
      minRevenue: Math.min(...revenues),
      maxRevenue: Math.max(...revenues),
    };
  }, [municipalityData]);

  const [populationRange, setPopulationRange] = useState<
    [number, number]
  >([minPopulation, maxPopulation]);
  const [revenueRange, setRevenueRange] = useState<
    [number, number]
  >([minRevenue, maxRevenue]);

  // Update ranges when min/max changes
  useEffect(() => {
    setPopulationRange([minPopulation, maxPopulation]);
    setRevenueRange([minRevenue, maxRevenue]);
  }, [minPopulation, maxPopulation, minRevenue, maxRevenue]);

  // Filter municipalities based on search and ranges
  const filteredMunicipalities = useMemo(() => {
    return municipalityData.filter((municipality) => {
      const matchesSearch =
        searchTerm === "" ||
        municipality.Jurisdiction.toLowerCase().includes(
          searchTerm.toLowerCase(),
        ) ||
        municipality.State.toLowerCase().includes(
          searchTerm.toLowerCase(),
        );

      const matchesPopulation =
        municipality.Population >= populationRange[0] &&
        municipality.Population <= populationRange[1];

      const matchesRevenue =
        municipality.General_Fund_Revenue >= revenueRange[0] &&
        municipality.General_Fund_Revenue <= revenueRange[1];

      return (
        matchesSearch && matchesPopulation && matchesRevenue
      );
    });
  }, [
    municipalityData,
    searchTerm,
    populationRange,
    revenueRange,
  ]);

  const handleSelectMunicipality = (
    municipality: Municipality,
  ) => {
    setSelectedMunicipality(municipality);
  };

  const handleCloseMunicipality = () => {
    setSelectedMunicipality(null);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">
            Loading municipality data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-100 overflow-hidden">
      <Header selectedMunicipality={selectedMunicipality} />
      <div className="flex flex-1 overflow-hidden">
        {/* Warning banner for demo data */}
        {usingFallbackData && error && (
          <div className="absolute top-0 left-0 right-0 z-50 bg-amber-500 text-white px-4 py-3 shadow-lg">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <svg
                  className="w-5 h-5 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <p className="font-medium">Demo Mode</p>
                  <p className="text-sm text-amber-100">
                    {error}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setError(null)}
                className="ml-4 text-white hover:text-amber-100 transition-colors"
                aria-label="Dismiss"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Left panel */}
        <SearchFilterPanel
          municipalities={filteredMunicipalities}
          allMunicipalities={municipalityData}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          populationRange={populationRange}
          onPopulationRangeChange={setPopulationRange}
          revenueRange={revenueRange}
          onRevenueRangeChange={setRevenueRange}
          minPopulation={minPopulation}
          maxPopulation={maxPopulation}
          minRevenue={minRevenue}
          maxRevenue={maxRevenue}
          onSelectMunicipality={handleSelectMunicipality}
          selectedId={selectedMunicipality?.Jurisdiction_ID}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {/* Map view */}
        <div className="flex-1 relative">
          <MapView
            municipalities={filteredMunicipalities}
            onSelectMunicipality={handleSelectMunicipality}
            selectedId={selectedMunicipality?.Jurisdiction_ID}
          />
        </div>
      </div>

      {/* Detail overlay */}
      {selectedMunicipality && (
        <MunicipalityDetail
          municipality={selectedMunicipality}
          onClose={handleCloseMunicipality}
        />
      )}
    </div>
  );
}