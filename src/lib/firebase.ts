import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, RecaptchaVerifier } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCAiQ1uRDUHgxtXozTXNn0mRmEQwFaxIeg",
  authDomain: "lead-generation-7d5d3.firebaseapp.com",
  projectId: "lead-generation-7d5d3",
  storageBucket: "lead-generation-7d5d3.firebasestorage.app",
  messagingSenderId: "522282060275",
  appId: "1:522282060275:web:02199e0ca7c9f9f17f2a86",
  measurementId: "G-F6C56Q6XGD",
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const auth = getAuth(app);
export { RecaptchaVerifier };
export default app;
