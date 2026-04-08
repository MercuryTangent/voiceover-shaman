// === THE VOICEOVER SHAMAN — Site JS ===

// --- Particle System (subtle fire/smoke) ---
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 10;
        this.size = Math.random() * 3 + 1;
        this.speedY = -(Math.random() * 0.8 + 0.2);
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.7 + 0.3;
        this.life = Math.random() * 250 + 100;
        this.age = 0;
        // Amber-orange color range
        this.r = 200 + Math.floor(Math.random() * 55);
        this.g = 100 + Math.floor(Math.random() * 80);
        this.b = 20 + Math.floor(Math.random() * 40);
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.age * 0.02) * 0.2;
        this.age++;
        this.opacity = (1 - this.age / this.life) * 0.6;

        if (this.age >= this.life || this.y < -10) {
            this.reset();
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.r}, ${this.g}, ${this.b}, ${this.opacity})`;
        ctx.fill();
    }
}

// Create particles
for (let i = 0; i < 100; i++) {
    const p = new Particle();
    p.y = Math.random() * canvas.height; // Distribute initially
    p.age = Math.random() * 100; // Stagger ages
    particles.push(p);
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}
animateParticles();

// --- Main Reel Player ---
let mainReelPlaying = false;

function toggleMainReel() {
    const audio = document.getElementById('mainReel');
    const btn = document.getElementById('mainPlayBtn');
    const icon = btn.querySelector('.play-icon');

    if (!audio.src || audio.src.endsWith('demo-reel.mp3')) {
        // Check if file exists by trying to load
    }

    if (mainReelPlaying) {
        audio.pause();
        icon.textContent = '▶';
        mainReelPlaying = false;
    } else {
        // Stop any character audio
        stopAllCharacters();
        audio.play().catch(() => {
            // File not found — that's ok, placeholder
            console.log('Demo reel not yet uploaded');
        });
        icon.textContent = '⏸';
        mainReelPlaying = true;
    }
}

// Update progress bar
const mainReel = document.getElementById('mainReel');
if (mainReel) {
    mainReel.addEventListener('timeupdate', () => {
        const progress = (mainReel.currentTime / mainReel.duration) * 100;
        document.getElementById('mainProgress').style.width = progress + '%';

        const current = formatTime(mainReel.currentTime);
        const total = formatTime(mainReel.duration);
        document.querySelector('.reel-duration').textContent = `${current} / ${total}`;
    });

    mainReel.addEventListener('ended', () => {
        document.querySelector('.play-icon').textContent = '▶';
        mainReelPlaying = false;
        document.getElementById('mainProgress').style.width = '0%';
    });
}

// --- Character Audio ---
let currentCharacter = null;

function playCharacter(card) {
    const audio = card.querySelector('audio');

    // If clicking the same card, toggle
    if (currentCharacter === card) {
        if (!audio.paused) {
            audio.pause();
            card.classList.remove('playing');
            card.querySelector('.play-small').textContent = '▶';
            currentCharacter = null;
            return;
        }
    }

    // Stop everything else
    stopAllCharacters();
    if (mainReelPlaying) {
        toggleMainReel();
    }

    // Play this character
    audio.play().catch(() => {
        console.log('Character audio not yet uploaded');
    });
    card.classList.add('playing');
    card.querySelector('.play-small').textContent = '⏸';
    currentCharacter = card;

    // When done
    audio.addEventListener('ended', () => {
        card.classList.remove('playing');
        card.querySelector('.play-small').textContent = '▶';
        currentCharacter = null;
    }, { once: true });
}

function stopAllCharacters() {
    document.querySelectorAll('.character-card').forEach(card => {
        const audio = card.querySelector('audio');
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
        card.classList.remove('playing');
        const playBtn = card.querySelector('.play-small');
        if (playBtn) playBtn.textContent = '▶';
    });
    currentCharacter = null;
}

// --- Utility ---
function formatTime(seconds) {
    if (isNaN(seconds)) return '--:--';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

// --- Smooth scroll for nav ---
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// --- Nav background on scroll ---
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.nav');
    if (window.scrollY > 50) {
        nav.style.background = 'rgba(10, 10, 15, 0.95)';
    } else {
        nav.style.background = 'rgba(10, 10, 15, 0.85)';
    }
});
