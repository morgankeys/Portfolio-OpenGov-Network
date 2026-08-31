import { useState, useEffect } from "react";
import { Building2 } from "lucide-react";
import { Municipality } from "../data/municipalities";

interface MunicipalitySealProps {
  municipality: Municipality;
  size?: "sm" | "md" | "lg";
}

// Cache for seal URLs to avoid repeated API calls
const sealCache = new Map<string, string | null>();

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

export function MunicipalitySeal({ municipality, size = "sm" }: MunicipalitySealProps) {
  const [sealUrl, setSealUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16"
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  useEffect(() => {
    const fetchSeal = async () => {
      const cacheKey = municipality.Jurisdiction_ID;

      // Check cache first
      if (sealCache.has(cacheKey)) {
        setSealUrl(sealCache.get(cacheKey) || null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        // Try different search strategies
        const searchTerms = [
          `${municipality.Jurisdiction}, ${getStateName(municipality.State)}`,
          `${municipality.Jurisdiction}, ${municipality.State}`,
          municipality.Jurisdiction
        ];

        let foundSeal = false;

        for (const searchTerm of searchTerms) {
          try {
            // Use MediaWiki API to get page image (this is what powers og:image)
            const apiUrl = `https://en.wikipedia.org/w/api.php?` + 
              `action=query&` +
              `titles=${encodeURIComponent(searchTerm)}&` +
              `prop=pageimages|info&` +
              `piprop=original&` +
              `format=json&` +
              `origin=*`;

            const response = await fetch(apiUrl);

            if (response.ok) {
              const data = await response.json();
              const pages = data.query?.pages;
              
              if (pages) {
                const pageId = Object.keys(pages)[0];
                const page = pages[pageId];
                
                // Skip if page doesn't exist or is a disambiguation
                if (pageId === '-1' || !page) {
                  continue;
                }
                
                // Get the original image
                const imageUrl = page.original?.source;
                
                if (imageUrl) {
                  // Filter out Wikipedia logo and other meta images
                  const isWikipediaLogo = imageUrl.toLowerCase().includes('wikipedia-logo') || 
                                         imageUrl.toLowerCase().includes('wiki.png') ||
                                         imageUrl.toLowerCase().includes('wikidata-logo');
                  
                  if (!isWikipediaLogo) {
                    setSealUrl(imageUrl);
                    sealCache.set(cacheKey, imageUrl);
                    foundSeal = true;
                    break;
                  }
                }
              }
            }
          } catch (err) {
            // Try next search term
            continue;
          }
        }

        if (!foundSeal) {
          sealCache.set(cacheKey, null);
          setSealUrl(null);
        }
      } catch (error) {
        sealCache.set(cacheKey, null);
        setSealUrl(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSeal();
  }, [municipality]);

  // Get initials for fallback
  const getInitials = () => {
    const words = municipality.Jurisdiction.split(' ');
    if (words.length >= 2) {
      return words[0][0] + words[1][0];
    }
    return municipality.Jurisdiction.slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className={`${sizeClasses[size]} rounded-full bg-slate-100 animate-pulse flex-shrink-0`} />
    );
  }

  if (sealUrl) {
    return (
      <img 
        src={sealUrl} 
        alt={`${municipality.Jurisdiction} seal`}
        className={`${sizeClasses[size]} rounded-full object-cover flex-shrink-0 bg-white border border-slate-200`}
      />
    );
  }

  // Fallback: Show initials
  return (
    <div className={`${sizeClasses[size]} rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0`}>
      <span className="text-slate-600 text-xs uppercase">{getInitials()}</span>
    </div>
  );
}