/*
 * site.js
 * The "tell me when it opens" form.
 *
 * Collecting sign-ups: put the URL of a form service (Formspree, Netlify Forms,
 * Buttondown and the like) in the form's data-endpoint attribute in index.html.
 * While it is empty, the form opens the visitor's email app with a note
 * addressed to the store instead, so nothing is silently dropped.
 */
(function () {
  'use strict';

  const form = document.querySelector('[data-signup]');
  if (!form) return;

  const input = form.querySelector('input[type="email"]');
  const button = form.querySelector('button');
  const status = form.querySelector('[data-status]');
  const storeEmail = form.dataset.storeEmail;

  const say = (nodes) => {
    status.replaceChildren(...[].concat(nodes));
  };
  const mailLink = () => {
    const a = document.createElement('a');
    a.href = 'mailto:' + storeEmail;
    a.textContent = storeEmail;
    return a;
  };
  /* The answer to a sign-up: the lamp in the doorway is turned up, and the sign changes. */
  const gate = document.querySelector('[data-gate]');
  const brighten = () => {
    if (!gate) return;
    gate.classList.add('is-bright');
    const en = gate.querySelector('[data-sign-en]');
    const ne = gate.querySelector('[data-sign-ne]');
    if (en) en.textContent = 'See you soon';
    if (ne) ne.textContent = 'चाँडै भेटौँला';
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = input.value.trim();

    if (!email || !input.checkValidity()) {
      input.setAttribute('aria-invalid', 'true');
      say('Enter an email address, like name@example.com.');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');

    const endpoint = (form.dataset.endpoint || '').trim();
    if (!endpoint) {
      const subject = 'Tell me when The Nepal Store opens';
      const body = 'Please tell me when The Nepal Store opens.\n\nMy email: ' + email;
      const link = document.createElement('a');
      link.href = 'mailto:' + storeEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      say(['Your email app should have opened with a note to us. Send it and we’ll tell you when it opens. Nothing opened? Write to ', mailLink(), '.']);
      brighten();
      return;
    }

    button.disabled = true;
    say('Adding you to the list.');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      });
      if (!response.ok) throw new Error('Sign-up failed with status ' + response.status);
      form.reset();
      say('You’re on the list. We’ll tell you when it opens, at ' + email + '.');
      brighten();
    } catch (error) {
      say(['That didn’t go through. Try again, or write to ', mailLink(), '.']);
    } finally {
      button.disabled = false;
    }
  });

  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid')) {
      input.removeAttribute('aria-invalid');
      say('');
    }
  });
})();
