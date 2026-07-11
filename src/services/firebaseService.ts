import {
  auth,
  db,
  ADMIN_EMAIL,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  type FirebaseUser
} from '@/config/firebase';
import type { Listing, User } from '@/types';

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

// ==================== AUTH SERVICES ====================

export const registerUser = async (
  email: string, 
  password: string, 
  name: string, 
  phone: string
): Promise<{ success: boolean; user?: User; error?: string }> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // Update profile
    await updateProfile(firebaseUser, { displayName: name });
    
    // Create user document in Firestore
    const userData: User = {
      id: firebaseUser.uid,
      name,
      email,
      phone,
      isVerified: true,
      isAdmin: email === ADMIN_EMAIL,
      createdAt: Date.now()
    };
    
    await setDoc(doc(db, 'users', firebaseUser.uid), userData);
    
    return { success: true, user: userData };
  } catch (error: any) {
    console.error('Registration error:', error);
    return { success: false, error: error.message };
  }
};

export const loginUser = async (
  email: string, 
  password: string
): Promise<{ success: boolean; user?: User; error?: string }> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
    
    if (userDoc.exists()) {
      return { success: true, user: userDoc.data() as User };
    }
    
    // Create user document if it doesn't exist
    const userData: User = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName || email.split('@')[0],
      email,
      phone: '',
      isVerified: true,
      isAdmin: email === ADMIN_EMAIL,
      createdAt: Date.now()
    };
    
    await setDoc(doc(db, 'users', firebaseUser.uid), userData);
    return { success: true, user: userData };
  } catch (error: any) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

export const getCurrentUser = (): Promise<FirebaseUser | null> => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
};

export const sendPasswordReset = async (email: string): Promise<boolean> => {
  try {
    await sendPasswordResetEmail(auth, email);
    return true;
  } catch (error) {
    console.error('Password reset error:', error);
    return false;
  }
};

// ==================== LISTING SERVICES ====================

export const createListing = async (
  listingData: Omit<Listing, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): Promise<{ success: boolean; id?: string; error?: string }> => {
  try {
    const id = generateId();
    const listing: Listing = {
      ...listingData,
      id,
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    await setDoc(doc(db, 'listings', id), listing);
    return { success: true, id };
  } catch (error: any) {
    console.error('Create listing error:', error);
    return { success: false, error: error.message };
  }
};

export const getListings = async (status?: 'pending' | 'approved' | 'rejected'): Promise<Listing[]> => {
  try {
    let q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
    
    if (status) {
      q = query(collection(db, 'listings'), where('status', '==', status), orderBy('createdAt', 'desc'));
    }
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Listing);
  } catch (error) {
    console.error('Get listings error:', error);
    return [];
  }
};

export const getListingById = async (id: string): Promise<Listing | null> => {
  try {
    const docSnap = await getDoc(doc(db, 'listings', id));
    return docSnap.exists() ? (docSnap.data() as Listing) : null;
  } catch (error) {
    console.error('Get listing error:', error);
    return null;
  }
};

export const approveListing = async (id: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'listings', id), {
      status: 'approved',
      updatedAt: Date.now()
    });
    return true;
  } catch (error) {
    console.error('Approve listing error:', error);
    return false;
  }
};

export const rejectListing = async (id: string, reason: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'listings', id), {
      status: 'rejected',
      rejectionReason: reason,
      updatedAt: Date.now()
    });
    return true;
  } catch (error) {
    console.error('Reject listing error:', error);
    return false;
  }
};

export const deleteListing = async (id: string): Promise<boolean> => {
  try {
    await deleteDoc(doc(db, 'listings', id));
    return true;
  } catch (error) {
    console.error('Delete listing error:', error);
    return false;
  }
};

export const toggleListingField = async (
  id: string, 
  field: 'isFeatured' | 'isUrgent' | 'isVerified'
): Promise<boolean> => {
  try {
    const listingDoc = await getDoc(doc(db, 'listings', id));
    if (!listingDoc.exists()) return false;
    
    const listing = listingDoc.data() as Listing;
    await updateDoc(doc(db, 'listings', id), {
      [field]: !listing[field],
      updatedAt: Date.now()
    });
    return true;
  } catch (error) {
    console.error('Toggle field error:', error);
    return false;
  }
};

// ==================== IMAGE UPLOAD (Using Firestore - FREE) ====================
// Instead of Firebase Storage (requires billing), we store images as base64 in Firestore
// Firestore has a 1MB document limit, so we compress images before storing

export const compressImage = (base64String: string, maxWidth: number = 800): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = base64String;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }
      
      // Calculate new dimensions
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to JPEG with 0.7 quality
      const compressed = canvas.toDataURL('image/jpeg', 0.7);
      resolve(compressed);
    };
    img.onerror = reject;
  });
};

export const processImages = async (images: string[]): Promise<string[]> => {
  const processedImages: string[] = [];
  
  for (const image of images) {
    try {
      // Compress image before storing
      const compressed = await compressImage(image, 800);
      processedImages.push(compressed);
    } catch (error) {
      console.error('Image compression error:', error);
      // If compression fails, use original (might fail on upload if too large)
      processedImages.push(image);
    }
  }
  
  return processedImages;
};

// ==================== REPORT SERVICES ====================

interface Report {
  id: string;
  itemId: string;
  itemTitle: string;
  reporterName: string;
  reporterEmail: string;
  reason: string;
  createdAt: number;
  status: 'pending' | 'resolved';
}

export const createReport = async (
  reportData: Omit<Report, 'id' | 'createdAt' | 'status'>
): Promise<boolean> => {
  try {
    const id = generateId();
    const report: Report = {
      ...reportData,
      id,
      createdAt: Date.now(),
      status: 'pending'
    };
    
    await setDoc(doc(db, 'reports', id), report);
    return true;
  } catch (error) {
    console.error('Create report error:', error);
    return false;
  }
};

export const getReports = async (): Promise<Report[]> => {
  try {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Report);
  } catch (error) {
    console.error('Get reports error:', error);
    return [];
  }
};

export const resolveReport = async (id: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'reports', id), { status: 'resolved' });
    return true;
  } catch (error) {
    console.error('Resolve report error:', error);
    return false;
  }
};

// ==================== SUPPORT TICKET SERVICES ====================

interface SupportTicket {
  id: string;
  name: string;
  email: string;
  phone: string;
  issueType: string;
  message: string;
  createdAt: number;
  status: 'open' | 'in-progress' | 'resolved';
}

export const createSupportTicket = async (
  ticketData: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>
): Promise<boolean> => {
  try {
    const id = generateId();
    const ticket: SupportTicket = {
      ...ticketData,
      id,
      createdAt: Date.now(),
      status: 'open'
    };
    
    await setDoc(doc(db, 'supportTickets', id), ticket);
    return true;
  } catch (error) {
    console.error('Create ticket error:', error);
    return false;
  }
};

export const getSupportTickets = async (): Promise<SupportTicket[]> => {
  try {
    const q = query(collection(db, 'supportTickets'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as SupportTicket);
  } catch (error) {
    console.error('Get tickets error:', error);
    return [];
  }
};

export const updateTicketStatus = async (
  id: string, 
  status: SupportTicket['status']
): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'supportTickets', id), { status });
    return true;
  } catch (error) {
    console.error('Update ticket error:', error);
    return false;
  }
};

// ==================== REAL-TIME LISTENERS ====================

export const subscribeToListings = (
  callback: (listings: Listing[]) => void,
  status?: 'pending' | 'approved' | 'rejected'
) => {
  let q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
  
  if (status) {
    q = query(collection(db, 'listings'), where('status', '==', status), orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (snapshot) => {
    const listings = snapshot.docs.map(doc => doc.data() as Listing);
    callback(listings);
  });
};

export const subscribeToReports = (callback: (reports: Report[]) => void) => {
  const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const reports = snapshot.docs.map(doc => doc.data() as Report);
    callback(reports);
  });
};

export const subscribeToSupportTickets = (callback: (tickets: SupportTicket[]) => void) => {
  const q = query(collection(db, 'supportTickets'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const tickets = snapshot.docs.map(doc => doc.data() as SupportTicket);
    callback(tickets);
  });
};
