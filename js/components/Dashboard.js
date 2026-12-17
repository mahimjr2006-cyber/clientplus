(function (CRM) {
  const h = React.createElement;
  const { useMemo, useState } = React;
  const {
    CheckCircleIcon,
    ClientsIcon,
    ClockIcon,
    LeadsIcon,
    PlusIcon,
    ReportsIcon
  } = CRM.Icons;
  const { LEAD_SOURCES, LEAD_STATUSES, getTodayISO } = CRM.sampleData;
  const { formatReadableDate, getInitials } = CRM.validation;

  const STATUS_COLORS = {
    New: '#2563eb',
    Contacted: '#4f46e5',
    Interested: '#d97706',
    Converted: '#059669',
    Lost: '#dc2626'
  };

  const SOURCE_COLORS = [
    '#1d4ed8',
    '#3b82f6',
    '#0284c7',
    '#6366f1',
    '#0ea5e9',
    '#64748b'
  ];

  function Dashboard({
    clients,
    leads,
    followUps,
    onNavigate,
    onQuickAddClient,
    onQuickAddLead,
    onToggleFollowUpStatus
  }) {
    const [hoveredSource, setHoveredSource] = useState(null);
    const todayISO = getTodayISO();

    const metrics = useMemo(() => {
      const totalClients = clients.length;
      const totalLeads = leads.length;
      const convertedLeads = leads.filter((l) => l.status === 'Converted').length;
      const conversionRate = totalLeads
        ? Math.round((convertedLeads / totalLeads) * 100)
        : 0;
      const pendingFollowUpsList = followUps.filter((f) => f.status === 'Pending');
      const pendingFollowUps = pendingFollowUpsList.length;
      const overdueFollowUps = pendingFollowUpsList.filter(
        (f) => f.date < todayISO
      ).length;

      return {
        totalClients,
        totalLeads,
        convertedLeads,
        conversionRate,
        pendingFollowUps,
        overdueFollowUps
      };
    }, [clients, leads, followUps, todayISO]);

    const statusBreakdown = useMemo(() => {
      const total = leads.length || 1;
      return LEAD_STATUSES.map((status) => {
        const count = leads.filter((l) => l.status === status).length;
        return {
          status,
          count,
          pct: Math.round((count / total) * 100),
          color: STATUS_COLORS[status]
        };
      });
    }, [leads]);

    const sourceDistribution = useMemo(() => {
      const total = leads.length;
      const items = LEAD_SOURCES.map((source, idx) => {
        const count = leads.filter((l) => l.source === source).length;
        return {
          source,
          count,
          pct: total ? Math.round((count / total) * 100) : 0,
          color: SOURCE_COLORS[idx % SOURCE_COLORS.length]
        };
      }).filter((item) => item.count > 0);

      const radius = 64;
      const circumference = 2 * Math.PI * radius;
      let cumulativeOffset = 0;

      const segments = items.map((item) => {
        const ratio = total ? item.count / total : 0;
        const strokeLength = ratio * circumference;
        const segment = {
          ...item,
          strokeLength,
          strokeOffset: -cumulativeOffset
        };
        cumulativeOffset += strokeLength;
        return segment;
      });

      return { total, radius, circumference, segments };
    }, [leads]);

    const followUpSummaryBars = useMemo(() => {
      const pending = followUps.filter((f) => f.status === 'Pending');
      const overdue = pending.filter((f) => f.date < todayISO).length;
      const dueToday = pending.filter((f) => f.date === todayISO).length;
      const upcoming = pending.filter((f) => f.date > todayISO).length;
      const completed = followUps.filter((f) => f.status === 'Completed').length;
      const maxVal = Math.max(overdue, dueToday, upcoming, completed, 1);

      return [
        { label: 'Overdue', value: overdue, heightPct: (overdue / maxVal) * 100 },
        { label: 'Due Today', value: dueToday, heightPct: (dueToday / maxVal) * 100 },
        { label: 'Upcoming', value: upcoming, heightPct: (upcoming / maxVal) * 100 },
        { label: 'Completed', value: completed, heightPct: (completed / maxVal) * 100 }
      ];
    }, [followUps, todayISO]);

    const upcomingFollowUps = useMemo(() => {
      return [...followUps]
        .filter((f) => f.status === 'Pending')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5);
    }, [followUps]);

    const recentClients = useMemo(() => {
      return [...clients]
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .slice(0, 5);
    }, [clients]);

    const activeSource = hoveredSource
      ? sourceDistribution.segments.find((s) => s.source === hoveredSource)
      : null;

    return h(
      'div',
      null,
      /* Website Hero Welcome Banner */
      h(
        'section',
        { className: 'hero-banner', 'aria-label': 'Workspace Welcome' },
        h(
          'div',
          { className: 'hero-content' },
          h('div', { className: 'hero-eyebrow' }, 'ClientPulse Business Portal'),
          h(
            'h2',
            { className: 'hero-title' },
            'Manage Clients, Convert Leads & Stay Ahead of Follow-ups'
          ),
          h(
            'p',
            { className: 'hero-desc' },
            'Your centralized CRM command center. Track inbound leads from discovery to conversion, keep client records up to date, and export executive reports anytime.'
          )
        ),
        h(
          'div',
          { className: 'hero-actions' },
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-hero-light',
              onClick: onQuickAddClient
            },
            h(PlusIcon, { size: 16 }),
            'Add Client'
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-hero-outline',
              onClick: onQuickAddLead
            },
            h(PlusIcon, { size: 16 }),
            'Add Lead'
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-hero-outline',
              onClick: () => onNavigate('reports')
            },
            h(ReportsIcon, { size: 16 }),
            'View Reports'
          )
        )
      ),

      /* KPI Cards */
      h(
        'section',
        { className: 'kpi-grid', 'aria-label': 'Key Performance Metrics' },
        h(
          'div',
          {
            className: 'kpi-card clickable',
            role: 'button',
            tabIndex: 0,
            onClick: () => onNavigate('clients'),
            onKeyDown: (e) => e.key === 'Enter' && onNavigate('clients')
          },
          h(
            'div',
            { className: 'kpi-top' },
            h(
              'div',
              null,
              h('div', { className: 'kpi-label' }, 'Total Clients'),
              h('div', { className: 'kpi-value' }, metrics.totalClients)
            ),
            h('div', { className: 'kpi-icon blue' }, h(ClientsIcon, { size: 22 }))
          ),
          h(
            'div',
            { className: 'kpi-footer' },
            h('span', null, 'Active registered accounts'),
            h('span', { className: 'kpi-highlight' }, 'View directory →')
          )
        ),

        h(
          'div',
          {
            className: 'kpi-card clickable',
            role: 'button',
            tabIndex: 0,
            onClick: () => onNavigate('leads'),
            onKeyDown: (e) => e.key === 'Enter' && onNavigate('leads')
          },
          h(
            'div',
            { className: 'kpi-top' },
            h(
              'div',
              null,
              h('div', { className: 'kpi-label' }, 'Total Leads'),
              h('div', { className: 'kpi-value' }, metrics.totalLeads)
            ),
            h('div', { className: 'kpi-icon indigo' }, h(LeadsIcon, { size: 22 }))
          ),
          h(
            'div',
            { className: 'kpi-footer' },
            h('span', null, `Across ${LEAD_SOURCES.length} channels`),
            h('span', { className: 'kpi-highlight' }, 'Manage leads →')
          )
        ),

        h(
          'div',
          {
            className: 'kpi-card clickable',
            role: 'button',
            tabIndex: 0,
            onClick: () => onNavigate('leads'),
            onKeyDown: (e) => e.key === 'Enter' && onNavigate('leads')
          },
          h(
            'div',
            { className: 'kpi-top' },
            h(
              'div',
              null,
              h('div', { className: 'kpi-label' }, 'Converted Leads'),
              h('div', { className: 'kpi-value' }, metrics.convertedLeads)
            ),
            h(
              'div',
              { className: 'kpi-icon emerald' },
              h(CheckCircleIcon, { size: 22 })
            )
          ),
          h(
            'div',
            { className: 'kpi-footer' },
            h('span', null, 'Conversion rate'),
            h(
              'span',
              { className: 'kpi-highlight success' },
              `${metrics.conversionRate}% won`
            )
          )
        ),

        h(
          'div',
          {
            className: 'kpi-card clickable',
            role: 'button',
            tabIndex: 0,
            onClick: () => onNavigate('followups'),
            onKeyDown: (e) => e.key === 'Enter' && onNavigate('followups')
          },
          h(
            'div',
            { className: 'kpi-top' },
            h(
              'div',
              null,
              h('div', { className: 'kpi-label' }, 'Pending Follow-ups'),
              h('div', { className: 'kpi-value' }, metrics.pendingFollowUps)
            ),
            h('div', { className: 'kpi-icon amber' }, h(ClockIcon, { size: 22 }))
          ),
          h(
            'div',
            { className: 'kpi-footer' },
            h('span', null, 'Action items scheduled'),
            h(
              'span',
              {
                className:
                  'kpi-highlight' +
                  (metrics.overdueFollowUps > 0 ? ' danger' : '')
              },
              metrics.overdueFollowUps > 0
                ? `${metrics.overdueFollowUps} overdue`
                : 'On schedule'
            )
          )
        )
      ),

      /* Charts Row */
      h(
        'section',
        { className: 'dashboard-charts-grid', 'aria-label': 'Dashboard Analytics' },
        h(
          'div',
          { className: 'card' },
          h(
            'div',
            { className: 'card-header' },
            h(
              'div',
              null,
              h('h2', { className: 'card-title' }, 'Lead Pipeline by Status'),
              h(
                'p',
                { className: 'card-subtitle' },
                `Distribution across all ${metrics.totalLeads} tracked leads`
              )
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-soft-blue btn-xs',
                onClick: () => onNavigate('reports')
              },
              'Full Report'
            )
          ),
          h(
            'div',
            { className: 'card-body' },
            leads.length === 0
              ? h(
                  'div',
                  { className: 'empty-state' },
                  h('p', null, 'No leads available yet. Add a lead to populate the chart.')
                )
              : h(
                  'div',
                  { className: 'bar-chart-list' },
                  statusBreakdown.map((item) =>
                    h(
                      'div',
                      { key: item.status, className: 'bar-chart-row' },
                      h(
                        'div',
                        { className: 'bar-chart-meta' },
                        h(
                          'span',
                          { className: 'bar-chart-label' },
                          h('span', {
                            className: 'bar-dot',
                            style: { backgroundColor: item.color }
                          }),
                          item.status
                        ),
                        h(
                          'span',
                          { className: 'bar-chart-count' },
                          `${item.count} (${item.pct}%)`
                        )
                      ),
                      h(
                        'div',
                        { className: 'bar-track' },
                        h('div', {
                          className: 'bar-fill',
                          style: {
                            width: item.pct + '%',
                            backgroundColor: item.color
                          }
                        })
                      )
                    )
                  )
                )
          )
        ),

        h(
          'div',
          { className: 'card' },
          h(
            'div',
            { className: 'card-header' },
            h(
              'div',
              null,
              h('h2', { className: 'card-title' }, 'Lead Acquisition Sources'),
              h('p', { className: 'card-subtitle' }, 'Hover a channel to inspect share')
            )
          ),
          h(
            'div',
            { className: 'card-body' },
            sourceDistribution.total === 0
              ? h(
                  'div',
                  { className: 'empty-state' },
                  h('p', null, 'No lead source data to display yet.')
                )
              : h(
                  'div',
                  { className: 'donut-layout' },
                  h(
                    'div',
                    { className: 'donut-svg-wrap' },
                    h(
                      'svg',
                      {
                        width: 176,
                        height: 176,
                        viewBox: '0 0 176 176',
                        'aria-label': 'Lead sources donut chart'
                      },
                      h('circle', {
                        cx: 88,
                        cy: 88,
                        r: sourceDistribution.radius,
                        fill: 'transparent',
                        stroke: '#eff6ff',
                        strokeWidth: 22
                      }),
                      h(
                        'g',
                        { transform: 'rotate(-90 88 88)' },
                        sourceDistribution.segments.map((seg) =>
                          h('circle', {
                            key: seg.source,
                            cx: 88,
                            cy: 88,
                            r: sourceDistribution.radius,
                            fill: 'transparent',
                            stroke: seg.color,
                            strokeWidth: hoveredSource === seg.source ? 26 : 22,
                            strokeDasharray: `${seg.strokeLength} ${sourceDistribution.circumference}`,
                            strokeDashoffset: seg.strokeOffset,
                            style: {
                              cursor: 'pointer',
                              transition: 'stroke-width 0.15s ease'
                            },
                            onMouseEnter: () => setHoveredSource(seg.source),
                            onMouseLeave: () => setHoveredSource(null)
                          })
                        )
                      )
                    ),
                    h(
                      'div',
                      { className: 'donut-center' },
                      h(
                        'span',
                        { className: 'donut-center-num' },
                        activeSource ? activeSource.count : sourceDistribution.total
                      ),
                      h(
                        'span',
                        { className: 'donut-center-label' },
                        activeSource ? activeSource.source : 'Total Leads'
                      )
                    )
                  ),
                  h(
                    'div',
                    { className: 'donut-legend' },
                    sourceDistribution.segments.map((seg) =>
                      h(
                        'div',
                        {
                          key: seg.source,
                          className: 'legend-item',
                          onMouseEnter: () => setHoveredSource(seg.source),
                          onMouseLeave: () => setHoveredSource(null)
                        },
                        h(
                          'span',
                          { className: 'legend-left' },
                          h('span', {
                            className: 'bar-dot',
                            style: { backgroundColor: seg.color }
                          }),
                          seg.source
                        ),
                        h(
                          'span',
                          { className: 'legend-right' },
                          `${seg.count} (${seg.pct}%)`
                        )
                      )
                    )
                  )
                )
          )
        )
      ),

      /* Bottom Row */
      h(
        'section',
        { className: 'dashboard-bottom-grid' },
        h(
          'div',
          { className: 'card' },
          h(
            'div',
            { className: 'card-header' },
            h(
              'div',
              null,
              h('h2', { className: 'card-title' }, 'Follow-up Workload Chart'),
              h('p', { className: 'card-subtitle' }, 'Status breakdown by schedule urgency')
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-soft-blue btn-xs',
                onClick: () => onNavigate('followups')
              },
              'Open Follow-ups'
            )
          ),
          h(
            'div',
            { className: 'card-body' },
            h(
              'div',
              {
                className: 'vbar-chart',
                role: 'img',
                'aria-label': 'Follow-up workload bar chart'
              },
              followUpSummaryBars.map((bar) =>
                h(
                  'div',
                  { key: bar.label, className: 'vbar-col' },
                  h('span', { className: 'vbar-value' }, bar.value),
                  h(
                    'div',
                    { className: 'vbar-track' },
                    h('div', {
                      className: 'vbar-fill',
                      style: {
                        height:
                          (bar.value === 0 ? 0 : Math.max(bar.heightPct, 10)) + '%'
                      }
                    })
                  ),
                  h('span', { className: 'vbar-label' }, bar.label)
                )
              )
            )
          )
        ),

        h(
          'div',
          { className: 'card' },
          h(
            'div',
            { className: 'card-header' },
            h(
              'div',
              null,
              h('h2', { className: 'card-title' }, 'Pending Follow-ups Queue'),
              h('p', { className: 'card-subtitle' }, 'Next scheduled client actions')
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'btn btn-soft-blue btn-xs',
                onClick: () => onNavigate('followups')
              },
              'View All'
            )
          ),
          upcomingFollowUps.length === 0
            ? h(
                'div',
                { className: 'empty-state' },
                h('h4', null, 'All caught up'),
                h('p', null, 'There are no pending follow-ups right now.')
              )
            : h(
                'div',
                { className: 'list-stack' },
                upcomingFollowUps.map((item) => {
                  const isOverdue = item.date < todayISO;
                  return h(
                    'div',
                    { key: item.id, className: 'list-row' },
                    h(
                      'div',
                      { className: 'list-row-main' },
                      h(
                        'div',
                        { className: 'list-row-title' },
                        item.clientName,
                        ' ',
                        h(
                          'span',
                          {
                            className:
                              'badge ' +
                              (isOverdue ? 'badge-overdue' : 'badge-pending'),
                            style: { marginLeft: '6px' }
                          },
                          isOverdue ? 'Overdue' : formatReadableDate(item.date)
                        )
                      ),
                      h('div', { className: 'list-row-desc' }, item.notes)
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'btn btn-secondary btn-xs',
                        onClick: () => onToggleFollowUpStatus(item.id)
                      },
                      'Mark Done'
                    )
                  );
                })
              )
        )
      ),

      /* Recent Clients Strip */
      h(
        'section',
        { className: 'card', style: { marginTop: '18px' } },
        h(
          'div',
          { className: 'card-header' },
          h(
            'div',
            null,
            h('h2', { className: 'card-title' }, 'Recently Registered Clients'),
            h(
              'p',
              { className: 'card-subtitle' },
              'Latest accounts added to your client registry'
            )
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'btn btn-soft-blue btn-xs',
              onClick: () => onNavigate('clients')
            },
            'Manage Clients'
          )
        ),
        recentClients.length === 0
          ? h(
              'div',
              { className: 'empty-state' },
              h('p', null, 'No registered clients yet.')
            )
          : h(
              'div',
              { className: 'table-responsive', style: { display: 'block' } },
              h(
                'table',
                { className: 'data-table' },
                h(
                  'thead',
                  null,
                  h(
                    'tr',
                    null,
                    h('th', null, 'Client'),
                    h('th', null, 'Company'),
                    h('th', null, 'Email'),
                    h('th', null, 'Phone')
                  )
                ),
                h(
                  'tbody',
                  null,
                  recentClients.map((client) =>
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
                          h('span', { className: 'cell-primary' }, client.name)
                        )
                      ),
                      h('td', null, client.company),
                      h('td', null, client.email),
                      h('td', null, client.phone)
                    )
                  )
                )
              )
            )
      )
    );
  }

  CRM.Dashboard = Dashboard;
})((window.CRM = window.CRM || {}));
