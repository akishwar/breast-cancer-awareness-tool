import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Target, ExternalLink } from "lucide-react";

export function NearbyLawyers() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestLocation = () => {
    setIsLoading(true);
    setError(null);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setIsLoading(false);
        },
        (err) => {
          setError("Location access denied or unavailable.");
          setIsLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setIsLoading(false);
    }
  };

  const openMaps = () => {
    if (location) {
      window.open(`https://www.google.com/maps/search/lawyers+near+me/@${location.lat},${location.lng},14z`, "_blank");
    } else {
      window.open(`https://www.google.com/maps/search/lawyers+near+me/`, "_blank");
    }
  };

  return (
    <div className="w-full mt-8 mb-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/20 shrink-0 border border-primary/30">
          <MapPin className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-heading font-bold text-foreground">Suggested Specialists Near You</h3>
          <p className="text-sm text-muted-foreground">Using GPS (high accuracy) to refine nearby options</p>
        </div>
      </div>

      {/* GPS Box */}
      <div className="p-4 rounded-xl bg-card border border-border/60 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-secondary shrink-0 mt-0.5">
            <Target className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground text-sm">Use browser GPS (highest accuracy)</h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              Your browser will ask: &quot;This website wants to know your location.&quot; You can deny and still see the list.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 ml-9 mt-1">
          {!location ? (
            <Button 
              onClick={requestLocation} 
              disabled={isLoading}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-5 font-medium transition-colors h-9 text-xs"
            >
              {isLoading ? "Locating..." : "Allow GPS Location"}
            </Button>
          ) : (
             <span className="text-success font-medium text-xs flex items-center h-9 px-2">
              GPS locked at {location.lat.toFixed(4)}, {location.lng.toFixed(4)}.
            </span>
          )}
          
          <Button 
            onClick={openMaps}
            variant={location ? "default" : "outline"}
            className={`rounded-full px-5 font-medium flex items-center gap-2 transition-colors ml-auto md:ml-0 h-9 text-xs
              ${location ? 'bg-primary hover:bg-primary/90 text-primary-foreground' : 'border-primary/30 text-primary hover:bg-primary/10'}`}
          >
            Open Nearby Lawyers in Maps
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </div>
        
        {error && (
          <p className="text-destructive text-xs ml-9">{error}</p>
        )}
      </div>
    </div>
  );
}
