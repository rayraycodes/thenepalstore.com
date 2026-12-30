/*
 * site.js
 * The "tell me when it opens" form.
 *
 * Collecting sign-ups: GitHub Pages serves files and can't store a form. Put the
 * URL of a form service, such as Formspree, in the form's data-endpoint in
 * index.html. While it is empty, the form opens the visitor's email app with a
 * note addressed to the store instead, so nothing is silently dropped.
 */
(function () {
  'use strict';

  const setUp = (form) => {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button');
    const status = form.querySelector('[data-status]');
    const storeEmail = form.dataset.storeEmail;

    const say = (nodes) => {
      status.replaceChildren(...[].concat(nodes));
    };

    const note = (email) => {
      const lines = ['Please tell me when The Nepal Store opens.', '', 'My email: ' + email];
      return 'mailto:' + storeEmail + '?subject=' + encodeURIComponent('Tell me when The Nepal Store opens') + '&body=' + encodeURIComponent(lines.join('\n'));
    };
    const mailLink = (href) => {
      const a = document.createElement('a');
      a.href = href || 'mailto:' + storeEmail;
      a.textContent = storeEmail;
      return a;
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
        const link = mailLink(note(email));
        link.hidden = true;
        document.body.append(link);
        link.click();
        link.remove();
        say(['Your email app should have opened with a note to us. Send it and we’ll tell you when it opens. Nothing opened? Write to ', mailLink(), '.']);
        return;
      }

      button.disabled = true;
      say('Adding you to the list.');
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(form)).toString()
        });
        if (!response.ok) throw new Error('Sign-up failed with status ' + response.status);
        input.value = '';
        say('You’re on the list. We’ll tell you when it opens, at ' + email + '.');
      } catch (error) {
        say(['That didn’t go through. Try again, or write to ', mailLink(note(email)), '.']);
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
  };

  document.querySelectorAll('[data-signup]').forEach(setUp);
})();
