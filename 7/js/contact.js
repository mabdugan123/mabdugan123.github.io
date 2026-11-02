import { auth, database } from "./firebase-config.js";

import { ref, push, serverTimestamp } from
    "https://www.gstatic.com/firebasejs/13.1.0/firebase-database.js";

const form = document.querySelector("#contact-form");
const status = document.querySelector("#contact-status");
const button = form.querySelector('button[type="submit"]');

// Show a status message styled as "loading", "success", or "error".
function showStatus(text, type = "") {
    status.textContent = text;
    status.className = type;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    button.disabled = true;
    showStatus("Sending your message...", "loading");

    try {
        await auth.authStateReady();

        if (!auth.currentUser) {
            throw new Error("Please log in before sending a message.");
        }

        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const message = form.elements.message.value.trim();

        if (!name || !email || !message) {
            throw new Error("Please complete all required fields.");
        }

        const userId = auth.currentUser.uid;

        await push(ref(database, `messages/${userId}`), {
            name,
            email,
            topic: form.elements.topic.value,
            message,
            createdAt: serverTimestamp()
        });

        form.reset();
        showStatus("✓ Message saved — we received it!", "success");
    } catch (error) {
        showStatus(error.message.includes("PERMISSION_DENIED")
            ? "Your message could not be saved. Please log in again and retry."
            : error.message, "error");
    } finally {
        button.disabled = false;
    }
});