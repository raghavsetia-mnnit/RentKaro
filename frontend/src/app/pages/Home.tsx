import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ItemCard } from '../components/ItemCard';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Search, MapPin, SlidersHorizontal, Grid, Map as MapIcon } from 'lucide-react';
import { CATEGORIES, Category } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export function Home() {
  const { items, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [radiusMiles, setRadiusMiles] = useState(25);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;

      const matchesRadius = item.distance === undefined || item.distance <= radiusMiles;

      return matchesSearch && matchesCategory && matchesRadius;
    });
  }, [items, searchQuery, selectedCategory, radiusMiles]);

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="bg-gradient-to-b from-accent/50 to-background py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="mb-3">Rent Anything, Anytime</h1>
            <p className="text-xl text-muted-foreground">
              Discover equipment from neighbors near you
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-3xl mx-auto"
          >
            <div className="bg-card p-4 rounded-2xl border border-border shadow-lg">
              <div className="flex gap-3 flex-col sm:flex-row">
                <div className="flex-1">
                  <Input
                    placeholder="Search for tools, equipment, cameras..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    icon={<Search className="w-5 h-5" />}
                    className="border-0"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="gap-2"
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  Filters
                </Button>
              </div>

              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-border space-y-4"
                  >
                    <div>
                      <label className="block mb-3 text-sm">
                        <MapPin className="w-4 h-4 inline mr-2" />
                        Radius: {radiusMiles} miles
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="50"
                        value={radiusMiles}
                        onChange={e => setRadiusMiles(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="block mb-3 text-sm">Category</label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setSelectedCategory('All')}
                          className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                            selectedCategory === 'All'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary hover:bg-secondary/80'
                          }`}
                        >
                          All
                        </button>
                        {CATEGORIES.map(cat => (
                          <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                              selectedCategory === cat
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary hover:bg-secondary/80'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="mb-1">Available Equipment</h2>
            <p className="text-muted-foreground">{filteredItems.length} items nearby</p>
          </div>

          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="gap-2"
            >
              <Grid className="w-4 h-4" />
              Grid
            </Button>
            <Button
              variant={viewMode === 'map' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setViewMode('map')}
              className="gap-2"
            >
              <MapIcon className="w-4 h-4" />
              Map
            </Button>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredItems.map(item => (
              <motion.div
                key={item._id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ItemCard item={item} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="bg-card rounded-2xl border border-border p-8 text-center">
            <MapIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="mb-2">Map View</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Map view would show items on an interactive map using geospatial coordinates.
              Integration with mapping libraries like Google Maps or Mapbox would be added here.
            </p>
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="text-center py-16">
            <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="mb-2">No items found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
