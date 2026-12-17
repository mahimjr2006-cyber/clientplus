(function (CRM) {
  const h = React.createElement;
  const {
    BrandBriefcaseIcon,
    ClientsIcon,
    CloseIcon,
    DashboardIcon,
    DatabaseIcon,
    FollowUpsIcon,
    LeadsIcon,
    LogOutIcon,
    RefreshIcon,
    ReportsIcon
  } = CRM.Icons;
  const { getInitials } = CRM.validation;

  function Sidebar(props) {
    const {
      activeTab,
      onSelectTab,
      isOpenMobile,
      onCloseMobile,
      counts,
      onRequestResetData,
      currentUser,
      onLogout
    } = props;

    const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon, badge: null },
      { id: 'clients', label: 'Clients', icon: ClientsIcon, badge: counts.clients },
      { id: 'leads', label: 'Lead Tracking', icon: LeadsIcon, badge: counts.leads },
      {
        id: 'followups',
        label: 'Follow-ups',
        icon: FollowUpsIcon,
        badge: counts.pendingFollowUps
      },
      { id: 'reports', label: 'Reports', icon: ReportsIcon, badge: null }
    ];

    function handleNavClick(tabId) {
      onSelectTab(tabId);
      onCloseMobile();
    }

    return h(
      React.Fragment,
      null,
      isOpenMobile
        ? h('div', {
            className: 'sidebar-backdrop',
            onClick: onCloseMobile,
            'aria-hidden': 'true'
          })
        : null,
      h(
        'aside',
        {
          className: 'sidebar' + (isOpenMobile ? ' open' : ''),
          'aria-label': 'Primary Navigation'
        },
        h(
          'div',
          { className: 'sidebar-brand' },
          h(
            'div',
            {
              className: 'brand-lockup',
              style: { cursor: 'pointer' },
              onClick: () => handleNavClick('dashboard')
            },
            h('div', { className: 'brand-logo' }, h(BrandBriefcaseIcon, { size: 20 })),
            h(
              'div',
              null,
              h('div', { className: 'brand-title' }, 'ClientPulse'),
              h('div', { className: 'brand-subtitle' }, 'Business CRM Suite')
            )
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'sidebar-close-btn',
              onClick: onCloseMobile,
              'aria-label': 'Close navigation menu'
            },
            h(CloseIcon, { size: 18 })
          )
        ),
        h(
          'nav',
          { className: 'sidebar-nav' },
          h('div', { className: 'sidebar-section-label' }, 'Workspace'),
          navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return h(
              'button',
              {
                key: item.id,
                type: 'button',
                className: 'nav-item' + (isActive ? ' active' : ''),
                onClick: () => handleNavClick(item.id)
              },
              h(
                'span',
                { className: 'nav-item-left' },
                h(Icon, { size: 18 }),
                h('span', null, item.label)
              ),
              item.badge !== null
                ? h('span', { className: 'nav-badge' }, item.badge)
                : null
            );
          })
        ),
        h(
          'div',
          { className: 'sidebar-footer' },
          currentUser
            ? h(
                'div',
                { className: 'sidebar-user-card' },
                h(
                  'div',
                  { className: 'sidebar-user-info' },
                  h(
                    'div',
                    { className: 'sidebar-user-avatar' },
                    getInitials(currentUser.name)
                  ),
                  h(
                    'div',
                    { className: 'sidebar-user-text' },
                    h('div', { className: 'sidebar-user-name' }, currentUser.name),
                    h(
                      'div',
                      { className: 'sidebar-user-role' },
                      currentUser.role || currentUser.email
                    )
                  )
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'logout-icon-btn',
                    title: 'Sign Out',
                    'aria-label': 'Sign Out',
                    onClick: () => {
                      onCloseMobile();
                      onLogout();
                    }
                  },
                  h(LogOutIcon, { size: 15 })
                )
              )
            : null,
          h(
            'div',
            { className: 'sidebar-storage-card' },
            h(
              'div',
              { className: 'storage-card-title' },
              h(DatabaseIcon, { size: 14 }),
              h('span', null, 'LocalStorage Synced')
            ),
            h(
              'p',
              { className: 'storage-card-desc' },
              'All clients, leads, and follow-ups are saved automatically in your browser.'
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-soft-blue btn-sm btn-full',
                onClick: () => {
                  onCloseMobile();
                  onRequestResetData();
                }
              },
              h(RefreshIcon, { size: 14 }),
              'Reset Sample Data'
            )
          )
        )
      )
    );
  }

  CRM.Sidebar = Sidebar;
})((window.CRM = window.CRM || {}));
