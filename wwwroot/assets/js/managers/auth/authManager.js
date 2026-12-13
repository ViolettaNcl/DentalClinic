import { VERSION } from '../../core/privacyPreferences.js';
import { apiFetch } from '../../services/apiClient.js';
import { showSuccess, showError, showConfirm, queueToast } from '../../services/ui.js';
import { t, onLanguageChange, getLang } from '../../core/i18n.js';
import { isStrongPassword, passwordRequirementsMessage, PASSWORD_MIN_LENGTH } from '../../core/passwordPolicy.js';
import { terminateCookieSession } from '../../core/sessionTermination.js';
import { getServerSession, clearSessionMetadata } from '../../core/sessionBootstrap.js';
import { shouldTryAdminFallback } from './authLoginPolicy.js';

class AuthManager {
    constructor() {
        this.modals = {};
    }

    async init() {
        this.modals.login = document.getElementById('login-modal');
        this.modals.signup = document.getElementById('signup-modal');

        if (!this.modals.login || !this.modals.signup) {
            console.warn('Модальные окна авторизации не найдены на странице');
            return;
        }

        sessionStorage.removeItem('authToken');
        this.setupEvents();
        this._configureSignupPasswordInput();

        // Show what we already know immediately, then refresh from the server in
        // the background. Awaiting the session here used to block the burger menu,
        // language switcher and chat for up to 25 s on a slow database.
        this.updateHeader();
        this.sessionReady = getServerSession({ force: true })
            .then(session => { this.updateHeader(); return session; })
            .catch(err => {
                // A temporary network/server problem must not be treated as a logout.
                console.warn('Не удалось проверить серверную сессию:', err?.message || err);
                return null;
            });

        onLanguageChange(() => {
            this.updateHeader();
            this._configureSignupPasswordInput();
        });
    }

    _configureSignupPasswordInput() {
        const password = this.modals.signup?.querySelector('[data-auth-password]');
        if (!password) return;

        password.minLength = PASSWORD_MIN_LENGTH;
        password.autocomplete = 'new-password';
        password.title = passwordRequirementsMessage(getLang());
    }

    setupEvents() {
        const modalBtns = [
            ['.btn-login', 'login'],
            ['.btn-signup', 'signup'],
            ['.link-to-login', 'login'],
            ['.link-to-signup', 'signup']
        ];

        // Delegated: the header buttons can be re-rendered (login <-> logout state),
        // so per-element listeners would be lost.
        document.addEventListener('click', e => {
            for (const [selector, key] of modalBtns) {
                if (e.target.closest(selector)) {
                    e.preventDefault();
                    this.showModal(this.modals[key]);
                    return;
                }
            }
        });

        document.querySelectorAll('.close').forEach(btn =>
            btn.addEventListener('click', () => this.closeAll())
        );

        document.addEventListener('click', e => {
            if (Object.values(this.modals).includes(e.target)) this.closeAll();
            if (e.target.closest('.btn-logout')) this.logout();
        });

        document.addEventListener('keydown', e => {
            const modal = Object.values(this.modals).find(m => m?.style.display === 'block');
            if (!modal) return;
            if (e.key === 'Escape') { e.preventDefault(); this.closeAll(); }
            if (e.key === 'Tab') {
                const controls = [...modal.querySelectorAll('button,a[href],input,select,textarea')].filter(n => !n.disabled && n.getClientRects().length);
                const first = controls[0], last = controls.at(-1);
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
            }
        });
        Object.values(this.modals).forEach(modal => {
            modal.querySelector('.dc-auth-password-toggle')?.addEventListener('click', event => {
                const button = event.currentTarget;
                const password = modal.querySelector('[data-auth-password]');
                if (!password) return;
                const reveal = password.type === 'password';
                password.type = reveal ? 'text' : 'password';
                button.setAttribute('aria-pressed', String(reveal));
                const key = reveal ? 'auth_hide_password' : 'auth_show_password';
                button.dataset.i18nAriaLabel = key;
                button.setAttribute('aria-label', t(key, reveal ? 'Hide password' : 'Show password'));
            });
        });
        this._syncViewport = () => {
            const viewport = window.visualViewport;
            if (!viewport) return;
            for (const modal of Object.values(this.modals)) {
                if (modal.style.display !== 'block') continue;
                modal.style.setProperty('--dc-auth-vv-height', viewport.height + 'px');
                modal.style.setProperty('--dc-auth-vv-top', viewport.offsetTop + 'px');
            }
        };
        window.visualViewport?.addEventListener('resize', this._syncViewport);
        window.visualViewport?.addEventListener('scroll', this._syncViewport);
        Object.entries(this.modals).forEach(([key, modal]) => {
            modal?.querySelector('form')?.addEventListener('submit', e => this.submitForm(e, key));
        });
    }

    async submitForm(e, type) {
        e.preventDefault();
        const inputs = Array.from(e.target.querySelectorAll('input:not([type=checkbox])'));

        if (!inputs.every(i => i.value.trim())) {
            showError(t('auth_fill_all_fields', 'Заполните все поля!'));
            return;
        }

        const data = type === 'signup'
            ? {
                firstName: inputs[0].value.trim(),
                email: inputs[1].value.trim(),
                password: inputs[2].value.trim(),
                termsAccepted: e.target.elements.termsAccepted?.checked === true,
                adultConfirmed: e.target.elements.adultConfirmed?.checked === true,
                legalVersion: VERSION
            }
            : {
                email: inputs[0].value.trim(),
                password: inputs[1].value.trim()
            };

        if (type === 'signup' && (!data.termsAccepted || !data.adultConfirmed)) { e.target.reportValidity(); return; }

        // Login remains intentionally backward-compatible with accounts created
        // before the stronger policy. Only new credentials are held to the current
        // server-side PasswordPolicy.
        if (type === 'signup' && !isStrongPassword(data.password)) {
            showError(passwordRequirementsMessage(getLang()));
            return;
        }

        try {
            let res;
            if (type === 'signup') {
                res = await apiFetch('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify(data)
                });
            } else {
                try {
                    res = await apiFetch('/auth/login', {
                        method: 'POST',
                        body: JSON.stringify(data)
                    });
                } catch (patientErr) {
                    if (!shouldTryAdminFallback(patientErr)) throw patientErr;

                    res = await apiFetch('/auth/admin/login', {
                        method: 'POST',
                        body: JSON.stringify(data)
                    });
                }
            }

            if (res.id) {
                sessionStorage.setItem('patientId', res.id);
                sessionStorage.setItem('patientName', res.name);
                sessionStorage.setItem('patientEmail', res.email);
                sessionStorage.setItem('userRole', res.role);
                sessionStorage.removeItem('authToken');

                e.target.reset();
                this.closeAll();

                const isAdmin = res.role?.toLowerCase() === 'admin';
                const displayName = isAdmin ? t('auth_role_admin', 'Администратор') : res.name;
                const isNewAccount = type === 'signup';

                const celebrateMessage = isNewAccount
                    ? t('auth_signup_success', 'Регистрация прошла успешно{name}!').replace('{name}', displayName ? ', ' + displayName : '')
                    : t('auth_login_success', 'Рады видеть вас снова{name}!').replace('{name}', displayName ? ', ' + displayName : '');

                queueToast(celebrateMessage, 'success', {
                    celebrate: true,
                    icon: isNewAccount ? '🎉' : '👋',
                    title: isNewAccount ? t('auth_welcome_title', 'Добро пожаловать!') : t('auth_welcome_back_title', 'С возвращением!')
                });

                window.location.href = isAdmin
                    ? '/pages/admin-dashboard.html'
                    : '/pages/patient-dashboard.html';
            }
        } catch (err) {
            showError(err.message || t('auth_error_generic', 'Ошибка авторизации'));
        }
    }

    showModal(modal) {
        const previous = document.activeElement;
        const switching = Object.values(this.modals).some(item => item.style.display === 'block');
        this.closeAll(false);
        if (!modal) return;
        if (!switching) this._previousFocus = previous;
        modal.style.display = 'block';
        document.documentElement.classList.add('dc-auth-open');
        this._syncViewport?.();
        modal.querySelector('.dc-auth-body')?.scrollTo(0, 0);
        const focusTarget = window.matchMedia('(pointer: coarse)').matches
            ? modal.querySelector('.close') : modal.querySelector('input');
        focusTarget?.focus({ preventScroll: true });
    }

    closeAll(restoreFocus = true) {
        const wasOpen = Object.values(this.modals).some(modal => modal?.style.display === 'block');
        Object.values(this.modals).forEach(modal => {
            if (!modal) return;
            modal.style.display = 'none';
            modal.style.removeProperty('--dc-auth-vv-height');
            modal.style.removeProperty('--dc-auth-vv-top');
            const password = modal.querySelector('[data-auth-password]');
            const toggle = modal.querySelector('.dc-auth-password-toggle');
            if (password) password.type = 'password';
            if (toggle) {
                toggle.setAttribute('aria-pressed', 'false');
                toggle.dataset.i18nAriaLabel = 'auth_show_password';
                toggle.setAttribute('aria-label', t('auth_show_password', 'Show password'));
            }
        });
        document.documentElement.classList.remove('dc-auth-open');
        if (wasOpen && restoreFocus) this._previousFocus?.focus({ preventScroll: true });
    }

    updateHeader() {
        const name = sessionStorage.getItem('patientName');
        const role = sessionStorage.getItem('userRole')?.toLowerCase();
        const cabinet = document.getElementById('cabinet-link');
        const headerBtns = document.getElementById('header-buttons');

        if (!cabinet || !headerBtns) return;
        const mobile=document.getElementById('dc-mobile-auth');
        const cabinetAnchor=cabinet.querySelector('a');
        if(this._guestHeaderHtml===undefined){this._guestHeaderHtml=headerBtns.innerHTML;this._guestMobileHtml=mobile?.innerHTML;}
        const target=role==='admin'?'/pages/admin-dashboard.html':'/pages/patient-dashboard.html';
        if(name){
            if(cabinetAnchor)cabinetAnchor.href=target;
            cabinet.style.display='block';
            const account=document.createElement('a');account.className='dc-outline dc-account';account.href=target;account.textContent=t('nav_cabinet','Личный кабинет');
            const logout=document.createElement('button');logout.type='button';logout.className='btn-logout dc-outline';logout.textContent=t('auth_logout_btn','Выход');
            headerBtns.replaceChildren(account,logout);
            if(mobile)mobile.replaceChildren(logout.cloneNode(true));
        }else{
            cabinet.style.display='none';
            if(headerBtns.querySelector('.btn-logout'))headerBtns.innerHTML=this._guestHeaderHtml;
            if(mobile&&mobile.querySelector('.btn-logout'))mobile.innerHTML=this._guestMobileHtml;
            for(const button of document.querySelectorAll('.dc-premium-header [data-i18n]')){
                const key=button.dataset.i18n;if(key==='btn_login'||key==='btn_signup')button.textContent=t(key,button.textContent);
            }
        }
    }

    async logout() {
        const ok = await showConfirm(t('auth_logout_confirm_text', 'Вы уверены, что хотите выйти из личного кабинета?'), {
            title: t('auth_logout_confirm_title', 'Выход из аккаунта'),
            confirmText: t('auth_logout_confirm_yes', 'Да, выйти'),
            cancelText: t('auth_logout_confirm_stay', 'Остаться'),
            danger: true,
            icon: '🚪'
        });
        if (!ok) return;

        try {
            await terminateCookieSession({
                requestLogout: () => apiFetch('/auth/logout', { method: 'POST' }),
                clearSession: () => clearSessionMetadata(),
                redirect: url => window.location.replace(url)
            });
        } catch (err) {
            console.error('Patient logout failed:', err?.message || err);
            showError(t('auth_error_generic', 'Не удалось завершить сеанс. Проверьте соединение и попробуйте ещё раз.'));
        }
    }
}

export { AuthManager };
