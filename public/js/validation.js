(function exposeRecruitmentValidation(global) {
  const requiredFields = {
    fullName: 'Full name is required.',
    email: 'Email is required.',
    position: 'Position is required.',
    jobDescription: 'Job description is required.',
    requiredSkills: 'Required skills are required.',
    minimumSalary: 'Minimum salary is required.',
    maximumSalary: 'Maximum salary is required.',
    noticePeriod: 'Notice period is required.',
  };
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateRecruitmentRequest(values) {
    const errors = {};

    for (const [field, message] of Object.entries(requiredFields)) {
      if (!String(values[field] ?? '').trim()) {
        errors[field] = message;
      }
    }

    if (values.email && !emailPattern.test(values.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }

    const minimumSalary = Number(values.minimumSalary);
    const maximumSalary = Number(values.maximumSalary);
    const hasMinimumSalary = String(values.minimumSalary ?? '').trim() !== '';
    const hasMaximumSalary = String(values.maximumSalary ?? '').trim() !== '';

    if (hasMinimumSalary && (!Number.isFinite(minimumSalary) || minimumSalary < 0)) {
      errors.minimumSalary = 'Enter a valid non-negative minimum salary.';
    }

    if (hasMaximumSalary && (!Number.isFinite(maximumSalary) || maximumSalary < 0)) {
      errors.maximumSalary = 'Enter a valid non-negative maximum salary.';
    }

    if (
      hasMinimumSalary &&
      hasMaximumSalary &&
      Number.isFinite(minimumSalary) &&
      Number.isFinite(maximumSalary) &&
      minimumSalary > maximumSalary
    ) {
      errors.minimumSalary = 'Minimum salary must not exceed maximum salary.';
      errors.maximumSalary = 'Maximum salary must be at least the minimum salary.';
    }

    return errors;
  }

  global.RecruitmentValidation = Object.freeze({ validateRecruitmentRequest });
})(window);
