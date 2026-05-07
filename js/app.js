// Global Utilities & Config
const formatUGX = (amount) => {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

// --- Animation & Motion Logic ---

// 1. Intersection Observer for scroll animations
const setupScrollAnimations = () => {
    if (document.body.classList.contains('no-animations')) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: unobserve after animating
                // observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.fade-up, .slide-in-left, .slide-in-right').forEach(el => {
        observer.observe(el);
    });
};

// 2. Text Rotator (Hero section)
const setupTextRotator = () => {
    const el = document.getElementById('animated-text');
    if (!el || document.body.classList.contains('no-animations')) return;

    const phrases = ["Expertly Refurbished.", "Ready to Drive.", "Zero Import Worries."];
    let i = 0;

    setInterval(() => {
        el.style.opacity = '0';
        setTimeout(() => {
            i = (i + 1) % phrases.length;
            el.textContent = phrases[i];
            el.style.opacity = '1';
        }, 500); // Wait for fade out
    }, 3000);
};

// 3. Bounce Interval for specific buttons (3 times every 20s)
const setupBounceInterval = () => {
    const btns = document.querySelectorAll('.floating-btn');
    if (!btns.length || document.body.classList.contains('no-animations')) return;

    let count = 0;
    const maxBounces = 3;

    const interval = setInterval(() => {
        if (count >= maxBounces) {
            clearInterval(interval);
            return;
        }
        
        btns.forEach(btn => {
            btn.classList.add('bounce-attention');
            setTimeout(() => btn.classList.remove('bounce-attention'), 600);
        });
        
        count++;
    }, 20000); // 20 seconds
};

// 4. Number Counters
const setupCounters = () => {
    if (document.body.classList.contains('no-animations')) return;

    const counters = document.querySelectorAll('.counter-value');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
};

const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'));
    const duration = 2000; // ms
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            el.textContent = target;
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(current);
        }
    }, stepTime);
};

// 5. Before/After Slider
const setupBeforeAfterSlider = () => {
    const slider = document.getElementById('ba-slider');
    if (!slider) return;

    const afterImg = document.getElementById('ba-after');
    const handle = document.getElementById('ba-handle');
    let isDragging = false;

    const move = (clientX) => {
        const rect = slider.getBoundingClientRect();
        let x = clientX - rect.left;
        
        // Boundaries
        if (x < 0) x = 0;
        if (x > rect.width) x = rect.width;
        
        const percentage = (x / rect.width) * 100;
        afterImg.style.width = percentage + '%';
        handle.style.left = percentage + '%';
    };

    slider.addEventListener('mousedown', (e) => { isDragging = true; move(e.clientX); });
    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('mousemove', (e) => { if (isDragging) move(e.clientX); });

    // Touch support
    slider.addEventListener('touchstart', (e) => { isDragging = true; move(e.touches[0].clientX); }, {passive: true});
    window.addEventListener('touchend', () => isDragging = false);
    window.addEventListener('touchmove', (e) => { if (isDragging) move(e.touches[0].clientX); }, {passive: true});
};

// 6. Testimonial Auto-Scroll
const setupTestimonialScroll = () => {
    const carousel = document.getElementById('testimonial-carousel');
    if (!carousel || document.body.classList.contains('no-animations')) return;

    let scrollAmount = 0;
    const scrollStep = 1;
    const scrollInterval = 30; // ms

    const scroll = () => {
        if(carousel.matches(':hover')) return; // pause on hover
        scrollAmount += scrollStep;
        
        // Reset if reached end
        if (carousel.scrollLeft >= (carousel.scrollWidth - carousel.clientWidth - 1)) {
            carousel.scrollLeft = 0;
        } else {
            carousel.scrollLeft += scrollStep;
        }
    };

    setInterval(scroll, scrollInterval);
};

// 7. Toggle Animations Preference
const setupAnimationToggle = () => {
    const isNoAnim = localStorage.getItem('noAnimations') === 'true';
    if (isNoAnim) {
        document.body.classList.add('no-animations');
    }

    // Export function so HTML buttons can call it
    window.toggleAnimations = () => {
        const current = document.body.classList.contains('no-animations');
        if (current) {
            document.body.classList.remove('no-animations');
            localStorage.setItem('noAnimations', 'false');
            window.location.reload(); // Reload to restart observers
        } else {
            document.body.classList.add('no-animations');
            localStorage.setItem('noAnimations', 'true');
        }
    };
};

// --- General Setup ---
const setupMobileMenu = () => {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }
};

const setupFormSubmission = (formId, successCallback) => {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            successCallback(data, form);
        });
    }
};

// --- Config Loading & Social ---
const loadConfigData = () => {
    if (!window.siteConfig) return;
    const config = window.siteConfig;

    // Load Stats
    const statCounters = document.querySelectorAll('.counter-value[data-config-stat]');
    statCounters.forEach(el => {
        const statKey = el.getAttribute('data-config-stat');
        if (config.stats[statKey]) {
            el.setAttribute('data-target', config.stats[statKey]);
        }
    });

    // Update Social Links
    document.querySelectorAll('.social-link-tiktok').forEach(el => el.href = config.socialLinks.tiktok);
    document.querySelectorAll('.social-link-whatsapp').forEach(el => el.href = config.socialLinks.whatsapp);
    document.querySelectorAll('.social-link-facebook').forEach(el => el.href = config.socialLinks.facebook);
    document.querySelectorAll('.social-link-instagram').forEach(el => el.href = config.socialLinks.instagram);
    document.querySelectorAll('.social-link-youtube').forEach(el => el.href = config.socialLinks.youtube);

    // Update Phone links
    document.querySelectorAll('.phone-link').forEach(el => el.href = `tel:+${config.phone}`);
    document.querySelectorAll('.whatsapp-link').forEach(el => el.href = `https://wa.me/${config.phone}`);
};

// --- Share Buttons ---
const setupShareButtons = () => {
    const shareContainer = document.getElementById('share-buttons');
    if (!shareContainer) return;

    const currentUrl = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title);

    document.querySelectorAll('.share-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const platform = btn.getAttribute('data-platform');
            let shareUrl = '';

            if (platform === 'whatsapp') {
                shareUrl = `https://wa.me/?text=${title}%20${currentUrl}`;
            } else if (platform === 'facebook') {
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`;
            } else if (platform === 'tiktok') {
                // TikTok doesn't have a direct share URL, usually you copy link and open app.
                navigator.clipboard.writeText(window.location.href).then(() => {
                    alert('Link copied! Open TikTok to share.');
                    window.location.href = 'tiktok://'; // Try to open app
                });
                return;
            } else if (platform === 'copy') {
                navigator.clipboard.writeText(window.location.href).then(() => {
                    alert('Link copied to clipboard!');
                });
                return;
            }

            if (shareUrl) {
                window.open(shareUrl, '_blank', 'width=600,height=400');
            }
        });
    });
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupAnimationToggle();
    setupMobileMenu();
    loadConfigData();
    setupShareButtons();
    
    // Defer animations to ensure DOM is ready
    requestAnimationFrame(() => {
        setupScrollAnimations();
        setupTextRotator();
        setupBounceInterval();
        setupCounters();
        setupBeforeAfterSlider();
        setupTestimonialScroll();
    });
});

window.appUtils = {
    formatUGX,
    setupFormSubmission
};
