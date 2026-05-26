import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Upload, X, MapPin } from 'lucide-react';
import { CATEGORIES } from '../types';
import { motion } from 'motion/react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/Select';

export function AddItem() {
  const navigate = useNavigate();
  const { currentUser, addItem } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerDay, setPricePerDay] = useState('');
  const [condition, setCondition] = useState('Like New');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [useCustomLocation, setUseCustomLocation] = useState(false);
  const [customAddress, setCustomAddress] = useState('');
  const [customCity, setCustomCity] = useState(currentUser?.location.city || '');
  const [customState, setCustomState] = useState(currentUser?.location.state || '');
  const [customZipCode, setCustomZipCode] = useState(currentUser?.location.zipcode || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files);
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImageFiles(prev => [...prev, ...newFiles].slice(0, 5));
      setImagePreviewUrls(prev => [...prev, ...newPreviews].slice(0, 5));
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviewUrls(prev => {
      const newPreviews = prev.filter((_, i) => i !== index);
      // Clean up the object URL
      URL.revokeObjectURL(prev[index]);
      return newPreviews;
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!pricePerDay || Number(pricePerDay) <= 0) newErrors.pricePerDay = 'Valid price is required';
    if (imageFiles.length === 0) newErrors.images = 'At least one image is required';
    
    if (useCustomLocation) {
      if (!customAddress.trim()) newErrors.customAddress = 'Address is required';
      if (!customCity.trim()) newErrors.customCity = 'City is required';
      if (!customState.trim()) newErrors.customState = 'State is required';
      if (!/^\d{5}$/.test(customZipCode)) newErrors.customZipCode = 'Valid zip code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate() || !currentUser) return;

    setLoading(true);
    try {
      const itemLocation = useCustomLocation
        ? {
            type: 'Point' as const,
            coordinates: currentUser.location.coordinates, // Keep user's coords as fallback
            address: customAddress,
            city: customCity,
            state: customState,
            zipcode: customZipCode,
          }
        : {
            type: 'Point' as const,
            coordinates: currentUser.location.coordinates,
            // Include owner's location details so AppContext can send them to backend
            address: currentUser.location.address,
            city: currentUser.location.city,
            state: currentUser.location.state,
            zipcode: currentUser.location.zipcode,
          };

      await addItem({
        title,
        description,
        pricePerDay: Number(pricePerDay),
        images: [], // Images will be uploaded via FormData
        ownerId: currentUser._id,
        owner: currentUser, // Pass owner so AppContext can access full location
        location: itemLocation,
        category: category as any,
        condition,
        availabilityDates: [],
        rating: 0,
        reviewCount: 0,
      }, imageFiles);
      navigate('/dashboard');
    } catch (err: any) {
      setErrors({ general: err.message || 'Failed to create listing' });
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="mb-2">List Your Item</h1>
          <p className="text-muted-foreground">
            Share your equipment with the community and earn money
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card p-8 rounded-2xl border border-border"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.general && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                {errors.general}
              </div>
            )}

            <div>
              <label className="block mb-3">Item Photos</label>
              <div className="space-y-4">
                {imagePreviewUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {imagePreviewUrls.map((image, index) => (
                      <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                        <img src={image} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {imageFiles.length < 5 && (
                  <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-border rounded-xl cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                    <Upload className="w-12 h-12 mb-3 text-muted-foreground" />
                    <span className="mb-1">Click to upload images</span>
                    <span className="text-sm text-muted-foreground">
                      Max 5 images ({5 - imageFiles.length} remaining)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {errors.images && <p className="mt-2 text-sm text-destructive">{errors.images}</p>}
            </div>

            <Input
              label="Item Title"
              placeholder="e.g., DeWalt Power Drill Set"
              value={title}
              onChange={e => setTitle(e.target.value)}
              error={errors.title}
              required
            />

            <Textarea
              label="Description"
              placeholder="Describe your item in detail. Include condition, features, and what's included..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              error={errors.description}
              rows={5}
              required
            />

            <div className="grid sm:grid-cols-2 gap-6">
              {/* Category Select */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Category</label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Condition Select */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Condition</label>
                <Select value={condition} onValueChange={setCondition} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Like New">Like New</SelectItem>
                    <SelectItem value="Good">Good</SelectItem>
                    <SelectItem value="Fair">Fair</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Input
              label="Price per Day"
              type="number"
              placeholder="25"
              value={pricePerDay}
              onChange={e => setPricePerDay(e.target.value)}
              error={errors.pricePerDay}
              min="1"
              required
            />

            <div>
              <label className="flex items-center gap-2 mb-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useCustomLocation}
                  onChange={e => setUseCustomLocation(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm">List at a different location</span>
              </label>

              {useCustomLocation ? (
                <div className="space-y-4 p-4 rounded-lg border border-border bg-muted/50">
                  <Input
                    label="Address"
                    placeholder="123 Main Street"
                    value={customAddress}
                    onChange={e => setCustomAddress(e.target.value)}
                    error={errors.customAddress}
                    required
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="City"
                      placeholder="San Francisco"
                      value={customCity}
                      onChange={e => setCustomCity(e.target.value)}
                      error={errors.customCity}
                      required
                    />
                    <Input
                      label="State"
                      placeholder="CA"
                      value={customState}
                      onChange={e => setCustomState(e.target.value)}
                      error={errors.customState}
                      maxLength={2}
                      required
                    />
                  </div>
                  <Input
                    label="Zip Code"
                    placeholder="94102"
                    value={customZipCode}
                    onChange={e => setCustomZipCode(e.target.value)}
                    error={errors.customZipCode}
                    maxLength={5}
                    required
                  />
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-muted text-sm text-muted-foreground flex items-center gap-2">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  📍 Item will be listed at: {[
                    currentUser?.location.address,
                    currentUser?.location.city,
                    `${currentUser?.location.state} ${currentUser?.location.zipcode}`
                  ].filter(Boolean).join(', ')}
                </div>
              )}
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? 'Creating Listing...' : 'Create Listing'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
