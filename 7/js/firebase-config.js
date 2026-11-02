import { initializeApp } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

import { getDatabase } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyCeOeko8k7hnEwB6SIaB2aZKHbOl-e_YLc",
    authDomain: "outdoor-survival-skills.firebaseapp.com",
    databaseURL: "https://outdoor-survival-skills-default-rtdb.firebaseio.com",
    projectId: "outdoor-survival-skills",
    storageBucket: "outdoor-survival-skills.firebasestorage.app",
    messagingSenderId: "560335394044",
    appId: "1:560335394044:web:0ef2ccab54a9c4c3e07379"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);