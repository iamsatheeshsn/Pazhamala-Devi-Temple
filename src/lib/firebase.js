import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
const firebaseConfig = {
    apiKey: "AIzaSyDniS-92SakPluC6PlDpMY9Umz9Yy5sryw",
    authDomain: "pazhamala-devi-temple.firebaseapp.com",
    projectId: "pazhamala-devi-temple",
    storageBucket: "pazhamala-devi-temple.firebasestorage.app",
    messagingSenderId: "948203893337",
    appId: "1:948203893337:web:438068d6038a1df215b748"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
