import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

const main = document.querySelector("main");
const logoutButton = document.querySelector("#logout-button");
const status = document.querySelector("#session-status");

status.textContent = "Checking login...";
status.className = "loading";

onAuthStateChanged(auth, (user) => {
    if (user) {
        main.hidden = false;
        logoutButton.hidden = false;
        status.textContent = "";
        status.className = "";
    } else {
        main.hidden = true;
        window.location.replace("index.html#account-section");
    }
});

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    status.textContent = "Logging out...";
    status.className = "loading";

    try {
        await signOut(auth);
    } catch (error) {
        status.textContent = "Could not log out. Please try again.";
        status.className = "error";
        logoutButton.disabled = false;
    }
});