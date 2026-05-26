import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Package, Calendar, Inbox, DollarSign, Check, X, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

type Tab = 'listings' | 'rentals' | 'requests' | 'earnings';

export function Dashboard() {
  const navigate = useNavigate();
  const { currentUser, items, bookings, updateBookingStatus } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('listings');

  React.useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const myListings = items.filter(item => item.ownerId === currentUser._id);
  const myRentals = bookings.filter(booking => booking.renterId === currentUser._id);
  const bookingRequests = bookings.filter(booking => booking.ownerId === currentUser._id);

  const totalEarnings = bookings
    .filter(b => b.ownerId === currentUser._id && b.status === 'completed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const pendingEarnings = bookings
    .filter(b => b.ownerId === currentUser._id && (b.status === 'accepted' || b.status === 'pending'))
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const handleBookingAction = async (bookingId: string, status: 'accepted' | 'rejected') => {
    await updateBookingStatus(bookingId, status);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-600';
      case 'accepted': return 'bg-green-500/10 text-green-600';
      case 'rejected': return 'bg-red-500/10 text-red-600';
      case 'completed': return 'bg-blue-500/10 text-blue-600';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const tabs = [
    { id: 'listings' as Tab, label: 'My Listings', icon: Package, count: myListings.length },
    { id: 'rentals' as Tab, label: 'My Rentals', icon: Calendar, count: myRentals.length },
    { id: 'requests' as Tab, label: 'Booking Requests', icon: Inbox, count: bookingRequests.filter(b => b.status === 'pending').length },
    { id: 'earnings' as Tab, label: 'Earnings', icon: DollarSign },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Manage your listings and rentals</p>
        </motion.div>

        <div className="border-b border-border mb-8">
          <nav className="flex gap-4 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-sm">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {activeTab === 'listings' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2>My Listings ({myListings.length})</h2>
                <Link to="/add-item">
                  <Button>Add New Item</Button>
                </Link>
              </div>

              {myListings.length === 0 ? (
                <div className="text-center py-16 bg-card rounded-2xl border border-border">
                  <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="mb-2">No listings yet</h3>
                  <p className="text-muted-foreground mb-6">Start earning by listing your first item</p>
                  <Link to="/add-item">
                    <Button>Create Listing</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myListings.map(item => (
                    <Link key={item._id} to={`/item/${item._id}`}>
                      <motion.div
                        whileHover={{ y: -4 }}
                        className="bg-card rounded-xl overflow-hidden border border-border hover:shadow-lg transition-shadow"
                      >
                        <div className="aspect-[4/3] overflow-hidden">
                          <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-4">
                          <h3 className="mb-2 line-clamp-1">{item.title}</h3>
                          <div className="text-2xl mb-2">${item.pricePerDay}<span className="text-sm text-muted-foreground">/day</span></div>
                          <div className="text-sm text-muted-foreground">{item.category}</div>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'rentals' && (
            <div className="space-y-6">
              <h2>My Rentals ({myRentals.length})</h2>

              {myRentals.length === 0 ? (
                <div className="text-center py-16 bg-card rounded-2xl border border-border">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="mb-2">No rentals yet</h3>
                  <p className="text-muted-foreground mb-6">Explore items to rent</p>
                  <Link to="/">
                    <Button>Browse Items</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {myRentals.map(booking => (
                    <div key={booking._id} className="bg-card p-6 rounded-xl border border-border">
                      <div className="flex gap-4 flex-col sm:flex-row">
                        {booking.item && (
                          <>
                            <img
                              src={booking.item.images[0]}
                              alt={booking.item.title}
                              className="w-full sm:w-32 h-32 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h3 className="mb-1">{booking.item.title}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {format(new Date(booking.startDate), 'MMM d')} - {format(new Date(booking.endDate), 'MMM d, yyyy')}
                                  </p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-sm ${getStatusColor(booking.status)}`}>
                                  {booking.status}
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="text-xl">${booking.totalPrice}</div>
                                {booking.owner && (
                                  <div className="flex items-center gap-2">
                                    <img
                                      src={booking.owner.avatar}
                                      alt={booking.owner.name}
                                      className="w-8 h-8 rounded-full object-cover"
                                    />
                                    <span className="text-sm text-muted-foreground">{booking.owner.name}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="space-y-6">
              <h2>Booking Requests ({bookingRequests.length})</h2>

              {bookingRequests.length === 0 ? (
                <div className="text-center py-16 bg-card rounded-2xl border border-border">
                  <Inbox className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="mb-2">No booking requests</h3>
                  <p className="text-muted-foreground">You'll see booking requests here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookingRequests.map(booking => (
                    <div key={booking._id} className="bg-card p-6 rounded-xl border border-border">
                      <div className="flex gap-4 flex-col sm:flex-row">
                        {booking.item && (
                          <>
                            <img
                              src={booking.item.images[0]}
                              alt={booking.item.title}
                              className="w-full sm:w-32 h-32 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h3 className="mb-1">{booking.item.title}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {format(new Date(booking.startDate), 'MMM d')} - {format(new Date(booking.endDate), 'MMM d, yyyy')}
                                  </p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-sm ${getStatusColor(booking.status)}`}>
                                  {booking.status}
                                </div>
                              </div>
                              {booking.renter && (
                                <div className="flex items-center gap-2 mb-4">
                                  <img
                                    src={booking.renter.avatar}
                                    alt={booking.renter.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                  <span className="text-sm">{booking.renter.name}</span>
                                  <span className="text-sm text-muted-foreground">wants to rent</span>
                                </div>
                              )}
                              <div className="flex items-center justify-between">
                                <div className="text-xl">${booking.totalPrice}</div>
                                {booking.status === 'pending' && (
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleBookingAction(booking._id, 'accepted')}
                                      className="gap-1"
                                    >
                                      <Check className="w-4 h-4" />
                                      Accept
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleBookingAction(booking._id, 'rejected')}
                                      className="gap-1"
                                    >
                                      <X className="w-4 h-4" />
                                      Decline
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'earnings' && (
            <div className="space-y-6">
              <h2>Earnings Summary</h2>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Total Earned</div>
                      <div className="text-3xl">${totalEarnings}</div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">From completed rentals</p>
                </div>

                <div className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Pending</div>
                      <div className="text-3xl">${pendingEarnings}</div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">From active & pending bookings</p>
                </div>
              </div>

              <div className="bg-card p-6 rounded-xl border border-border">
                <h3 className="mb-4">Recent Transactions</h3>
                {bookings.filter(b => b.ownerId === currentUser._id && b.status === 'completed').length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No completed transactions yet</p>
                ) : (
                  <div className="space-y-3">
                    {bookings
                      .filter(b => b.ownerId === currentUser._id && b.status === 'completed')
                      .slice(0, 5)
                      .map(booking => (
                        <div key={booking._id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                          <div>
                            <div className="mb-1">{booking.item?.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {format(new Date(booking.startDate), 'MMM d')} - {format(new Date(booking.endDate), 'MMM d, yyyy')}
                            </div>
                          </div>
                          <div className="text-green-600">+${booking.totalPrice}</div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
