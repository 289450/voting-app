// Firebase 配置
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBS2ysPffbJKHpXB-gR7Kft6oWn151MjNU",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "yang-87727.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "yang-87727",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "yang-87727.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "712611460003",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:712611460003:web:43a94260c3b21880616016",
};

// 初始化 Firebase
const app = initializeApp(firebaseConfig);

// 初始化服务
export const db = getFirestore(app);
export const auth = getAuth(app);