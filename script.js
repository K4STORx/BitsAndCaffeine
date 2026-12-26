const CONTACT_EMAIL = 'bitsandcaffeinebuisness@gmail.com';

const card = document.querySelector('.card');
const contact = document.getElementById('contact');
const form = document.getElementById('contact-form');
const status = document.getElementById('status');
const fields = [form.elements.name, form.elements.email, form.elements.message];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion) {
    const video = document.querySelector('.background');
    video.autoplay = false;
    video.pause();
}


// Darken the card outline near the mouse
if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', (e) => {
        const box = card.getBoundingClientRect();
        const x = e.clientX - box.left;
        const y = e.clientY - box.top;

        card.style.setProperty('--x', x + 'px');
        card.style.setProperty('--y', y + 'px');
        card.classList.toggle('hover', x > -120 && y > -120 && x < box.width + 120 && y < box.height + 120);
    });

    document.documentElement.addEventListener('pointerleave', () => card.classList.remove('hover'));
}


// Sky and Alex jump and smile when clicked
const characters = document.querySelectorAll('.character');

characters.forEach((character) => {
    let timer;

    character.addEventListener('click', () => {
        clearTimeout(timer);
        character.classList.remove('happy');
        character.offsetWidth; // restarts the jump if they get clicked again
        character.classList.add('happy');
        timer = setTimeout(() => character.classList.remove('happy'), 1200);
    });

    character.addEventListener('mouseleave', () => character.classList.remove('happy'));
});


// Quick taps are too short for :active to show, so hold the pressed look for a moment
document.querySelectorAll('.button').forEach((button) => {
    let timer;

    function press() {
        clearTimeout(timer);
        button.classList.add('pressed');
        timer = setTimeout(() => button.classList.remove('pressed'), 160);
    }

    button.addEventListener('pointerdown', press);
    button.addEventListener('click', press);
});


// Pixels fly out from wherever you click
document.addEventListener('click', (e) => {
    if (reducedMotion || e.detail === 0) return; // detail is 0 for keyboard clicks

    for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        const pixel = document.createElement('div');

        pixel.className = 'pixel';
        pixel.style.left = e.clientX + 'px';
        pixel.style.top = e.clientY + 'px';
        pixel.style.background = i % 2 ? 'var(--green)' : 'var(--purple)';
        pixel.style.setProperty('--dx', Math.cos(angle) * 28 + 'px');
        pixel.style.setProperty('--dy', Math.sin(angle) * 28 + 'px');
        pixel.addEventListener('animationend', () => pixel.remove());

        // The contact form sits above the whole page, so the pixels have to go inside it
        (contact.open ? contact : document.body).append(pixel);
    }
});


// No Discord server yet
const discord = document.getElementById('discord');

discord.addEventListener('click', () => {
    discord.querySelector('span').textContent = 'Discord coming soon!';
});


// Contact form
document.getElementById('open-contact').addEventListener('click', () => contact.showModal());
document.getElementById('close-contact').addEventListener('click', () => contact.close());

function isEmail(value) {
    const [user, domain, extra] = value.split('@');
    if (!user || !domain || extra !== undefined) return false;
    if (/[\s,;<>()"]/.test(user) || /^\.|\.\.|\.$/.test(user)) return false;
    return /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain);
}

function getError(field) {
    const value = field.value.trim();

    if (field.name === 'name' && !value) return 'Please enter your name.';
    if (field.name === 'message' && !value) return 'Please write a message.';
    if (field.name === 'email') {
        if (!value) return 'Please enter your email.';
        if (!isEmail(value)) return "That email doesn't look right. Try name@example.com.";
    }
    return '';
}

function validate(field) {
    const error = getError(field);
    document.getElementById(field.name + '-error').textContent = error;
    field.classList.toggle('invalid', error !== '');
    field.setAttribute('aria-invalid', error !== '');
    return error === '';
}

fields.forEach((field) => {
    field.addEventListener('input', () => {
        status.textContent = '';
        if (field.classList.contains('invalid')) validate(field);
    });
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';

    const invalid = fields.filter((field) => !validate(field));
    if (invalid.length) {
        invalid[0].focus();
        return;
    }

    const [name, email, message] = fields.map((field) => field.value.trim());

    const button = form.querySelector('.button');
    button.disabled = true;
    status.textContent = 'Sending...';

    try {
        // FormSubmit forwards the message to our inbox
        const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
                name,
                email,
                message,
                _replyto: email,
                _subject: `Website message from ${name}`,
                _template: 'table',
                _honey: form.elements._honey.value
            })
        });
        const data = await response.json();
        if (String(data.success) !== 'true') throw new Error(data.message);

        form.reset();
        status.textContent = 'Message sent. Thanks for reaching out!';
    } catch (err) {
        console.error(err);
        status.textContent = `Could not send. Please email us at ${CONTACT_EMAIL}.`;
    }

    button.disabled = false;
});
