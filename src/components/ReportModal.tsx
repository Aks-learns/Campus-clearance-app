import { useState } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Flag, 
  AlertTriangle, 
  Loader2, 
  CheckCircle2,
  User,
  Mail
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { toast } from 'sonner';

interface ReportModalProps {
  itemId: string;
  itemTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

const reportReasons = [
  'Item is no longer available',
  'Price is misleading',
  'Fraudulent listing',
  'Inappropriate content',
  'Wrong category',
  'Other'
];

export function ReportModal({ itemId, itemTitle, isOpen, onClose }: ReportModalProps) {
  const { addReport, currentUser } = useStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    reason: '',
    details: '',
    reporterName: currentUser?.name || '',
    reporterEmail: currentUser?.email || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.reason) {
      toast.error('Please select a reason');
      return;
    }

    if (!formData.reporterName || !formData.reporterEmail) {
      toast.error('Please provide your name and email');
      return;
    }

    setIsSubmitting(true);

    try {
      await addReport({
        itemId,
        itemTitle,
        reporterName: formData.reporterName,
        reporterEmail: formData.reporterEmail,
        reason: formData.reason + (formData.details ? `: ${formData.details}` : ''),
      });

      setSubmitted(true);
      toast.success('Report submitted successfully!');
      
      // Reset after 2 seconds and close
      setTimeout(() => {
        setSubmitted(false);
        setFormData({
          reason: '',
          details: '',
          reporterName: currentUser?.name || '',
          reporterEmail: currentUser?.email || '',
        });
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Report error:', error);
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Flag className="w-5 h-5 text-rose-500" />
            Report Listing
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
            <h3 className="text-lg font-semibold mb-2">Report Submitted!</h3>
            <p className="text-muted-foreground text-sm">
              Thank you for helping keep our community safe.
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">Reporting: {itemTitle}</p>
                <p className="text-xs">Your report will be reviewed by our team.</p>
              </div>
            </div>

            <div>
              <Label>Reason for reporting *</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {reportReasons.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setFormData({ ...formData, reason })}
                    className={`px-3 py-2 rounded-lg text-sm text-left transition-all ${
                      formData.reason === reason
                        ? 'bg-primary text-white'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="details">Additional Details (optional)</Label>
              <Textarea
                id="details"
                placeholder="Please provide any additional information..."
                value={formData.details}
                onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="reporterName">Your Name *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="reporterName"
                  placeholder="John Doe"
                  value={formData.reporterName}
                  onChange={(e) => setFormData({ ...formData, reporterName: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="reporterEmail">Your Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="reporterEmail"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.reporterEmail}
                  onChange={(e) => setFormData({ ...formData, reporterEmail: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-rose-600 hover:bg-rose-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Flag className="w-4 h-4 mr-2" />
                  Submit Report
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
