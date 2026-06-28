import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAukhxy-fd4akvoyQV-I1DQJK2Pam3IyPs",
  authDomain: "gen-lang-client-0429739635.firebaseapp.com",
  projectId: "gen-lang-client-0429739635",
  storageBucket: "gen-lang-client-0429739635.firebasestorage.app",
  messagingSenderId: "520163828647",
  appId: "1:520163828647:web:643d8ac30aa156ddc70c82",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-aifitnesstracker-d7c0e21c-3637-47fa-9c3e-542823b5513d");
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out", error);
    throw error;
  }
};
