import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDgkoknTDG0k7qKxBtU4FgYNNNoL1ibaXA",
  authDomain: "bolaocopa-3ece6.firebaseapp.com",
  projectId: "bolaocopa-3ece6",
  storageBucket: "bolaocopa-3ece6.firebasestorage.app",
  messagingSenderId: "177685858490",
  appId: "1:177685858490:web:3d403879b8c70afe0a9a83",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
