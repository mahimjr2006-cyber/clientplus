(function (CRM) {
  const { LEAD_SOURCES, LEAD_STATUSES, FOLLOWUP_STATUSES } = CRM.sampleData;

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_ALLOWED_REGEX = /^[+\d\s().-]+$/;

  function isValidEmail(email) {
    return EMAIL_REGEX.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    const trimmed = String(phone || '').trim();
    if (!PHONE_ALLOWED_REGEX.test(trimmed)) return false;
    const digits = trimmed.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  function validateClientForm(values, existingClients, editingId) {
    const errors = {};
    const list = existingClients || [];
    const name = String(values.name || '').trim();
    const phone = String(values.phone || '').trim();
    const email = String(values.email || '').trim();
    const company = String(values.company || '').trim();

    if (!name) {
      errors.name = 'Client name is required.';
    } else if (name.length < 2) {
      errors.name = 'Client name must be at least 2 characters.';
    }

    if (!phone) {
      errors.phone = 'Phone number is required.';
    } else if (!isValidPhone(phone)) {
      errors.phone = 'Enter a valid phone number (7–15 digits).';
    }

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address (e.g., name@company.com).';
    } else {
      const duplicate = list.find(
        (c) =>
          c.id !== editingId &&
          c.email.trim().toLowerCase() === email.toLowerCase()
      );
      if (duplicate) {
        errors.email = 'A client with this email address already exists.';
      }
    }

    if (!company) {
      errors.company = 'Company name is required.';
    } else if (company.length < 2) {
      errors.company = 'Company name must be at least 2 characters.';
    }

    return errors;
  }

  function validateLeadForm(values) {
    const errors = {};
    const name = String(values.name || '').trim();
    const company = String(values.company || '').trim();
    const email = String(values.email || '').trim();
    const phone = String(values.phone || '').trim();
    const source = String(values.source || '').trim();
    const status = String(values.status || '').trim();

    if (!name) {
      errors.name = 'Lead name is required.';
    } else if (name.length < 2) {
      errors.name = 'Lead name must be at least 2 characters.';
    }

    if (!company) {
      errors.company = 'Company name is required.';
    } else if (company.length < 2) {
      errors.company = 'Company name must be at least 2 characters.';
    }

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (phone && !isValidPhone(phone)) {
      errors.phone = 'Enter a valid phone number (7–15 digits).';
    }

    if (!LEAD_SOURCES.includes(source)) {
      errors.source = 'Please select a valid lead source.';
    }

    if (!LEAD_STATUSES.includes(status)) {
      errors.status = 'Please select a valid lead status.';
    }

    return errors;
  }

  function validateFollowUpForm(values) {
    const errors = {};
    const clientName = String(values.clientName || '').trim();
    const date = String(values.date || '').trim();
    const notes = String(values.notes || '').trim();
    const status = String(values.status || '').trim();

    if (!clientName) {
      errors.clientName = 'Please select or enter a client name.';
    }

    if (!date) {
      errors.date = 'Follow-up date is required.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.date = 'Enter a valid date.';
    }

    if (!notes) {
      errors.notes = 'Follow-up notes are required.';
    } else if (notes.length < 5) {
      errors.notes = 'Notes must be at least 5 characters.';
    }

    if (!FOLLOWUP_STATUSES.includes(status)) {
      errors.status = 'Please select Pending or Completed.';
    }

    return errors;
  }

  function getInitials(name) {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return 'CR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatReadableDate(isoDate) {
    if (!isoDate) return '—';
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return isoDate;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 6)}`;
  }

  CRM.validation = {
    isValidEmail,
    validateClientForm,
    validateLeadForm,
    validateFollowUpForm,
    getInitials,
    formatReadableDate,
    generateId
  };
})((window.CRM = window.CRM || {}));
