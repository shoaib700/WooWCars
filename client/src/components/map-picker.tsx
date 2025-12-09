import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { MapPin } from 'lucide-react';

// Fix Leaflet marker icon issue in React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectLocation: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

function LocationMarker({ position, setPosition }: { position: L.LatLng | null, setPosition: (pos: L.LatLng) => void }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

export function MapPicker({ open, onOpenChange, onSelectLocation, initialLat = 51.505, initialLng = -0.09 }: MapPickerProps) {
  const [position, setPosition] = useState<L.LatLng | null>(null);

  useEffect(() => {
    if (open) {
      // Reset position when opening if needed, or set to initial
      // setPosition(new L.LatLng(initialLat, initialLng)); 
      // Actually let's start with no pin or center pin? Let's start with no pin until clicked or dragged
    }
  }, [open]);

  const handleConfirm = () => {
    if (position) {
      onSelectLocation(position.lat, position.lng);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 bg-zinc-900 border-zinc-800 text-white overflow-hidden">
        <DialogHeader className="p-4 bg-black/50 backdrop-blur-sm z-10 absolute top-0 w-full border-b border-white/10">
          <DialogTitle className="flex items-center gap-2 text-white">
            <MapPin className="w-5 h-5 text-primary" />
            Pin Location on Map
          </DialogTitle>
        </DialogHeader>
        
        <div className="h-[400px] w-full relative">
          <MapContainer 
            center={[initialLat, initialLng]} 
            zoom={13} 
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              className="dark-map-tiles"
            />
            <LocationMarker position={position} setPosition={setPosition} />
          </MapContainer>
          
          {/* Instructions Overlay */}
          {!position && (
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-black/80 px-4 py-2 rounded-full text-xs text-white z-[400] pointer-events-none border border-white/10">
              Tap anywhere on the map to place a pin
            </div>
          )}
        </div>

        <DialogFooter className="p-4 bg-black z-10 border-t border-white/10">
          <div className="flex justify-between w-full items-center">
            <div className="text-xs text-white/50">
              {position ? `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}` : "No location selected"}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-white hover:text-white hover:bg-white/10">
                Cancel
              </Button>
              <Button onClick={handleConfirm} disabled={!position} className="bg-primary text-black hover:bg-primary/90">
                Confirm Location
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
