// ===== NAVIGATION MENU + CURRENT PAGE HIGHLIGHT =====
// Step 1: Load nav.html into <div id="nav-placeholder">, and WAIT until it has
// finished loading. jQuery's .load() runs the function we give it (highlightCurrentPage)
// only after the menu is on the page, so the links exist when we look for them.
$("#nav-placeholder").load("nav.html", highlightCurrentPage);

function highlightCurrentPage() {
    // Step 2: Look at the web address to see which page the visitor is on.
    // For ".../Web-portfolio/projects.html" the last part is "projects.html".
    // The home page can also be just ".../Web-portfolio/", which ends in "" (empty),
    // so in that case we use "index.html".
    let currentPage = window.location.pathname.split("/").pop();
    if (currentPage === "") {
        currentPage = "index.html";
    }

    const menuLinks = document.querySelectorAll("#site-nav .nav-link");

    for (const link of menuLinks) {
        // Step 3: Turn off the highlight on every menu link
        link.classList.remove("active");
        link.removeAttribute("aria-current");

        // Step 4: Turn the highlight on for the link that points to this page
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            // Step 5: Tell screen readers "this is the current page"
            link.setAttribute("aria-current", "page");
        }
    }
}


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


// ===== STARRY SKY (every page) =====
// A <canvas> is a drawing board. We put one behind the whole page and draw:
//   1. hundreds of tiny stars that slowly drift and twinkle
//   2. a shooting star that streaks across the sky every few seconds
// The galaxy image itself drifts with a CSS animation (see "PAGE BACKGROUND" in style.css).

// Create the canvas with JavaScript, so no HTML page needs to change
const canvas = document.createElement("canvas");
canvas.id = "star-canvas";
canvas.setAttribute("aria-hidden", "true"); // decoration only: screen readers skip it
document.body.prepend(canvas);

const ctx = canvas.getContext("2d"); // the "pen" we draw with

let stars = [];
let shootingStars = [];
let timeUntilNextShootingStar = 2000; // milliseconds
let lastFrameTime = 0;
let animationId = null;

// Returns a random number between min and max
function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

// Make the canvas fill the window and create a fresh set of stars
function setUpCanvas() {
    // devicePixelRatio keeps the stars sharp on high-resolution screens
    const ratio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    // More stars on bigger screens, but never more than 400
    const starCount = Math.min(400, Math.floor((window.innerWidth * window.innerHeight) / 3500));

    stars = [];
    for (let i = 0; i < starCount; i++) {
        stars.push({
            x: randomBetween(0, window.innerWidth),
            y: randomBetween(0, window.innerHeight),
            radius: randomBetween(0.3, 1.4),
            speedX: randomBetween(-6, -2),     // pixels per second (slowly to the left)
            speedY: randomBetween(-1.5, 1.5),  // a little up or down
            twinklePhase: randomBetween(0, Math.PI * 2), // where in its twinkle it starts
            twinkleSpeed: randomBetween(0.5, 2)          // how fast it twinkles
        });
    }
}

// Add a new shooting star near the top of the screen, heading down and to the left
function addShootingStar() {
    const angle = randomBetween(0.45, 0.75); // radians: about 25 to 43 degrees below horizontal
    const speed = randomBetween(700, 1000);  // pixels per second

    shootingStars.push({
        x: randomBetween(window.innerWidth * 0.3, window.innerWidth),
        y: randomBetween(0, window.innerHeight * 0.4),
        speedX: -Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        length: randomBetween(80, 160), // length of the glowing tail
        life: 1                         // 1 = fully bright, 0 = gone
    });
}

function drawStars(seconds) {
    for (const star of stars) {
        // Math.sin goes up and down between -1 and 1, which makes a smooth twinkle
        const brightness = 0.55 + 0.45 * Math.sin(star.twinklePhase + seconds * star.twinkleSpeed);
        ctx.fillStyle = "rgba(255, 255, 255, " + brightness + ")";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawShootingStars() {
    for (const s of shootingStars) {
        // The tail goes back the way the star came from
        const speed = Math.hypot(s.speedX, s.speedY);
        const tailX = s.x - (s.speedX / speed) * s.length;
        const tailY = s.y - (s.speedY / speed) * s.length;

        // Bright at the head, fading to clear at the end of the tail
        const gradient = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        gradient.addColorStop(0, "rgba(255, 255, 255, " + s.life + ")");
        gradient.addColorStop(1, "rgba(0, 191, 255, 0)");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
    }
}

// Runs about 60 times per second: move everything a little, then redraw
function animateSky(time) {
    // How many seconds passed since the last frame (capped, in case the tab was hidden)
    const elapsed = Math.min((time - lastFrameTime) / 1000, 0.1);
    lastFrameTime = time;
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Move the stars, and wrap them to the other side when they leave the screen
    for (const star of stars) {
        star.x += star.speedX * elapsed;
        star.y += star.speedY * elapsed;
        if (star.x < 0) star.x = width;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;
    }

    // Move and fade the shooting stars, then remove the ones that are gone
    for (const s of shootingStars) {
        s.x += s.speedX * elapsed;
        s.y += s.speedY * elapsed;
        s.life -= elapsed * 0.9;
    }
    shootingStars = shootingStars.filter(function (s) {
        return s.life > 0;
    });

    // Every 3 to 7 seconds, launch a new shooting star
    timeUntilNextShootingStar -= elapsed * 1000;
    if (timeUntilNextShootingStar <= 0) {
        addShootingStar();
        timeUntilNextShootingStar = randomBetween(3000, 7000);
    }

    ctx.clearRect(0, 0, width, height); // erase the last frame
    drawStars(time / 1000);
    drawShootingStars();

    animationId = requestAnimationFrame(animateSky);
}

function startSky() {
    lastFrameTime = performance.now();
    animationId = requestAnimationFrame(animateSky);
}

function stopSky() {
    cancelAnimationFrame(animationId);
    shootingStars = [];
    // Draw the stars once, standing still
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    drawStars(0);
}

// Accessibility: if "reduce motion" is on, show still stars instead of moving ones.
// The listener also reacts if the visitor changes the setting while the page is open.
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

setUpCanvas();
if (reducedMotionQuery.matches) {
    stopSky();
} else {
    startSky();
}

reducedMotionQuery.addEventListener("change", function () {
    if (reducedMotionQuery.matches) {
        stopSky();
    } else {
        startSky();
    }
});

// When the window changes size, resize the canvas and spread new stars across it
window.addEventListener("resize", function () {
    setUpCanvas();
    if (reducedMotionQuery.matches) {
        stopSky();
    }
});
