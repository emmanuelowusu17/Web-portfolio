// ===== NAVIGATION MENU =====
// Load nav.html into <div id="nav-placeholder">, and WAIT until it has finished loading.
// jQuery's .load() runs the function we give it (setUpMenu) only after the menu
// is on the page, so the links and buttons exist when we look for them.
$("#nav-placeholder").load("nav.html", setUpMenu);

function setUpMenu() {
    highlightCurrentPage();
    setUpThemeToggle();
    setUpMenuAutoClose();
}


// ===== CURRENT PAGE HIGHLIGHT =====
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
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// Decide what the sky should do right now:
//  - light mode: the stars are hidden (see style.css), so stop drawing to save battery
//  - reduce motion: draw still stars
//  - otherwise: animate
function refreshSky() {
    cancelAnimationFrame(animationId); // stop any animation that is already running
    if (document.documentElement.classList.contains("light-mode")) {
        return;
    }
    if (reducedMotionQuery.matches) {
        stopSky();
    } else {
        startSky();
    }
}

setUpCanvas();
refreshSky();

// React if the visitor changes the "reduce motion" setting while the page is open
reducedMotionQuery.addEventListener("change", refreshSky);

// When the window changes size, resize the canvas and spread new stars across it
window.addEventListener("resize", function () {
    setUpCanvas();
    refreshSky();
});


// ===== CLOSE THE PHONE MENU AFTER A CLICK =====
// On small screens the menu opens as a drop-down. Close it when the visitor
// clicks a link, clicks anywhere outside the menu, or presses the Escape key.
function setUpMenuAutoClose() {
    const menu = document.getElementById("nav");        // the part that opens and closes
    const navbar = document.getElementById("site-nav");
    if (!menu || !navbar) {
        return;
    }

    function closeMenu() {
        // "show" is the class Bootstrap adds while the menu is open
        if (menu.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
        }
    }

    // 1. A menu link was clicked
    for (const link of menu.querySelectorAll(".nav-link")) {
        link.addEventListener("click", closeMenu);
    }

    // 2. Somewhere outside the navbar was clicked
    document.addEventListener("click", function (event) {
        if (!navbar.contains(event.target)) {
            closeMenu();
        }
    });

    // 3. The Escape key was pressed
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
}


// ===== DARK / LIGHT MODE TOGGLE =====
// The sun/moon button in the menu switches between the dark space theme and a light theme.
// The choice is saved in localStorage (storage in the visitor's browser), so the site
// remembers it next time. A small script in each page's <head> applies the saved
// theme before the page appears, so it never flashes the wrong colors.
function setUpThemeToggle() {
    const button = document.getElementById("theme-toggle");
    if (!button) {
        return;
    }

    updateThemeButton(button);

    button.addEventListener("click", function () {
        // toggle() adds the class if it is missing, or removes it if it is there,
        // and returns true when the class was added
        const isLight = document.documentElement.classList.toggle("light-mode");
        localStorage.setItem("theme", isLight ? "light" : "dark");
        updateThemeButton(button);
        refreshSky(); // stop the stars in light mode, start them again in dark mode
    });
}

// Show a moon in light mode (click for dark) and a sun in dark mode (click for light)
function updateThemeButton(button) {
    const isLight = document.documentElement.classList.contains("light-mode");
    const icon = button.querySelector("i");
    icon.className = isLight ? "bi bi-moon-stars-fill" : "bi bi-sun-fill";
    button.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    button.setAttribute("title", isLight ? "Switch to dark mode" : "Switch to light mode");
}


// ===== FADE IN ON SCROLL =====
// Cards and section titles start slightly lower and invisible, then fade and slide up
// when they scroll into view. An IntersectionObserver tells us when an element
// becomes visible on the screen.
const revealSelector = ".section-title, .skill-card, .project-card, .about-card, " +
                       ".contact-card, .contact-form-card, .filter-buttons";

// Cards sit inside Bootstrap columns (col-...), so animate the column around the card.
// (Animating the card itself would clash with its own hover movement.)
function getRevealTarget(element) {
    return element.closest('[class*="col-"]') || element;
}

if ("IntersectionObserver" in window && !reducedMotionQuery.matches) {
    const revealObserver = new IntersectionObserver(function (entries) {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                revealObserver.unobserve(entry.target); // only animate once
            }
        }
    }, { threshold: 0.15 }); // start when 15% of the element is visible

    const revealTargets = new Set(); // a Set skips duplicates
    for (const element of document.querySelectorAll(revealSelector)) {
        revealTargets.add(getRevealTarget(element));
    }

    for (const target of revealTargets) {
        target.classList.add("reveal");
        // Skill cards appear one after another, like a wave
        if (target.querySelector(".skill-card")) {
            const position = Array.from(target.parentElement.children).indexOf(target);
            target.style.transitionDelay = (position * 70) + "ms";
        }
        revealObserver.observe(target);
    }
}


// ===== SCROLL PROGRESS BAR + BACK-TO-TOP BUTTON =====
// Both are created here with JavaScript, so they appear on every page.

// A thin blue bar at the top of the screen that fills up as you scroll down
const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
progressBar.setAttribute("aria-hidden", "true"); // decoration only
document.body.prepend(progressBar);

// A round button that takes you back to the top of the page
const backToTopButton = document.createElement("button");
backToTopButton.type = "button";
backToTopButton.className = "back-to-top";
backToTopButton.setAttribute("aria-label", "Back to top");
backToTopButton.setAttribute("title", "Back to top");
backToTopButton.innerHTML = '<i class="bi bi-arrow-up" aria-hidden="true"></i>';
document.body.append(backToTopButton);

backToTopButton.addEventListener("click", function () {
    // Scroll smoothly, unless the visitor prefers less motion
    window.scrollTo({ top: 0, behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
});

function updateScrollEffects() {
    const scrolled = window.scrollY; // how far down the page we are (in pixels)
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Fraction of the page scrolled, from 0 (top) to 1 (bottom)
    const progress = scrollableHeight > 0 ? scrolled / scrollableHeight : 0;
    progressBar.style.transform = "scaleX(" + progress + ")";

    // Show the button only after scrolling down 400 pixels
    backToTopButton.classList.toggle("show", scrolled > 400);
}

window.addEventListener("scroll", updateScrollEffects);
window.addEventListener("resize", updateScrollEffects);
updateScrollEffects();


// ===== COPY EMAIL BUTTON (Contact page) =====
// Copies the email address to the clipboard and shows "Copied!" for 2 seconds.
const copyEmailButton = document.getElementById("copy-email");

if (copyEmailButton) {
    copyEmailButton.addEventListener("click", function () {
        const email = copyEmailButton.dataset.email; // from data-email="..." in the HTML
        const label = copyEmailButton.querySelector(".copy-label");

        navigator.clipboard.writeText(email).then(function () {
            label.textContent = "Copied!";
        }).catch(function () {
            // Some browsers block the clipboard (for example on non-https pages)
            label.textContent = "Copy failed. Please select the address.";
        });

        // Put the original text back after 2 seconds
        setTimeout(function () {
            label.textContent = "Copy email";
        }, 2000);
    });
}


// ===== CONTACT FORM WITH VALIDATION (Contact page) =====
// Checks each field before sending and shows a friendly message under any field
// that needs fixing.
//
// To receive messages straight in your inbox, create a free form at https://formspree.io
// and paste its address here, for example "https://formspree.io/f/abcdwxyz".
// While this is empty, the form opens the visitor's email app with the message filled in.
const FORMSPREE_URL = "";
const MY_EMAIL = "oemmanuel17@outlook.com";

const contactForm = document.getElementById("contact-form");

if (contactForm) {
    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const messageInput = document.getElementById("contact-message");
    const formStatus = document.getElementById("form-status");

    // Show or clear the error message for one field
    function setFieldError(input, message) {
        const errorBox = document.getElementById(input.id + "-error");
        errorBox.textContent = message;
        if (message) {
            input.classList.add("is-invalid");       // Bootstrap's red border
            input.setAttribute("aria-invalid", "true");
        } else {
            input.classList.remove("is-invalid");
            input.removeAttribute("aria-invalid");
        }
    }

    // Check every field; returns true if everything is OK
    function validateForm() {
        const name = nameInput.value.trim();     // trim() removes spaces at the ends
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        // A simple email pattern: something@something.something, with no spaces
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (name === "") {
            setFieldError(nameInput, "Please enter your name.");
        } else if (name.length < 2) {
            setFieldError(nameInput, "Your name should be at least 2 characters.");
        } else {
            setFieldError(nameInput, "");
        }

        if (email === "") {
            setFieldError(emailInput, "Please enter your email address.");
        } else if (!emailPattern.test(email)) {
            setFieldError(emailInput, "Please enter a valid email, like name@example.com.");
        } else {
            setFieldError(emailInput, "");
        }

        if (message === "") {
            setFieldError(messageInput, "Please write a message.");
        } else if (message.length < 10) {
            setFieldError(messageInput, "Your message should be at least 10 characters.");
        } else {
            setFieldError(messageInput, "");
        }

        // Move the keyboard focus to the first field that has a problem
        const firstProblem = contactForm.querySelector(".is-invalid");
        if (firstProblem) {
            firstProblem.focus();
            return false;
        }
        return true;
    }

    function showStatus(message, type) {
        formStatus.textContent = message;
        formStatus.className = "form-status " + type; // "success" or "error" (see style.css)
    }

    // Once a field has an error, re-check it while the visitor types the fix
    for (const input of [nameInput, emailInput, messageInput]) {
        input.addEventListener("input", function () {
            if (input.classList.contains("is-invalid")) {
                validateForm();
            }
        });
    }

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault(); // stop the browser from reloading the page

        if (!validateForm()) {
            showStatus("Please fix the highlighted fields.", "error");
            return;
        }

        if (FORMSPREE_URL === "") {
            // No form service yet: open the visitor's email app with everything filled in
            const subject = "Portfolio message from " + nameInput.value.trim();
            const body = messageInput.value.trim() + "\n\nFrom: " + nameInput.value.trim() +
                         " (" + emailInput.value.trim() + ")";
            window.location.href = "mailto:" + MY_EMAIL +
                "?subject=" + encodeURIComponent(subject) +
                "&body=" + encodeURIComponent(body);
            showStatus("Your email app should open with your message ready to send.", "success");
            return;
        }

        // Send the form to Formspree without leaving the page
        const submitButton = contactForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        showStatus("Sending...", "success");

        fetch(FORMSPREE_URL, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" }
        }).then(function (response) {
            if (response.ok) {
                contactForm.reset();
                showStatus("Thanks! Your message was sent. I'll get back to you soon.", "success");
            } else {
                showStatus("Sorry, something went wrong. Please email me instead.", "error");
            }
        }).catch(function () {
            showStatus("Sorry, the message couldn't be sent. Please check your connection.", "error");
        }).finally(function () {
            submitButton.disabled = false;
        });
    });
}


// ===== PROJECT FILTER BUTTONS (Projects page) =====
// Each project has data-category="..." with one or more categories.
// Clicking a filter button shows only the projects in that category.
const filterButtons = document.querySelectorAll(".filter-btn");

if (filterButtons.length > 0) {
    const projects = document.querySelectorAll("[data-category]");
    const noProjectsMessage = document.getElementById("no-projects");
    const filterStatus = document.getElementById("filter-status");

    for (const button of filterButtons) {
        button.addEventListener("click", function () {
            const filter = button.dataset.filter; // for example "cybersecurity"

            // Highlight the clicked button, and tell screen readers which one is selected
            for (const other of filterButtons) {
                other.classList.remove("active");
                other.setAttribute("aria-pressed", "false");
            }
            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            // Show the matching projects and hide the rest
            let shownCount = 0;
            for (const project of projects) {
                const categories = project.dataset.category.split(" ");
                const matches = filter === "all" || categories.includes(filter);
                project.hidden = !matches;
                if (matches) {
                    shownCount++;
                    project.classList.add("revealed"); // make sure it is not left invisible
                }
            }

            // If nothing matches (for example Python, for now), show a friendly message
            noProjectsMessage.hidden = shownCount > 0;

            // Screen readers announce how many projects are showing
            if (shownCount === 0) {
                filterStatus.textContent = "No projects in this category yet";
            } else if (shownCount === 1) {
                filterStatus.textContent = "Showing 1 project";
            } else {
                filterStatus.textContent = "Showing " + shownCount + " projects";
            }
        });
    }
}
