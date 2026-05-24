document.addEventListener('DOMContentLoaded', () => {

    /* ----------------------------------------------------
       1. GLOBAL UTILITIES & STATE
       ---------------------------------------------------- */
    const isMobile = () => window.innerWidth <= 768;

    /* ----------------------------------------------------
       2. SCROLL & NAVBAR INTERACTIONS
       ---------------------------------------------------- */
    const header = document.getElementById('header');
    const floatingCta = document.getElementById('floating-cta');
    const heroSection = document.getElementById('hero');

    const handleScroll = () => {
        const scrollY = window.scrollY;
        
        // Header scrolled class
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Floating Mobile CTA visibility
        if (heroSection) {
            const heroHeight = heroSection.offsetHeight;
            if (scrollY > heroHeight - 100 && isMobile()) {
                floatingCta.classList.add('show');
            } else {
                floatingCta.classList.remove('show');
            }
        }
    };

    window.addEventListener('scroll', handleScroll);
    // Trigger once on load
    handleScroll();

    /* ----------------------------------------------------
       3. MOBILE NAVIGATION MENU
       ---------------------------------------------------- */
    const menuToggle = document.getElementById('menu-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('open');
            
            // Prevent body scroll when menu is open
            if (navMenu.classList.contains('open')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    /* ----------------------------------------------------
       4. SCROLL REVEAL ANIMATIONS
       ---------------------------------------------------- */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once revealed, we don't need to observe it anymore
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealOnScroll.observe(el));

    /* ----------------------------------------------------
       5. FAQ ACCORDION LOGIC
       ---------------------------------------------------- */
    const faqQuestions = document.querySelectorAll('.faq-question-btn');

    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const faqItem = btn.parentElement;
            const panel = btn.nextElementSibling;
            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            
            // Close other open FAQs
            document.querySelectorAll('.faq-question-btn').forEach(otherBtn => {
                if (otherBtn !== btn && otherBtn.getAttribute('aria-expanded') === 'true') {
                    otherBtn.setAttribute('aria-expanded', 'false');
                    otherBtn.nextElementSibling.style.maxHeight = null;
                }
            });

            // Toggle current FAQ
            if (isExpanded) {
                btn.setAttribute('aria-expanded', 'false');
                panel.style.maxHeight = null;
            } else {
                btn.setAttribute('aria-expanded', 'true');
                panel.style.maxHeight = panel.scrollHeight + 'px';
            }
        });
    });

    /* ----------------------------------------------------
       6. SIMULATOR CLOCK SYNCHRONIZATION
       ---------------------------------------------------- */
    const lockTimeDisplay = document.getElementById('lock-time-display');
    
    const updateMockClock = () => {
        if (!lockTimeDisplay) return;
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        
        // Pad numbers
        hours = hours < 10 ? '0' + hours : hours;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        
        lockTimeDisplay.textContent = `${hours}:${minutes}`;
    };
    
    updateMockClock();
    setInterval(updateMockClock, 30000); // Update every 30 seconds

    /* ----------------------------------------------------
       7. AMBIENT PARTICLES BACKGROUND
       ---------------------------------------------------- */
    const bgCanvas = document.getElementById('bg-particles-canvas');
    if (bgCanvas) {
        const bgCtx = bgCanvas.getContext('2d');
        let bgWidth = bgCanvas.width = window.innerWidth;
        let bgHeight = bgCanvas.height = window.innerHeight;
        
        const particlesArray = [];
        const numberOfParticles = isMobile() ? 30 : 75;

        class Particle {
            constructor() {
                this.x = Math.random() * bgWidth;
                this.y = Math.random() * bgHeight;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = Math.random() * 0.4 - 0.2;
                this.speedY = Math.random() * 0.4 - 0.2;
                this.color = Math.random() > 0.5 ? 'rgba(0, 242, 254, 0.3)' : 'rgba(255, 0, 80, 0.3)';
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Wrap around edges
                if (this.x < 0) this.x = bgWidth;
                if (this.x > bgWidth) this.x = 0;
                if (this.y < 0) this.y = bgHeight;
                if (this.y > bgHeight) this.y = 0;
            }
            draw() {
                bgCtx.beginPath();
                bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                bgCtx.fillStyle = this.color;
                bgCtx.fill();
            }
        }

        const initParticles = () => {
            particlesArray.length = 0;
            for (let i = 0; i < numberOfParticles; i++) {
                particlesArray.push(new Particle());
            }
        };

        const animateParticles = () => {
            bgCtx.clearRect(0, 0, bgWidth, bgHeight);
            
            // Draw gradient background overlays in canvas
            const grad = bgCtx.createRadialGradient(bgWidth/2, bgHeight/2, 10, bgWidth/2, bgHeight/2, bgWidth);
            grad.addColorStop(0, '#0a0a19');
            grad.addColorStop(1, '#050509');
            bgCtx.fillStyle = grad;
            bgCtx.fillRect(0, 0, bgWidth, bgHeight);

            particlesArray.forEach(p => {
                p.update();
                p.draw();
            });

            // Connect close particles with thin lines
            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a + 1; b < particlesArray.length; b++) {
                    const dx = particlesArray[a].x - particlesArray[b].x;
                    const dy = particlesArray[a].y - particlesArray[b].y;
                    const distance = Math.sqrt(dx*dx + dy*dy);

                    if (distance < 120) {
                        bgCtx.beginPath();
                        bgCtx.strokeStyle = `rgba(255, 255, 255, ${0.08 * (1 - distance/120)})`;
                        bgCtx.lineWidth = 0.5;
                        bgCtx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        bgCtx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        bgCtx.stroke();
                    }
                }
            }

            requestAnimationFrame(animateParticles);
        };

        window.addEventListener('resize', () => {
            bgWidth = bgCanvas.width = window.innerWidth;
            bgHeight = bgCanvas.height = window.innerHeight;
            initParticles();
        });

        initParticles();
        animateParticles();
    }

    /* ----------------------------------------------------
       8. HERO INTERACTIVE WALLPAPER SIMULATOR
       ---------------------------------------------------- */
    const simCanvas = document.getElementById('wallpaper-simulator-canvas');
    let currentTheme = 'synthwave';
    
    if (simCanvas) {
        const ctx = simCanvas.getContext('2d');
        let width = simCanvas.width = 270;
        let height = simCanvas.height = 570;
        
        let frame = 0;
        const clickRipples = [];

        // Particles for Matrix and Cosmic styles
        const simParticles = [];
        const initSimParticles = (num) => {
            simParticles.length = 0;
            for (let i = 0; i < num; i++) {
                simParticles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    size: Math.random() * 3 + 1,
                    speed: Math.random() * 2 + 1,
                    opacity: Math.random() * 0.5 + 0.3,
                    angle: Math.random() * Math.PI * 2
                });
            }
        };
        initSimParticles(30);

        // Fluid Sim / Sine Waves parameters
        const wave = {
            y: height / 2,
            length: 0.01,
            amplitude: 40,
            frequency: 0.015
        };

        // Tap explosion ripple class
        class Ripple {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.radius = 0;
                this.maxRadius = 70;
                this.opacity = 1;
                this.color = currentTheme === 'matrix' ? '#00f2fe' : 
                             currentTheme === 'aurora' ? '#00ff87' : 
                             currentTheme === 'sunset' ? '#ff8c00' : '#ff007f';
            }
            update() {
                this.radius += 3.5;
                this.opacity = 1 - (this.radius / this.maxRadius);
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 3;
                ctx.globalAlpha = Math.max(0, this.opacity);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        }

        // Tap interactivity listener
        simCanvas.addEventListener('mousedown', (e) => {
            const rect = simCanvas.getBoundingClientRect();
            // Scale screen coordinates to canvas pixels
            const x = ((e.clientX - rect.left) / rect.width) * width;
            const y = ((e.clientY - rect.top) / rect.height) * height;
            clickRipples.push(new Ripple(x, y));
            
            // Add mini-shake animation to mockup on click
            const mockup = document.querySelector('.phone-mockup-wrapper');
            if (mockup) {
                mockup.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    mockup.style.transform = 'none';
                }, 100);
            }
        });

        // Theme switching handler
        const themeButtons = document.querySelectorAll('.theme-btn');
        themeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                themeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTheme = btn.dataset.theme;
                
                // Update mockup creator tags
                const creatorName = document.querySelector('.creator-name');
                if (creatorName) {
                    if (currentTheme === 'synthwave') creatorName.textContent = '@synthwave_vibes';
                    if (currentTheme === 'matrix') creatorName.textContent = '@cyber_neon';
                    if (currentTheme === 'aurora') creatorName.textContent = '@aurora_glow';
                    if (currentTheme === 'sunset') creatorName.textContent = '@cosmic_dust';
                }
            });
        });

        // Main Render Loop
        const renderSimulator = () => {
            frame++;
            ctx.clearRect(0, 0, width, height);

            if (currentTheme === 'synthwave') {
                // Synthwave Gradient Waves
                const gradient = ctx.createLinearGradient(0, 0, 0, height);
                gradient.addColorStop(0, '#0a0518');
                gradient.addColorStop(0.5, '#2b0057');
                gradient.addColorStop(1, '#ff0050');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, width, height);

                // Grid lines (horizontal retro grid scrolling)
                ctx.strokeStyle = 'rgba(255, 0, 127, 0.25)';
                ctx.lineWidth = 1;
                const gridOffset = (frame * 1.5) % 40;
                
                // Draw perspectives lines
                for (let i = -100; i < width + 100; i += 30) {
                    ctx.beginPath();
                    ctx.moveTo(width / 2, 180);
                    ctx.lineTo(i, height);
                    ctx.stroke();
                }
                
                // Draw horizontal lines
                for (let y = 180; y < height; y += 20) {
                    const gridY = y + (gridOffset * (y - 180)/200);
                    if (gridY < height) {
                        ctx.beginPath();
                        ctx.moveTo(0, gridY);
                        ctx.lineTo(width, gridY);
                        ctx.stroke();
                    }
                }

                // Rising Neon Dust
                ctx.fillStyle = '#ffffff';
                simParticles.forEach(p => {
                    p.y -= p.speed * 0.4;
                    if (p.y < 0) p.y = height;
                    ctx.globalAlpha = p.opacity * 0.6;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI*2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;

            } else if (currentTheme === 'matrix') {
                // Matrix/Cyberpunk Vibe
                ctx.fillStyle = '#020208';
                ctx.fillRect(0, 0, width, height);

                // Rain drops
                ctx.fillStyle = '#00f2fe';
                simParticles.forEach(p => {
                    p.y += p.speed * 2.5;
                    if (p.y > height) {
                        p.y = 0;
                        p.x = Math.random() * width;
                    }
                    ctx.globalAlpha = p.opacity;
                    ctx.fillRect(p.x, p.y, 2, p.size * 5);
                });
                
                // Add some glow binary
                ctx.font = '8px monospace';
                ctx.fillStyle = '#00f2fe';
                for (let i = 0; i < 5; i++) {
                    ctx.globalAlpha = Math.sin(frame * 0.05 + i) * 0.4 + 0.5;
                    ctx.fillText(Math.random() > 0.5 ? '1' : '0', 20 + i*40, 100 + i*60);
                }
                ctx.globalAlpha = 1;

            } else if (currentTheme === 'aurora') {
                // Aurora Wave Style (flowing sines)
                const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
                baseGrad.addColorStop(0, '#01050a');
                baseGrad.addColorStop(1, '#052a21');
                ctx.fillStyle = baseGrad;
                ctx.fillRect(0, 0, width, height);

                // Layer 1 - Cyan waves
                ctx.fillStyle = 'rgba(0, 242, 254, 0.15)';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let i = 0; i < width; i++) {
                    const waveY = height/2 + Math.sin(i * wave.length + frame * wave.frequency) * wave.amplitude * 0.8 + Math.cos(i*0.005 + frame*0.01) * 30;
                    ctx.lineTo(i, waveY);
                }
                ctx.lineTo(width, height);
                ctx.fill();

                // Layer 2 - Green waves
                ctx.fillStyle = 'rgba(0, 255, 135, 0.2)';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let i = 0; i < width; i++) {
                    const waveY = height/2 + Math.cos(i * 0.008 - frame * 0.012) * wave.amplitude * 1.2 + Math.sin(i*0.015 + frame*0.005) * 20;
                    ctx.lineTo(i, waveY);
                }
                ctx.lineTo(width, height);
                ctx.fill();

                // Aurora glowing particles
                ctx.fillStyle = '#00ff87';
                simParticles.forEach(p => {
                    p.x += Math.sin(frame * 0.01 + p.angle) * 0.2;
                    p.y -= p.speed * 0.2;
                    if (p.y < 0) p.y = height;
                    ctx.globalAlpha = p.opacity * 0.8;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI*2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;

            } else if (currentTheme === 'sunset') {
                // Cosmic Sunset (hot radial glow)
                const sunGrad = ctx.createRadialGradient(width/2, height/2, 20, width/2, height/2, height*0.6);
                sunGrad.addColorStop(0, '#ffaa00');
                sunGrad.addColorStop(0.3, '#ff0055');
                sunGrad.addColorStop(0.7, '#2d0047');
                sunGrad.addColorStop(1, '#050212');
                ctx.fillStyle = sunGrad;
                ctx.fillRect(0, 0, width, height);

                // Wave overlay at the bottom
                ctx.fillStyle = 'rgba(255, 140, 0, 0.15)';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let i = 0; i < width; i++) {
                    ctx.lineTo(i, height - 120 + Math.sin(i * 0.02 + frame * 0.02) * 15);
                }
                ctx.lineTo(width, height);
                ctx.fill();

                // Drifting stardust
                ctx.fillStyle = '#ffeedd';
                simParticles.forEach(p => {
                    p.y -= p.speed * 0.3;
                    p.x += Math.cos(frame * 0.02 + p.angle) * 0.3;
                    if (p.y < 0) {
                        p.y = height;
                        p.x = Math.random() * width;
                    }
                    ctx.globalAlpha = p.opacity;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            }

            // Draw and update active tap ripples
            clickRipples.forEach((ripple, index) => {
                ripple.update();
                ripple.draw();
                if (ripple.opacity <= 0) {
                    clickRipples.splice(index, 1);
                }
            });

            requestAnimationFrame(renderSimulator);
        };

        renderSimulator();
    }

    /* ----------------------------------------------------
       9. GALLERY ITEMS SIMULATORS (PREVIEWS GRID)
       ---------------------------------------------------- */
    const galleryItems = document.querySelectorAll('.gallery-card');

    galleryItems.forEach(card => {
        const canvas = card.querySelector('.gallery-item-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width = 230;
        const height = canvas.height = 460;
        const styleType = canvas.dataset.style;
        
        let frame = Math.random() * 500; // random offset so they don't sync
        let isAnimating = false;
        let animationFrameId = null;

        // Static particles
        const particles = [];
        for (let i = 0; i < 20; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 0.8 + 0.3,
                opacity: Math.random() * 0.4 + 0.2
            });
        }

        // Mini renderer function
        const drawFrame = () => {
            frame += 1.2;
            ctx.clearRect(0, 0, width, height);

            if (styleType === 'cyber-neon') {
                // Cyber pink anime gradient
                const grad = ctx.createLinearGradient(0, 0, width, height);
                grad.addColorStop(0, '#100520');
                grad.addColorStop(0.6, '#b026ff');
                grad.addColorStop(1, '#ff0050');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);

                // Diagonal glowing beams
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                ctx.lineWidth = 40;
                ctx.beginPath();
                ctx.moveTo(-100 + Math.sin(frame * 0.015) * 50, 0);
                ctx.lineTo(width + 100 + Math.sin(frame * 0.015) * 50, height);
                ctx.stroke();

            } else if (styleType === 'sunset-grid') {
                // Retro grid theme
                const grad = ctx.createLinearGradient(0, 0, 0, height);
                grad.addColorStop(0, '#050212');
                grad.addColorStop(0.5, '#400a40');
                grad.addColorStop(1, '#ff5500');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);

                ctx.strokeStyle = 'rgba(255, 0, 150, 0.15)';
                ctx.lineWidth = 1;
                const gridOffset = (frame * 0.8) % 30;
                // Draw grid lines
                for (let i = 0; i < width; i += 20) {
                    ctx.beginPath();
                    ctx.moveTo(width/2, 120);
                    ctx.lineTo(i * 1.5 - width*0.25, height);
                    ctx.stroke();
                }
                for (let y = 120; y < height; y += 15) {
                    const curY = y + (gridOffset * (y - 120)/150);
                    if (curY < height) {
                        ctx.beginPath();
                        ctx.moveTo(0, curY);
                        ctx.lineTo(width, curY);
                        ctx.stroke();
                    }
                }

            } else if (styleType === 'purple-dust') {
                // Calm Lo-fi glowing stars
                const grad = ctx.createLinearGradient(0, 0, 0, height);
                grad.addColorStop(0, '#080816');
                grad.addColorStop(0.7, '#24143a');
                grad.addColorStop(1, '#7a22ff');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);

                // Draw dust
                ctx.fillStyle = '#fff';
                particles.forEach(p => {
                    if (isAnimating) {
                        p.y -= p.speed * 0.6;
                        if (p.y < 0) p.y = height;
                    }
                    ctx.globalAlpha = p.opacity * (Math.sin(frame * 0.03 + p.x) * 0.3 + 0.7);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;

            } else if (styleType === 'aurora-borealis') {
                // Wave green style
                const grad = ctx.createLinearGradient(0, 0, 0, height);
                grad.addColorStop(0, '#01050a');
                grad.addColorStop(1, '#00ff87');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);

                ctx.fillStyle = 'rgba(0, 242, 254, 0.2)';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let i = 0; i < width; i++) {
                    const waveY = height/2 + Math.sin(i*0.015 + frame*0.02) * 25 + Math.cos(i*0.005 + frame*0.01) * 15;
                    ctx.lineTo(i, waveY);
                }
                ctx.lineTo(width, height);
                ctx.fill();

            } else if (styleType === 'laser-wave') {
                // Synthwave sunset grid alternative
                const grad = ctx.createLinearGradient(0, 0, 0, height);
                grad.addColorStop(0, '#020005');
                grad.addColorStop(0.5, '#40023a');
                grad.addColorStop(1, '#00f2fe');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);

                // Wave
                ctx.fillStyle = 'rgba(255, 0, 127, 0.15)';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let i = 0; i < width; i++) {
                    ctx.lineTo(i, height - 80 + Math.sin(i * 0.025 + frame * 0.035) * 12);
                }
                ctx.lineTo(width, height);
                ctx.fill();

            } else if (styleType === 'cosmic-pink') {
                // Cosmic nebula/stars
                const grad = ctx.createRadialGradient(width/2, height/2, 10, width/2, height/2, height*0.6);
                grad.addColorStop(0, '#ff007f');
                grad.addColorStop(0.4, '#1b0047');
                grad.addColorStop(1, '#02000c');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);

                // Swirling particles
                ctx.fillStyle = '#fff';
                particles.forEach((p, idx) => {
                    let angle = frame * 0.01 + idx;
                    let radius = 60 + idx*5;
                    let px = width/2 + Math.cos(angle) * radius * 0.8;
                    let py = height/2 + Math.sin(angle) * radius * 0.8;
                    ctx.globalAlpha = p.opacity;
                    ctx.beginPath();
                    ctx.arc(px, py, p.size, 0, Math.PI*2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            }

            if (isAnimating) {
                animationFrameId = requestAnimationFrame(drawFrame);
            }
        };

        // Draw initial static frame
        drawFrame();

        // Hover handlers to start/stop loop
        const startAnim = () => {
            if (!isAnimating) {
                isAnimating = true;
                drawFrame();
            }
        };

        const stopAnim = () => {
            if (isAnimating) {
                isAnimating = false;
                cancelAnimationFrame(animationFrameId);
            }
        };

        // Standard desktop mouse interaction
        card.addEventListener('mouseenter', startAnim);
        card.addEventListener('mouseleave', stopAnim);

        // Touch interactions for mobile screens
        card.addEventListener('touchstart', startAnim, {passive: true});
        card.addEventListener('touchend', () => {
            // Leave it animating for a brief moment then stop
            setTimeout(stopAnim, 1500);
        }, {passive: true});
    });

    /* ----------------------------------------------------
       10. GALLERY FILTER FUNCTIONALITY
       ---------------------------------------------------- */
    const filterButtons = document.querySelectorAll('.gallery-filter-btn');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterValue = btn.dataset.filter;
            
            galleryItems.forEach(card => {
                const category = card.dataset.category;
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    // Re-trigger scroll reveal entry styles immediately
                    card.classList.add('revealed');
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

});
