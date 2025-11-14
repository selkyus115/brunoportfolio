const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

document.addEventListener('DOMContentLoaded', () => {
    initMenu();
    initThemeToggle();
    initForms();
    initAccordion();
});

function initMenu() {
    const menuToggle = $('#menu-toggle');
    const navLinks = $('#nav-links');
    if (!menuToggle || !navLinks) return;
    menuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        menuToggle.classList.toggle('active');
        const icon = menuToggle.querySelector('i');
        icon.className = navLinks.classList.contains('open') ? 'fas fa-xmark' : 'fas fa-bars';
    });
    $$('a[href^="#"]').forEach(link => {
        link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
}

function initThemeToggle() {
    const toggle = $('#mode-toggle');
    if (!toggle) return;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('libre-theme') || (prefersDark ? 'dark' : 'light');
    setTheme(saved);
    toggle.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        setTheme(current);
    });
}

function setTheme(mode) {
    document.documentElement.dataset.theme = mode;
    localStorage.setItem('libre-theme', mode);
    document.body.style.background = mode === 'dark'
        ? document.body.style.background
        : '#f5f6fb';
}

function initForms() {
    const registerForm = $('#register-form');
    const loginForm = $('#login-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const response = $('#register-response');
            response.textContent = '¡Gracias! Revisaremos tus datos y activaremos tu panel en menos de 24hs hábiles.';
            registerForm.reset();
        });
    }
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const response = $('#login-response');
            response.textContent = 'Enviamos un código OTP a tu correo para completar el ingreso seguro.';
            loginForm.reset();
        });
    }
}

function initAccordion() {
    $$('.accordion-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const item = trigger.parentElement;
            item.classList.toggle('open');
        });
    });
}
