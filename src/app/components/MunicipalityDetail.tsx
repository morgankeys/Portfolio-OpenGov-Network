import { useState, useEffect } from "react";
import { X, MapPin, TrendingUp, Briefcase, Building2, GraduationCap, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { Municipality } from "../data/municipalities";
import { formatFullNumber, formatFullCurrency } from "../utils/formatters";
import { MunicipalitySeal } from "./MunicipalitySeal";

// State abbreviation to full name mapping
const STATE_NAMES: { [key: string]: string } = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", FL: "Florida", GA: "Georgia",
  HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa",
  KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri",
  MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio",
  OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
  DC: "District of Columbia"
};

const getStateName = (abbreviation: string): string => {
  return STATE_NAMES[abbreviation] || abbreviation;
};

interface MunicipalityDetailProps {
  municipality: Municipality;
  onClose: () => void;
}

export function MunicipalityDetail({ municipality, onClose }: MunicipalityDetailProps) {
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    setMinimized(false);
  }, [municipality.Jurisdiction_ID]);

  const [wikipediaData, setWikipediaData] = useState<{
    extract: string;
    url: string;
  } | null>(null);
  const [isLoadingWikipedia, setIsLoadingWikipedia] = useState(false);
  const [wikipediaError, setWikipediaError] = useState(false);

  useEffect(() => {
    // Fetch Wikipedia data when municipality changes
    const fetchWikipediaData = async () => {
      setIsLoadingWikipedia(true);
      setWikipediaError(false);
      setWikipediaData(null);

      try {
        // Construct search terms - try municipality name with state
        const searchTerms = [
          `${municipality.Jurisdiction}, ${getStateName(municipality.State)}`,
          `${municipality.Jurisdiction}, ${municipality.State}`,
          municipality.Jurisdiction
        ];

        let found = false;
        for (const searchTerm of searchTerms) {
          try {
            const response = await fetch(
              `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(searchTerm)}`
            );
            
            if (response.ok) {
              const data = await response.json();
              if (data.extract && data.type !== 'disambiguation') {
                setWikipediaData({
                  extract: data.extract,
                  url: data.content_urls?.desktop?.page || ''
                });
                found = true;
                break;
              }
            }
          } catch (err) {
            // Try next search term
            continue;
          }
        }

        if (!found) {
          setWikipediaError(true);
        }
      } catch (error) {
        setWikipediaError(true);
      } finally {
        setIsLoadingWikipedia(false);
      }
    };

    fetchWikipediaData();
  }, [municipality]);

  return (
    <>
      {/* Transparent click-catcher — minimizes the card when map is clicked */}
      {!minimized && (
        <div
          className="fixed inset-0 z-40 pointer-events-auto"
          onClick={() => setMinimized(true)}
        />
      )}

      {/* Detail card */}
      <div
        className={`fixed bottom-0 right-0 z-50 w-[calc(100%-400px-2rem)] bg-white rounded-t-2xl shadow-2xl pointer-events-auto overflow-hidden transition-[height] duration-300 ease-in-out mr-4 ml-4 ${
          minimized ? "h-[72px]" : "h-[calc(85vh-1rem)]"
        }`}
      >
        {/* Persistent header strip — always visible */}
        <div
          className={`flex items-center gap-4 px-8 h-[72px] border-b border-slate-100 shrink-0 ${minimized ? "cursor-pointer" : ""}`}
          onClick={minimized ? () => setMinimized(false) : undefined}
        >
          <MunicipalitySeal municipality={municipality} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-slate-900 font-semibold truncate">{municipality.Jurisdiction}</p>
            <p className="text-slate-500 text-sm truncate">{getStateName(municipality.State)} · {municipality.Type}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); setMinimized(v => !v); }}
              className="p-2 rounded-full hover:bg-slate-100 transition-colors"
              title={minimized ? "Expand" : "Minimize"}
            >
              {minimized ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="p-2 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4 text-slate-700" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto p-10" style={{ height: "calc(100% - 72px)" }}>
          {/* Key metrics grid */}
          <div className="grid grid-cols-4 gap-6 mb-8 pb-8 border-b border-slate-200">
            <div>
              <p className="text-slate-500 text-sm mb-1">Population</p>
              <p className="text-slate-900">{formatFullNumber(municipality.Population)}</p>
              <p className="text-slate-500 text-xs mt-1">
                {formatFullNumber(Math.round(municipality.Population_Density))} per sq mi
              </p>
            </div>
            
            <div>
              <p className="text-slate-500 text-sm mb-1">General Fund Revenue</p>
              <p className="text-slate-900">{formatFullCurrency(municipality.General_Fund_Revenue)}</p>
              <p className="text-slate-500 text-xs mt-1">
                {formatFullCurrency(Math.round(municipality.General_Fund_Revenue / municipality.Population))} per capita
              </p>
            </div>
            
            <div>
              <p className="text-slate-500 text-sm mb-1">Land Area</p>
              <p className="text-slate-900">{municipality.Land_Area_Sq_Miles.toLocaleString()} sq mi</p>
              <p className="text-slate-500 text-xs mt-1">total land area</p>
            </div>
            
            <div>
              <p className="text-slate-500 text-sm mb-1">Median Household Income</p>
              <p className="text-slate-900">{formatFullCurrency(municipality.Median_Household_Income)}</p>
              <p className="text-slate-500 text-xs mt-1">median income</p>
            </div>
          </div>

          {/* About / Wikipedia Summary */}
          <div className="mb-8 p-6 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="w-5 h-5 text-slate-700" />
              <h3 className="text-slate-900">About</h3>
            </div>
            {isLoadingWikipedia ? (
              <p className="text-slate-600">Loading...</p>
            ) : wikipediaError ? (
              <p className="text-slate-600">No Wikipedia information available.</p>
            ) : wikipediaData ? (
              <div>
                <p className="text-slate-700 leading-relaxed">{wikipediaData.extract}</p>
                <a
                  href={wikipediaData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 hover:underline mt-3 inline-block text-sm"
                >
                  Read more on Wikipedia →
                </a>
              </div>
            ) : (
              <p className="text-slate-600">No Wikipedia information available.</p>
            )}
          </div>
          
          {/* Additional information */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="p-6 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <GraduationCap className="w-5 h-5 text-slate-700" />
                <h3 className="text-slate-900">Education &amp; Demographics</h3>
              </div>
              <div className="space-y-3 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-600">Bachelor degree or higher:</span>
                  <span>{municipality.Bachelor_Degree_or_Higher_Pct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Median age:</span>
                  <span>{municipality.Median_Age} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Poverty rate:</span>
                  <span>{municipality.Poverty_Rate}%</span>
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-5 h-5 text-slate-700" />
                <h3 className="text-slate-900">Economic Indicators</h3>
              </div>
              <div className="space-y-3 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-600">Unemployment rate:</span>
                  <span>{municipality.Unemployment_Rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Homeownership rate:</span>
                  <span>{municipality.Homeownership_Rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Bond rating:</span>
                  <span>{municipality.Bond_Rating}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="p-6 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <Briefcase className="w-5 h-5 text-slate-700" />
                <h3 className="text-slate-900">Government Operations</h3>
              </div>
              <div className="space-y-3 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-600">Government type:</span>
                  <span>{municipality.Government_Type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Number of employees:</span>
                  <span>{formatFullNumber(municipality.Number_of_Employees)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Employees per 1,000 residents:</span>
                  <span>
                    {((municipality.Number_of_Employees / municipality.Population) * 1000).toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <Building2 className="w-5 h-5 text-slate-700" />
                <h3 className="text-slate-900">Public Safety</h3>
              </div>
              <div className="space-y-3 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total crime rate:</span>
                  <span>{formatFullNumber(municipality.Total_Crime_Rate)} per 100k</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Violent crime rate:</span>
                  <span>{formatFullNumber(municipality.Violent_Crime_Rate)} per 100k</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Property crime rate:</span>
                  <span>{formatFullNumber(municipality.Property_Crime_Rate)} per 100k</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-6 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-5 h-5 text-slate-700" />
              <h3 className="text-slate-900">Location</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-600">Latitude:</span>
                <span>{municipality.Latitude.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Longitude:</span>
                <span>{municipality.Longitude.toFixed(4)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </>
  );
}