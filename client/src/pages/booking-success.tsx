import { useEffect, useState } from "react";
import { CheckCircle2, Calendar, MapPin, Car, CreditCard, ArrowRight, Home } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link, useSearch } from "wouter";

export default function BookingSuccessPage() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const bookingRef = params.get("ref");
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingRef) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/bookings/ref/${bookingRef}`);
        if (res.ok) {
          const data = await res.json();
          setBooking(data);
        }
      } catch (error) {
        console.error("Failed to fetch booking:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingRef]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="bg-black/60 border-green-500/30 backdrop-blur-xl p-8">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white mb-2">Payment Successful!</h1>
            <p className="text-white/60">Your booking has been confirmed</p>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-white/10 rounded w-3/4 mx-auto"></div>
              <div className="h-4 bg-white/10 rounded w-1/2 mx-auto"></div>
            </div>
          ) : bookingRef ? (
            <div className="space-y-4">
              <div className="bg-white/5 rounded-lg p-4 text-center">
                <p className="text-white/60 text-sm mb-1">Your Booking Reference</p>
                <p className="text-2xl font-mono font-bold text-primary" data-testid="text-booking-ref">
                  {bookingRef}
                </p>
              </div>

              {booking && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-white/80">
                    <MapPin className="w-4 h-4 text-green-400" />
                    <span className="text-sm">{booking.pickupAddress}</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/80">
                    <ArrowRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">{booking.dropoffAddress}</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/80">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span className="text-sm">
                      {new Date(booking.pickupDate).toLocaleDateString("en-GB", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-white/80">
                    <Car className="w-4 h-4 text-purple-400" />
                    <span className="text-sm capitalize">{booking.vehicleType}</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/80">
                    <CreditCard className="w-4 h-4 text-green-400" />
                    <span className="text-sm">
                      {booking.paymentStatus === "paid" ? (
                        <span className="text-green-400">Paid - £{booking.price}</span>
                      ) : (
                        <span className="text-yellow-400">Payment Pending</span>
                      )}
                    </span>
                  </div>
                </div>
              )}

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mt-6">
                <p className="text-blue-400 text-sm font-medium mb-2">What's next?</p>
                <ul className="text-white/60 text-sm space-y-1">
                  <li>• Confirmation email sent to your inbox</li>
                  <li>• Driver details sent 24 hours before pickup</li>
                  <li>• Track your booking with reference: {bookingRef}</li>
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-white/60 text-center">No booking reference found</p>
          )}

          <div className="mt-8 flex justify-center">
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90" data-testid="button-back-home">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
