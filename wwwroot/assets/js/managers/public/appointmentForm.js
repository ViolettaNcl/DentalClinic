import { apiFetch } from '../../services/apiClient.js';
import { showSuccess, showError } from '../../services/ui.js';
import { getLang } from '../../core/i18n.js';
import { getServerSession } from '../../core/sessionBootstrap.js';
import { VERSION } from '../../core/privacyPreferences.js';
import { localizedFeedback } from '../../core/localizedFeedback.js';

const APPOINTMENT_MESSAGE_KEYS = Object.freeze({
    phoneRequired: 'appointmentPhoneRequired',
    success: 'appointmentSuccess',
    submitError: 'appointmentSubmitError'
});

function appointmentMessage(key) {
    return localizedFeedback(APPOINTMENT_MESSAGE_KEYS[key] ?? key, getLang());
}

class AppointmentForm {
    constructor() {
        this.sessionReady = null;
        this.submitting = false;
        this.form = document.querySelector('.contact-form-block form');
        this.useProfilePhoneBtn = document.getElementById('use-profile-phone-btn');

        if (this.form) {
            this.form.addEventListener('submit', e => this.submit(e));
        }

        if (this.form) {
            this.sessionReady = getServerSession().catch(() => undefined);
            void this._setupProfilePhoneHint();
        }
    }

    // Если пациент авторизован и у него в профиле сохранён телефон — показываем
    // кнопку "подставить номер из профиля", чтобы не вводить его вручную каждый раз.
    async _setupProfilePhoneHint() {
        if (!this.useProfilePhoneBtn) return;

        try {
            const session = await this.sessionReady;
            if (session?.role?.toLowerCase() !== 'patient') return;
            const profile = await apiFetch('/auth/profile');
            if (!profile.phone) return;

            this.useProfilePhoneBtn.classList.remove('hidden');
            this.useProfilePhoneBtn.addEventListener('click', () => {
                const phoneInput = document.getElementById('form-phone');
                if (phoneInput) phoneInput.value = profile.phone;
            });
        } catch (err) {
            console.error('Не удалось получить телефон из профиля:', err);
        }
    }

    async submit(e) {
        e.preventDefault();
        if (this.submitting) return;

        if (!this.form.elements.bookingNotice?.checked || !this.form.elements.bookingAdult?.checked) { this.form.reportValidity(); return; }

        const formData = {
            TermsAccepted: this.form.elements.bookingNotice.checked,
            AdultConfirmed: this.form.elements.bookingAdult.checked,
            LegalVersion: VERSION,
            FirstName:
                document.getElementById('form-name')?.value.trim() ||
                sessionStorage.getItem('patientName') ||
                '',
            Phone: document.getElementById('form-phone')?.value.trim(),
            Comment: document.getElementById('form-comment')?.value.trim() || '',
            AppointmentDate: document.getElementById('form-date')?.value
                ? document.getElementById('form-date').value + 'T00:00:00'
                : null
        };

        if (!formData.Phone) {
            showError(appointmentMessage('phoneRequired'));
            return;
        }

        this.submitting = true;
        const submitButton = this.form.querySelector('button[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        try {
            // A new tab can have a valid HttpOnly cookie with empty sessionStorage.
            // Verify role before deciding the post-booking destination; do not
            // guess that a temporarily unavailable session is an anonymous one.
            let session = await this.sessionReady;
            if (session === undefined) session = await getServerSession({ force: true });
            await apiFetch('/appointmentrequest', {
                method: 'POST',
                body: JSON.stringify(formData)
            });

            showSuccess(appointmentMessage('success'));
            this.form.reset();

            if (session?.role?.toLowerCase() === 'patient') {
                window.location.href = '/pages/patient-dashboard.html';
            }
        } catch (err) {
            console.error('Appointment request submission failed:', err);
            // API error text is not guaranteed to be localized and may contain
            // implementation details. Keep the public toast predictable and in the
            // currently selected UI language instead of surfacing raw server text.
            showError(appointmentMessage('submitError'));
        } finally {
            this.submitting = false;
            if (submitButton) submitButton.disabled = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new AppointmentForm());
