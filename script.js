/* ==========================================================================
   SUDARSHAN DESAI - PORTFOLIO INTERACTIVITY LOGIC
   Features: Particle Engine, Smooth Lerped Cursor, Stats Counters, 
   Scroll Reveal, Nav Highlights, Mouse Spotlights, Back-To-Top Progress.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // ----------------------------------------------------------------------
    // 1. INITIALIZE LUCIDE ICONS
    // ----------------------------------------------------------------------
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    // ----------------------------------------------------------------------
    // 2. LOADING SPLASH LOGIC
    // ----------------------------------------------------------------------
    const loader = document.getElementById("loader");
    const loaderProgress = document.getElementById("loader-progress");
    const loaderStatus = document.querySelector(".loader-status");
    
    const statuses = [
        "Initializing Core System...",
        "Resolving Artificial Intelligence models...",
        "Parsing Full Stack configurations...",
        "Orchestrating Cloud pipelines...",
        "Deploying Interface Layers...",
        "System Ready."
    ];
    
    let progress = 0;
    let statusIndex = 0;
    
    const loadingInterval = setInterval(() => {
        // Increment progress faster at first, then slow down
        const increment = Math.max(1, Math.floor((100 - progress) * 0.15));
        progress += increment;
        
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadingInterval);
            
            // Finish loader
            setTimeout(() => {
                loaderStatus.innerText = "System Ready.";
                setTimeout(() => {
                    loader.classList.add("fade-out");
                    setTimeout(() => {
                        loader.style.display = "none";
                    }, 600);
                }, 400);
            }, 200);
        }
        
        loaderProgress.style.width = `${progress}%`;
        
        // Cycle status labels based on progress intervals
        const targetStatusIndex = Math.min(
            statuses.length - 1,
            Math.floor((progress / 100) * statuses.length)
        );
        if (targetStatusIndex !== statusIndex) {
            statusIndex = targetStatusIndex;
            loaderStatus.innerText = statuses[statusIndex];
        }
    }, 45);

    // ----------------------------------------------------------------------
    // 3. INTERACTIVE PARTICLE CANVAS BACKGROUND
    // ----------------------------------------------------------------------
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");
    
    let particlesArray = [];
    let mouse = {
        x: null,
        y: null,
        radius: 120 // Distance around mouse where connections are drawn
    };
    
    // Set mouse coordinates
    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    window.addEventListener("mouseout", () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    // Resize canvas dynamically
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    }
    window.addEventListener("resize", resizeCanvas);
    
    // Particle Blueprints
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
        
        update() {
            // Check boundary collisions
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }
            
            // Move particle
            this.x += this.directionX;
            this.y += this.directionY;
            
            // Draw particle
            this.draw();
        }
    }
    
    // Create particle array
    function initParticles() {
        particlesArray = [];
        // Scale number of particles based on screen width to optimize performance
        let baseCount = 80;
        if (window.innerWidth < 768) {
            baseCount = 35; // Mobile friendly
        } else if (window.innerWidth < 1200) {
            baseCount = 60;
        }
        
        const colors = [
            "rgba(0, 242, 254, 0.25)", // Electric Blue
            "rgba(127, 0, 255, 0.2)",  // Violet
            "rgba(225, 0, 255, 0.15)"  // Pink Glow
        ];
        
        for (let i = 0; i < baseCount; i++) {
            const size = (Math.random() * 2) + 1;
            const x = Math.random() * (window.innerWidth - size * 2) + size;
            const y = Math.random() * (window.innerHeight - size * 2) + size;
            const directionX = (Math.random() * 0.4) - 0.2;
            const directionY = (Math.random() * 0.4) - 0.2;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }
    
    // Draw lines connecting close particles
    function connectParticles() {
        let opacityValue = 1;
        const maxDist = 110;
        
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                const dist = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                           + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                
                if (dist < maxDist * maxDist) {
                    opacityValue = 1 - (dist / (maxDist * maxDist));
                    ctx.strokeStyle = `rgba(165, 180, 252, ${opacityValue * 0.12})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
            
            // Connect to mouse pointer
            if (mouse.x !== null && mouse.y !== null) {
                const mouseDist = ((particlesArray[a].x - mouse.x) * (particlesArray[a].x - mouse.x))
                                + ((particlesArray[a].y - mouse.y) * (particlesArray[a].y - mouse.y));
                if (mouseDist < mouse.radius * mouse.radius) {
                    opacityValue = 1 - (mouseDist / (mouse.radius * mouse.radius));
                    ctx.strokeStyle = `rgba(0, 242, 254, ${opacityValue * 0.18})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }
    }
    
    // Loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connectParticles();
        requestAnimationFrame(animateParticles);
    }
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
    animateParticles();


    // ----------------------------------------------------------------------
    // 5. FLOATING SPOTLIGHT GLOW ON CARD HOVERS
    // ----------------------------------------------------------------------
    const glowCards = document.querySelectorAll(
        ".skills-category-card, .project-card, .exp-card, .edu-card, .mindset-card, .contact-info-card"
    );
    
    glowCards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
        });
    });

    // ----------------------------------------------------------------------
    // 6. SCROLL REVEAL OBSERVER ENGINE
    // ----------------------------------------------------------------------
    const revealElements = document.querySelectorAll(".scroll-reveal");
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Read inline configurations like data-delay
                const delay = entry.target.getAttribute("data-delay");
                if (delay) {
                    setTimeout(() => {
                        entry.target.classList.add("active");
                    }, delay * 150);
                } else {
                    entry.target.classList.add("active");
                }
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });
    
    revealElements.forEach(el => revealObserver.observe(el));

    // ----------------------------------------------------------------------
    // 7. STATS COUNTER ANIMATION ENGINE
    // ----------------------------------------------------------------------
    const statsSection = document.querySelector(".stats-section");
    const statNumbers = document.querySelectorAll(".stat-number");
    let statsAnimated = false;
    
    function animateCounters() {
        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute("data-target"), 10);
            const duration = 2000; // 2 seconds
            const stepTime = 30; // 30ms interval
            const increment = target / (duration / stepTime);
            
            let current = 0;
            const counterTimer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    counter.innerText = target;
                    clearInterval(counterTimer);
                } else {
                    counter.innerText = Math.floor(current);
                }
            }, stepTime);
        });
    }
    
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statsAnimated) {
                statsAnimated = true;
                animateCounters();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    // ----------------------------------------------------------------------
    // 8. DYNAMIC NAV SCROLL TRACKING & NAV BACKGROUND STATE
    // ----------------------------------------------------------------------
    const header = document.querySelector(".main-header");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section");
    
    window.addEventListener("scroll", () => {
        // Toggle Scrolled Header Style
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
        
        // Active link tracking
        let currentSectionId = "";
        sections.forEach(sec => {
            const top = sec.offsetTop - 120;
            const height = sec.offsetHeight;
            if (window.scrollY >= top && window.scrollY < top + height) {
                currentSectionId = sec.getAttribute("id");
            }
        });
        
        if (currentSectionId) {
            navLinks.forEach(link => {
                link.classList.remove("active");
                if (link.getAttribute("href") === `#${currentSectionId}`) {
                    link.classList.add("active");
                }
            });
        }
    });

    // ----------------------------------------------------------------------
    // 9. MOBILE MENU TOGGLE
    // ----------------------------------------------------------------------
    const mobileToggle = document.querySelector(".mobile-toggle");
    
    mobileToggle.addEventListener("click", () => {
        header.classList.toggle("menu-open");
    });
    
    // Close mobile menu on clicking any navigation link
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            header.classList.remove("menu-open");
        });
    });

    // Close menu when clicking outside of navbar
    document.addEventListener("click", (e) => {
        if (!header.contains(e.target) && header.classList.contains("menu-open")) {
            header.classList.remove("menu-open");
        }
    });

    // ----------------------------------------------------------------------
    // 10. BACK TO TOP BUTTON WITH SCROLL RADIAL PROGRESS
    // ----------------------------------------------------------------------
    const backToTopBtn = document.getElementById("back-to-top");
    const progressCircle = document.querySelector(".progress-ring-circle");
    
    // Radius is 16, Circumference is 2 * PI * r = 100.53
    const circumference = 2 * Math.PI * 16;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;
    
    window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        
        if (docHeight > 0) {
            const scrollPercent = scrollTop / docHeight;
            // Map percentage to strokeDashoffset
            const offset = circumference - (scrollPercent * circumference);
            progressCircle.style.strokeDashoffset = offset;
            
            // Toggle visibility of button
            if (scrollTop > 400) {
                backToTopBtn.classList.add("show");
            } else {
                backToTopBtn.classList.remove("show");
            }
        }
    });
    
    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // ----------------------------------------------------------------------
    // 11. PREMIUM CONTACT FORM HANDLING & INTERACTIVES
    // ----------------------------------------------------------------------
    const contactForm = document.getElementById("contact-form");
    const formSubmitBtn = document.getElementById("form-submit-btn");
    const formFeedback = document.getElementById("form-feedback-message");
    
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            // Set Loading UI state
            formSubmitBtn.disabled = true;
            const originalBtnContent = formSubmitBtn.innerHTML;
            formSubmitBtn.innerHTML = `
                <span>Sending Message...</span>
                <div class="inline-spinner"></div>
            `;
            
            formFeedback.innerText = "";
            formFeedback.className = "form-feedback";
            
            const formData = new FormData(contactForm);
            const actionUrl = contactForm.getAttribute("action");
            
            // If the user has not configured their Formspree ID, run mock visual feedback
            if (!actionUrl || actionUrl.includes("YOUR_FORMSPREE_ID")) {
                setTimeout(() => {
                    formSubmitBtn.disabled = false;
                    formSubmitBtn.innerHTML = originalBtnContent;
                    formFeedback.innerText = "✓ Mock message received! (Please edit index.html to configure your Formspree ID to receive actual emails)";
                    formFeedback.classList.add("success");
                    contactForm.reset();
                    
                    setTimeout(() => {
                        formFeedback.innerText = "";
                        formFeedback.className = "form-feedback";
                    }, 8000);
                }, 1200);
                return;
            }
            
            // Perform actual email post request to Formspree
            fetch(actionUrl, {
                method: "POST",
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                formSubmitBtn.disabled = false;
                formSubmitBtn.innerHTML = originalBtnContent;
                if (response.ok) {
                    formFeedback.innerText = "✓ Message sent successfully! I will get back to you soon.";
                    formFeedback.classList.add("success");
                    contactForm.reset();
                } else {
                    response.json().then(data => {
                        if (Object.prototype.hasOwnProperty.call(data, 'errors')) {
                            formFeedback.innerText = data.errors.map(error => error.message).join(", ");
                        } else {
                            formFeedback.innerText = "Oops! There was a problem submitting your form.";
                        }
                        formFeedback.classList.add("error");
                    });
                }
                
                setTimeout(() => {
                    formFeedback.innerText = "";
                    formFeedback.className = "form-feedback";
                }, 8000);
            })
            .catch(() => {
                formSubmitBtn.disabled = false;
                formSubmitBtn.innerHTML = originalBtnContent;
                formFeedback.innerText = "Oops! There was a network error sending your message.";
                formFeedback.classList.add("error");
                
                setTimeout(() => {
                    formFeedback.innerText = "";
                    formFeedback.className = "form-feedback";
                }, 8000);
            });
        });
    }
});
