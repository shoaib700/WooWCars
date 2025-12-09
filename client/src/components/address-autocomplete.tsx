import { useState, useEffect, useCallback, useRef } from "react";
import { MapPin, Plane, Train, Loader2, Map as MapIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPicker } from "@/components/map-picker";

const PRESET_LOCATIONS = [
  { label: "Heathrow Airport (LHR) - Terminal 5", type: "airport" },
  { label: "Heathrow Airport (LHR) - Terminals 2 & 3", type: "airport" },
  { label: "Heathrow Airport (LHR) - Terminal 4", type: "airport" },
  { label: "Gatwick Airport (LGW) - North Terminal", type: "airport" },
  { label: "Gatwick Airport (LGW) - South Terminal", type: "airport" },
  { label: "Stansted Airport (STN)", type: "airport" },
  { label: "Luton Airport (LTN)", type: "airport" },
  { label: "London City Airport (LCY)", type: "airport" },
  { label: "Victoria Station, London", type: "station" },
  { label: "Paddington Station, London", type: "station" },
  { label: "King's Cross St. Pancras", type: "station" },
  { label: "Waterloo Station", type: "station" },
  { label: "Euston Station, London", type: "station" },
  { label: "Liverpool Street Station, London", type: "station" },
  { label: "London Eye, Riverside Building", type: "landmark" },
  { label: "The Shard, London Bridge St", type: "landmark" },
  { label: "Harrods, Brompton Rd", type: "landmark" },
  { label: "Oxford City Centre", type: "city" },
  { label: "Cambridge City Centre", type: "city" },
  { label: "Brighton City Centre", type: "city" },
  { label: "Reading City Centre", type: "city" },
  { label: "Bath City Centre", type: "city" },
  { label: "Bristol City Centre", type: "city" },
  { label: "Birmingham City Centre", type: "city" },
  { label: "Manchester City Centre", type: "city" },
];

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
}

export function AddressAutocomplete({ value, onChange, placeholder, icon }: AddressAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value || "");
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState<{ label: string; type: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const lastFetchTime = useRef(0);

  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value || "");
    }
  }, [value]);

  const searchAddresses = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions(PRESET_LOCATIONS.slice(0, 8));
      return;
    }

    const queryLower = query.toLowerCase();
    const filteredPresets = PRESET_LOCATIONS.filter(loc => 
      loc.label.toLowerCase().includes(queryLower)
    );

    const isPostcodePattern = /^[a-zA-Z]{1,2}[0-9]/.test(query);
    
    const houseNumberMatch = query.match(/^(\d+[a-zA-Z]?)\s+(.+)/);
    const houseNumber = houseNumberMatch ? houseNumberMatch[1] : null;
    const streetQuery = houseNumberMatch ? houseNumberMatch[2] : query;
    
    const now = Date.now();
    if (now - lastFetchTime.current < 1000) {
      setSuggestions(filteredPresets.slice(0, 8));
      return;
    }
    
    setLoading(true);
    lastFetchTime.current = now;

    try {
      const results: { label: string; type: string }[] = [];

      if (isPostcodePattern) {
        const pcResponse = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(query)}/autocomplete`);
        const pcData = await pcResponse.json();
        if (pcData.result && Array.isArray(pcData.result)) {
          pcData.result.slice(0, 5).forEach((pc: string) => {
            results.push({ label: pc, type: "postcode" });
          });
        }
      }

      const addressResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(streetQuery)}&countrycodes=gb&format=jsonv2&addressdetails=1&limit=5`,
        {
          headers: {
            'Accept': 'application/json',
          }
        }
      );
      const addressData = await addressResponse.json();
      
      if (Array.isArray(addressData)) {
        addressData.forEach((place: any) => {
          let displayName = place.display_name;
          if (displayName && !results.some(r => r.label === displayName)) {
            if (houseNumber && !displayName.match(/^\d/)) {
              displayName = `${houseNumber} ${displayName}`;
            }
            results.push({ label: displayName, type: "address" });
          }
        });
      }

      setSuggestions([...results, ...filteredPresets.slice(0, 3)]);
    } catch (error) {
      setSuggestions(filteredPresets.slice(0, 8));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue && showDropdown) {
        searchAddresses(inputValue);
      }
    }, 400);
    return () => clearTimeout(timeoutId);
  }, [inputValue, showDropdown, searchAddresses]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
    if (!showDropdown) {
      setShowDropdown(true);
    }
  };

  const handleSelect = (label: string) => {
    setInputValue(label);
    onChange(label);
    setShowDropdown(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      setShowDropdown(false);
    }
    if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  const handleFocus = () => {
    setShowDropdown(true);
    if (inputValue) {
      searchAddresses(inputValue);
    } else {
      setSuggestions(PRESET_LOCATIONS.slice(0, 8));
    }
  };

  const handleBlur = () => {
    setTimeout(() => setShowDropdown(false), 200);
  };

  const handleMapSelect = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2`,
        { headers: { 'Accept': 'application/json' } }
      );
      const data = await response.json();
      if (data.display_name) {
        setInputValue(data.display_name);
        onChange(data.display_name);
      } else {
        const locString = `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        setInputValue(locString);
        onChange(locString);
      }
    } catch {
      const locString = `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      setInputValue(locString);
      onChange(locString);
    }
  };

  return (
    <div className="relative w-full">
      <div className="flex gap-2">
        <div className="relative flex-1">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary z-10 pointer-events-none">
              {icon}
            </div>
          )}
          <Input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || "Type address or postcode..."}
            className={cn(
              "w-full bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-primary/50 h-10",
              icon ? "pl-10" : "pl-3"
            )}
            data-testid="input-address"
          />
          {loading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Loader2 className="w-4 h-4 text-primary animate-spin" />
            </div>
          )}
        </div>
        
        <Button 
          type="button"
          size="icon" 
          variant="outline" 
          className="shrink-0 bg-white/5 border-white/10 text-primary hover:bg-primary/20 hover:text-primary hover:border-primary/50"
          onClick={() => setMapOpen(true)}
          title="Pin on Map"
        >
          <MapIcon className="w-4 h-4" />
        </Button>
      </div>

      {showDropdown && (suggestions.length > 0 || inputValue.length >= 3) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
          <div className="p-1">
            {inputValue.length >= 3 && (
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(inputValue);
                }}
                className="flex items-center gap-2 px-3 py-2 text-white bg-primary/10 hover:bg-primary/20 cursor-pointer rounded-md transition-colors border border-primary/30 mb-1"
                data-testid="suggestion-custom"
              >
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm font-medium">Use: "{inputValue}"</span>
              </div>
            )}
            {suggestions.map((suggestion, index) => (
              <div
                key={`${suggestion.label}-${index}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(suggestion.label);
                }}
                className="flex items-center gap-2 px-3 py-2 text-white hover:bg-white/10 cursor-pointer rounded-md transition-colors"
                data-testid={`suggestion-${index}`}
              >
                {suggestion.type === 'airport' && <Plane className="w-4 h-4 text-primary shrink-0" />}
                {suggestion.type === 'station' && <Train className="w-4 h-4 text-orange-400 shrink-0" />}
                {suggestion.type === 'postcode' && <MapPin className="w-4 h-4 text-blue-400 shrink-0" />}
                {suggestion.type === 'address' && <MapPin className="w-4 h-4 text-green-400 shrink-0" />}
                {(suggestion.type === 'landmark' || suggestion.type === 'city') && <MapPin className="w-4 h-4 text-white/50 shrink-0" />}
                <span className="text-sm truncate">{suggestion.label}</span>
              </div>
            ))}
          </div>
          <div 
            className="border-t border-zinc-800 p-2 flex items-center gap-2 text-white/60 hover:bg-white/5 cursor-pointer"
            onMouseDown={(e) => {
              e.preventDefault();
              setMapOpen(true);
              setShowDropdown(false);
            }}
          >
            <MapIcon className="w-4 h-4 text-primary" />
            <span className="text-sm">Pin location on map</span>
          </div>
        </div>
      )}

      {showDropdown && inputValue.length >= 2 && suggestions.length === 0 && !loading && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-50 p-4">
          <p className="text-white/60 text-sm text-center">No matches found</p>
          <p className="text-white/40 text-xs text-center mt-1">You can type any address and continue</p>
        </div>
      )}

      <MapPicker 
        open={mapOpen} 
        onOpenChange={setMapOpen} 
        onSelectLocation={handleMapSelect}
        searchAddress={inputValue}
      />
    </div>
  );
}
