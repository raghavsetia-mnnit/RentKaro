import React from 'react';
import { useParams, useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Star, MapPin, Calendar, Package } from 'lucide-react';
import { mockUsers } from '../data/mockData';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { items, currentUser } = useApp();

  const user = mockUsers.find(u => u._id === userId);

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="mb-2">User not found</h2>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?._id === userId;
  const userItems = items.filter(item => item.ownerId === userId);

  const mockReviews = [
    {
      _id: 'review_1',
      rating: 5,
      comment: 'Great equipment and very responsive owner. Would rent again!',
      reviewerName: 'John Smith',
      date: '2026-03-15T00:00:00Z',
      itemTitle: 'DeWalt Power Drill Set',
    },
    {
      _id: 'review_2',
      rating: 5,
      comment: 'Item was exactly as described. Easy pickup and return.',
      reviewerName: 'Emma Wilson',
      date: '2026-03-10T00:00:00Z',
      itemTitle: 'Camping Tent',
    },
    {
      _id: 'review_3',
      rating: 4,
      comment: 'Good experience overall. Item was clean and worked well.',
      reviewerName: 'David Lee',
      date: '2026-02-28T00:00:00Z',
      itemTitle: 'Pressure Washer',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border overflow-hidden mb-8"
        >
          <div className="h-32 bg-gradient-to-br from-primary/20 to-primary/5" />

          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start -mt-16 mb-6">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-32 h-32 rounded-2xl object-cover border-4 border-card shadow-lg"
              />

              <div className="flex-1 sm:mt-16">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                  <div>
                    <h1 className="mb-2">{user.name}</h1>
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span>{user.rating}</span>
                        <span>({user.reviewCount} reviews)</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-5 h-5" />
                        <span>Joined {format(new Date(user.joinedDate), 'MMM yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  {isOwnProfile && (
                    <Button variant="outline">Edit Profile</Button>
                  )}
                </div>

                {user.bio && (
                  <p className="text-muted-foreground mb-4">{user.bio}</p>
                )}

                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-5 h-5" />
                  <span>{user.location.city}, {user.location.state}</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-6 border-t border-border">
              <div className="text-center p-4 bg-muted/50 rounded-xl">
                <div className="text-3xl mb-1">{userItems.length}</div>
                <div className="text-sm text-muted-foreground">Items Listed</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-xl">
                <div className="text-3xl mb-1">{user.reviewCount}</div>
                <div className="text-sm text-muted-foreground">Reviews</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-xl">
                <div className="text-3xl mb-1">{user.rating}</div>
                <div className="text-sm text-muted-foreground">Rating</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <Package className="w-6 h-6" />
              <h2>Listed Items ({userItems.length})</h2>
            </div>

            {userItems.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-border">
                <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">No items listed yet</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {userItems.slice(0, 4).map(item => (
                  <motion.div
                    key={item._id}
                    whileHover={{ x: 4 }}
                    onClick={() => navigate(`/item/${item._id}`)}
                    className="bg-card p-4 rounded-xl border border-border cursor-pointer hover:shadow-lg transition-shadow"
                  >
                    <div className="flex gap-4">
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-24 h-24 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="mb-1 line-clamp-1">{item.title}</h3>
                        <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span>{item.rating}</span>
                          <span>({item.reviewCount})</span>
                        </div>
                        <div className="text-xl">
                          ${item.pricePerDay}
                          <span className="text-sm text-muted-foreground">/day</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-6 h-6" />
              <h2>Reviews ({mockReviews.length})</h2>
            </div>

            <div className="space-y-4">
              {mockReviews.map(review => (
                <div key={review._id} className="bg-card p-6 rounded-xl border border-border">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="mb-1">{review.reviewerName}</div>
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(review.date), 'MMM d, yyyy')}
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-2">{review.comment}</p>
                  <div className="text-sm text-muted-foreground">
                    For: {review.itemTitle}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
