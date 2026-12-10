// =====================================================
// 🔀 НАВИГАЦИЯ И UI (мобильное меню + подсветка + стрелка)
// =====================================================

class NavigationManager {
    constructor() {
        this.hamburger = document.querySelector('.hamburger');
        this.navMenu = document.querySelector('#nav-menu > ul');
        this.headerButtons = document.querySelector('.header-buttons');
        this.servicesMenu = document.querySelector('#nav-menu .services-menu');
        this.servicesDropdown = this.servicesMenu?.querySelector('.dropdown');
    }

    init() {
        this.initHamburger();
        this.initServicesDropdown();
        this.initActiveLinks();
        this.initScrollTopButton();
        this.initHeaderScrollEffect();
    }

    initHeaderScrollEffect() {
        const header = document.querySelector('header');
        if (!header) return;
        const update = () => header.classList.toggle('scrolled', window.scrollY > 30);
        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    initHamburger() {
        const { hamburger, navMenu } = this;
        const header=hamburger?.closest('header'),panel=document.getElementById('nav-menu');
        if(!hamburger||!navMenu||!header||!panel)return;
        const mobile=matchMedia('(max-width: 1279px)');
        let previousOverflow='';
        const applyState=(open,restore=false)=>{
            if(open&&!mobile.matches)return;
            const wasOpen=header.classList.contains('dc-menu-open');
            if(open&&!wasOpen)previousOverflow=document.documentElement.style.overflow;
            header.classList.toggle('dc-menu-open',open);
            navMenu.classList.toggle('active',open);
            hamburger.classList.toggle('open',open);
            hamburger.setAttribute('aria-expanded',String(open));
            document.documentElement.classList.toggle('mobile-menu-open',open);
            if(open)document.documentElement.style.overflow='hidden';else if(wasOpen)document.documentElement.style.overflow=previousOverflow;
            if(open&&!wasOpen)panel.querySelector('.dc-nav-link')?.focus();
            if(restore&&wasOpen)hamburger.focus();
        };
        hamburger.addEventListener('click',()=>applyState(!header.classList.contains('dc-menu-open'),true));
        header.addEventListener('click',e=>{if(e.target.closest('#nav-menu a,.btn-login,.btn-signup,.btn-logout,.dc-book'))applyState(false,!!e.target.closest('#nav-menu .btn-login,#nav-menu .btn-signup,#nav-menu .btn-logout'));});
        document.addEventListener('keydown',e=>{
            if(!header.classList.contains('dc-menu-open'))return;
            if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();applyState(false,true);}
            if(e.key==='Tab'){
                const controls=[...header.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
                if(!controls.length)return;
                const first=controls[0],last=controls.at(-1);
                if(e.shiftKey&&(document.activeElement===first||!header.contains(document.activeElement))){e.preventDefault();last.focus();}
                else if(!e.shiftKey&&(document.activeElement===last||!header.contains(document.activeElement))){e.preventDefault();first.focus();}
            }
        });
        mobile.addEventListener('change',()=>{if(!mobile.matches)applyState(false);});
    }

    initActiveLinks() {
        const links = document.querySelectorAll('#nav-menu a[href]');
        if (!links.length) return;
        const currentPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
        links.forEach(a => {
            const href = (a.getAttribute('href') || '').split('/').pop().toLowerCase();
            const active=href === currentPage;
            a.classList.toggle('active', active);
            if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
            if(a.closest('.services-menu')&&active)a.closest('.services-menu').querySelector('.dc-nav-link')?.classList.add('active');
        });
    }

    initServicesDropdown() {
        const { servicesMenu, servicesDropdown } = this;
        if (!servicesMenu || !servicesDropdown) return;
        const toggle = show => window.innerWidth >= 1280 && servicesDropdown.classList.toggle('active', show);
        servicesMenu.addEventListener('mouseenter', () => toggle(true));
        servicesMenu.addEventListener('mouseleave', () => { if (!servicesMenu.contains(document.activeElement)) toggle(false); });
        servicesMenu.addEventListener('focusin', () => toggle(true));
        servicesMenu.addEventListener('focusout', e => { if (!servicesMenu.contains(e.relatedTarget)) toggle(false); });
        servicesMenu.addEventListener('keydown', e => { if (e.key === 'Escape') { toggle(false); servicesMenu.querySelector('a')?.focus(); } });
        document.addEventListener('click', e => {
            if (!servicesMenu.contains(e.target)) servicesDropdown.classList.remove('active');
        });
    }

    initScrollTopButton() {
        const btn = document.createElement('button');
        btn.className = 'scroll-to-top';
        btn.ariaLabel = 'Наверх';
        document.body.appendChild(btn);
        btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
        window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 300), { passive: true });
    }
}

export { NavigationManager };
