import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Star, MapPin, Calendar, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays, differenceInDays } from 'date-fns';

export function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, currentUser, createBooking } = useApp();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const item = items.find(i => i._id === id);

  if (!item) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="mb-2">Item not found</h2>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const isOwner = currentUser?._id === item.ownerId;

  const handlePrevImage = () => {
    setCurrentImageIndex(prev => (prev === 0 ? item.images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex(prev => (prev === item.images.length - 1 ? 0 : prev + 1));
  };

  const calculateTotalPrice = () => {
    if (!startDate || !endDate) return 0;
    const days = differenceInDays(new Date(endDate), new Date(startDate)) + 1;
    return days * item.pricePerDay;
  };

  const handleBooking = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    if (!startDate || !endDate) {
      setBookingError('Please select both start and end dates');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setBookingError('End date must be after start date');
      return;
    }

    try {
      await createBooking({
        itemId: item._id,
        item,
        renterId: currentUser._id,
        renter: currentUser,
        ownerId: item.ownerId,
        owner: item.owner,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        status: 'pending',
        totalPrice: calculateTotalPrice(),
      });
      setBookingSuccess(true);
      setBookingError('');
    } catch (err) {
      setBookingError('Failed to create booking');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ChevronLeft className="w-5 h-5" />
          Back
        </Button>

        <div className="grid lg:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={item.images[currentImageIndex]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </AnimatePresence>

              {item.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background transition-colors"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {item.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentImageIndex ? 'bg-primary w-6' : 'bg-background/60'
                    }`}
                  />
                ))}
              </div>
            </div>

            {item.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3 mt-4">
                {item.images.slice(0, 4).map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                      index === currentImageIndex ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={image} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <h1 className="flex-1">{item.title}</h1>
                <div className="text-right">
                  <div className="text-3xl">${item.pricePerDay}</div>
                  <div className="text-muted-foreground">per day</div>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span>{item.rating}</span>
                  <span className="text-muted-foreground">({item.reviewCount} reviews)</span>
                </div>
                {item.distance !== undefined && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{item.distance} miles away</span>
                    </div>
                  </>
                )}
              </div>

              <div className="inline-block px-3 py-1 bg-secondary rounded-full text-sm">
                {item.category}
              </div>
            </div>

            <div className="border-t border-b border-border py-6">
              <h3 className="mb-3">About this item</h3>
              <p className="text-muted-foreground leading-relaxed">{item.description}</p>
            </div>

            {item.owner && (
              <div className="flex items-center gap-4 p-4 bg-muted rounded-xl">
                <img
                  src={item.owner.avatar}
                  alt={item.owner.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="mb-1">{item.owner.name}</div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{item.owner.rating}</span>
                    <span>({item.owner.reviewCount} reviews)</span>
                  </div>
                </div>
                <Link to={`/profile/${item.owner._id}`}>
                  <Button variant="outline" size="sm">
                    View Profile
                  </Button>
                </Link>
              </div>
            )}

            <div className="border-t border-border pt-6">
              <h3 className="mb-4">
                <Calendar className="w-5 h-5 inline mr-2" />
                Book this item
              </h3>

              {isOwner ? (
                <div className="p-4 bg-muted rounded-xl text-center">
                  <p className="text-muted-foreground">This is your listing</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 text-sm">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        min={format(new Date(), 'yyyy-MM-dd')}
                        className="w-full px-4 py-2.5 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 text-sm">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        min={startDate || format(new Date(), 'yyyy-MM-dd')}
                        className="w-full px-4 py-2.5 rounded-lg bg-input-background border border-border focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                  </div>

                  {startDate && endDate && (
                    <div className="p-4 bg-muted rounded-xl">
                      <div className="flex justify-between mb-2">
                        <span className="text-muted-foreground">
                          ${item.pricePerDay} × {differenceInDays(new Date(endDate), new Date(startDate)) + 1} days
                        </span>
                        <span>${calculateTotalPrice()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-border">
                        <span>Total</span>
                        <span className="text-xl">${calculateTotalPrice()}</span>
                      </div>
                    </div>
                  )}

                  {bookingError && (
                    <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                      {bookingError}
                    </div>
                  )}

                  {bookingSuccess && (
                    <div className="p-3 rounded-lg bg-green-500/10 text-green-600 text-sm">
                      Booking request sent! Check your dashboard for updates.
                    </div>
                  )}

                  <Button onClick={handleBooking} className="w-full" size="lg">
                    Request to Rent
                  </Button>

                  {item.owner && (
                    <Button variant="outline" className="w-full gap-2">
                      <MessageCircle className="w-5 h-5" />
                      Message Owner
                    </Button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
