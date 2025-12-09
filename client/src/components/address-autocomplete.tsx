import { useState, useEffect } from "react";
import { Check, ChevronsUpDown, MapPin, Plane, Train, Map as MapIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MapPicker } from "@/components/map-picker";

const LOCATIONS = [
  { value: "heathrow_t5", label: "Heathrow Airport (LHR) - Terminal 5", type: "airport" },
  { value: "heathrow_t23", label: "Heathrow Airport (LHR) - Terminals 2 & 3", type: "airport" },
  { value: "heathrow_t4", label: "Heathrow Airport (LHR) - Terminal 4", type: "airport" },
  { value: "gatwick_n", label: "Gatwick Airport (LGW) - North Terminal", type: "airport" },
  { value: "gatwick_s", label: "Gatwick Airport (LGW) - South Terminal", type: "airport" },
  { value: "stansted", label: "Stansted Airport (STN)", type: "airport" },
  { value: "luton", label: "Luton Airport (LTN)", type: "airport" },
  { value: "city", label: "London City Airport (LCY)", type: "airport" },
  { value: "victoria", label: "Victoria Station, London", type: "station" },
  { value: "paddington", label: "Paddington Station, London", type: "station" },
  { value: "kings_cross", label: "King's Cross St. Pancras", type: "station" },
  { value: "waterloo", label: "Waterloo Station", type: "station" },
  { value: "euston", label: "Euston Station, London", type: "station" },
  { value: "liverpool_st", label: "Liverpool Street Station, London", type: "station" },
  { value: "london_eye", label: "London Eye, Riverside Building", type: "landmark" },
  { value: "shard", label: "The Shard, London Bridge St", type: "landmark" },
  { value: "harrods", label: "Harrods, Brompton Rd", type: "landmark" },
  { value: "ritz", label: "The Ritz Hotel, Piccadilly", type: "landmark" },
  { value: "savoy", label: "The Savoy, Strand", type: "landmark" },
  { value: "sw1a_1aa", label: "SW1A 1AA - Buckingham Palace, London", type: "postcode" },
  { value: "sw1a_2aa", label: "SW1A 2AA - 10 Downing Street, London", type: "postcode" },
  { value: "w1k_7aa", label: "W1K 7AA - Mayfair, London", type: "postcode" },
  { value: "ec1a_1bb", label: "EC1A 1BB - Barbican, London", type: "postcode" },
  { value: "e1_6an", label: "E1 6AN - Whitechapel, London", type: "postcode" },
  { value: "n1_9gu", label: "N1 9GU - Islington, London", type: "postcode" },
  { value: "nw1_4np", label: "NW1 4NP - Camden Town, London", type: "postcode" },
  { value: "se1_7pb", label: "SE1 7PB - Southwark, London", type: "postcode" },
  { value: "w2_2ea", label: "W2 2EA - Bayswater, London", type: "postcode" },
  { value: "wc2n_5dn", label: "WC2N 5DN - Charing Cross, London", type: "postcode" },
  { value: "tw6_1ew", label: "TW6 1EW - Heathrow, London", type: "postcode" },
  { value: "ub7_0hj", label: "UB7 0HJ - West Drayton, London", type: "postcode" },
  { value: "cr0_1nr", label: "CR0 1NR - Croydon, London", type: "postcode" },
  { value: "rm1_1aa", label: "RM1 1AA - Romford, Essex", type: "postcode" },
  { value: "da1_1aa", label: "DA1 1AA - Dartford, Kent", type: "postcode" },
  { value: "kt1_1aa", label: "KT1 1AA - Kingston upon Thames", type: "postcode" },
  { value: "sm1_1aa", label: "SM1 1AA - Sutton, London", type: "postcode" },
  { value: "ha1_1aa", label: "HA1 1AA - Harrow, London", type: "postcode" },
  { value: "wd17_1aa", label: "WD17 1AA - Watford, Hertfordshire", type: "postcode" },
  { value: "en1_1aa", label: "EN1 1AA - Enfield, London", type: "postcode" },
  { value: "ig1_1aa", label: "IG1 1AA - Ilford, London", type: "postcode" },
  { value: "oxford", label: "Oxford City Centre", type: "city" },
  { value: "cambridge", label: "Cambridge City Centre", type: "city" },
  { value: "brighton", label: "Brighton City Centre", type: "city" },
  { value: "reading", label: "Reading City Centre", type: "city" },
  { value: "slough", label: "Slough Town Centre", type: "city" },
  { value: "windsor", label: "Windsor Town Centre", type: "city" },
  { value: "guildford", label: "Guildford Town Centre", type: "city" },
  { value: "bath", label: "Bath City Centre", type: "city" },
  { value: "bristol", label: "Bristol City Centre", type: "city" },
  { value: "birmingham", label: "Birmingham City Centre", type: "city" },
  { value: "manchester", label: "Manchester City Centre", type: "city" },
];

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
}

export function AddressAutocomplete({ value, onChange, placeholder, icon }: AddressAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  // Sync internal state if external value changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleMapSelect = (lat: number, lng: number) => {
    // In a real app, we would reverse geocode here.
    // For mockup, we'll format coordinates nicely
    const locString = `Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    setInputValue(locString);
    onChange(locString);
  };

  return (
    <div className="relative w-full flex gap-2">
      <div className="relative flex-1">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <div className="relative">
              {icon && <div className="absolute left-3 top-3 w-4 h-4 text-primary z-10 pointer-events-none">{icon}</div>}
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className={cn(
                  "w-full justify-between text-left font-normal bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white h-10",
                  icon ? "pl-10" : "pl-3",
                  !inputValue && "text-muted-foreground"
                )}
              >
                <span className="truncate">{inputValue || placeholder}</span>
              </Button>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-[300px] sm:w-[400px] p-0 bg-zinc-950 border-zinc-800 text-white" align="start">
            <Command className="bg-transparent">
              <CommandInput 
                placeholder="Search airport, postcode or landmark..." 
                className="h-9 border-none focus:ring-0 text-white placeholder:text-white/40"
                value={inputValue}
                onValueChange={(val) => {
                  setInputValue(val);
                  onChange(val);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && inputValue.length >= 3) {
                    e.preventDefault();
                    onChange(inputValue);
                    setOpen(false);
                  }
                }}
              />
              <CommandList>
                <CommandEmpty>
                  <div className="p-4 text-center">
                    <p className="text-white/60 text-sm mb-2">Type any UK address or postcode</p>
                    <p className="text-white/40 text-xs">Or use the map button to pin your location</p>
                  </div>
                </CommandEmpty>
                <CommandGroup heading="Suggestions">
                  {LOCATIONS.map((location) => (
                    <CommandItem
                      key={location.value}
                      value={location.label}
                      onSelect={(currentValue) => {
                        setInputValue(currentValue);
                        onChange(currentValue);
                        setOpen(false);
                      }}
                      className="text-white hover:bg-white/10 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                         {location.type === 'airport' && <Plane className="w-3 h-3 text-primary" />}
                         {location.type === 'station' && <Train className="w-3 h-3 text-orange-400" />}
                         {location.type === 'postcode' && <MapPin className="w-3 h-3 text-blue-400" />}
                         {(location.type === 'landmark' || location.type === 'city') && <MapPin className="w-3 h-3 text-white/50" />}
                         {location.label}
                      </div>
                      <Check
                        className={cn(
                          "ml-auto h-4 w-4",
                          inputValue === location.label ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
                <div className="px-3 py-2 border-t border-white/10">
                  <p className="text-[10px] text-white/40 text-center">Type any postcode (e.g. SW1A 1AA) and press Enter</p>
                </div>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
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

      <MapPicker 
        open={mapOpen} 
        onOpenChange={setMapOpen} 
        onSelectLocation={handleMapSelect} 
      />
    </div>
  );
}
