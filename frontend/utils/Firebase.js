import {getAuth,GoogleAuthProvider} from 'firebase/auth'
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "agesta-67b26.firebaseapp.com",
  projectId: "agesta-67b26",
  storageBucket: "agesta-67b26.firebasestorage.app",
  messagingSenderId: "584726306004",
  appId: "1:584726306004:web:dfad43c91d20d47c486f41"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)
const provider = new GoogleAuthProvider()
const storage = getStorage(app);

export {auth,provider,storage} 