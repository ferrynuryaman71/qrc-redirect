import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // Baris ini wajib ada buat manggil database

// Konfigurasi asli lu
const firebaseConfig = {
  apiKey: "AIzaSyC7lYXrND1AgABikmItIPxuV6QmNshVSDc",
  authDomain: "qr-card-65b2c.firebaseapp.com",
  projectId: "qr-card-65b2c",
  storageBucket: "qr-card-65b2c.firebasestorage.app",
  messagingSenderId: "65118679033",
  appId: "1:65118679033:web:eb0e131d4c151e808fd728",
  measurementId: "G-VXK5Q3XNLL"
};

// Inisialisasi Firebase & Export DB biar bisa dipake sama Scanner.jsx
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app); // Baris ini yang tadi ketinggalan bro!