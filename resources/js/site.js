// lystré front-end behaviour. Product cards, categories and editorial images
// are rendered server-side by Antlers; this file only adds interaction.
// Every feature checks for its markup first, so pages that don't use it are fine.

const root = document.documentElement;

/* Loader -> page intro */
(() => {
    const start = performance.now();
    const reveal = () => root.classList.add('is-loaded');
    const done = () => setTimeout(reveal, Math.max(0, 900 - (performance.now() - start)));
    if (document.readyState === 'complete') done();
    else window.addEventListener('load', done);
    setTimeout(reveal, 3500); // never block on slow images
})();

/* Match the hero backdrop to the photo's edge tone */
(() => {
    const hero = document.getElementById('heroPhoto');
    if (!hero) return;
    const sample = () => {
        try {
            const c = document.createElement('canvas');
            c.width = 8;
            c.height = 40;
            const x = c.getContext('2d');
            x.drawImage(hero, 0, 0, hero.naturalWidth * 0.04, hero.naturalHeight, 0, 0, 8, 40);
            const d = x.getImageData(0, 0, 8, 40).data;
            let r = 0, g = 0, b = 0, n = 0;
            for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
            hero.closest('.hero-media').style.setProperty('--hero-bg', `rgb(${r / n | 0},${g / n | 0},${b / n | 0})`);
        } catch (e) { /* cross-origin images keep the CSS colour */ }
    };
    if (hero.complete && hero.naturalWidth) sample();
    else hero.addEventListener('load', sample);
})();

/* Sticky header shadow */
(() => {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

/* Scroll reveal */
(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('is-in'));
        return;
    }
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => io.observe(el));
})();

/* Category carousel */
(() => {
    const track = document.getElementById('catTrack');
    const prev = document.getElementById('catPrev');
    const next = document.getElementById('catNext');
    if (!track || !prev || !next || !track.children.length) return;
    const cards = Array.from(track.children);
    let pos = 0;
    const width = () => cards[0].getBoundingClientRect().width;
    const perView = () => Math.max(1, Math.round((track.parentNode.clientWidth + 12) / (width() + 12)));
    const maxPos = () => Math.max(0, cards.length - perView());
    const go = (p) => {
        pos = Math.min(Math.max(p, 0), maxPos());
        track.style.transform = `translateX(${-pos * (width() + 12)}px)`;
        prev.disabled = pos === 0;
        next.disabled = pos === maxPos();
    };
    prev.addEventListener('click', () => go(pos - 1));
    next.addEventListener('click', () => go(pos + 1));
    window.addEventListener('resize', () => go(pos));
    cards.forEach((c) => c.addEventListener('mouseenter', () => {
        cards.forEach((o) => o.classList.toggle('is-active', o === c));
    }));
    go(0);
})();

/* Editorial crossfade */
(() => {
    const slides = document.querySelectorAll('.editorial .slides img');
    if (slides.length < 2) return;
    let i = 0;
    setInterval(() => {
        slides[i].classList.remove('is-on');
        i = (i + 1) % slides.length;
        slides[i].classList.add('is-on');
    }, 4800);
})();

/* Quick add -> bag counter */
(() => {
    const badge = document.querySelector('.bag-count');
    if (!badge) return;
    let count = 0;
    document.addEventListener('click', (e) => {
        const b = e.target.closest('.quick-add');
        if (!b) return;
        count++;
        badge.textContent = count;
        badge.classList.add('is-visible');
        b.textContent = b.dataset.added || b.textContent;
        setTimeout(() => { b.textContent = b.dataset.label || b.textContent; }, 1400);
    });
})();

/* Newsletter */
(() => {
    const form = document.getElementById('signup');
    if (!form) return;
    const msg = document.getElementById('formMsg');
    const input = document.getElementById('email');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        msg.textContent = ok ? form.dataset.success : form.dataset.error;
        msg.classList.add('is-visible');
        if (ok) input.value = '';
    });
})();
