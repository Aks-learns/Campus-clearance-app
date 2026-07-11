import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  CheckCircle2, 
  XCircle, 
  Star, 
  Flame, 
  BadgeCheck,
  Trash2,
  Loader2,
  Flag,
  Headphones,
  MessageSquare
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CATEGORY_LABELS, CATEGORY_ICONS, type Listing, type Category } from '@/types';
import { toast } from 'sonner';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const { 
    listings, 
    pendingListings, 
    reports,
    supportTickets,
    approveListing, 
    rejectListing, 
    deleteListing,
    toggleFeatured,
    toggleUrgent,
    toggleVerified,
    resolveReport,
    updateTicketStatus
  } = useStore();
  
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');

  const handleApprove = async (id: string) => {
    setIsProcessing(true);
    await approveListing(id);
    setIsProcessing(false);
    toast.success('Listing approved!');
  };

  const handleReject = async () => {
    if (!selectedItem || !rejectionReason) return;
    
    setIsProcessing(true);
    await rejectListing(selectedItem, rejectionReason);
    setIsProcessing(false);
    setShowRejectDialog(false);
    setRejectionReason('');
    setSelectedItem(null);
    toast.success('Listing rejected');
  };

  const openRejectDialog = (id: string) => {
    setSelectedItem(id);
    setShowRejectDialog(true);
  };

  const handleResolveReport = async (id: string) => {
    await resolveReport(id);
    toast.success('Report marked as resolved');
  };

  const handleTicketStatus = async (id: string, status: 'open' | 'in-progress' | 'resolved') => {
    await updateTicketStatus(id, status);
    toast.success(`Ticket status updated to ${status}`);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const ListingCard = ({ listing, isPending = false }: { listing: Listing; isPending?: boolean }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-card rounded-xl border border-border overflow-hidden"
    >
      <div className="flex gap-4 p-4">
        {/* Image */}
        <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
          <img
            src={listing.images[0] || `https://placehold.co/200x200?text=${encodeURIComponent(listing.title)}`}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-semibold truncate">{listing.title}</h4>
              <p className="text-sm text-muted-foreground">
                {CATEGORY_ICONS[listing.category as Category]} {CATEGORY_LABELS[listing.category as Category]}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary">₹{listing.price.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{formatDate(listing.createdAt)}</p>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <span>by {listing.sellerName}</span>
            <span>•</span>
            <span>{listing.location}</span>
          </div>

          {/* Badges */}
          <div className="mt-2 flex flex-wrap gap-1">
            {listing.isFeatured && (
              <Badge className="bg-amber-100 text-amber-700">
                <Star className="w-3 h-3 mr-1" />
                Featured
              </Badge>
            )}
            {listing.isUrgent && (
              <Badge className="bg-rose-100 text-rose-700">
                <Flame className="w-3 h-3 mr-1" />
                Urgent
              </Badge>
            )}
            {listing.isVerified && (
              <Badge className="bg-emerald-100 text-emerald-700">
                <BadgeCheck className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4">
        {isPending ? (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => handleApprove(listing.id)}
              disabled={isProcessing}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1" />}
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => openRejectDialog(listing.id)}
              disabled={isProcessing}
              className="flex-1"
            >
              <XCircle className="w-4 h-4 mr-1" />
              Reject
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={listing.isFeatured ? 'default' : 'outline'}
              onClick={() => toggleFeatured(listing.id)}
              className={listing.isFeatured ? 'bg-amber-500 hover:bg-amber-600' : ''}
            >
              <Star className="w-4 h-4 mr-1" />
              {listing.isFeatured ? 'Unfeature' : 'Feature'}
            </Button>
            <Button
              size="sm"
              variant={listing.isUrgent ? 'default' : 'outline'}
              onClick={() => toggleUrgent(listing.id)}
              className={listing.isUrgent ? 'bg-rose-500 hover:bg-rose-600' : ''}
            >
              <Flame className="w-4 h-4 mr-1" />
              {listing.isUrgent ? 'Remove Urgent' : 'Mark Urgent'}
            </Button>
            <Button
              size="sm"
              variant={listing.isVerified ? 'default' : 'outline'}
              onClick={() => toggleVerified(listing.id)}
              className={listing.isVerified ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
            >
              <BadgeCheck className="w-4 h-4 mr-1" />
              {listing.isVerified ? 'Unverify' : 'Verify'}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                deleteListing(listing.id);
                toast.success('Listing deleted');
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );

  const pendingReports = reports.filter(r => r.status === 'pending');
  const openTickets = supportTickets.filter(t => t.status !== 'resolved');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            Admin Panel
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending">
              Pending
              {pendingListings.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs">
                  {pendingListings.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="live">
              Live
              <span className="ml-2 px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
                {listings.filter(l => l.status === 'approved').length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="reports">
              <Flag className="w-4 h-4 mr-1" />
              Reports
              {pendingReports.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-500 text-white text-xs">
                  {pendingReports.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="support">
              <Headphones className="w-4 h-4 mr-1" />
              Support
              {openTickets.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs">
                  {openTickets.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            {pendingListings.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {pendingListings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} isPending />
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-emerald-500" />
                <h3 className="text-xl font-semibold">All caught up!</h3>
                <p className="text-muted-foreground">No pending listings to review</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="live" className="mt-4">
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {listings
                  .filter(l => l.status === 'approved')
                  .map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="reports" className="mt-4">
            {reports.length > 0 ? (
              <div className="space-y-4">
                {reports.map((report) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`p-4 rounded-xl border ${
                      report.status === 'pending' 
                        ? 'bg-rose-50 border-rose-200' 
                        : 'bg-muted border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Flag className="w-4 h-4 text-rose-500" />
                          <span className="font-semibold">{report.itemTitle}</span>
                          {report.status === 'pending' ? (
                            <Badge className="bg-rose-500 text-white">Pending</Badge>
                          ) : (
                            <Badge variant="secondary">Resolved</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {report.reason}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          Reported by: {report.reporterName} ({report.reporterEmail})
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(report.createdAt)}
                        </div>
                      </div>
                      {report.status === 'pending' && (
                        <Button
                          size="sm"
                          onClick={() => handleResolveReport(report.id)}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Resolve
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Flag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold">No reports</h3>
                <p className="text-muted-foreground">No items have been reported</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="support" className="mt-4">
            {supportTickets.length > 0 ? (
              <div className="space-y-4">
                {supportTickets.map((ticket) => (
                  <motion.div
                    key={ticket.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`p-4 rounded-xl border ${
                      ticket.status === 'open' 
                        ? 'bg-amber-50 border-amber-200' 
                        : ticket.status === 'in-progress'
                        ? 'bg-blue-50 border-blue-200'
                        : 'bg-muted border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <MessageSquare className="w-4 h-4 text-primary" />
                          <span className="font-semibold capitalize">{ticket.issueType}</span>
                          <Badge 
                            className={
                              ticket.status === 'open' 
                                ? 'bg-amber-500 text-white'
                                : ticket.status === 'in-progress'
                                ? 'bg-blue-500 text-white'
                                : 'bg-emerald-500 text-white'
                            }
                          >
                            {ticket.status}
                          </Badge>
                        </div>
                        <p className="text-sm mb-2">{ticket.message}</p>
                        <div className="text-xs text-muted-foreground">
                          From: {ticket.name} ({ticket.email})
                          {ticket.phone && ` • ${ticket.phone}`}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(ticket.createdAt)}
                        </div>
                      </div>
                      {ticket.status !== 'resolved' && (
                        <div className="flex gap-2">
                          {ticket.status === 'open' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleTicketStatus(ticket.id, 'in-progress')}
                            >
                              Mark In Progress
                            </Button>
                          )}
                          <Button
                            size="sm"
                            onClick={() => handleTicketStatus(ticket.id, 'resolved')}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Resolve
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Headphones className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold">No tickets</h3>
                <p className="text-muted-foreground">No support tickets yet</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Rejection Dialog */}
        {showRejectDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card p-6 rounded-xl max-w-md w-full mx-4"
            >
              <h3 className="text-lg font-semibold mb-4">Reject Listing</h3>
              <p className="text-muted-foreground mb-4">
                Please provide a reason for rejection. This will be shared with the seller.
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g., Item photos are unclear, price seems unreasonable..."
                className="w-full p-3 rounded-lg border border-input mb-4"
                rows={3}
              />
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowRejectDialog(false);
                    setRejectionReason('');
                    setSelectedItem(null);
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleReject}
                  disabled={!rejectionReason || isProcessing}
                  className="flex-1"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reject'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
