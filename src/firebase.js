
// Import Firebase SDKs
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD0DmyYBzx3rI4e9ORMTL6diQievDKjBXE",
  authDomain: "mindmate-dba24.firebaseapp.com",
  projectId: "mindmate-dba24",
  storageBucket: "mindmate-dba24.firebasestorage.app",
  messagingSenderId: "1005921158131",
  appId: "1:1005921158131:web:2554b0b8b897159cc58886",
  // Note: Firestore doesn't need databaseURL, it's for Realtime Database
  // Firestore uses the projectId automatically
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth & Firestore exports
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);

// For development - connect to Firestore emulator if needed
// Uncomment the line below if you want to use local emulator
// if (window.location.hostname === 'localhost') {
//   connectFirestoreEmulator(db, 'localhost', 8080);
// }
