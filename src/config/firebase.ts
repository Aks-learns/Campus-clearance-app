import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  type User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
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
  type Timestamp
} from 'firebase/firestore';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDj35PBk3PJqj54i2i9JPXZ70T4ernlQxg",
  authDomain: "campus-clearance-project.firebaseapp.com",
  projectId: "campus-clearance-project",
  storageBucket: "campus-clearance-project.firebasestorage.app",
  messagingSenderId: "959088819571",
  appId: "1:959088819571:web:abcd6838ea8224d94f1906"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Admin email
const ADMIN_EMAIL = 'admin@campusclearance.in';

// Export Firebase instances and utilities
export {
  app,
  auth,
  db,
  ADMIN_EMAIL,
  
  // Auth functions
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  
  // Firestore functions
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
  onSnapshot
};

export type { FirebaseUser, Timestamp };
