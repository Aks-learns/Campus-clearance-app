import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  MapPin, 
  CheckCircle2,
  Flame,
  Star,
  X,
  SlidersHorizontal
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CATEGORY_LABELS, CATEGORY_ICONS, LOCATIONS, type Category, type Condition } from '@/types';

interface MarketplaceProps {
  onOpenListing: () => void;
  onItemClick: (id: string) => void;
}

const conditions: Condition[] = ['Like New', 'Good', 'Fair'];

export function Marketplace({ onOpenListing, onItemClick }: MarketplaceProps) {
  const { 
    getFilteredListings, 
    filters, 
    setFilter, 
    resetFilters 
  } = useStore();
  
  const [showFilters, setShowFilters] = useState(false);
  
  const listings = getFilteredListings();
  const categories = Object.keys(CATEGORY_LABELS) as Category[];

  const hasActiveFilters = 
    filters.minPrice !== null || 
    filters.maxPrice !== null || 
    filters.location !== null || 
    filters.condition !== null ||
    filters.searchQuery !== '';

  return (
    <section id="browse" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Available <span className="gradient-text">Items</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Fresh listings from students leaving campus. Find great deals on everything you need.
          </p>
        </motion.div>

        {/* Search and Filters Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          {/* Search Row */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                value={filters.searchQuery}
                onChange={(e) => setFilter('searchQuery', e.target.value)}
                className="pl-10 h-12"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className={`h-12 px-4 ${showFilters ? 'bg-primary/10 border-primary' : ''}`}
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-2 w-2 h-2 rounded-full bg-primary" />
                )}
              </Button>
              <Button onClick={onOpenListing} className="gradient-bg h-12 px-6">
                List Item
              </Button>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setFilter('category', category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filters.category === category
                    ? 'gradient-bg text-white shadow-lg'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                <span className="mr-1">{CATEGORY_ICONS[category]}</span>
                {CATEGORY_LABELS[category]}
              </button>
            ))}
          </div>

          {/* Advanced Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 rounded-xl bg-muted/50 border border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Advanced Filters</span>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={resetFilters}>
                        <X className="w-4 h-4 mr-1" />
                        Clear All
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid sm:grid-cols-3 gap-4">
                    {/* Price Range */}
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Price Range (₹)</label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          placeholder="Min"
                          value={filters.minPrice || ''}
                          onChange={(e) => setFilter('minPrice', e.target.value ? Number(e.target.value) : null)}
                        />
                        <Input
                          type="number"
                          placeholder="Max"
                          value={filters.maxPrice || ''}
                          onChange={(e) => setFilter('maxPrice', e.target.value ? Number(e.target.value) : null)}
                        />
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Location</label>
                      <select
                        value={filters.location || ''}
                        onChange={(e) => setFilter('location', e.target.value || null)}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      >
                        <option value="">All Locations</option>
                        {LOCATIONS.map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                    </div>

                    {/* Condition */}
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">Condition</label>
                      <select
                        value={filters.condition || ''}
                        onChange={(e) => setFilter('condition', e.target.value || null)}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      >
                        <option value="">Any Condition</option>
                        {conditions.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm text-muted-foreground">
            Showing {listings.length} {listings.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Listings Grid */}
        {listings.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {listings.map((listing, index) => (
                <motion.div
                  key={listing.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onItemClick(listing.id)}
                  className="group cursor-pointer"
                >
                  <div className="bg-card rounded-2xl overflow-hidden border border-border card-hover">
                    {/* Image */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      <img
                        src={listing.images[0] || `https://placehold.co/400x300/hsl(${221 + index * 20},83%,53%)/white?text=${encodeURIComponent(listing.title)}`}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        {listing.isFeatured && (
                          <Badge className="bg-amber-500 text-white border-0">
                            <Star className="w-3 h-3 mr-1" />
                            Featured
                          </Badge>
                        )}
                        {listing.isUrgent && (
                          <Badge className="bg-rose-500 text-white border-0">
                            <Flame className="w-3 h-3 mr-1" />
                            Urgent
                          </Badge>
                        )}
                      </div>

                      {/* Price Tag */}
                      <div className="absolute bottom-3 right-3">
                        <div className="px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur text-lg font-bold text-foreground shadow-lg">
                          ₹{listing.price.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                          {listing.title}
                        </h3>
                        {listing.isVerified && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        )}
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {listing.description}
                      </p>

                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="truncate max-w-[100px]">{listing.location}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {CATEGORY_ICONS[listing.category]}
                          <span className="ml-1">{CATEGORY_LABELS[listing.category]}</span>
                        </Badge>
                      </div>

                      <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          by {listing.sellerName.split(' ')[0]}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            listing.condition === 'Like New' 
                              ? 'border-emerald-500 text-emerald-600' 
                              : listing.condition === 'Good'
                              ? 'border-amber-500 text-amber-600'
                              : 'border-orange-500 text-orange-600'
                          }`}
                        >
                          {listing.condition}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your filters or be the first to list an item!
            </p>
            <Button onClick={onOpenListing} className="gradient-bg">
              List Your Item
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
