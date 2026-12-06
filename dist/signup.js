const form = document.querySelector('#signup-form');
const nameField = form.elements.namedItem('name');
const emailField = form.elements.namedItem('email');
const submitButton = form.querySelector('button');
const progress = document.querySelector('#signup-progress');
const confirmation = document.querySelector('#signup-confirmation');

function showError(field, message) {
  document.getElementById(`${field.id}-error`).textContent = message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const nameError = nameField.value.trim() ? '' : 'Enter your name.';
  const emailError = emailField.validity.valid ? '' : 'Enter a valid email address.';
  showError(nameField, nameError);
  showError(emailField, emailError);

  if (nameError || emailError) {
    (nameError ? nameField : emailField).focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';
  nameField.readOnly = emailField.readOnly = true;
  form.setAttribute('aria-busy', 'true');
  progress.textContent = 'Submitting…';

  // shortcut: simulate processing for the demo, replace the timer with a lead request when collecting signups.
  setTimeout(() => {
    window.dataLayer.push({event: "generate_lead", plan: "starter"})
    form.reset();
    nameField.readOnly = emailField.readOnly = false;
    submitButton.textContent = 'Sign up';
    submitButton.disabled = false;
    form.removeAttribute('aria-busy');
    progress.textContent = '';
    confirmation.showModal();
  }, 1200);
});

confirmation.addEventListener('close', () => submitButton.focus());

form.addEventListener('input', (event) => {
  const field = event.target;
  if (!field.hasAttribute('aria-invalid')) return;

  const valid = field === nameField ? field.value.trim() : field.validity.valid;
  if (valid) showError(field, '');
});

window.dataLayer = window.dataLayer || [];
form.noValidate = true;
submitButton.disabled = false;
