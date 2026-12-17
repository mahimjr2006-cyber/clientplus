(function (CRM) {
  const h = React.createElement;
  const { MenuIcon, PlusIcon } = CRM.Icons;

  const PAGE_META = {
    dashboard: {
      title: 'Executive Dashboard',
      subtitle: 'Overview of client portfolio, lead pipeline, and follow-ups',
      actionLabel: 'New Lead'
    },
    clients: {
      title: 'Client Registration',
      subtitle: 'Manage registered business clients and contact details',
      actionLabel: 'Add Client'
    },
    leads: {
      title: 'Lead Tracking',
      subtitle: 'Track inbound sources and move leads from New to Converted',
      actionLabel: 'Add Lead'
    },
    followups: {
      title: 'Follow-up Management',
      subtitle: 'Schedule client touchpoints, notes, and completion status',
      actionLabel: 'Schedule Follow-up'
    },
    reports: {
      title: 'Business Reports',
      subtitle: 'Analytics and exportable summaries across clients, leads, and follow-ups',
      actionLabel: null
    }
  };

  const QUICK_LINKS = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'clients', label: 'Clients' },
    { id: 'leads', label: 'Leads' },
    { id: 'followups', label: 'Follow-ups' },
    { id: 'reports', label: 'Reports' }
  ];

  function Header({ activeTab, onSelectTab, onOpenMobileMenu, onPrimaryAction }) {
    const meta = PAGE_META[activeTab] || PAGE_META.dashboard;
    const formattedToday = new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    return h(
      'header',
      { className: 'top-header' },
      h(
        'div',
        { className: 'header-left' },
        h(
          'button',
          {
            type: 'button',
            className: 'mobile-menu-btn',
            onClick: onOpenMobileMenu,
            'aria-label': 'Open navigation menu'
          },
          h(MenuIcon, { size: 20 })
        ),
        h(
          'div',
          { className: 'header-title-group' },
          h('h1', { className: 'header-title' }, meta.title),
          h('p', { className: 'header-subtitle' }, meta.subtitle)
        )
      ),
      h(
        'div',
        { className: 'header-actions' },
        h(
          'nav',
          { className: 'header-quick-links', 'aria-label': 'Quick section navigation' },
          QUICK_LINKS.map((item) =>
            h(
              'button',
              {
                key: item.id,
                type: 'button',
                className:
                  'header-link-btn' + (activeTab === item.id ? ' active' : ''),
                onClick: () => onSelectTab(item.id)
              },
              item.label
            )
          )
        ),
        h('span', { className: 'date-pill' }, formattedToday),
        meta.actionLabel
          ? h(
              'button',
              {
                type: 'button',
                className: 'btn btn-primary',
                onClick: onPrimaryAction
              },
              h(PlusIcon, { size: 16 }),
              h('span', null, meta.actionLabel)
            )
          : null
      )
    );
  }

  CRM.Header = Header;
})((window.CRM = window.CRM || {}));
