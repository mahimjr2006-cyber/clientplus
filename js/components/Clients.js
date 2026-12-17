(function (CRM) {
  const h = React.createElement;
  const { useEffect, useMemo, useState } = React;
  const {
    ClientsIcon,
    CloseIcon,
    EditIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon
  } = CRM.Icons;
  const Modal = CRM.Modal;
  const ConfirmDialog = CRM.ConfirmDialog;
  const { getInitials, validateClientForm } = CRM.validation;

  const EMPTY_FORM = {
    name: '',
    phone: '',
    email: '',
    company: ''
  };

  function Clients({
    clients,
    onAddClient,
    onUpdateClient,
    onDeleteClient,
    externalModalSignal
  }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [formValues, setFormValues] = useState(EMPTY_FORM);
    const [formErrors, setFormErrors] = useState({});
    const [deleteTarget, setDeleteTarget] = useState(null);

    useEffect(() => {
      if (externalModalSignal > 0) {
        openAddModal();
      }
    }, [externalModalSignal]);

    const filteredClients = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return clients;
      return clients.filter((c) =>
        [c.name, c.phone, c.email, c.company].some((field) =>
          String(field || '').toLowerCase().includes(q)
        )
      );
    }, [clients, searchQuery]);

    function openAddModal() {
      setEditingClient(null);
      setFormValues(EMPTY_FORM);
      setFormErrors({});
      setIsModalOpen(true);
    }

    function openEditModal(client) {
      setEditingClient(client);
      setFormValues({
        name: client.name,
        phone: client.phone,
        email: client.email,
        company: client.company
      });
      setFormErrors({});
      setIsModalOpen(true);
    }

    function closeModal() {
      setIsModalOpen(false);
      setEditingClient(null);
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
      const errors = validateClientForm(
        formValues,
        clients,
        editingClient ? editingClient.id : null
      );
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      const cleaned = {
        name: formValues.name.trim(),
        phone: formValues.phone.trim(),
        email: formValues.email.trim(),
        company: formValues.company.trim()
      };

      if (editingClient) {
        onUpdateClient(editingClient.id, cleaned);
      } else {
        onAddClient(cleaned);
      }
      closeModal();
    }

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
              placeholder: 'Search clients by name, company, email, or phone...',
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              'aria-label': 'Search clients'
            }),
            searchQuery
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'search-clear-btn',
                    onClick: () => setSearchQuery(''),
                    'aria-label': 'Clear client search'
                  },
                  h(CloseIcon, { size: 14 })
                )
              : null
          ),
          h(
            'span',
            {
              style: {
                fontSize: '13px',
                color: 'var(--text-muted)',
                fontWeight: 500
              }
            },
            `Showing ${filteredClients.length} of ${clients.length} clients`
          )
        ),
        h(
          'button',
          { type: 'button', className: 'btn btn-primary', onClick: openAddModal },
          h(PlusIcon, { size: 16 }),
          'Add New Client'
        )
      ),

      h(
        'div',
        { className: 'card' },
        filteredClients.length === 0
          ? h(
              'div',
              { className: 'empty-state' },
              h('div', { className: 'empty-state-icon' }, h(ClientsIcon, { size: 24 })),
              h(
                'h4',
                null,
                searchQuery
                  ? 'No matching clients found'
                  : 'No clients registered yet'
              ),
              h(
                'p',
                null,
                searchQuery
                  ? 'Try adjusting your search keywords or clear the filter.'
                  : 'Add your first client to start managing contacts and follow-ups.'
              ),
              searchQuery
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-secondary',
                      onClick: () => setSearchQuery('')
                    },
                    'Clear Search'
                  )
                : h(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-primary',
                      onClick: openAddModal
                    },
                    h(PlusIcon, { size: 16 }),
                    'Add Client'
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
                      h('th', null, 'Client Name'),
                      h('th', null, 'Company'),
                      h('th', null, 'Phone'),
                      h('th', null, 'Email'),
                      h('th', { style: { width: '110px' } }, 'Actions')
                    )
                  ),
                  h(
                    'tbody',
                    null,
                    filteredClients.map((client) =>
                      h(
                        'tr',
                        { key: client.id },
                        h(
                          'td',
                          null,
                          h(
                            'div',
                            { className: 'avatar-cell' },
                            h(
                              'div',
                              { className: 'avatar-circle' },
                              getInitials(client.name)
                            ),
                            h(
                              'div',
                              null,
                              h('div', { className: 'cell-primary' }, client.name)
                            )
                          )
                        ),
                        h('td', null, client.company),
                        h('td', null, client.phone),
                        h('td', null, client.email),
                        h(
                          'td',
                          null,
                          h(
                            'div',
                            { className: 'actions-cell' },
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'icon-btn',
                                title: 'Edit client',
                                'aria-label': 'Edit ' + client.name,
                                onClick: () => openEditModal(client)
                              },
                              h(EditIcon, { size: 15 })
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'icon-btn danger',
                                title: 'Delete client',
                                'aria-label': 'Delete ' + client.name,
                                onClick: () => setDeleteTarget(client)
                              },
                              h(TrashIcon, { size: 15 })
                            )
                          )
                        )
                      )
                    )
                  )
                )
              ),

              h(
                'div',
                { className: 'mobile-card-list' },
                filteredClients.map((client) =>
                  h(
                    'div',
                    { key: client.id, className: 'mobile-item-card' },
                    h(
                      'div',
                      { className: 'mobile-item-top' },
                      h(
                        'div',
                        { className: 'avatar-cell' },
                        h(
                          'div',
                          { className: 'avatar-circle' },
                          getInitials(client.name)
                        ),
                        h(
                          'div',
                          null,
                          h('div', { className: 'cell-primary' }, client.name),
                          h('div', { className: 'cell-sub' }, client.company)
                        )
                      )
                    ),
                    h(
                      'div',
                      { className: 'mobile-item-meta' },
                      h('span', null, 'Phone: ' + client.phone),
                      h('span', null, 'Email: ' + client.email)
                    ),
                    h(
                      'div',
                      { className: 'mobile-item-actions' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'btn btn-secondary btn-xs',
                          onClick: () => openEditModal(client)
                        },
                        h(EditIcon, { size: 13 }),
                        ' Edit'
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'btn btn-secondary btn-xs',
                          style: { color: 'var(--danger-text)' },
                          onClick: () => setDeleteTarget(client)
                        },
                        h(TrashIcon, { size: 13 }),
                        ' Delete'
                      )
                    )
                  )
                )
              )
            )
      ),

      /* Add / Edit Client Modal */
      h(
        Modal,
        {
          isOpen: isModalOpen,
          onClose: closeModal,
          title: editingClient ? 'Edit Client Details' : 'Register New Client',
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
              { type: 'submit', form: 'client-form', className: 'btn btn-primary' },
              editingClient ? 'Save Changes' : 'Register Client'
            )
          )
        },
        h(
          'form',
          { id: 'client-form', onSubmit: handleSubmit, noValidate: true },
          h(
            'div',
            { className: 'form-grid' },
            h(
              'div',
              { className: 'form-group full' },
              h(
                'label',
                { htmlFor: 'client-name', className: 'form-label' },
                'Full Name ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'client-name',
                type: 'text',
                className: 'form-control' + (formErrors.name ? ' has-error' : ''),
                placeholder: 'e.g., Sarah Jenkins',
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
                { htmlFor: 'client-phone', className: 'form-label' },
                'Phone Number ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'client-phone',
                type: 'tel',
                className: 'form-control' + (formErrors.phone ? ' has-error' : ''),
                placeholder: 'e.g., +1 (415) 890-2341',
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
                { htmlFor: 'client-company', className: 'form-label' },
                'Company ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'client-company',
                type: 'text',
                className:
                  'form-control' + (formErrors.company ? ' has-error' : ''),
                placeholder: 'e.g., Apex Logistics',
                value: formValues.company,
                onChange: (e) => handleFieldChange('company', e.target.value)
              }),
              formErrors.company
                ? h('span', { className: 'form-error' }, formErrors.company)
                : null
            ),

            h(
              'div',
              { className: 'form-group full' },
              h(
                'label',
                { htmlFor: 'client-email', className: 'form-label' },
                'Email Address ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'client-email',
                type: 'email',
                className: 'form-control' + (formErrors.email ? ' has-error' : ''),
                placeholder: 'e.g., sarah@apexlogistics.com',
                value: formValues.email,
                onChange: (e) => handleFieldChange('email', e.target.value)
              }),
              formErrors.email
                ? h('span', { className: 'form-error' }, formErrors.email)
                : null
            )
          )
        )
      ),

      /* Delete Confirmation */
      h(ConfirmDialog, {
        isOpen: Boolean(deleteTarget),
        title: 'Delete Client',
        message: deleteTarget
          ? `Are you sure you want to remove "${deleteTarget.name}" (${deleteTarget.company}) from your client registry? This action cannot be undone.`
          : '',
        confirmLabel: 'Delete Client',
        onConfirm: () => {
          onDeleteClient(deleteTarget.id);
          setDeleteTarget(null);
        },
        onCancel: () => setDeleteTarget(null)
      })
    );
  }

  CRM.Clients = Clients;
})((window.CRM = window.CRM || {}));
