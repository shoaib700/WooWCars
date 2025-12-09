import { useState, useEffect, useCallback } from "react";
import { Check, MapPin, Plane, Train, Search, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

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

interface PostcodeSuggestion {
  postcode: string;
  admin_district: string;
  region: string;
}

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

  useEffect(() => {
    if (value !== inputValue) {
      setInputValue(value || "");
    }
  }, [value]);

  const searchPostcodes = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const queryLower = query.toLowerCase();
    
    const filteredPresets = PRESET_LOCATIONS.filter(loc => 
      loc.label.toLowerCase().includes(queryLower)
    );

    const isPostcodePattern = /^[a-zA-Z]{1,2}[0-9]/.test(query);
    
    if (isPostcodePattern && query.length >= 2) {
      setLoading(true);
      try {
        const response = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(query)}/autocomplete`);
        const data = await response.json();
        
        if (data.result && Array.isArray(data.result)) {
          const postcodeSuggestions = data.result.slice(0, 5).map((pc: string) => ({
            label: pc,
            type: "postcode"
          }));
          setSuggestions([...postcodeSuggestions, ...filteredPresets.slice(0, 5)]);
        } else {
          setSuggestions(filteredPresets.slice(0, 10));
        }
      } catch (error) {
        setSuggestions(filteredPresets.slice(0, 10));
      } finally {
        setLoading(false);
      }
    } else {
      setSuggestions(filteredPresets.slice(0, 10));
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue && showDropdown) {
        searchPostcodes(inputValue);
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [inputValue, showDropdown, searchPostcodes]);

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
      searchPostcodes(inputValue);
    } else {
      setSuggestions(PRESET_LOCATIONS.slice(0, 10));
    }
  };

  const handleBlur = () => {
    setTimeout(() => setShowDropdown(false), 200);
  };

  return (
    <div className="relative w-full">
      <div className="relative">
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

      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
          <div className="p-1">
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
                {(suggestion.type === 'landmark' || suggestion.type === 'city') && <MapPin className="w-4 h-4 text-white/50 shrink-0" />}
                <span className="text-sm truncate">{suggestion.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showDropdown && inputValue.length >= 2 && suggestions.length === 0 && !loading && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-lg shadow-xl z-50 p-4">
          <p className="text-white/60 text-sm text-center">No matches found</p>
          <p className="text-white/40 text-xs text-center mt-1">You can type any address and continue</p>
        </div>
      )}
    </div>
  );
}
