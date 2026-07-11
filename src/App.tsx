import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/sections/Navbar';
import { Hero } from '@/sections/Hero';
import { Marketplace } from '@/sections/Marketplace';
import { HowItWorks } from '@/sections/HowItWorks';
import { Stats } from '@/sections/Stats';
import { Footer } from '@/sections/Footer';
import { ListingModal } from '@/components/ListingModal';
import { AuthModal } from '@/components/AuthModal';
import { ItemDetailModal } from '@/components/ItemDetailModal';
import { AdminPanel } from '@/components/AdminPanel';
import { SupportModal } from '@/components/SupportModal';
import { Toaster } from '@/components/ui/sonner';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Headphones, Loader2 } from 'lucide-react';

function App() {
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const { currentUser, isAuthenticated, isLoading, initializeAuth } = useStore();

  // Initialize Firebase auth on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  // Check for URL params (shared item link)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get('item');
    if (itemId) {
      setSelectedItemId(itemId);
      // Clear the URL param
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const handleOpenListing = () => {
    if (isAuthenticated) {
      setIsListingModalOpen(true);
    } else {
      setIsAuthModalOpen(true);
    }
  };

  // Show loading state while initializing auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" richColors />
      
      <Navbar 
        onOpenListing={handleOpenListing}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />
      
      <main>
        <Hero onOpenListing={handleOpenListing} />
        <Stats />
        <Marketplace 
          onOpenListing={handleOpenListing}
          onItemClick={setSelectedItemId}
        />
        <HowItWorks />
      </main>
      
      <Footer />

      {/* Floating Action Buttons */}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-6 z-40 flex flex-col gap-3"
        >
          {/* Support Button */}
          <Button
            onClick={() => setIsSupportModalOpen(true)}
            variant="outline"
            className="bg-white shadow-lg hover:shadow-xl transition-shadow"
            size="lg"
          >
            <Headphones className="w-5 h-5 mr-2" />
            Support
          </Button>

          {/* Admin Panel Button (Only for Admin) */}
          {currentUser?.isAdmin && (
            <Button
              onClick={() => setIsAdminPanelOpen(true)}
              className="gradient-bg shadow-lg hover:shadow-xl transition-shadow"
              size="lg"
            >
              <LayoutDashboard className="w-5 h-5 mr-2" />
              Admin Panel
            </Button>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Modals */}
      <ListingModal 
        isOpen={isListingModalOpen} 
        onClose={() => setIsListingModalOpen(false)} 
      />
      
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
      
      <ItemDetailModal
        itemId={selectedItemId}
        isOpen={!!selectedItemId}
        onClose={() => setSelectedItemId(null)}
      />
      
      <AdminPanel
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
      />

      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
      />
    </div>
  );
}

export default App;
