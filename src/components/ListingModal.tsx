import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  X, 
  Camera, 
  CheckCircle2,
  AlertCircle,
  Loader2,
  IndianRupee,
  Image as ImageIcon
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CATEGORY_LABELS, LOCATIONS, type Category, type Condition } from '@/types';
import { processImages } from '@/services/firebaseService';
import { toast } from 'sonner';

interface ListingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const categories = Object.entries(CATEGORY_LABELS).filter(([key]) => key !== 'all') as [Category, string][];
const conditions: Condition[] = ['Like New', 'Good', 'Fair'];

export function ListingModal({ isOpen, onClose }: ListingModalProps) {
  const { addListing, currentUser } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: '' as Category,
    price: '',
    condition: '' as Condition,
    description: '',
    location: '',
    sellerName: currentUser?.name || '',
    sellerEmail: currentUser?.email || '',
    sellerPhone: '',
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    if (images.length + files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    Array.from(files).forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 5MB)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setImages((prev) => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (images.length === 0) {
      toast.error('Please upload at least one image');
      return;
    }

    // Validate all required fields
    if (!formData.title || !formData.category || !formData.price || !formData.condition) {
      toast.error('Please fill in all item details');
      return;
    }

    if (!formData.description || !formData.location) {
      toast.error('Please add description and location');
      return;
    }

    if (!formData.sellerName || !formData.sellerEmail || !formData.sellerPhone) {
      toast.error('Please fill in all contact information');
      return;
    }

    setIsSubmitting(true);
    setIsCompressing(true);

    try {
      // Compress images before storing
      toast.info('Compressing images...');
      const compressedImages = await processImages(images);
      setIsCompressing(false);

      const success = await addListing({
        title: formData.title,
        category: formData.category,
        price: Number(formData.price),
        condition: formData.condition,
        description: formData.description,
        location: formData.location,
        images: compressedImages,
        sellerName: formData.sellerName,
        sellerEmail: formData.sellerEmail,
        sellerPhone: formData.sellerPhone,
        sellerId: currentUser?.id,
        isFeatured: false,
        isUrgent: false,
        isVerified: false,
      });

      if (success) {
        toast.success('Listing submitted for approval!');
        
        // Reset and close
        setStep(1);
        setImages([]);
        setFormData({
          title: '',
          category: '' as Category,
          price: '',
          condition: '' as Condition,
          description: '',
          location: '',
          sellerName: currentUser?.name || '',
          sellerEmail: currentUser?.email || '',
          sellerPhone: '',
        });
        onClose();
      } else {
        toast.error('Failed to submit listing. Please try again.');
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
      setIsCompressing(false);
    }
  };

  const isStep1Valid = formData.title && formData.category && formData.price && formData.condition;
  const isStep2Valid = formData.description && formData.location && images.length > 0;
  const isStep3Valid = formData.sellerName && formData.sellerEmail && formData.sellerPhone;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" />
            List Your Item
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  step >= s ? 'gradient-bg text-white' : 'bg-muted text-muted-foreground'
                }`}
              >
                {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              {s < 3 && (
                <div className={`w-12 h-0.5 mx-1 ${step > s ? 'bg-primary' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {/* Step 1: Item Details */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div>
                  <Label htmlFor="title">Item Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Study Table with Chair"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label>Category *</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {categories.map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFormData({ ...formData, category: key })}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          formData.category === key
                            ? 'gradient-bg text-white'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price (₹) *</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="price"
                        type="number"
                        placeholder="2500"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="pl-10"
                        required
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Condition *</Label>
                    <select
                      value={formData.condition}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value as Condition })}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      required
                    >
                      <option value="">Select condition</option>
                      {conditions.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={!isStep1Valid}
                    className="gradient-bg"
                  >
                    Next Step
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Photos & Description */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Image Upload */}
                <div>
                  <Label>Photos * (Max 5)</Label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                  >
                    <ImageIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-sm font-medium">Click to upload or drag & drop</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB each</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  {/* Image Previews */}
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {images.map((img, index) => (
                        <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden">
                          <img src={img} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-xs hover:bg-red-500"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your item - condition, age, any defects..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <Label>Location *</Label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    required
                  >
                    <option value="">Select location</option>
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={!isStep2Valid}
                    className="gradient-bg"
                  >
                    Next Step
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Contact Info */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">Your listing will be reviewed</p>
                    <p>We manually verify all listings to ensure quality and safety.</p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="sellerName">Your Name *</Label>
                  <Input
                    id="sellerName"
                    placeholder="John Doe"
                    value={formData.sellerName}
                    onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="sellerEmail">Email *</Label>
                  <Input
                    id="sellerEmail"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.sellerEmail}
                    onChange={(e) => setFormData({ ...formData, sellerEmail: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="sellerPhone">WhatsApp Number *</Label>
                  <Input
                    id="sellerPhone"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.sellerPhone}
                    onChange={(e) => setFormData({ ...formData, sellerPhone: e.target.value })}
                    required
                    minLength={10}
                    maxLength={10}
                  />
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={!isStep3Valid || isSubmitting || isCompressing}
                    className="gradient-bg"
                  >
                    {isSubmitting || isCompressing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {isCompressing ? 'Compressing...' : 'Submitting...'}
                      </>
                    ) : (
                      'Submit Listing'
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </DialogContent>
    </Dialog>
  );
}
