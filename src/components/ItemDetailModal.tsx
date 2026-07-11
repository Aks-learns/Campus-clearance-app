import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  MapPin, 
  User, 
  Calendar,
  CheckCircle2,
  Flame,
  Star,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Share2,
  Flag
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CATEGORY_LABELS, CATEGORY_ICONS, type Category } from '@/types';
import { toast } from 'sonner';
import { ReportModal } from './ReportModal';

interface ItemDetailModalProps {
  itemId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ItemDetailModal({ itemId, isOpen, onClose }: ItemDetailModalProps) {
  const { getListingById } = useStore();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const listing = itemId ? getListingById(itemId) : null;

  if (!listing) return null;

  const images = listing.images.length > 0 
    ? listing.images 
    : [`https://placehold.co/600x400/hsl(221,83%,53%)/white?text=${encodeURIComponent(listing.title)}`];

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent(
      `Hi ${listing.sellerName}! I'm interested in your "${listing.title}" listed on Campus Clearance for ₹${listing.price}. Is it still available?`
    );
    window.open(`https://wa.me/91${listing.sellerPhone}?text=${message}`, '_blank');
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}?item=${listing.id}`;
    const shareData = {
      title: listing.title,
      text: `Check out "${listing.title}" on Campus Clearance - ₹${listing.price.toLocaleString()}`,
      url: shareUrl,
    };

    try {
      // Try Web Share API first (mobile devices)
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast.success('Shared successfully!');
        return;
      }
    } catch (err) {
      // User cancelled or share failed, fall through to clipboard
    }

    // Fallback to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard!');
    } catch (err) {
      // Final fallback - show the link
      toast.info(`Share this link: ${shareUrl}`, { duration: 5000 });
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
          <div className="grid md:grid-cols-2">
            {/* Image Gallery */}
            <div className="relative bg-muted">
              <div className="aspect-square md:aspect-auto md:h-full relative overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentImageIndex}
                    src={images[currentImageIndex]}
                    alt={listing.title}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                {/* Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Image Counter */}
                {images.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/50 text-white text-sm">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                )}

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  {listing.isFeatured && (
                    <Badge className="bg-amber-500 text-white border-0">
                      <Star className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {listing.isUrgent && (
                    <Badge className="bg-rose-500 text-white border-0">
                      <Flame className="w-3 h-3 mr-1" />
                      Urgent Sale
                    </Badge>
                  )}
                </div>

                {/* Close Button (Mobile) */}
                <button
                  onClick={onClose}
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors md:hidden"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Thumbnail Strip */}
              {images.length > 1 && (
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/50 to-transparent">
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                    {images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                          index === currentImageIndex ? 'border-white' : 'border-transparent opacity-70'
                        }`}
                      >
                        <img src={img} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">
                      {CATEGORY_ICONS[listing.category as Category]}
                      <span className="ml-1">{CATEGORY_LABELS[listing.category as Category]}</span>
                    </Badge>
                    {listing.isVerified && (
                      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-2xl font-bold">{listing.title}</h2>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold gradient-text">
                    ₹{listing.price.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Condition & Date */}
              <div className="flex items-center gap-4 mb-6 text-sm">
                <Badge 
                  variant="outline" 
                  className={`${
                    listing.condition === 'Like New' 
                      ? 'border-emerald-500 text-emerald-600' 
                      : listing.condition === 'Good'
                      ? 'border-amber-500 text-amber-600'
                      : 'border-orange-500 text-orange-600'
                  }`}
                >
                  {listing.condition}
                </Badge>
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Posted {formatDate(listing.createdAt)}
                </span>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {listing.description}
                </p>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2 mb-6 p-3 rounded-lg bg-muted">
                <MapPin className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">{listing.location}</p>
                  <p className="text-xs text-muted-foreground">Pickup location</p>
                </div>
              </div>

              {/* Seller Info */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Seller Information</h3>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10">
                  <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{listing.sellerName}</p>
                    <p className="text-sm text-muted-foreground">Verified Seller</p>
                  </div>
                  {listing.isVerified && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <Button
                  onClick={handleWhatsAppClick}
                  className="w-full gradient-bg h-12 text-lg"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Contact on WhatsApp
                </Button>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleShare}
                    className="flex-1 h-11"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsReportModalOpen(true)}
                    className="flex-1 h-11 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Report
                  </Button>
                </div>
              </div>

              {/* Safety Tips */}
              <div className="mt-6 p-4 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-sm text-amber-800">
                  <strong>Safety Tip:</strong> Always meet in a public place and inspect the item before paying.
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Modal */}
      <ReportModal
        itemId={listing.id}
        itemTitle={listing.title}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </>
  );
}
