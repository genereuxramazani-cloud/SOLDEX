import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBY9MYk5ywoCBJAMDg32Kk-PUwV2qI4uAQ",
  authDomain: "soldex-a3e19.firebaseapp.com",
  projectId: "soldex-a3e19",
  storageBucket: "soldex-a3e19.firebasestorage.app",
  messagingSenderId: "439788316909",
  appId: "1:439788316909:web:0bc1b7792d8f55a90544e4",
  measurementId: "G-WCYL5Y13ME"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

window.SoldexFirebase = { app, auth, db };
