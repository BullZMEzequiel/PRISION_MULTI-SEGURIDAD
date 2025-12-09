// js/firebase.js
import { initializeApp } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getAuth } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
import { getDatabase } 
  from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAalKlUbPcg0C9l5980eXDeFhP4ra9a7eQ",
  authDomain: "proyecto-h5.firebaseapp.com",
  databaseURL: "https://proyecto-h5-default-rtdb.firebaseio.com",
  projectId: "proyecto-h5",
  storageBucket: "proyecto-h5.firebasestorage.app",
  messagingSenderId: "429653844460",
  appId: "1:429653844460:web:5c43f7c746e406692da0c9",
  measurementId: "G-79BS2329WY"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getDatabase(app);

export { app, auth, db };
