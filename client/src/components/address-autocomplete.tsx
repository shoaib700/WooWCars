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
  { value: "london_eye", label: "London Eye, Riverside Building", type: "landmark" },
  { value: "shard", label: "The Shard, London Bridge St", type: "landmark" },
  { value: "harrods", label: "Harrods, Brompton Rd", type: "landmark" },
  { value: "ritz", label: "The Ritz Hotel, Piccadilly", type: "landmark" },
  { value: "savoy", label: "The Savoy, Strand", type: "landmark" },
  { value: "sw1a_1aa", label: "Buckingham Palace (SW1A 1AA)", type: "postcode" },
  { value: "w1k_7aa", label: "Mayfair (W1K 7AA)", type: "postcode" },
  { value: "oxford", label: "Oxford City Centre", type: "city" },
  { value: "cambridge", label: "Cambridge City Centre", type: "city" },
  { value: "brighton", label: "Brighton Pier", type: "city" },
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
                  onChange(val); // Allow free text typing
                }}
              />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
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
                         {(location.type === 'landmark' || location.type === 'postcode' || location.type === 'city') && <MapPin className="w-3 h-3 text-white/50" />}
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
