import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase, ref, onValue,set } from "firebase/database"; // Add the missing imports

const firebaseConfig = {
  apiKey: "AIzaSyB67erjGdeb_eEWUMNw5KOYVqr7UhXfJf4",
  authDomain: "sample-41082.firebaseapp.com",
  databaseURL: "https://sample-41082-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sample-41082",
  storageBucket: "sample-41082.firebasestorage.app",
  messagingSenderId: "602677268875",
  appId: "1:602677268875:web:6284f51cd89cccd3a09f8e",
  measurementId: "G-LGHFDKDNY5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getDatabase(app);

// Export all database-related functions you need
export { db, ref, onValue ,set};