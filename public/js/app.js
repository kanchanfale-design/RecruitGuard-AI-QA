(function initializeRecruitmentIntake(global) {
  const form = document.querySelector('#recruitment-form');
  const status = document.querySelector('#form-status');
  const requestList = document.querySelector('#saved-requests');
  const emptyState = document.querySelector('#empty-state');
  const fieldNames = [
    'fullName',
    'email',
    'position',
    'jobDescription',
    'requiredSkills',
    'minimumSalary',
    'maximumSalary',
    'noticePeriod',
  ];

  function readFormValues() {
    const formData = new FormData(form);
    return Object.fromEntries(fieldNames.map((name) => [name, String(formData.get(name) ?? '').trim()]));
  }

  function clearStatus() {
    status.textContent = '';
    status.removeAttribute('data-state');
  }

  function setStatus(message, state) {
    status.textContent = message;
    status.dataset.state = state;
  }

  function renderErrors(errors) {
    for (const name of fieldNames) {
      const input = form.elements.namedItem(name);
      const errorElement = document.querySelector(`#${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}-error`);
      const message = errors[name] || '';

      errorElement.textContent = message;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
    }
  }

  function renderRequests(requests) {
    requestList.replaceChildren();

    for (const request of requests) {
      const item = document.createElement('li');
      const card = document.createElement('article');
      const heading = document.createElement('h3');
      const requestId = document.createElement('p');
      const details = document.createElement('p');

      card.className = 'request-card';
      heading.textContent = `${request.position} — ${request.fullName}`;
      requestId.textContent = `Request ID: ${request.id}`;
      details.textContent = `${request.email} · ${request.minimumSalary}–${request.maximumSalary}`;
      card.append(heading, requestId, details);
      item.append(card);
      requestList.append(item);
    }

    emptyState.hidden = requests.length > 0;
  }

  form.addEventListener('input', clearStatus);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearStatus();

    const values = readFormValues();
    const errors = global.RecruitmentValidation.validateRecruitmentRequest(values);
    renderErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatus('Please correct the highlighted fields.', 'error');
      const firstInvalidField = form.querySelector('[aria-invalid="true"]');
      firstInvalidField.focus();
      return;
    }

    values.minimumSalary = Number(values.minimumSalary);
    values.maximumSalary = Number(values.maximumSalary);

    try {
      const request = global.RecruitmentStorage.saveRecruitmentRequest(values);
      renderRequests(global.RecruitmentStorage.getRecruitmentRequests());
      form.reset();
      renderErrors({});
      setStatus(`Recruitment request submitted successfully. Request ID: ${request.id}`, 'success');
    } catch (error) {
      console.error('Recruitment request could not be saved locally.', error);
      setStatus('The request could not be saved in this browser. Check local storage and try again.', 'error');
    }
  });

  try {
    renderRequests(global.RecruitmentStorage.getRecruitmentRequests());
  } catch (error) {
    console.error('Saved recruitment requests could not be loaded.', error);
    setStatus('Saved requests could not be loaded from this browser.', 'error');
  }
})(window);
