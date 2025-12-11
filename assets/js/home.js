/* ===================== HOME PAGE SPECIFIC SCRIPTS ===================== */

document.addEventListener('DOMContentLoaded', () => {

    // ===================== HERO CANVAS ANIMATION =====================
    const canvas = document.getElementById('heroCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const config = { nodeColor: 'rgba(37, 99, 235, 0.5)', lineColor: 'rgba(37, 99, 235, 0.15)', particleCount: 120, connectDist: 180, speed: 1, interaction: true };
        let mouse = { x: null, y: null, radius: 200 };
        const heroSection = document.querySelector('.hero-section');

        if (heroSection) {
            heroSection.addEventListener('mousemove', (event) => {
                const rect = heroSection.getBoundingClientRect();
                mouse.x = event.clientX - rect.left;
                mouse.y = event.clientY - rect.top;
            });
            heroSection.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

            function resizeCanvas() {
                if (heroSection.offsetWidth > 0) {
                    canvas.width = heroSection.offsetWidth;
                    canvas.height = heroSection.offsetHeight;
                    config.particleCount = window.innerWidth < 768 ? 60 : 120;
                    initParticles();
                }
            }
            window.addEventListener('resize', () => { setTimeout(resizeCanvas, 100); });

            class Particle {
                constructor() {
                    this.x = Math.random() * canvas.width;
                    this.y = Math.random() * canvas.height;
                    this.vx = (Math.random() - 0.5) * config.speed;
                    this.vy = (Math.random() - 0.5) * config.speed;
                    this.size = Math.random() * 2 + 1;
                }
                update() {
                    this.x += this.vx; this.y += this.vy;
                    if (config.interaction && mouse.x != null) {
                        let dx = mouse.x - this.x; let dy = mouse.y - this.y;
                        let distance = Math.sqrt(dx * dx + dy * dy);
                        if (distance < mouse.radius) {
                            const force = (mouse.radius - distance) / mouse.radius;
                            this.x -= (dx / distance) * force * 3;
                            this.y -= (dy / distance) * force * 3;
                        }
                    }
                    if (this.x < 0) this.x = canvas.width; if (this.x > canvas.width) this.x = 0;
                    if (this.y < 0) this.y = canvas.height; if (this.y > canvas.height) this.y = 0;
                }
                draw() {
                    ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fillStyle = config.nodeColor; ctx.fill();
                }
            }

            function initParticles() { particles = []; for (let i = 0; i < config.particleCount; i++) particles.push(new Particle()); }

            function animate() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                for (let a = 0; a < particles.length; a++) {
                    for (let b = a; b < particles.length; b++) {
                        let dx = particles[a].x - particles[b].x;
                        let dy = particles[a].y - particles[b].y;
                        let distance = Math.sqrt(dx * dx + dy * dy);
                        if (distance < config.connectDist) {
                            ctx.strokeStyle = config.lineColor;
                            ctx.lineWidth = 1 - (distance / config.connectDist);
                            ctx.beginPath(); ctx.moveTo(particles[a].x, particles[a].y);
                            ctx.lineTo(particles[b].x, particles[b].y); ctx.stroke();
                        }
                    }
                }
                particles.forEach(p => { p.update(); p.draw(); });
                requestAnimationFrame(animate);
            }
            setTimeout(() => { resizeCanvas(); animate(); }, 100);
        }
    }

    // ===================== SERVICES TABS (FLOATING PILL ANIMATION) =====================
    const tabContainer = document.querySelector('.services-tab-list');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tracker = document.querySelector('.tab-tracker');
    const tabContents = document.querySelectorAll('.service-tab-content');

    // Function 1: Move the Floating Pill
    function moveTracker(btn) {
        if (!btn || !tracker || !tabContainer) return;

        const left = btn.offsetLeft;
        const top = btn.offsetTop;
        const width = btn.offsetWidth;
        const height = btn.offsetHeight;

        tracker.style.width = `${width}px`;
        tracker.style.height = `${height}px`;
        tracker.style.transform = `translate(${left}px, ${top}px)`;
    }

    // Function 2: Switch Content
    function switchContent(targetId) {
        tabContents.forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });

        const targetContent = document.querySelector(targetId);
        if (targetContent) {
            targetContent.style.display = 'flex'; // Ensure Flex layout is restored
            setTimeout(() => {
                targetContent.classList.add('active');
            }, 10);
        }
    }

    // --- FIX: ROBUST INITIALIZATION ---
    function initTabs() {
        const initialActive = document.querySelector('.tab-btn.active');
        if (initialActive) {
            // Disable animation for instant snap
            tracker.style.transition = 'none';
            moveTracker(initialActive);
            tracker.style.opacity = '1';

            const targetId = initialActive.getAttribute('data-target');
            if (targetId) switchContent(targetId);

            // Re-enable animation shortly after
            setTimeout(() => {
                tracker.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            }, 100);
        }
    }

    // Run initialization immediately
    initTabs();

    // Run AGAIN when window fully loads (Fixes the overlapping issue)
    window.addEventListener('load', () => {
        initTabs();
    });

    // Run AGAIN after a short delay (Safety net for slow font loading)
    setTimeout(initTabs, 500);


    // Click Listeners
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const clickedBtn = e.currentTarget;
            const targetId = clickedBtn.getAttribute('data-target');

            tabBtns.forEach(b => b.classList.remove('active'));
            clickedBtn.classList.add('active');

            moveTracker(clickedBtn);
            switchContent(targetId);
        });
    });

    // Resize Handler
    window.addEventListener('resize', () => {
        const activeBtn = document.querySelector('.tab-btn.active');
        if (activeBtn) {
            tracker.style.transition = 'none';
            moveTracker(activeBtn);
            setTimeout(() => {
                tracker.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            }, 50);
        }
    });

    // ===================== OTHER SCRIPTS =====================

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                window.scrollTo({ top: target.offsetTop - 100, behavior: 'smooth' });
            }
        });
    });

    // ===================== SHOW MORE LOGIC (SMOOTH FADE IN/OUT) =====================
    const showMoreBtns = document.querySelectorAll('.show-more-btn');

    if (showMoreBtns.length > 0) {
        showMoreBtns.forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();

                const parent = this.closest('.service-info');
                const shortDesc = parent.querySelector('.service-desc-short');
                const fullDesc = parent.querySelector('.service-desc-full');

                const isExpanding = shortDesc.style.display !== 'none';

                if (isExpanding) {
                    // --- OPENING (Show More) ---

                    // 1. Fade out short text immediately
                    shortDesc.style.opacity = '0';

                    // 2. Wait tiny bit, then hide short & slide down full
                    setTimeout(() => {
                        shortDesc.style.display = 'none';

                        // Prepare full text for animation
                        fullDesc.style.display = 'block';
                        // Force Reflow
                        void fullDesc.offsetWidth;
                        // Trigger Slide Down
                        fullDesc.classList.add('wipe-reveal');
                    }, 200); // Fast fade out

                    this.innerHTML = 'Show Less <i class="fas fa-chevron-up"></i>';

                } else {
                    // --- CLOSING (Show Less) ---

                    // 1. Slide Up Full Text
                    fullDesc.classList.remove('wipe-reveal');

                    // 2. Wait for slide up (500ms), then show Short Text
                    setTimeout(() => {
                        fullDesc.style.display = 'none';

                        // Prepare short text (invisible first)
                        shortDesc.style.display = 'block';
                        shortDesc.style.opacity = '0';

                        // Force Reflow
                        void shortDesc.offsetWidth;

                        // 3. Gently Fade In Short Text
                        shortDesc.style.opacity = '1';
                    }, 500); // Matches CSS transition time (0.5s)

                    this.innerHTML = 'Show More <i class="fas fa-chevron-down"></i>';
                }
            });
        });
    }

    // Solutions Tabs Logic
    const tabButtons = document.querySelectorAll('.tab-nav-item');
    const tabPanes = document.querySelectorAll('.tab-pane-custom');

    tabButtons.forEach(button => {
        button.addEventListener('click', function () {
            const tabId = this.getAttribute('data-tab');

            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));

            this.classList.add('active');

            const activePane = document.getElementById(tabId);
            if (activePane) {
                activePane.classList.add('active');
                const serviceCards = activePane.querySelectorAll('.service-card');
                serviceCards.forEach((card, index) => {
                    if (index === 0) card.classList.add('active');
                    else card.classList.remove('active');
                });
            }
        });
    });

    const allTabPanes = document.querySelectorAll('.tab-pane-custom');
    allTabPanes.forEach(pane => {
        const serviceCards = pane.querySelectorAll('.service-card');
        serviceCards.forEach(card => {
            card.addEventListener('click', function () {
                serviceCards.forEach(c => c.classList.remove('active'));
                this.classList.add('active');
            });
        });
    });
});