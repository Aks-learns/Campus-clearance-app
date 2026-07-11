import { useState } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Headphones, 
  Loader2, 
  CheckCircle2,
  User,
  Mail,
  Phone,
  MessageSquare
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { toast } from 'sonner';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const issueTypes = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'payment', label: 'Payment Issue' },
  { value: 'listing', label: 'Listing Problem' },
  { value: 'account', label: 'Account Issue' },
  { value: 'fraud', label: 'Report Fraud' },
  { value: 'other', label: 'Other' },
];

export function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const { addSupportTicket, currentUser } = useStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    issueType: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.issueType) {
      toast.error('Please select an issue type');
      return;
    }

    if (!formData.message.trim()) {
      toast.error('Please describe your issue');
      return;
    }

    if (!formData.name || !formData.email) {
      toast.error('Please provide your name and email');
      return;
    }

    setIsSubmitting(true);

    try {
      const success = await addSupportTicket({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        issueType: formData.issueType,
        message: formData.message,
      });

      if (success) {
        setSubmitted(true);
        toast.success('Support ticket created! We\'ll get back to you soon.');
        
        // Reset after 2 seconds and close
        setTimeout(() => {
          setSubmitted(false);
          setFormData({
            name: currentUser?.name || '',
            email: currentUser?.email || '',
            phone: currentUser?.phone || '',
            issueType: '',
            message: '',
          });
          onClose();
        }, 2000);
      } else {
        toast.error('Failed to create ticket. Please try again.');
      }
    } catch (error) {
      console.error('Support ticket error:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Headphones className="w-5 h-5 text-primary" />
            Contact Support
          </DialogTitle>
        </DialogHeader>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Ticket Created!</h3>
            <p className="text-muted-foreground text-sm">
              We've received your message and will respond within 24 hours.
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="bg-primary/5 border border-primary/10 rounded-lg p-3">
              <p className="text-sm text-muted-foreground">
                Have an issue or complaint? Fill out the form below and our support team will help you resolve it.
              </p>
            </div>

            <div>
              <Label>Issue Type *</Label>
              <select
                value={formData.issueType}
                onChange={(e) => setFormData({ ...formData, issueType: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background mt-1"
                required
              >
                <option value="">Select issue type</option>
                {issueTypes.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="supportName">Your Name *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="supportName"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="supportEmail">Your Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="supportEmail"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="supportPhone">Phone Number (optional)</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="supportPhone"
                  type="tel"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="supportMessage">Describe your issue *</Label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Textarea
                  id="supportMessage"
                  placeholder="Please provide as much detail as possible..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={4}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full gradient-bg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Headphones className="w-4 h-4 mr-2" />
                  Submit Ticket
                </>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              You can also email us directly at{' '}
              <a href="mailto:admin@campusclearance.in" className="text-primary hover:underline">
                admin@campusclearance.in
              </a>
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
