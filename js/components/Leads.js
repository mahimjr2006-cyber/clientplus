(function (CRM) {
  const h = React.createElement;
  const { useEffect, useMemo, useState } = React;
  const {
    CloseIcon,
    EditIcon,
    LeadsIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon
  } = CRM.Icons;
  const Modal = CRM.Modal;
  const ConfirmDialog = CRM.ConfirmDialog;
  const { LEAD_SOURCES, LEAD_STATUSES } = CRM.sampleData;
  const { validateLeadForm } = CRM.validation;

  const STATUS_BADGE_CLASS = {
    New: 'badge-new',
    Contacted: 'badge-contacted',
    Interested: 'badge-interested',
    Converted: 'badge-converted',
    Lost: 'badge-lost'
  };

  const EMPTY_FORM = {
    name: '',
    company: '',
    email: '',
    phone: '',
    source: LEAD_SOURCES[0],
    status: 'New',
    notes: ''
  };

  function Leads({
    leads,
    clients,
    onAddLead,
    onUpdateLead,
    onUpdateLeadStatus,
    onDeleteLead,
    onConvertLeadToClient,
    externalModalSignal
  }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [sourceFilter, setSourceFilter] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLead, setEditingLead] = useState(null);
    const [formValues, setFormValues] = useState(EMPTY_FORM);
    const [formErrors, setFormErrors] = useState({});
    const [deleteTarget, setDeleteTarget] = useState(null);

    useEffect(() => {
      if (externalModalSignal > 0) {
        openAddModal();
      }
    }, [externalModalSignal]);

    const clientEmailSet = useMemo(() => {
      return new Set(clients.map((c) => c.email.trim().toLowerCase()));
    }, [clients]);

    const filteredLeads = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return leads.filter((lead) => {
        if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
        if (sourceFilter !== 'All' && lead.source !== sourceFilter) return false;
        if (!q) return true;
        return [
          lead.name,
          lead.company,
          lead.email,
          lead.source,
          lead.status,
          lead.notes
        ].some((field) => String(field || '').toLowerCase().includes(q));
      });
    }, [leads, searchQuery, statusFilter, sourceFilter]);

    function openAddModal() {
      setEditingLead(null);
      setFormValues(EMPTY_FORM);
      setFormErrors({});
      setIsModalOpen(true);
    }

    function openEditModal(lead) {
      setEditingLead(lead);
      setFormValues({
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone || '',
        source: lead.source,
        status: lead.status,
        notes: lead.notes || ''
      });
      setFormErrors({});
      setIsModalOpen(true);
    }

    function closeModal() {
      setIsModalOpen(false);
      setEditingLead(null);
      setFormErrors({});
    }

    function handleFieldChange(field, value) {
      setFormValues((prev) => ({ ...prev, [field]: value }));
      if (formErrors[field]) {
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    }

    function handleSubmit(e) {
      e.preventDefault();
      const errors = validateLeadForm(formValues);
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      const cleaned = {
        name: formValues.name.trim(),
        company: formValues.company.trim(),
        email: formValues.email.trim(),
        phone: formValues.phone.trim(),
        source: formValues.source,
        status: formValues.status,
        notes: formValues.notes.trim()
      };

      if (editingLead) {
        onUpdateLead(editingLead.id, cleaned);
      } else {
        onAddLead(cleaned);
      }
      closeModal();
    }

    const hasActiveFilters =
      Boolean(searchQuery) || statusFilter !== 'All' || sourceFilter !== 'All';

    return h(
      'div',
      null,
      h(
        'div',
        { className: 'page-toolbar' },
        h(
          'div',
          { className: 'toolbar-filters' },
          h(
            'div',
            { className: 'search-box' },
            h('span', { className: 'search-icon' }, h(SearchIcon, { size: 16 })),
            h('input', {
              type: 'text',
              className: 'search-input',
              placeholder: 'Search leads by name, company, email...',
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              'aria-label': 'Search leads'
            }),
            searchQuery
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'search-clear-btn',
                    onClick: () => setSearchQuery(''),
                    'aria-label': 'Clear lead search'
                  },
                  h(CloseIcon, { size: 14 })
                )
              : null
          ),

          h(
            'select',
            {
              className: 'filter-select',
              value: statusFilter,
              onChange: (e) => setStatusFilter(e.target.value),
              'aria-label': 'Filter by lead status'
            },
            h('option', { value: 'All' }, 'All Statuses'),
            LEAD_STATUSES.map((st) => h('option', { key: st, value: st }, st))
          ),

          h(
            'select',
            {
              className: 'filter-select',
              value: sourceFilter,
              onChange: (e) => setSourceFilter(e.target.value),
              'aria-label': 'Filter by lead source'
            },
            h('option', { value: 'All' }, 'All Sources'),
            LEAD_SOURCES.map((src) => h('option', { key: src, value: src }, src))
          )
        ),

        h(
          'button',
          { type: 'button', className: 'btn btn-primary', onClick: openAddModal },
          h(PlusIcon, { size: 16 }),
          'Add New Lead'
        )
      ),

      h(
        'div',
        { className: 'card' },
        filteredLeads.length === 0
          ? h(
              'div',
              { className: 'empty-state' },
              h('div', { className: 'empty-state-icon' }, h(LeadsIcon, { size: 24 })),
              h(
                'h4',
                null,
                hasActiveFilters
                  ? 'No leads match your filters'
                  : 'No leads tracked yet'
              ),
              h(
                'p',
                null,
                hasActiveFilters
                  ? 'Clear or adjust the status, source, or search query.'
                  : 'Add your first sales lead to track its source and conversion progress.'
              ),
              hasActiveFilters
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-secondary',
                      onClick: () => {
                        setSearchQuery('');
                        setStatusFilter('All');
                        setSourceFilter('All');
                      }
                    },
                    'Reset Filters'
                  )
                : h(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-primary',
                      onClick: openAddModal
                    },
                    h(PlusIcon, { size: 16 }),
                    'Add Lead'
                  )
            )
          : h(
              React.Fragment,
              null,
              h(
                'div',
                { className: 'table-responsive' },
                h(
                  'table',
                  { className: 'data-table' },
                  h(
                    'thead',
                    null,
                    h(
                      'tr',
                      null,
                      h('th', null, 'Lead Contact'),
                      h('th', null, 'Company'),
                      h('th', null, 'Lead Source'),
                      h('th', null, 'Current Status'),
                      h('th', null, 'Update Status'),
                      h('th', { style: { width: '170px' } }, 'Actions')
                    )
                  ),
                  h(
                    'tbody',
                    null,
                    filteredLeads.map((lead) => {
                      const isAlreadyClient = clientEmailSet.has(
                        lead.email.trim().toLowerCase()
                      );
                      return h(
                        'tr',
                        { key: lead.id },
                        h(
                          'td',
                          null,
                          h('div', { className: 'cell-primary' }, lead.name),
                          h('div', { className: 'cell-sub' }, lead.email)
                        ),
                        h(
                          'td',
                          null,
                          h('div', null, lead.company),
                          lead.phone
                            ? h('div', { className: 'cell-sub' }, lead.phone)
                            : null
                        ),
                        h(
                          'td',
                          null,
                          h('span', { className: 'badge badge-new' }, lead.source)
                        ),
                        h(
                          'td',
                          null,
                          h(
                            'span',
                            {
                              className:
                                'badge ' +
                                (STATUS_BADGE_CLASS[lead.status] || 'badge-new')
                            },
                            lead.status
                          )
                        ),
                        h(
                          'td',
                          null,
                          h(
                            'select',
                            {
                              className: 'status-select',
                              value: lead.status,
                              'aria-label': 'Update status for ' + lead.name,
                              onChange: (e) =>
                                onUpdateLeadStatus(lead.id, e.target.value)
                            },
                            LEAD_STATUSES.map((status) =>
                              h('option', { key: status, value: status }, status)
                            )
                          )
                        ),
                        h(
                          'td',
                          null,
                          h(
                            'div',
                            { className: 'actions-cell' },
                            lead.status === 'Converted' && !isAlreadyClient
                              ? h(
                                  'button',
                                  {
                                    type: 'button',
                                    className: 'btn btn-soft-blue btn-xs',
                                    title: 'Add converted lead to Client Registry',
                                    onClick: () => onConvertLeadToClient(lead)
                                  },
                                  '+ Client'
                                )
                              : null,
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'icon-btn',
                                title: 'Edit lead',
                                'aria-label': 'Edit ' + lead.name,
                                onClick: () => openEditModal(lead)
                              },
                              h(EditIcon, { size: 15 })
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'icon-btn danger',
                                title: 'Delete lead',
                                'aria-label': 'Delete ' + lead.name,
                                onClick: () => setDeleteTarget(lead)
                              },
                              h(TrashIcon, { size: 15 })
                            )
                          )
                        )
                      );
                    })
                  )
                )
              ),

              h(
                'div',
                { className: 'mobile-card-list' },
                filteredLeads.map((lead) => {
                  const isAlreadyClient = clientEmailSet.has(
                    lead.email.trim().toLowerCase()
                  );
                  return h(
                    'div',
                    { key: lead.id, className: 'mobile-item-card' },
                    h(
                      'div',
                      { className: 'mobile-item-top' },
                      h(
                        'div',
                        null,
                        h('div', { className: 'cell-primary' }, lead.name),
                        h('div', { className: 'cell-sub' }, lead.company)
                      ),
                      h(
                        'span',
                        {
                          className:
                            'badge ' +
                            (STATUS_BADGE_CLASS[lead.status] || 'badge-new')
                        },
                        lead.status
                      )
                    ),
                    h(
                      'div',
                      { className: 'mobile-item-meta' },
                      h('span', null, 'Source: ' + lead.source),
                      h('span', null, 'Email: ' + lead.email),
                      lead.phone ? h('span', null, 'Phone: ' + lead.phone) : null
                    ),
                    h(
                      'div',
                      { className: 'mobile-item-actions' },
                      h(
                        'select',
                        {
                          className: 'status-select',
                          value: lead.status,
                          'aria-label': 'Update status for ' + lead.name,
                          onChange: (e) =>
                            onUpdateLeadStatus(lead.id, e.target.value)
                        },
                        LEAD_STATUSES.map((status) =>
                          h('option', { key: status, value: status }, status)
                        )
                      ),
                      h(
                        'div',
                        { className: 'actions-cell' },
                        lead.status === 'Converted' && !isAlreadyClient
                          ? h(
                              'button',
                              {
                                type: 'button',
                                className: 'btn btn-soft-blue btn-xs',
                                onClick: () => onConvertLeadToClient(lead)
                              },
                              '+ Client'
                            )
                          : null,
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'icon-btn',
                            'aria-label': 'Edit ' + lead.name,
                            onClick: () => openEditModal(lead)
                          },
                          h(EditIcon, { size: 15 })
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'icon-btn danger',
                            'aria-label': 'Delete ' + lead.name,
                            onClick: () => setDeleteTarget(lead)
                          },
                          h(TrashIcon, { size: 15 })
                        )
                      )
                    )
                  );
                })
              )
            )
      ),

      /* Add / Edit Lead Modal */
      h(
        Modal,
        {
          isOpen: isModalOpen,
          onClose: closeModal,
          title: editingLead ? 'Edit Lead Details' : 'Add New Lead',
          footer: h(
            React.Fragment,
            null,
            h(
              'button',
              { type: 'button', className: 'btn btn-secondary', onClick: closeModal },
              'Cancel'
            ),
            h(
              'button',
              { type: 'submit', form: 'lead-form', className: 'btn btn-primary' },
              editingLead ? 'Save Lead' : 'Create Lead'
            )
          )
        },
        h(
          'form',
          { id: 'lead-form', onSubmit: handleSubmit, noValidate: true },
          h(
            'div',
            { className: 'form-grid' },
            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'lead-name', className: 'form-label' },
                'Lead Name ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'lead-name',
                type: 'text',
                className: 'form-control' + (formErrors.name ? ' has-error' : ''),
                placeholder: 'e.g., Rachel Foster',
                value: formValues.name,
                onChange: (e) => handleFieldChange('name', e.target.value)
              }),
              formErrors.name
                ? h('span', { className: 'form-error' }, formErrors.name)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'lead-company', className: 'form-label' },
                'Company ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'lead-company',
                type: 'text',
                className:
                  'form-control' + (formErrors.company ? ' has-error' : ''),
                placeholder: 'e.g., Northstar Manufacturing',
                value: formValues.company,
                onChange: (e) => handleFieldChange('company', e.target.value)
              }),
              formErrors.company
                ? h('span', { className: 'form-error' }, formErrors.company)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'lead-email', className: 'form-label' },
                'Email Address ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'lead-email',
                type: 'email',
                className: 'form-control' + (formErrors.email ? ' has-error' : ''),
                placeholder: 'e.g., rfoster@northstar.com',
                value: formValues.email,
                onChange: (e) => handleFieldChange('email', e.target.value)
              }),
              formErrors.email
                ? h('span', { className: 'form-error' }, formErrors.email)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h('label', { htmlFor: 'lead-phone', className: 'form-label' }, 'Phone Number'),
              h('input', {
                id: 'lead-phone',
                type: 'tel',
                className: 'form-control' + (formErrors.phone ? ' has-error' : ''),
                placeholder: 'e.g., +1 (404) 552-1940',
                value: formValues.phone,
                onChange: (e) => handleFieldChange('phone', e.target.value)
              }),
              formErrors.phone
                ? h('span', { className: 'form-error' }, formErrors.phone)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'lead-source', className: 'form-label' },
                'Lead Source ',
                h('span', { className: 'required-star' }, '*')
              ),
              h(
                'select',
                {
                  id: 'lead-source',
                  className:
                    'form-control' + (formErrors.source ? ' has-error' : ''),
                  value: formValues.source,
                  onChange: (e) => handleFieldChange('source', e.target.value)
                },
                LEAD_SOURCES.map((source) =>
                  h('option', { key: source, value: source }, source)
                )
              ),
              formErrors.source
                ? h('span', { className: 'form-error' }, formErrors.source)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'lead-status', className: 'form-label' },
                'Lead Status ',
                h('span', { className: 'required-star' }, '*')
              ),
              h(
                'select',
                {
                  id: 'lead-status',
                  className:
                    'form-control' + (formErrors.status ? ' has-error' : ''),
                  value: formValues.status,
                  onChange: (e) => handleFieldChange('status', e.target.value)
                },
                LEAD_STATUSES.map((status) =>
                  h('option', { key: status, value: status }, status)
                )
              ),
              formErrors.status
                ? h('span', { className: 'form-error' }, formErrors.status)
                : null
            ),

            h(
              'div',
              { className: 'form-group full' },
              h('label', { htmlFor: 'lead-notes', className: 'form-label' }, 'Notes'),
              h('textarea', {
                id: 'lead-notes',
                className: 'form-control',
                placeholder: 'Context on inquiry, requirements, or next steps...',
                value: formValues.notes,
                onChange: (e) => handleFieldChange('notes', e.target.value)
              })
            )
          )
        )
      ),

      h(ConfirmDialog, {
        isOpen: Boolean(deleteTarget),
        title: 'Delete Lead',
        message: deleteTarget
          ? `Delete lead "${deleteTarget.name}" (${deleteTarget.company})? This cannot be undone.`
          : '',
        confirmLabel: 'Delete Lead',
        onConfirm: () => {
          onDeleteLead(deleteTarget.id);
          setDeleteTarget(null);
        },
        onCancel: () => setDeleteTarget(null)
      })
    );
  }

  CRM.Leads = Leads;
})((window.CRM = window.CRM || {}));
