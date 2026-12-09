
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "interviewiq-b1393.firebaseapp.com",
  projectId: "interviewiq-b1393",
  storageBucket: "interviewiq-b1393.firebasestorage.app",
  messagingSenderId: "866452090143",
  appId: "1:866452090143:web:717fbcfaf3f2572d93d42a"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export { auth, provider }