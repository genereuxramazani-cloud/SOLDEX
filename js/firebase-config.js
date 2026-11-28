import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-analytics.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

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
export const db = getFirestore(app);
export const auth = getAuth(app);

export async function ensureSignedIn() {
  if(auth.currentUser)return auth.currentUser;
  var credential=await signInAnonymously(auth);
  return credential.user;
}

export let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then(function (supported) {
    if (supported) analytics = getAnalytics(app);
  }).catch(function () {});
}

window.SoldexFirebase = { app: app, db: db, auth: auth, ensureSignedIn: ensureSignedIn };
ensureSignedIn().catch(function(error){console.warn("Firebase anonymous sign-in failed:",error.code||error.message)});
