// Firebase email/password authentication:
// https://firebase.google.com/docs/auth/web/password-auth

import { auth } from "./firebase-config.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    sendPasswordResetEmail,
    EmailAuthProvider,
    reauthenticateWithCredential,
    updatePassword
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

const form = document.querySelector("#auth-form");
const status = document.querySelector("#auth-status");
let submitting = false;

// Show a status message styled as "loading", "success", or "error".
function showStatus(text, type = "") {
    status.textContent = text;
    status.className = type;
}

// Turn Firebase error codes into plain-English messages.
function friendlyError(error) {
    const messages = {
        "auth/invalid-credential": "Incorrect email or password. Please try again.",
        "auth/wrong-password": "Incorrect email or password. Please try again.",
        "auth/user-not-found": "No account found with this email. Try signing up.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/missing-password": "Please enter your password.",
        "auth/email-already-in-use": "An account with this email already exists. Try logging in.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
        "auth/network-request-failed": "Network error. Please check your internet connection."
    };
    return messages[error.code] || "Something went wrong. Please try again.";
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitting) return;

    const action = event.submitter?.value || "login";
    const email = document.querySelector("#auth-email").value.trim();
    const password = document.querySelector("#auth-password").value;
    const buttons = form.querySelectorAll("button");

    submitting = true;
    buttons.forEach(button => button.disabled = true);
    form.setAttribute("aria-busy", "true");

    showStatus(action === "signup"
        ? "Creating your account..."
        : "Logging in...", "loading");

    try {
        if (action === "signup") {
            await createUserWithEmailAndPassword(auth, email, password);
        } else {
            await signInWithEmailAndPassword(auth, email, password);
        }

        form.reset();
        showStatus("✓ Success! Opening the Explorer...", "success");
        window.location.assign("explorer.html");
    } catch (error) {
        showStatus(friendlyError(error), "error");
    } finally {
        submitting = false;
        buttons.forEach(button => button.disabled = false);
        form.setAttribute("aria-busy", "false");
    }
});

const logoutButton = document.querySelector("#logout-button");
const accountSection = document.querySelector("#account-section");

onAuthStateChanged(auth, (user) => {
    logoutButton.hidden = !user;
    accountSection.hidden = !!user;
});

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Logging out...";

    try {
        await signOut(auth);
        form.reset();
        showStatus("");
    } catch (error) {
        accountSection.hidden = false;
        showStatus(friendlyError(error), "error");
    } finally {
        logoutButton.disabled = false;
        logoutButton.textContent = "Log Out";
    }
});

const forgotButton = document.querySelector("#forgot-password");

forgotButton.addEventListener("click", async () => {
    const emailInput = document.querySelector("#auth-email");

    if (!emailInput.reportValidity()) return;

    forgotButton.disabled = true;
    showStatus("Requesting a reset email...", "loading");

    try {
        await sendPasswordResetEmail(auth, emailInput.value.trim());
        showStatus(
            "✓ If an account exists for this email, you’ll receive a reset link. Check your spam folder too.",
            "success");
    } catch (error) {
        showStatus(friendlyError(error), "error");
    } finally {
        forgotButton.disabled = false;
    }
});

const passwordSection = document.querySelector("#password-section");
const passwordForm = document.querySelector("#password-form");
const passwordStatus = document.querySelector("#password-status");

onAuthStateChanged(auth, (user) => {
    passwordSection.hidden = !user;
    passwordForm.reset();
    passwordStatus.textContent = "";
});

passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = passwordForm.querySelector("button");
    if (button.disabled) return;

    button.disabled = true;
    passwordStatus.textContent = "Changing password...";

    try {
        const user = auth.currentUser;

        if (!user) {
            throw new Error("Please log in first.");
        }

        const currentPassword =
            document.querySelector("#current-password").value;
        const newPassword =
            document.querySelector("#new-password").value;

        const credential = EmailAuthProvider.credential(
            user.email,
            currentPassword
        );

        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);

        passwordForm.reset();
        passwordStatus.textContent = "Password changed successfully.";
    } catch (error) {
        passwordStatus.textContent = error.message;
    } finally {
        button.disabled = false;
    }
});