// Firebase Configuration
// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCk3aJaeLAwjiV7x2V1XqJGVoGy9fhBrEQ",
    authDomain: "food-deliveris.firebaseapp.com",
    projectId: "food-deliveris",
    storageBucket: "food-deliveris.firebasestorage.app",
    messagingSenderId: "1005335827956",
    appId: "1:1005335827956:web:e7115bbefc02a0686395a1"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore, Storage, and Auth using compat API
const db = firebase.firestore();
const storage = firebase.storage();
const auth = firebase.auth();
