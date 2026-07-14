import { initializeApp } from "firebase/app"
import { GoogleAuthProvider, getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyAFZ23fnrsdIBFgEgxQPVlfBnUUKHGPotQ",
  authDomain: "jalyan.firebaseapp.com",
  projectId: "jalyan",
  storageBucket: "jalyan.appspot.com",
  messagingSenderId: "433531886927",
  appId: "1:433531886927:web:56d8c7930c0f14b807793a",
  measurementId: "G-3YZ6R8FZZC",
}

export const firebaseApp = initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: "select_account" })
