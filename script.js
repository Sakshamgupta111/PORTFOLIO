// script.js

// 1. Custom Cursor
const cursorDot = document.querySelector('.cursor-dot');
const cursorGlow = document.querySelector('.cursor-glow-ring');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot follows exactly
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
});

// Animate glow ring behind dot with slight delay
function animateCursor() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    
    cursorGlow.style.left = `${ringX}px`;
    cursorGlow.style.top = `${ringY}px`;
    
    requestAnimationFrame(animateCursor);
}
animateCursor();

// Add hover effect to interactive elements
const interactables = document.querySelectorAll('a, button, input, .project-card, .tab-btn, .cyber-btn');
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorDot.parentElement.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', () => {
        cursorDot.parentElement.classList.remove('cursor-hover');
    });
});

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// 2. Particle Network Background
const canvas = document.getElementById('particle-network');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = (Math.random() - 0.5) * 1;
        this.radius = Math.random() * 2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#0ff';
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const count = window.innerWidth < 768 ? 50 : 100;
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    // Connect particles
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 120) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0, 255, 255, ${1 - distance/120})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
    
    // Connect to mouse
    particles.forEach(p => {
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouseX, mouseY);
            ctx.strokeStyle = `rgba(255, 0, 255, ${1 - distance/150})`; // Pink connection to mouse
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    });
    
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// 3. Scroll Reveal & Skill Bars & CountUp
const revealElements = document.querySelectorAll('.scroll-reveal');
const skillBars = document.querySelectorAll('.skill-bar-fill');
const counters = document.querySelectorAll('.count-up');
let triggeredCounters = false;

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Trigger skill bars if in view
            if (entry.target.id === 'skills') {
                animateSkillBars();
            }
            
            // Trigger counters if hero in view
            if (entry.target.id === 'hero' && !triggeredCounters) {
                animateCounters();
                triggeredCounters = true;
            }
        }
    });
}, { threshold: 0.1 });

// Initial check for elements in viewport
revealElements.forEach(el => {
    observer.observe(el);
    // Force visible if they are top of page
    if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add('visible');
    }
});

function animateSkillBars() {
    const activePane = document.querySelector('.tab-pane.active');
    const bars = activePane.querySelectorAll('.skill-bar-fill');
    bars.forEach(bar => {
        const width = bar.getAttribute('data-width');
        setTimeout(() => {
            bar.style.width = width;
        }, 100);
    });
}

// Reset and trigger skill bars when tab changes
function resetSkillBars() {
    skillBars.forEach(bar => bar.style.width = '0');
}

function animateCounters() {
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.innerText = Math.ceil(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.innerText = target;
            }
        };
        updateCounter();
    });
}

// 4. Tabbed Skill Switcher
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));
        
        // Add active class
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
        
        // Re-animate bars
        resetSkillBars();
        animateSkillBars();
    });
});

// 5. Spotlight effect on Project Cards
const cards = document.querySelectorAll('.spotlight-card');
cards.forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--x', `${x}px`);
        card.style.setProperty('--y', `${y}px`);
    });
});

// 6. Live Terminal Logic
const terminalInput = document.getElementById('terminal-input');
const terminalBody = document.getElementById('terminal-body');

const commands = {
    help: "Available commands:<br>- <span class='term-cmd-highlight'>about</span>: View basic info<br>- <span class='term-cmd-highlight'>skills</span>: List technical skills<br>- <span class='term-cmd-highlight'>projects</span>: List key projects<br>- <span class='term-cmd-highlight'>education</span>: View education details<br>- <span class='term-cmd-highlight'>contact</span>: View contact info<br>- <span class='term-cmd-highlight'>status</span>: View system status<br>- <span class='term-cmd-highlight'>clear</span>: Clear terminal",
    about: "Name: Saksham Gupta<br>Role: Software Engineer & Data Analyst<br>Info: AI enthusiast with a knack for building unique experiences.",
    skills: "Languages: C++, Python, C, Java, CSS<br>Tools: PowerBI, Jupyter, Git, MySQL, Excel<br>Soft: Problem-Solving, Team Player, Management",
    projects: "1. Smart Roof System (IoT, Arduino)<br>2. FIFA Player Analytics Dashboard (Excel, Data Analysis)<br>3. Electric Vehicle Data Analysis (Python, Pandas)",
    education: "B.Tech CSE - Lovely Professional University (CGPA 6.67)<br>Intermediate - Modal Public School (73%)",
    contact: "Email: sakshamgupta248@gmail.com<br>Phone: +91 9835802111<br>LinkedIn: /in/saksham-gupta-270615278",
    status: "SYSTEM: ONLINE<br>MEMORY: OPTIMAL<br>PORTFOLIO TRACE: COMPLETE<br>AWAITING COMM CONNECTIONS...",
    clear: "" // Handled specially
};

terminalInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        const cmd = this.value.trim().toLowerCase();
        
        // Print user command
        const cmdLine = document.createElement('div');
        cmdLine.className = 'term-input-line-history';
        cmdLine.innerHTML = `<span class="prompt">saksham@portfolio:~$</span> ${this.value}`;
        this.parentElement.before(cmdLine);
        
        // Process command
        const responseLine = document.createElement('div');
        responseLine.className = 'term-output';
        
        if (cmd === 'clear') {
            // Remove all previous output elements except the input line
            const nodes = Array.from(terminalBody.children);
            nodes.forEach(node => {
                if (node !== this.parentElement) {
                    node.remove();
                }
            });
        } else if (cmd === '') {
            // Do nothing
        } else if (commands[cmd]) {
            responseLine.innerHTML = commands[cmd];
            this.parentElement.before(responseLine);
        } else {
            responseLine.innerHTML = `bash: ${cmd}: command not found. Type '<span class="term-cmd-highlight">help</span>' for available commands.`;
            this.parentElement.before(responseLine);
        }
        
        // Reset input and scroll
        this.value = '';
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }
});
