/*
 * site.js
 * The "Goods go both ways" picker, and the two "tell me when it opens" forms.
 *
 * Collecting sign-ups: the forms are set up for Netlify Forms, which reads the
 * data-netlify attribute in index.html when the site is deployed. To use another
 * service, put its URL in each form's data-endpoint. If data-endpoint is empty,
 * the form opens the visitor's email app with a note to the store instead.
 */
(function () {
  'use strict';

  /* ---------- Goods go both ways ---------- */

  const ways = document.querySelector('[data-ways]');

  /* For each choice: who is where, which doors are lit, which ways are drawn. */
  const routes = {
    'nepal-buy': {
      answer: 'Goods from across Nepal, and from sellers abroad, come to your home.',
      goods: 'What would you like to buy?',
      places: { town: 'Elsewhere in Nepal', nepal: 'You, in Nepal', abroad: 'Abroad' },
      lit: ['nepal'], on: ['town-nepal', 'abroad-nepal']
    },
    'nepal-sell': {
      answer: 'Your goods go to homes across Nepal, and to doorsteps abroad.',
      goods: 'What would you like to sell?',
      places: { town: 'Elsewhere in Nepal', nepal: 'You, in Nepal', abroad: 'Abroad' },
      lit: ['town', 'abroad'], on: ['nepal-town', 'nepal-abroad']
    },
    'abroad-buy': {
      answer: 'Goods from Nepal come to your doorstep, wherever you live.',
      goods: 'What would you like to buy?',
      places: { town: 'Pokhara', nepal: 'Kathmandu', abroad: 'You, abroad' },
      lit: ['abroad'], on: ['nepal-abroad-only', 'town-abroad']
    },
    'abroad-sell': {
      answer: 'Your goods go to homes across Nepal.',
      goods: 'What would you like to sell?',
      places: { town: 'Pokhara', nepal: 'Kathmandu', abroad: 'You, abroad' },
      lit: ['nepal', 'town'], on: ['abroad-nepal-only', 'abroad-town']
    }
  };

  const showRoute = () => {
    const where = ways.elements.where.value;
    const route = routes[where + '-' + ways.elements.want.value];
    ways.querySelector('[data-answer]').textContent = route.answer;
    ways.querySelector('[data-goods-label]').textContent = route.goods;
    ways.querySelectorAll('[data-place]').forEach((el) => {
      el.textContent = route.places[el.dataset.place];
      el.classList.toggle('is-you', el.dataset.place === where);
    });
    ways.querySelectorAll('[data-house]').forEach((el) => {
      el.classList.toggle('is-lit', route.lit.includes(el.dataset.house));
    });
    ways.querySelectorAll('[data-way]').forEach((el) => {
      el.classList.toggle('is-on', route.on.includes(el.dataset.way));
    });
  };

  if (ways) {
    showRoute();
    ways.addEventListener('change', (event) => {
      if (event.target.type !== 'radio') return;
      ways.classList.add('is-picked');
      showRoute();
    });
    /* "Choose sell", in the questions, picks it on the way up. */
    document.querySelectorAll('[data-choose]').forEach((link) => {
      link.addEventListener('click', () => {
        ways.elements.want.value = link.dataset.choose;
        showRoute();
      });
    });
  }

  /* ---------- Sign-up ---------- */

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
      if (form.elements.where) {
        lines.push('I’m ' + (form.elements.where.value === 'nepal' ? 'in Nepal' : 'abroad') + ' and I want to ' + form.elements.want.value + '.');
        if (form.elements.goods.value.trim()) lines.push('Goods: ' + form.elements.goods.value.trim());
      }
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
        brighten();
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
        if (form.elements.goods) form.elements.goods.value = '';
        say('You’re on the list. We’ll tell you when it opens, at ' + email + '.');
        brighten();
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
