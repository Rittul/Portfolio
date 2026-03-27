// script.js
// Portfolio Logic & GSAP Animations

document.addEventListener("DOMContentLoaded", () => {
    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    initCustomCursor();
    initScrollProgress();
    initHeroAnimations();
    initScrollReveals();
    initCounters();
    initSmoothBentoHover();
    initHorizontalScroll();
    initTypewriter();
});

// --- Typewriter Effect ---
function initTypewriter() {
    const typewriterElement = document.querySelector('.typewriter-text');
    if (!typewriterElement) return;

    const words = [
        "intelligent models.",
        "scalable web apps.",
        "predictive algorithms.",
        "data-driven solutions."
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40; // Faster delete speed
        } else {
            typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 80;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typeSpeed = 2000; // Pause at the end of typing
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500; // Pause before typing next word
        }

        setTimeout(type, typeSpeed);
    }

    // Start typing after initial fade-in (e.g., 1.5 seconds)
    setTimeout(type, 1500);
}

// --- Custom Cursor ---
function initCustomCursor() {
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    
    // Check if touch device
    if (window.matchMedia("(pointer: coarse)").matches) {
        return; // Don't run custom cursor on mobile/touch
    }

    let posX = 0, posY = 0;
    let mouseX = 0, mouseY = 0;
    let lastSparkleTime = 0;

    // Follower Delay via GSAP
    gsap.to({}, 0.016, {
        repeat: -1,
        onRepeat: function() {
            posX += (mouseX - posX) / 9;
            posY += (mouseY - posY) / 9;
            
            gsap.set(follower, {
                css: { left: posX, top: posY }
            });
            gsap.set(cursor, {
                css: { left: mouseX, top: mouseY }
            });
        }
    });

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Sparkle generation (throttle to 30ms)
        const now = Date.now();
        if (now - lastSparkleTime > 30) {
            createSparkle(mouseX, mouseY);
            lastSparkleTime = now;
        }
    });

    function createSparkle(x, y) {
        const sparkle = document.createElement('div');
        sparkle.classList.add('cursor-sparkle');
        document.body.appendChild(sparkle);

        gsap.set(sparkle, { x: x, y: y });

        const scatterX = (Math.random() - 0.5) * 40;
        const scatterY = (Math.random() - 0.5) * 40;

        gsap.to(sparkle, {
            x: x + scatterX,
            y: y + scatterY,
            opacity: 0,
            scale: 0,
            duration: 0.5 + Math.random() * 0.5,
            ease: "power2.out",
            onComplete: () => sparkle.remove()
        });
    }

    // Cursor hover effects on interactable elements
    const hoverElements = document.querySelectorAll('a, button, .bento-hover, .skill-icon-item, .social-icon');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('cursor-hover');
            follower.style.display = 'none';
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('cursor-hover');
            follower.style.display = 'block';
        });
    });
}

// --- Scroll Progress Bar ---
function initScrollProgress() {
    const progressBar = document.querySelector('.progress-bar-fill');
    
    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

// --- Hero Animations (Text Reveal & Stagger) ---
function initHeroAnimations() {
    const tl = gsap.timeline();

    // NavBar Drop Down
    tl.from(".navbar", {
        y: -100,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
    });

    // Hero content stagger reveal
    tl.from(".reveal-elem", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out"
    }, "-=0.4");
}

// --- Scroll Reveal Animations for Sections ---
function initScrollReveals() {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    revealElements.forEach(el => {
        gsap.from(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out"
        });
    });

    // Animate skill progress bars
    const progressTrack = document.querySelectorAll('.progress-fill');
    progressTrack.forEach(bar => {
        const targetWidth = bar.style.width;
        gsap.fromTo(bar, 
            { width: "0%" }, 
            {
                scrollTrigger: {
                    trigger: bar,
                    start: "top 90%",
                },
                width: targetWidth,
                duration: 1.5,
                ease: "power2.out"
            }
        );
    });
}

// --- Animated Counters in About Section ---
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        
        ScrollTrigger.create({
            trigger: counter,
            start: "top 90%",
            once: true, // Only animate once
            onEnter: () => {
                let startValue = 0;
                let duration = 2000; // 2 seconds
                let stepTime = Math.abs(Math.floor(duration / target));
                
                // If the target is large, optimize steps
                if(target > 100) stepTime = 10;
                
                let timer = setInterval(() => {
                    if (target > 100) {
                       startValue += Math.ceil(target/100); 
                    } else {
                        startValue += 1;
                    }
                    
                    if (startValue >= target) {
                        counter.innerText = target + (target > 50 ? '+' : '');
                        clearInterval(timer);
                    } else {
                        counter.innerText = startValue;
                    }
                }, stepTime);
            }
        });
    });
}

// --- Horizontal Scroll / Parallax for Projects ---
// Note: We used native CSS scroll snap for the horizontal slider. 
// GSAP can enhance it by adding slight parallax or scale to inner elements when swiping.
function initHorizontalScroll() {
    const cards = document.querySelectorAll('.project-card');
    
    cards.forEach(card => {
        const img = card.querySelector('.img-placeholder');
        
        // Slight parallax effect on scroll inside horizontal container
        const container = document.querySelector('.horizontal-scroll-wrapper');
        container.addEventListener('scroll', () => {
            // Can add custom logic, CSS handles the snap smoothly.
        });
    });
}

// --- Bento Grid 3D Tilt Effect on Hover ---
// Optional: Vanilla JS 3D tilt for glass panels
function initSmoothBentoHover() {
    // Only apply on non-touch devices
    if (!window.matchMedia("(pointer: coarse)").matches) {
        const bentoItems = document.querySelectorAll('.bento-item, .project-card, .stat-card');
        
        bentoItems.forEach(item => {
            item.addEventListener('mousemove', e => {
                const rect = item.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((y - centerY) / centerY) * -5; // Max 5 deg
                const rotateY = ((x - centerX) / centerX) * 5;
                
                item.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            });
            
            item.addEventListener('mouseleave', () => {
                item.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            });
        });
    }
}
