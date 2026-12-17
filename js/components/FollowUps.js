(function (CRM) {
  const h = React.createElement;
  const { useEffect, useMemo, useState } = React;
  const {
    CheckCircleIcon,
    CloseIcon,
    EditIcon,
    FollowUpsIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon
  } = CRM.Icons;
  const Modal = CRM.Modal;
  const ConfirmDialog = CRM.ConfirmDialog;
  const { FOLLOWUP_STATUSES, getTodayISO } = CRM.sampleData;
  const { formatReadableDate, validateFollowUpForm } = CRM.validation;

  function FollowUps({
    followUps,
    clients,
    onAddFollowUp,
    onUpdateFollowUp,
    onToggleStatus,
    onDeleteFollowUp,
    externalModalSignal
  }) {
    const todayISO = getTodayISO();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusTab, setStatusTab] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFollowUp, setEditingFollowUp] = useState(null);
    const [formValues, setFormValues] = useState({
      clientId: '',
      clientName: '',
      date: todayISO,
      notes: '',
      status: 'Pending'
    });
    const [formErrors, setFormErrors] = useState({});
    const [deleteTarget, setDeleteTarget] = useState(null);

    useEffect(() => {
      if (externalModalSignal > 0) {
        openAddModal();
      }
    }, [externalModalSignal]);

    const counts = useMemo(() => {
      const pending = followUps.filter((f) => f.status === 'Pending').length;
      const completed = followUps.filter((f) => f.status === 'Completed').length;
      const overdue = followUps.filter(
        (f) => f.status === 'Pending' && f.date < todayISO
      ).length;
      return {
        all: followUps.length,
        pending,
        completed,
        overdue
      };
    }, [followUps, todayISO]);

    const filteredFollowUps = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return [...followUps]
        .filter((item) => {
          if (statusTab === 'Pending' && item.status !== 'Pending') return false;
          if (statusTab === 'Completed' && item.status !== 'Completed') return false;
          if (
            statusTab === 'Overdue' &&
            !(item.status === 'Pending' && item.date < todayISO)
          ) {
            return false;
          }
          if (!q) return true;
          return [item.clientName, item.notes, item.date, item.status].some((field) =>
            String(field || '').toLowerCase().includes(q)
          );
        })
        .sort((a, b) => {
          if (a.status !== b.status) {
            return a.status === 'Pending' ? -1 : 1;
          }
          return a.date.localeCompare(b.date);
        });
    }, [followUps, searchQuery, statusTab, todayISO]);

    function openAddModal() {
      const defaultClient = clients[0] || null;
      setEditingFollowUp(null);
      setFormValues({
        clientId: defaultClient ? defaultClient.id : '',
        clientName: defaultClient ? defaultClient.name : '',
        date: todayISO,
        notes: '',
        status: 'Pending'
      });
      setFormErrors({});
      setIsModalOpen(true);
    }

    function openEditModal(item) {
      setEditingFollowUp(item);
      setFormValues({
        clientId: item.clientId || '',
        clientName: item.clientName,
        date: item.date,
        notes: item.notes,
        status: item.status
      });
      setFormErrors({});
      setIsModalOpen(true);
    }

    function closeModal() {
      setIsModalOpen(false);
      setEditingFollowUp(null);
      setFormErrors({});
    }

    function handleClientSelect(selectedClientId) {
      const found = clients.find((c) => c.id === selectedClientId);
      setFormValues((prev) => ({
        ...prev,
        clientId: selectedClientId,
        clientName: found ? found.name : ''
      }));
      if (formErrors.clientName) {
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next.clientName;
          return next;
        });
      }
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
      const errors = validateFollowUpForm(formValues);
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      const cleaned = {
        clientId: formValues.clientId || null,
        clientName: formValues.clientName.trim(),
        date: formValues.date,
        notes: formValues.notes.trim(),
        status: formValues.status
      };

      if (editingFollowUp) {
        onUpdateFollowUp(editingFollowUp.id, cleaned);
      } else {
        onAddFollowUp(cleaned);
      }
      closeModal();
    }

    const clientChoicesMissingCurrent =
      editingFollowUp &&
      formValues.clientName &&
      !clients.some((c) => c.name === formValues.clientName);

    const matchedClient = clients.find((c) => c.name === formValues.clientName);
    const selectClientValue = clients.some((c) => c.id === formValues.clientId)
      ? formValues.clientId
      : matchedClient
      ? matchedClient.id
      : '';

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
            {
              className: 'tab-pills',
              role: 'tablist',
              'aria-label': 'Follow-up status filter'
            },
            [
              { id: 'All', label: `All (${counts.all})` },
              { id: 'Pending', label: `Pending (${counts.pending})` },
              { id: 'Completed', label: `Completed (${counts.completed})` },
              { id: 'Overdue', label: `Overdue (${counts.overdue})` }
            ].map((tab) =>
              h(
                'button',
                {
                  key: tab.id,
                  type: 'button',
                  role: 'tab',
                  'aria-selected': statusTab === tab.id,
                  className: 'tab-pill' + (statusTab === tab.id ? ' active' : ''),
                  onClick: () => setStatusTab(tab.id)
                },
                tab.label
              )
            )
          ),

          h(
            'div',
            { className: 'search-box' },
            h('span', { className: 'search-icon' }, h(SearchIcon, { size: 16 })),
            h('input', {
              type: 'text',
              className: 'search-input',
              placeholder: 'Search by client name or notes...',
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              'aria-label': 'Search follow-ups'
            }),
            searchQuery
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'search-clear-btn',
                    onClick: () => setSearchQuery(''),
                    'aria-label': 'Clear follow-up search'
                  },
                  h(CloseIcon, { size: 14 })
                )
              : null
          )
        ),

        h(
          'button',
          { type: 'button', className: 'btn btn-primary', onClick: openAddModal },
          h(PlusIcon, { size: 16 }),
          'Schedule Follow-up'
        )
      ),

      h(
        'div',
        { className: 'card' },
        filteredFollowUps.length === 0
          ? h(
              'div',
              { className: 'empty-state' },
              h(
                'div',
                { className: 'empty-state-icon' },
                h(FollowUpsIcon, { size: 24 })
              ),
              h('h4', null, 'No follow-ups in this view'),
              h(
                'p',
                null,
                searchQuery || statusTab !== 'All'
                  ? 'Try switching tabs or clearing the search box.'
                  : 'Schedule a follow-up to track client commitments and dates.'
              ),
              searchQuery || statusTab !== 'All'
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-secondary',
                      onClick: () => {
                        setSearchQuery('');
                        setStatusTab('All');
                      }
                    },
                    'Show All Follow-ups'
                  )
                : h(
                    'button',
                    {
                      type: 'button',
                      className: 'btn btn-primary',
                      onClick: openAddModal
                    },
                    h(PlusIcon, { size: 16 }),
                    'Schedule Follow-up'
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
                      h('th', null, 'Follow-up Date'),
                      h('th', null, 'Client Name'),
                      h('th', null, 'Follow-up Notes'),
                      h('th', null, 'Status'),
                      h('th', { style: { width: '205px' } }, 'Actions')
                    )
                  ),
                  h(
                    'tbody',
                    null,
                    filteredFollowUps.map((item) => {
                      const isOverdue =
                        item.status === 'Pending' && item.date < todayISO;
                      return h(
                        'tr',
                        { key: item.id },
                        h(
                          'td',
                          { style: { whiteSpace: 'nowrap' } },
                          h(
                            'div',
                            { className: 'cell-primary' },
                            formatReadableDate(item.date)
                          ),
                          isOverdue
                            ? h(
                                'span',
                                {
                                  className: 'badge badge-overdue',
                                  style: { marginTop: '4px' }
                                },
                                'Overdue'
                              )
                            : null
                        ),
                        h(
                          'td',
                          null,
                          h('span', { className: 'cell-primary' }, item.clientName)
                        ),
                        h('td', { style: { maxWidth: '420px' } }, item.notes),
                        h(
                          'td',
                          null,
                          h(
                            'span',
                            {
                              className:
                                'badge ' +
                                (item.status === 'Completed'
                                  ? 'badge-completed'
                                  : 'badge-pending')
                            },
                            item.status
                          )
                        ),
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
                                className:
                                  'btn btn-xs ' +
                                  (item.status === 'Pending'
                                    ? 'btn-soft-blue'
                                    : 'btn-secondary'),
                                onClick: () => onToggleStatus(item.id)
                              },
                              h(CheckCircleIcon, { size: 13 }),
                              item.status === 'Pending'
                                ? 'Mark Completed'
                                : 'Reopen'
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'icon-btn',
                                title: 'Edit follow-up',
                                'aria-label':
                                  'Edit follow-up for ' + item.clientName,
                                onClick: () => openEditModal(item)
                              },
                              h(EditIcon, { size: 15 })
                            ),
                            h(
                              'button',
                              {
                                type: 'button',
                                className: 'icon-btn danger',
                                title: 'Delete follow-up',
                                'aria-label':
                                  'Delete follow-up for ' + item.clientName,
                                onClick: () => setDeleteTarget(item)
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
                filteredFollowUps.map((item) => {
                  const isOverdue =
                    item.status === 'Pending' && item.date < todayISO;
                  return h(
                    'div',
                    { key: item.id, className: 'mobile-item-card' },
                    h(
                      'div',
                      { className: 'mobile-item-top' },
                      h(
                        'div',
                        null,
                        h('div', { className: 'cell-primary' }, item.clientName),
                        h(
                          'div',
                          { className: 'cell-sub' },
                          formatReadableDate(item.date) +
                            (isOverdue ? ' • Overdue' : '')
                        )
                      ),
                      h(
                        'span',
                        {
                          className:
                            'badge ' +
                            (item.status === 'Completed'
                              ? 'badge-completed'
                              : 'badge-pending')
                        },
                        item.status
                      )
                    ),
                    h(
                      'div',
                      { className: 'mobile-item-meta' },
                      h('span', null, item.notes)
                    ),
                    h(
                      'div',
                      { className: 'mobile-item-actions' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'btn btn-soft-blue btn-xs',
                          onClick: () => onToggleStatus(item.id)
                        },
                        item.status === 'Pending' ? 'Mark Completed' : 'Reopen'
                      ),
                      h(
                        'div',
                        { className: 'actions-cell' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'icon-btn',
                            'aria-label': 'Edit follow-up for ' + item.clientName,
                            onClick: () => openEditModal(item)
                          },
                          h(EditIcon, { size: 15 })
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'icon-btn danger',
                            'aria-label':
                              'Delete follow-up for ' + item.clientName,
                            onClick: () => setDeleteTarget(item)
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

      /* Add / Edit Follow-up Modal */
      h(
        Modal,
        {
          isOpen: isModalOpen,
          onClose: closeModal,
          title: editingFollowUp ? 'Edit Follow-up' : 'Schedule Client Follow-up',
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
              { type: 'submit', form: 'followup-form', className: 'btn btn-primary' },
              editingFollowUp ? 'Save Follow-up' : 'Create Follow-up'
            )
          )
        },
        h(
          'form',
          { id: 'followup-form', onSubmit: handleSubmit, noValidate: true },
          h(
            'div',
            { className: 'form-grid' },
            h(
              'div',
              { className: 'form-group full' },
              h(
                'label',
                { htmlFor: 'fu-client', className: 'form-label' },
                'Client Name ',
                h('span', { className: 'required-star' }, '*')
              ),
              clients.length > 0
                ? h(
                    'select',
                    {
                      id: 'fu-client',
                      className:
                        'form-control' +
                        (formErrors.clientName ? ' has-error' : ''),
                      value: selectClientValue,
                      onChange: (e) => handleClientSelect(e.target.value)
                    },
                    h('option', { value: '' }, 'Select a registered client...'),
                    clientChoicesMissingCurrent
                      ? h(
                          'option',
                          { value: '' },
                          formValues.clientName + ' (archived)'
                        )
                      : null,
                    clients.map((c) =>
                      h(
                        'option',
                        { key: c.id, value: c.id },
                        `${c.name} — ${c.company}`
                      )
                    )
                  )
                : h('input', {
                    id: 'fu-client',
                    type: 'text',
                    className:
                      'form-control' +
                      (formErrors.clientName ? ' has-error' : ''),
                    placeholder: 'Enter client name',
                    value: formValues.clientName,
                    onChange: (e) => handleFieldChange('clientName', e.target.value)
                  }),
              formErrors.clientName
                ? h('span', { className: 'form-error' }, formErrors.clientName)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'fu-date', className: 'form-label' },
                'Follow-up Date ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('input', {
                id: 'fu-date',
                type: 'date',
                className: 'form-control' + (formErrors.date ? ' has-error' : ''),
                value: formValues.date,
                onChange: (e) => handleFieldChange('date', e.target.value)
              }),
              formErrors.date
                ? h('span', { className: 'form-error' }, formErrors.date)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { htmlFor: 'fu-status', className: 'form-label' },
                'Status ',
                h('span', { className: 'required-star' }, '*')
              ),
              h(
                'select',
                {
                  id: 'fu-status',
                  className:
                    'form-control' + (formErrors.status ? ' has-error' : ''),
                  value: formValues.status,
                  onChange: (e) => handleFieldChange('status', e.target.value)
                },
                FOLLOWUP_STATUSES.map((st) =>
                  h('option', { key: st, value: st }, st)
                )
              ),
              formErrors.status
                ? h('span', { className: 'form-error' }, formErrors.status)
                : null
            ),

            h(
              'div',
              { className: 'form-group full' },
              h(
                'label',
                { htmlFor: 'fu-notes', className: 'form-label' },
                'Follow-up Notes ',
                h('span', { className: 'required-star' }, '*')
              ),
              h('textarea', {
                id: 'fu-notes',
                className: 'form-control' + (formErrors.notes ? ' has-error' : ''),
                placeholder:
                  'Describe discussion points, deliverables, or next actions...',
                value: formValues.notes,
                onChange: (e) => handleFieldChange('notes', e.target.value)
              }),
              formErrors.notes
                ? h('span', { className: 'form-error' }, formErrors.notes)
                : null
            )
          )
        )
      ),

      h(ConfirmDialog, {
        isOpen: Boolean(deleteTarget),
        title: 'Delete Follow-up',
        message: deleteTarget
          ? `Remove the follow-up scheduled for "${deleteTarget.clientName}" on ${formatReadableDate(
              deleteTarget.date
            )}?`
          : '',
        confirmLabel: 'Delete Follow-up',
        onConfirm: () => {
          onDeleteFollowUp(deleteTarget.id);
          setDeleteTarget(null);
        },
        onCancel: () => setDeleteTarget(null)
      })
    );
  }

  CRM.FollowUps = FollowUps;
})((window.CRM = window.CRM || {}));
