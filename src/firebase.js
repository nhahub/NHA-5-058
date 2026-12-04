
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCYfAPnIEMaL5s82YPMBeLdtypw6S762n0",
  authDomain: "baitak-150bf.firebaseapp.com",
  projectId: "baitak-150bf",
  storageBucket: "baitak-150bf.firebasestorage.app",
  messagingSenderId: "307012201351",
  appId: "1:307012201351:web:9f93901e79217138d5c122",
  measurementId: "G-8F3S5MZCSZ"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, analytics, auth, db };
