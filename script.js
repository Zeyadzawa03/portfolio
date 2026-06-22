// ===== Intro / Boot Screen =====
(function initIntro() {
    const introScreen = document.getElementById('introScreen');
    const mainContent = document.getElementById('mainContent');
    const introLines = document.getElementById('introLines');
    const matrixCanvas = document.getElementById('matrixCanvas');
    const ctx = matrixCanvas.getContext('2d');

    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
    const W = matrixCanvas.width;
    const H = matrixCanvas.height;

    // ---- Hex grid + radar sweep intro ----
    const hexSize = 30;
    const hexes = [];
    const hexH = hexSize * Math.sqrt(3);
    const cols = Math.ceil(W / (hexSize * 1.5)) + 2;
    const rows = Math.ceil(H / hexH) + 2;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = c * hexSize * 1.5;
            const y = r * hexH + (c % 2 === 1 ? hexH / 2 : 0);
            hexes.push({ x, y, glow: 0 });
        }
    }

    let scanRadius = 0;
    const scanCenterX = W / 2;
    const scanCenterY = H / 2;
    const maxScanRadius = Math.sqrt(W * W + H * H);
    let floatingChars = [];

    for (let i = 0; i < 40; i++) {
        floatingChars.push({
            x: Math.random() * W,
            y: Math.random() * H,
            char: '0123456789ABCDEF'[Math.floor(Math.random() * 16)],
            opacity: 0,
            targetOpacity: Math.random() * 0.3 + 0.05,
            speed: Math.random() * 0.3 + 0.1,
            flickerTimer: Math.random() * 200,
        });
    }

    function drawHex(x, y, size, opacity) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 6;
            const hx = x + size * Math.cos(angle);
            const hy = y + size * Math.sin(angle);
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(0, 212, 255, ' + opacity + ')';
        ctx.lineWidth = 0.6;
        ctx.stroke();
    }

    function drawIntro() {
        ctx.clearRect(0, 0, W, H);

        hexes.forEach(hex => {
            const dx = hex.x - scanCenterX;
            const dy = hex.y - scanCenterY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < scanRadius && dist > scanRadius - 120) {
                hex.glow = Math.min(1, hex.glow + 0.08);
            } else {
                hex.glow *= 0.97;
            }

            drawHex(hex.x, hex.y, hexSize, 0.04 + hex.glow * 0.25);

            if (hex.glow > 0.1) {
                ctx.fillStyle = 'rgba(0, 212, 255, ' + (hex.glow * 0.04) + ')';
                ctx.fill();
            }
        });

        if (scanRadius < maxScanRadius) {
            ctx.beginPath();
            ctx.arc(scanCenterX, scanCenterY, scanRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 212, 255, ' + Math.max(0, 0.3 - scanRadius / maxScanRadius * 0.3) + ')';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(scanCenterX, scanCenterY, Math.max(0, scanRadius - 4), 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 212, 255, ' + Math.max(0, 0.1 - scanRadius / maxScanRadius * 0.1) + ')';
            ctx.lineWidth = 6;
            ctx.stroke();
        }
        scanRadius += 3.5;

        ctx.font = '12px monospace';
        floatingChars.forEach(fc => {
            fc.flickerTimer--;
            if (fc.flickerTimer <= 0) {
                fc.targetOpacity = Math.random() * 0.3 + 0.05;
                fc.char = '0123456789ABCDEF'[Math.floor(Math.random() * 16)];
                fc.flickerTimer = Math.random() * 150 + 50;
            }
            fc.opacity += (fc.targetOpacity - fc.opacity) * 0.05;
            fc.y -= fc.speed;
            if (fc.y < -20) { fc.y = H + 20; fc.x = Math.random() * W; }
            ctx.fillStyle = 'rgba(0, 180, 255, ' + fc.opacity + ')';
            ctx.fillText(fc.char, fc.x, fc.y);
        });

        for (let i = 0; i < 3; i++) {
            const lineY = (Date.now() * 0.03 + i * H / 3) % H;
            ctx.fillStyle = 'rgba(0, 212, 255, 0.015)';
            ctx.fillRect(0, lineY, W, 1);
        }
    }

    const introAnim = setInterval(drawIntro, 30);

    // Terminal lines
    const lines = [
        { type: 'cmd', text: '> initializing security_portfolio.sh', delay: 600 },
        { type: 'result', text: '[OK] Loading kernel modules...', delay: 500 },
        { type: 'result', text: '[OK] Mounting encrypted volumes...', delay: 450 },
        { type: 'cmd', text: '> whoami', delay: 700 },
        { type: 'result', text: 'zeyad_zawahrah // SOC Analyst', delay: 600 },
        { type: 'cmd', text: '> cat /etc/specialization', delay: 700 },
        { type: 'result', text: 'Blue Team | Threat Detection | Incident Response', delay: 600 },
        { type: 'cmd', text: '> nmap -sS --top-ports 100 portfolio.local', delay: 800 },
        { type: 'result', text: '[+] 100 ports scanned — 0 threats detected', delay: 500 },
        { type: 'cmd', text: '> systemctl start portfolio.service', delay: 700 },
        { type: 'warning', text: '[✓] All systems operational. Welcome, Zeyad.', delay: 1200 },
    ];

    let lineIndex = 0;

    function showNextLine() {
        if (lineIndex >= lines.length) {
            setTimeout(() => {
                introScreen.classList.add('fade-out');
                mainContent.classList.add('visible');
                clearInterval(introAnim);
                setTimeout(() => { introScreen.style.display = 'none'; }, 800);
            }, 1000);
            return;
        }

        const line = lines[lineIndex];
        const el = document.createElement('div');
        el.classList.add('intro-line');

        if (line.type === 'cmd') {
            el.innerHTML = '<span class="intro-prompt">root@zeyad:~$</span> <span class="intro-cmd">' + line.text.replace('> ', '') + '</span>';
        } else if (line.type === 'warning') {
            el.innerHTML = '<span class="intro-warning">' + line.text + '</span>';
        } else {
            el.innerHTML = '<span class="intro-result">' + line.text + '</span>';
        }

        introLines.appendChild(el);
        lineIndex++;
        setTimeout(showNextLine, line.delay);
    }

    setTimeout(showNextLine, 800);
})();

// ===== Animated Background — Waves + Aurora + Scanlines =====
(function initBackground() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, time = 0;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Wave parameters — each wave is a flowing sine line
    const waves = [];
    for (let i = 0; i < 10; i++) {
        waves.push({
            y: 0.1 + Math.random() * 0.8,
            amplitude: 25 + Math.random() * 50,
            frequency: 0.002 + Math.random() * 0.004,
            speed: 0.3 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            opacity: 0.06 + Math.random() * 0.07,
            width: 1 + Math.random() * 1.5,
        });
    }

    // Aurora blobs — large soft gradient circles that drift
    const blobs = [];
    for (let i = 0; i < 5; i++) {
        blobs.push({
            x: Math.random() * W,
            y: Math.random() * H,
            radius: 250 + Math.random() * 350,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.2,
            hue: 185 + Math.random() * 25,
            opacity: 0.04 + Math.random() * 0.04,
            pulse: Math.random() * Math.PI * 2,
        });
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        time += 0.008;

        // Draw aurora blobs
        blobs.forEach(b => {
            b.x += b.vx;
            b.y += b.vy;
            b.pulse += 0.005;

            // Bounce off edges softly
            if (b.x < -b.radius) b.x = W + b.radius;
            if (b.x > W + b.radius) b.x = -b.radius;
            if (b.y < -b.radius) b.y = H + b.radius;
            if (b.y > H + b.radius) b.y = -b.radius;

            const currentOpacity = b.opacity + Math.sin(b.pulse) * 0.01;
            const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
            grad.addColorStop(0, 'hsla(' + b.hue + ', 100%, 50%, ' + currentOpacity + ')');
            grad.addColorStop(0.5, 'hsla(' + b.hue + ', 100%, 40%, ' + (currentOpacity * 0.4) + ')');
            grad.addColorStop(1, 'hsla(' + b.hue + ', 100%, 30%, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw flowing wave lines
        waves.forEach(wave => {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(0, 212, 255, ' + wave.opacity + ')';
            ctx.lineWidth = wave.width;

            const baseY = wave.y * H;
            for (let x = 0; x <= W; x += 3) {
                const y = baseY +
                    Math.sin(x * wave.frequency + time * wave.speed + wave.phase) * wave.amplitude +
                    Math.sin(x * wave.frequency * 0.5 + time * wave.speed * 0.7) * wave.amplitude * 0.5;

                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        });

        // Horizontal scan line (slow sweep)
        const scanY = (time * 15) % (H + 100) - 50;
        const scanGrad = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
        scanGrad.addColorStop(0, 'rgba(0, 212, 255, 0)');
        scanGrad.addColorStop(0.5, 'rgba(0, 212, 255, 0.04)');
        scanGrad.addColorStop(1, 'rgba(0, 212, 255, 0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 40, W, 80);

        // Subtle grid overlay
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.018)';
        ctx.lineWidth = 0.5;
        const gridSize = 80;
        for (let x = 0; x < W; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        }
        for (let y = 0; y < H; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(W, y);
            ctx.stroke();
        }

        requestAnimationFrame(draw);
    }

    draw();
})();

// ===== Typing Effect =====
function typeText(elementId, text, speed = 60) {
    return new Promise(resolve => {
        const el = document.getElementById(elementId);
        if (!el) return resolve();
        el.style.opacity = '1';
        let i = 0;
        function type() {
            if (i < text.length) {
                el.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                resolve();
            }
        }
        type();
    });
}

async function startTyping() {
    await new Promise(r => setTimeout(r, 400));
    await typeText('typedName', 'Zeyad Zawahrah', 70);
    await new Promise(r => setTimeout(r, 600));
    await typeText('typedRole', 'Junior SOC Analyst | Blue Team Defender', 50);
}

startTyping();

// ===== Navigation =====
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
});

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

const sections = document.querySelectorAll('.section, .hero');
const navLinkElements = document.querySelectorAll('.nav-link');

function updateActiveNav() {
    const scrollPos = window.scrollY + 200;
    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        if (scrollPos >= top && scrollPos < top + height) {
            navLinkElements.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNav);

// ===== Scroll Reveal =====
function initReveal() {
    const revealElements = document.querySelectorAll(
        '.about-grid, .skill-category, .timeline-item, .project-card, .cert-card, ' +
        '.lab-main, .lab-card, .contact-card, .focus-card, .detail-item'
    );

    revealElements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => observer.observe(el));
}

initReveal();

// ===== Counter Animation =====
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                function count() {
                    current += step;
                    if (current < target) {
                        el.textContent = Math.floor(current);
                        requestAnimationFrame(count);
                    } else {
                        el.textContent = target;
                    }
                }

                count();
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

animateCounters();

// ===== Cyber Photo Particles =====
(function initPhotoParticles() {
    const canvas = document.getElementById('photoParticles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        const frame = canvas.parentElement;
        canvas.width = frame.offsetWidth + 120;
        canvas.height = frame.offsetHeight + 40;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    for (let i = 0; i < 35; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2 + 0.5,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            opacity: Math.random() * 0.6 + 0.2,
            pulse: Math.random() * Math.PI * 2,
        });
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.pulse += 0.02;

            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;

            const currentOpacity = p.opacity * (0.5 + Math.sin(p.pulse) * 0.5);

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 212, 255, ' + currentOpacity + ')';
            ctx.fill();

            particles.forEach(p2 => {
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 80 && dist > 0) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = 'rgba(0, 212, 255, ' + (0.08 * (1 - dist / 80)) + ')';
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            });
        });

        requestAnimationFrame(draw);
    }

    draw();
})();

// ===== Smooth scroll =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ===== CV Terminal Modal =====
(function () {
    var btn = document.getElementById('viewCvBtn');
    var modal = document.getElementById('cvModal');
    var closeBtn = document.getElementById('cvModalClose');
    var body = document.getElementById('cvTermBody');
    if (!btn || !modal) return;

    var lines = [
        { type: 'prompt', text: 'cd ~/documents' },
        { type: 'result', text: '' },
        { type: 'prompt', text: 'cat Zeyad Zawahrah -CV.pdf' },
        { type: 'result', text: '[+] Reading file... 414.1 KB' },
        { type: 'result', text: '[+] Format: PDF Document' },
        { type: 'result', text: '[+] Author: Zeyad Zawahrah' },
        { type: 'result', text: '[+] Subject: Cybersecurity Portfolio' },
        { type: 'success', text: '[✓] File ready. Opening in secure viewer...' },
    ];

    var isAnimating = false;

    function addLine(line) {
        var el = document.createElement('div');
        el.classList.add('cv-line');

        if (line.type === 'prompt') {
            el.innerHTML = '<span class="cv-prompt">zeyad@security:~/documents$</span> <span class="cv-cmd">' + line.text + '</span>';
        } else if (line.type === 'success') {
            el.innerHTML = '<span class="cv-success">' + line.text + '</span>';
        } else {
            el.innerHTML = '<span class="cv-result">' + line.text + '</span>';
        }

        body.appendChild(el);
    }

    function runAnimation() {
        isAnimating = true;
        body.innerHTML = '';
        var i = 0;

        function next() {
            if (i >= lines.length) {
                setTimeout(function () {
                    modal.classList.remove('active');
                    isAnimating = false;
                    setTimeout(function () {
                        window.open('Zeyad Zawahrah -CV.pdf', '_blank');
                    }, 400);
                }, 800);
                return;
            }

            var line = lines[i];
            if (line.text === '' && line.type === 'result') {
                i++;
                setTimeout(next, 200);
                return;
            }

            addLine(line);
            i++;
            var delay = line.type === 'prompt' ? 500 : 350;
            setTimeout(next, delay);
        }

        next();
    }

    btn.addEventListener('click', function () {
        if (isAnimating) return;
        modal.classList.add('active');
        setTimeout(runAnimation, 400);
    });

    closeBtn.addEventListener('click', function () {
        modal.classList.remove('active');
        isAnimating = false;
    });

    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            modal.classList.remove('active');
            isAnimating = false;
        }
    });
})();
