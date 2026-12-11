/**
 * Doctors: accessible, one-shot counters and editorial reveal.
 * Values come exclusively from the original profile markup.
 */
(function () {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const running = new Set();

    function animateStats(group) {
        if (group.dataset.counted === '1') return;
        group.dataset.counted = '1';
        if (motion.matches || typeof requestAnimationFrame !== 'function') return;
        const counters = [];
        group.querySelectorAll('.stat-number').forEach(el => {
            const raw = el.textContent.trim();
            const match = raw.match(/^(\d+)(\+?)$/);
            if (!match) return; // Ratings such as 5/5 remain exact and static.
            const target = Number(match[1]);
            if (!Number.isSafeInteger(target) || target <= 0) return;
            const accessible = document.createElement('span');
            accessible.className = 'dc-stat-accessible';
            accessible.textContent = raw;
            const visual = document.createElement('span');
            visual.className = 'dc-stat-animated';
            visual.setAttribute('aria-hidden', 'true');
            visual.textContent = '0' + match[2];
            el.replaceChildren(accessible, visual);
            counters.push({ el, visual, target, suffix: match[2], raw });
        });
        if (!counters.length) return;
        let frame = 0;
        let start = null;
        const finish = () => {
            cancelAnimationFrame(frame);
            counters.forEach(({el, raw}) => { el.textContent = raw; });
            group.classList.remove('dc-stats-counting');
            if (!motion.matches) group.classList.add('dc-stats-complete');
            running.delete(finish);
        };
        running.add(finish);
        group.classList.add('dc-stats-counting');
        function tick(now) {
            if (motion.matches || document.hidden) { finish(); return; }
            if (start === null) start = now;
            const progress = Math.min(1, Math.max(0, (now - start) / 1600));
            const eased = 1 - Math.pow(1 - progress, 3);
            counters.forEach(({visual, target, suffix}) => {
                visual.textContent = String(Math.round(target * eased)) + suffix;
            });
            if (progress < 1) frame = requestAnimationFrame(tick);
            else finish();
        }
        frame = requestAnimationFrame(tick);
    }

    function init() {
        const cards = document.querySelectorAll('.doctor-card');
        if (!cards.length) return;
        const groups = document.querySelectorAll('.doctor-card__stats');
        const skills = document.querySelectorAll('.doctor-card__skills');
        // Observe small elements rather than the tall profile card: mobile
        // layouts may never expose 25% of a whole doctor's profile.
        if (motion.matches || typeof IntersectionObserver !== 'function') {
            cards.forEach(card => card.classList.add('in-view'));
            return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const target = entry.target;
                if (target.classList.contains('doctor-card__stats')) animateStats(target);
                else target.classList.add('dc-skills-revealed');
                target.closest('.doctor-card')?.classList.add('in-view');
                observer.unobserve(target);
            });
        }, { threshold: 0.15 });
        groups.forEach(group => observer.observe(group));
        skills.forEach(section => observer.observe(section));
        const stop = () => {
            if (!motion.matches) return;
            observer.disconnect();
            [...running].forEach(finish => finish());
            cards.forEach(card => card.classList.add('in-view'));
        };
        motion.addEventListener?.('change', stop);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) [...running].forEach(finish => finish());
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else init();
})();
