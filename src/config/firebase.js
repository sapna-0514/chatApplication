
import { initializeApp } from "firebase/app";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";

import {
  getFirestore,
  setDoc,
  doc
} from "firebase/firestore";

import { toast } from "react-toastify";

// Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAmlOUT7FnizSFlInhclhQ8Giijmo3yfZ8",
  authDomain: "chat-app-gs-63c10.firebaseapp.com",
  projectId: "chat-app-gs-63c10",
  storageBucket: "chat-app-gs-63c10.firebasestorage.app",
  messagingSenderId: "446247893514",
  appId: "1:446247893514:web:eff45337e53e7029eabdf3",
  measurementId: "G-WYYDX36EY5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);

// Signup
const signup = async (username, email, password) => {
  try {
    const res = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = res.user;

    await setDoc(doc(db, "users", user.uid), {
      id: user.uid,
      username: username.toLowerCase(),
      email: email,
      name: "",
      avatar: "",
      bio: "Hey, There I am using chat app",
      lastSeen: Date.now()
    });

    await setDoc(doc(db, "chats", user.uid), {
      chatData: []
    });

    toast.success("Account created successfully!");

  } catch (error) {
    console.error("Signup error:", error);
    toast.error(
      error.code?.split("/")[1]?.split("-").join(" ") || error.message
    );
  }
};

// Login
const login = async (email, password) => {
  try {
    await signInWithEmailAndPassword(auth, email, password);

    toast.success("Login successful!");

  } catch (error) {
    console.error("Login error:", error);
    toast.error(
      error.code?.split("/")[1]?.split("-").join(" ") || error.message
    );
  }
};

// Logout
const logout = async () => {
  try {
    await signOut(auth);

    toast.success("Logged out successfully!");

  } catch (error) {
    console.error("Logout error:", error);
    toast.error(
      error.code?.split("/")[1]?.split("-").join(" ") || error.message
    );
  }
};

// Reset Password
const resetPass = async (email) => {
  if (!email || !email.trim()) {
    toast.error("Please enter your email address");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email.trim());

    toast.success("Password reset email sent! Check your inbox.");

  } catch (error) {
    console.error("Password reset error:", error);

    toast.error(
      error.code?.split("/")[1]?.split("-").join(" ") || error.message
    );
  }
};

// Export functions
export { signup, login, logout, resetPass };
