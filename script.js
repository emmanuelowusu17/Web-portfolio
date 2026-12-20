// ===== AUTO-UPDATING FOOTER YEAR =====
// Puts the current year (for example 2027) into <span id="current-year"> in the footer,
// so the © year never has to be changed by hand.
const yearSpan = document.getElementById("current-year");
if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}


// ===== TYPING EFFECT (Home page subtitle) =====
// Types each role one letter at a time, pauses, erases it, then types the next one.
const typedRole = document.getElementById("typed-role");

const roles = [
    "Computer Science Student",
    "Aspiring Software Engineer",
    "Web Developer",
    "Cybersecurity Enthusiast"
];

const typingSpeed = 90;    // milliseconds between letters while typing
const erasingSpeed = 50;   // milliseconds between letters while erasing
const pauseAfterWord = 1500; // how long a full role stays on screen

let roleIndex = 0;   // which role we are on
let letterCount = 0; // how many letters of that role are showing
let isErasing = false;

function typeEffect() {
    const currentRole = roles[roleIndex];

    if (isErasing) {
        letterCount--; // remove one letter
    } else {
        letterCount++; // add one letter
    }

    typedRole.textContent = currentRole.substring(0, letterCount);

    let delay = isErasing ? erasingSpeed : typingSpeed;

    if (!isErasing && letterCount === currentRole.length) {
        // The whole role is typed: wait, then start erasing
        isErasing = true;
        delay = pauseAfterWord;
    } else if (isErasing && letterCount === 0) {
        // The role is fully erased: move on to the next one (back to the first at the end)
        isErasing = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
    }

    setTimeout(typeEffect, delay);
}

// Only run on pages that have the subtitle (the Home page).
// Visitors who turn on "reduce motion" in their system settings just see the first role.
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedRole && !prefersReducedMotion) {
    letterCount = roles[0].length; // the first role is already in the HTML
    isErasing = true;
    setTimeout(typeEffect, pauseAfterWord);
}
