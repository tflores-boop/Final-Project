const fadeElements = document.querySelectorAll('.fade-in');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });
fadeElements.forEach(el => observer.observe(el));

const dotPattern = document.getElementById('dotPattern');
const totalRows = 5;
const dotsPerRow = 26;
for (let r = 0; r < totalRows; r++) {
    const row = document.createElement('div');
    row.className = 'dot-row';
    for (let d = 0; d < dotsPerRow; d++) {
        const dot = document.createElement('div');
        dot.className = 'dot';
        if (r === totalRows - 1 && d >= 17) dot.classList.add('dim');
        dot.style.animationDelay = `${(r * d) * 0.05}s`;
        row.appendChild(dot);
    }
    dotPattern.appendChild(row);
}

let totalSeconds = 5 * 24 * 60 * 60 + 2 * 60 * 60 + 59 * 60 + 49;
const endTime = Date.now() + totalSeconds * 1000;
function updateTimer() {
    totalSeconds = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    const values = {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60
    };
    Object.entries(values).forEach(([id, value]) => {
        const el = document.getElementById(id);
        const next = String(value).padStart(2, '0');
        if (el.textContent !== next) {
            el.textContent = next;
            el.classList.remove('tick');
            void el.offsetWidth;
            el.classList.add('tick');
        }
    });
}
setInterval(updateTimer, 1000);

document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', event => {
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${(event.detail ? event.clientX - rect.left : rect.width / 2) - size / 2}px`;
        ripple.style.top = `${(event.detail ? event.clientY - rect.top : rect.height / 2) - size / 2}px`;
        button.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);

        button.classList.remove('is-clicked');
        void button.offsetWidth;
        button.classList.add('is-clicked');
        setTimeout(() => button.classList.remove('is-clicked'), 450);
    });
});

const modal = document.getElementById('accessModal');
const emailInput = document.getElementById('accessEmail');
const modalMessage = document.getElementById('modalMessage');

function openAccessModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalMessage.textContent = '';
    setTimeout(() => emailInput.focus(), 250);
}
function closeAccessModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
}
document.querySelectorAll('.btn-accent').forEach(button => {
    button.addEventListener('click', openAccessModal);
});
document.getElementById('closeModal').addEventListener('click', closeAccessModal);
modal.addEventListener('click', event => {
    if (event.target === modal) closeAccessModal();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('open')) closeAccessModal();
});

document.getElementById('accessForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!emailInput.checkValidity()) {
        emailInput.reportValidity();
        return;
    }
    modalMessage.textContent = "Thanks! You're on the early-access demo list.";
    emailInput.value = '';
});

document.querySelector('.btn-primary').addEventListener('click', () => {
    const drop = document.querySelector('.drop-card');
    document.getElementById('live-drop').scrollIntoView({ behavior: 'smooth', block: 'center' });
    drop.classList.remove('is-highlighted');
    void drop.offsetWidth;
    drop.classList.add('is-highlighted');
});
document.querySelector('.btn-secondary').addEventListener('click', () => {
    document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelectorAll('.step-card').forEach((step, index) => {
        step.animate([
            { scale: 1 },
            { scale: 1.04, borderColor: '#FF7A45', boxShadow: '0 0 34px rgba(255,122,69,.3)', offset: 0.4 },
            { scale: 1 }
        ], { duration: 700, delay: 500 + index * 350, easing: 'ease-in-out' });
    });
});

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const bar = document.createElement('div');
bar.className = 'scroll-progress';
document.body.prepend(bar);
function updateBar() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}
window.addEventListener('scroll', updateBar, { passive: true });
window.addEventListener('resize', updateBar);
updateBar();

function onSeen(el, fn) {
    new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { obs.disconnect(); fn(); }
    }, { threshold: 0.3 }).observe(el);
}

document.querySelectorAll('.feature-card, .step-card').forEach((card, i) => {
    card.classList.add('reveal');
    onSeen(card, () => {
        card.style.animationDelay = `${(i % 2) * 0.1}s`;
        card.classList.add('in');
    });
});

const status = document.querySelector('.drop-status');
onSeen(document.querySelector('.drop-card'), () => {
    document.querySelector('.progress-fill').classList.add('filled');
    if (calm) return;
    const start = performance.now();
    (function tick(now) {
        const t = Math.min(Math.max((now - start) / 1500, 0), 1);
        status.textContent = `${Math.round(83 * (1 - Math.pow(1 - t, 3)))} of 100 claimed`;
        if (t < 1) requestAnimationFrame(tick);
    })(start);
});

document.querySelectorAll('.drop-card, .feature-card, .step-card').forEach(card => {
    const move = e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        if (!calm && e.pointerType === 'mouse') {
            card.style.setProperty('--rx', `${(0.5 - y / r.height) * 7}deg`);
            card.style.setProperty('--ry', `${(x / r.width - 0.5) * 7}deg`);
        }
        card.classList.add('is-active');
    };
    const leave = () => card.classList.remove('is-active');
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerdown', move);
    card.addEventListener('pointerleave', leave);
    card.addEventListener('pointercancel', leave);
});

document.querySelectorAll('button:not(.modal-close)').forEach(btn => {
    if (!finePointer || calm) return;
    btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) / r.width * 8}px ${(e.clientY - r.top - r.height / 2) / r.height * 6}px`;
    });
    btn.addEventListener('pointerleave', () => btn.style.translate = '');
});

const dots = [...dotPattern.querySelectorAll('.dot')];
const centre = dot => {
    const r = dot.parentElement.getBoundingClientRect();
    return { x: r.left + dot.offsetLeft - dot.parentElement.offsetLeft + dot.offsetWidth / 2,
             y: r.top + r.height / 2 };
};
function resetDots() {
    dots.forEach(d => { d.style.translate = ''; d.style.scale = ''; d.classList.remove('hot'); });
}
dotPattern.addEventListener('pointermove', e => {
    if (calm) return;
    dots.forEach(dot => {
        const c = centre(dot);
        const dx = c.x - e.clientX, dy = c.y - e.clientY;
        const dist = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - dist / 60);
        dot.style.translate = force ? `${dx / dist * force * 10}px ${dy / dist * force * 10}px` : '';
        dot.style.scale = force ? 1 + force * 0.6 : '';
        dot.classList.toggle('hot', force > 0.35 && !dot.classList.contains('dim'));
    });
});
['pointerleave', 'pointerup', 'pointercancel'].forEach(type =>
    dotPattern.addEventListener(type, resetDots));
dotPattern.addEventListener('click', e => {
    if (calm) return;
    dots.forEach(dot => {
        const c = centre(dot);
        dot.animate([{ scale: 1 }, { scale: 1.9 }, { scale: 1 }],
            { duration: 450, delay: Math.hypot(c.x - e.clientX, c.y - e.clientY) * 2.2, easing: 'ease-out' });
    });
});

const middle = el => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

function burst(el, count, spread) {
    if (calm) return;
    const { x, y } = middle(el);
    for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'spark';
        spark.style.left = `${x - 4}px`;
        spark.style.top = `${y - 4}px`;
        spark.style.background = ['#FF7A45', '#C85026', '#FFC2A6', '#FFFFFF'][i % 4];
        document.body.appendChild(spark);
        const angle = i / count * Math.PI * 2;
        const dist = spread * (0.5 + Math.random() * 0.5);
        const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist * 0.7;
        spark.animate([
            { translate: '0 0', scale: 1, opacity: 1 },
            { translate: `${dx}px ${dy}px`, scale: 1, opacity: 1, offset: 0.6 },
            { translate: `${dx}px ${dy + 40}px`, scale: 0, opacity: 0 }
        ], { duration: 800, easing: 'ease-out' }).onfinish = () => spark.remove();
    }
}

document.querySelectorAll('.btn-accent').forEach(btn => btn.addEventListener('click', () => {
    burst(btn, 12, 70);
    if (calm) return;
    const from = middle(btn);
    document.querySelector('.modal-panel').animate([
        { transform: `translate(${from.x - innerWidth / 2}px, ${from.y - innerHeight / 2}px) scale(.1)`, opacity: 0 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    ], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
}));

const joinBtn = document.querySelector('header .btn-primary');
joinBtn.addEventListener('click', () => burst(joinBtn, 26, 150));

const submitBtn = document.querySelector('#accessForm button');
document.getElementById('accessForm').addEventListener('submit', () => {
    burst(submitBtn, 30, 160);
    modalMessage.insertAdjacentHTML('afterbegin',
        '<svg class="success-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" pathLength="1"/><path d="M15 27l7 7 15-16" pathLength="1"/></svg>');
});
emailInput.addEventListener('invalid', () => {
    if (calm) return;
    emailInput.animate(['0', '-9px', '8px', '-5px', '3px', '0'].map(x => ({ translate: x })), { duration: 380 });
});