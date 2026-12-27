/* Legacy Three Towing And Recovery — inquiry form
   Single POST to the site's own Vision inbox. No automatic retries.
   Success is shown only when the server answers with JSON containing "ok": true.
   Everything the visitor typed is kept on every outcome. */

(function () {
  'use strict';

  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }

  var form = document.getElementById('quote-form');
  if (!form) { return; }

  var statusEl = document.getElementById('form-status');
  var submitBtn = document.getElementById('quote-submit');
  var nameEl = document.getElementById('f-name');
  var phoneEl = document.getElementById('f-phone');
  var emailEl = document.getElementById('f-email');
  var messageEl = document.getElementById('f-message');
  var sending = false;

  function setStatus(text, kind) {
    statusEl.className = 'form-status' + (kind ? ' is-' + kind : '');
    statusEl.textContent = text;
  }

  function markInvalid(el, invalid) {
    if (!el) { return; }
    if (invalid) { el.setAttribute('aria-invalid', 'true'); }
    else { el.removeAttribute('aria-invalid'); }
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(value);
  }

  function validPhone(value) {
    var digits = value.replace(/[^0-9]/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) { return; }

    var name = nameEl.value.trim();
    var phone = phoneEl.value.trim();
    var email = emailEl.value.trim();
    var message = messageEl.value.trim();

    markInvalid(nameEl, false);
    markInvalid(phoneEl, false);
    markInvalid(emailEl, false);
    markInvalid(messageEl, false);

    if (!name) {
      markInvalid(nameEl, true);
      setStatus('Please add your name.', 'error');
      nameEl.focus();
      return;
    }

    var phoneOk = phone !== '' && validPhone(phone);
    var emailOk = email !== '' && validEmail(email);

    if (!phoneOk && !emailOk) {
      markInvalid(phoneEl, true);
      markInvalid(emailEl, true);
      setStatus('Please add a valid phone number or a valid email address — at least one is needed.', 'error');
      (phone === '' && email !== '' ? emailEl : phoneEl).focus();
      return;
    }
    if (phone !== '' && !phoneOk) {
      markInvalid(phoneEl, true);
      setStatus('That phone number does not look complete. Please check it.', 'error');
      phoneEl.focus();
      return;
    }
    if (email !== '' && !emailOk) {
      markInvalid(emailEl, true);
      setStatus('That email address does not look complete. Please check it.', 'error');
      emailEl.focus();
      return;
    }

    if (!message) {
      markInvalid(messageEl, true);
      setStatus('Please say where the vehicle is and what happened.', 'error');
      messageEl.focus();
      return;
    }

    var data = new FormData(form);
    data.set('_page', window.location.href);

    sending = true;
    submitBtn.setAttribute('aria-disabled', 'true');
    setStatus('Sending your request…', 'warn');

    // One attempt only — no automatic retries.
    fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    }).then(function (response) {
      return response.json().then(function (payload) {
        return { payload: payload, response: response };
      }, function () {
        throw new Error('unreadable');
      });
    }).then(function (result) {
      if (result.response.ok && result.payload && result.payload.ok === true) {
        setStatus('Thanks, your message was sent.', 'ok');
        form.reset();
      } else {
        setStatus('Sorry — that did not send. Please check your details and try again.', 'error');
      }
    }).catch(function () {
      setStatus('We could not confirm your request was sent. It may have been saved. Please try sending it again in a moment.', 'warn');
    }).then(function () {
      sending = false;
      submitBtn.removeAttribute('aria-disabled');
    });
  });
})();
