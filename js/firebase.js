// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAc7i5zxgEb17QeOaAuGG3fOHltts8keVA",
  authDomain: "coral-beauty-luzan.firebaseapp.com",
  projectId: "coral-beauty-luzan",
  storageBucket: "coral-beauty-luzan.firebasestorage.app",
  messagingSenderId: "582138791560",
  appId: "1:582138791560:web:bdadafe0c40d2f8585c13d",
  measurementId: "G-SX86GE5VW3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);