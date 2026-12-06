const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

test('signup validates before showing progress and confirms once after the delay', () => {
  const invalidFields = new Set();
  const name = field('name', '   ');
  const email = field('email', 'bad-address');
  email.validity = {valid: false};
  const errors = {'name-error': {}, 'email-error': {}};
  const progress = {};
  const button = {disabled: true, focus() { this.focused = true; }};
  const confirmation = {
    addEventListener(type, listener) { this[type] = listener; },
    showModal() { this.open = true; },
  };
  const timers = [];
  const listeners = {};
  const form = {
    elements: {namedItem: (id) => ({name, email})[id]},
    addEventListener: (type, listener) => { listeners[type] = listener; },
    querySelector: () => button,
    reset: () => { name.value = email.value = ''; },
    setAttribute(key, value) { this[key] = value; },
    removeAttribute(key) { delete this[key]; },
  };
  const window = {dataLayer: [{event: 'existing'}]};
  const document = {
    querySelector: (id) => ({
      '#signup-form': form,
      '#signup-progress': progress,
      '#signup-confirmation': confirmation,
    })[id],
    getElementById: (id) => errors[id],
  };
  runInNewContext(readFileSync(`${__dirname}/../dist/signup.js`, 'utf8'), {
    window,
    document,
    setTimeout: (callback, delay) => timers.push({callback, delay}),
  });
  assert.equal(button.disabled, false);
  assert.equal(form.noValidate, true);

  submit();
  assert.equal(errors['name-error'].textContent, 'Enter your name.');
  assert.equal(errors['email-error'].textContent, 'Enter a valid email address.');
  assert.equal(name.focused, true);
  assert.equal(window.dataLayer.length, 1);

  name.value = 'Jane Smith';
  listeners.input({target: name});
  assert.equal(errors['name-error'].textContent, '');
  submit();
  assert.equal(email.focused, true);
  assert.equal(window.dataLayer.length, 1);
  assert.equal(timers.length, 0);

  email.value = 'jane@example.com';
  email.validity.valid = true;
  submit();
  assert.equal(form['aria-busy'], 'true');
  assert.equal(progress.textContent, 'Submitting…');
  assert.equal(button.disabled, true);
  assert.equal(name.readOnly, true);
  assert.equal(email.readOnly, true);
  assert.equal(confirmation.open, undefined);
  assert.equal(window.dataLayer.length, 1);
  submit();
  assert.equal(timers.length, 1);
  assert.ok(timers[0].delay >= 1000);

  timers.shift().callback();
  assert.equal(confirmation.open, true);
  assert.equal(form['aria-busy'], undefined);
  assert.equal(progress.textContent, '');
  assert.equal(button.disabled, false);
  assert.equal(button.textContent, 'Sign up');
  assert.equal(name.readOnly, false);
  assert.equal(email.readOnly, false);
  assert.equal(invalidFields.size, 0);
  assert.equal(name.value, '');
  assert.equal(email.value, '');
  assert.equal(JSON.stringify(window.dataLayer), '[{"event":"existing"},{"event":"generate_lead","plan":"starter"}]');
  confirmation.close();
  assert.equal(button.focused, true);

  function submit() {
    let prevented = false;
    listeners.submit({preventDefault: () => { prevented = true; }});
    assert.equal(prevented, true);
  }

  function field(id, value) {
    return {
      id,
      value,
      focus() { this.focused = true; },
      setAttribute() { invalidFields.add(id); },
      removeAttribute() { invalidFields.delete(id); },
      hasAttribute() { return invalidFields.has(id); },
    };
  }
});
