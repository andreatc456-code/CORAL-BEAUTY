import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAc7i5zxgEb17QeOaAuGG3fOHltts8keVA",
  authDomain: "coral-beauty-luzan.firebaseapp.com",
  projectId: "coral-beauty-luzan",
  storageBucket: "coral-beauty-luzan.firebasestorage.app",
  messagingSenderId: "582138791560",
  appId: "1:582138791560:web:bdadafe0c40d2f8585c13d",
  measurementId: "G-SX86GE5VW3"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);