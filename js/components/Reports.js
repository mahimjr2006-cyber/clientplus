(function (CRM) {
  const h = React.createElement;
  const { useMemo, useState } = React;
  const { DownloadIcon, PrinterIcon } = CRM.Icons;
  const { LEAD_SOURCES, LEAD_STATUSES, getTodayISO } = CRM.sampleData;
  const { downloadCsv } = CRM.exportCsv;
  const { formatReadableDate } = CRM.validation;

  function Reports({ clients, leads, followUps, onNotify }) {
    const [reportTab, setReportTab] = useState('clients');
    const todayISO = getTodayISO();

    const clientMetrics = useMemo(() => {
      const companyCounts = {};
      clients.forEach((c) => {
        const key = c.company || 'Unassigned';
        companyCounts[key] = (companyCounts[key] || 0) + 1;
      });
      const uniqueCompanies = Object.keys(companyCounts).length;

      const rows = clients.map((client) => {
        const clientFollowUps = followUps.filter(
          (f) => f.clientId === client.id || f.clientName === client.name
        );
        const pending = clientFollowUps.filter((f) => f.status === 'Pending').length;
        const completed = clientFollowUps.filter(
          (f) => f.status === 'Completed'
        ).length;
        return {
          ...client,
          totalFollowUps: clientFollowUps.length,
          pendingFollowUps: pending,
          completedFollowUps: completed
        };
      });

      return {
        totalClients: clients.length,
        uniqueCompanies,
        avgFollowUps: clients.length
          ? (followUps.length / clients.length).toFixed(1)
          : '0.0',
        rows
      };
    }, [clients, followUps]);

    const leadMetrics = useMemo(() => {
      const total = leads.length;
      const converted = leads.filter((l) => l.status === 'Converted').length;
      const lost = leads.filter((l) => l.status === 'Lost').length;
      const active = total - converted - lost;
      const conversionRate = total ? ((converted / total) * 100).toFixed(1) : '0.0';

      const byStatus = LEAD_STATUSES.map((status) => {
        const count = leads.filter((l) => l.status === status).length;
        const share = total ? ((count / total) * 100).toFixed(1) : '0.0';
        return { status, count, share: Number(share) };
      });

      const bySource = LEAD_SOURCES.map((source) => {
        const group = leads.filter((l) => l.source === source);
        const convertedInGroup = group.filter(
          (l) => l.status === 'Converted'
        ).length;
        const rate = group.length
          ? ((convertedInGroup / group.length) * 100).toFixed(1)
          : '0.0';
        return {
          source,
          total: group.length,
          converted: convertedInGroup,
          conversionRate: Number(rate)
        };
      });

      return {
        total,
        converted,
        active,
        lost,
        conversionRate,
        byStatus,
        bySource
      };
    }, [leads]);

    const followUpMetrics = useMemo(() => {
      const total = followUps.length;
      const completed = followUps.filter((f) => f.status === 'Completed').length;
      const pending = followUps.filter((f) => f.status === 'Pending').length;
      const overdue = followUps.filter(
        (f) => f.status === 'Pending' && f.date < todayISO
      ).length;
      const completionRate = total ? ((completed / total) * 100).toFixed(1) : '0.0';

      const rows = [...followUps].sort((a, b) => a.date.localeCompare(b.date));

      return {
        total,
        completed,
        pending,
        overdue,
        completionRate,
        rows
      };
    }, [followUps, todayISO]);

    function handleExportCsv() {
      if (reportTab === 'clients') {
        downloadCsv(
          `client-report-${todayISO}.csv`,
          [
            'Client Name',
            'Company',
            'Phone',
            'Email',
            'Registered Date',
            'Pending Follow-ups',
            'Completed Follow-ups'
          ],
          clientMetrics.rows.map((r) => [
            r.name,
            r.company,
            r.phone,
            r.email,
            r.createdAt || '',
            r.pendingFollowUps,
            r.completedFollowUps
          ])
        );
        onNotify('Client report exported to CSV.', 'success');
        return;
      }

      if (reportTab === 'leads') {
        downloadCsv(
          `lead-conversion-report-${todayISO}.csv`,
          ['Lead Source', 'Total Leads', 'Converted Leads', 'Conversion Rate (%)'],
          leadMetrics.bySource.map((r) => [
            r.source,
            r.total,
            r.converted,
            r.conversionRate
          ])
        );
        onNotify('Lead conversion report exported to CSV.', 'success');
        return;
      }

      downloadCsv(
        `followup-report-${todayISO}.csv`,
        ['Follow-up Date', 'Client Name', 'Status', 'Overdue', 'Notes'],
        followUpMetrics.rows.map((r) => [
          r.date,
          r.clientName,
          r.status,
          r.status === 'Pending' && r.date < todayISO ? 'Yes' : 'No',
          r.notes
        ])
      );
      onNotify('Follow-up report exported to CSV.', 'success');
    }

    function handlePrint() {
      window.print();
    }

    return h(
      'div',
      null,
      h(
        'div',
        { className: 'page-toolbar' },
        h(
          'div',
          { className: 'tab-pills', role: 'tablist', 'aria-label': 'Report categories' },
          h(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': reportTab === 'clients',
              className: 'tab-pill' + (reportTab === 'clients' ? ' active' : ''),
              onClick: () => setReportTab('clients')
            },
            'Client Reports'
          ),
          h(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': reportTab === 'leads',
              className: 'tab-pill' + (reportTab === 'leads' ? ' active' : ''),
              onClick: () => setReportTab('leads')
            },
            'Lead Conversion Reports'
          ),
          h(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': reportTab === 'followups',
              className: 'tab-pill' + (reportTab === 'followups' ? ' active' : ''),
              onClick: () => setReportTab('followups')
            },
            'Follow-up Reports'
          )
        ),

        h(
          'div',
          { className: 'actions-cell no-print' },
          h(
            'button',
            { type: 'button', className: 'btn btn-secondary', onClick: handlePrint },
            h(PrinterIcon, { size: 16 }),
            'Print Report'
          ),
          h(
            'button',
            { type: 'button', className: 'btn btn-primary', onClick: handleExportCsv },
            h(DownloadIcon, { size: 16 }),
            'Export CSV'
          )
        )
      ),

      /* CLIENT REPORTS */
      reportTab === 'clients'
        ? h(
            'div',
            null,
            h(
              'div',
              { className: 'report-summary-grid' },
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Total Registered Clients'),
                h('div', { className: 'summary-tile-value' }, clientMetrics.totalClients),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  'Active client records in directory'
                )
              ),
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Distinct Companies'),
                h('div', { className: 'summary-tile-value' }, clientMetrics.uniqueCompanies),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  'Represented B2B organizations'
                )
              ),
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Avg. Follow-ups / Client'),
                h('div', { className: 'summary-tile-value' }, clientMetrics.avgFollowUps),
                h('div', { className: 'summary-tile-note' }, 'Account engagement density')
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
                  h('h2', { className: 'card-title' }, 'Client Portfolio Summary'),
                  h(
                    'p',
                    { className: 'card-subtitle' },
                    'Contact directory paired with follow-up activity counts'
                  )
                )
              ),
              clientMetrics.rows.length === 0
                ? h(
                    'div',
                    { className: 'empty-state' },
                    h('p', null, 'No client data available to report.')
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
                            h('th', null, 'Client'),
                            h('th', null, 'Company'),
                            h('th', null, 'Contact'),
                            h('th', null, 'Registered'),
                            h('th', null, 'Pending Follow-ups'),
                            h('th', null, 'Completed Follow-ups')
                          )
                        ),
                        h(
                          'tbody',
                          null,
                          clientMetrics.rows.map((row) =>
                            h(
                              'tr',
                              { key: row.id },
                              h('td', { className: 'cell-primary' }, row.name),
                              h('td', null, row.company),
                              h(
                                'td',
                                null,
                                h('div', null, row.email),
                                h('div', { className: 'cell-sub' }, row.phone)
                              ),
                              h('td', null, formatReadableDate(row.createdAt)),
                              h(
                                'td',
                                null,
                                h(
                                  'span',
                                  { className: 'badge badge-pending' },
                                  `${row.pendingFollowUps} Pending`
                                )
                              ),
                              h(
                                'td',
                                null,
                                h(
                                  'span',
                                  { className: 'badge badge-completed' },
                                  `${row.completedFollowUps} Completed`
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
                      clientMetrics.rows.map((row) =>
                        h(
                          'div',
                          { key: row.id, className: 'mobile-item-card' },
                          h(
                            'div',
                            { className: 'mobile-item-top' },
                            h(
                              'div',
                              null,
                              h('div', { className: 'cell-primary' }, row.name),
                              h('div', { className: 'cell-sub' }, row.company)
                            ),
                            h(
                              'span',
                              { className: 'badge badge-new' },
                              `${row.totalFollowUps} Follow-ups`
                            )
                          ),
                          h(
                            'div',
                            { className: 'mobile-item-meta' },
                            h('span', null, 'Email: ' + row.email),
                            h('span', null, 'Phone: ' + row.phone),
                            h(
                              'span',
                              null,
                              `Pending: ${row.pendingFollowUps} | Completed: ${row.completedFollowUps}`
                            )
                          )
                        )
                      )
                    )
                  )
            )
          )
        : null,

      /* LEAD CONVERSION REPORTS */
      reportTab === 'leads'
        ? h(
            'div',
            null,
            h(
              'div',
              { className: 'report-summary-grid' },
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Overall Conversion Rate'),
                h(
                  'div',
                  { className: 'summary-tile-value' },
                  leadMetrics.conversionRate + '%'
                ),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  `${leadMetrics.converted} of ${leadMetrics.total} leads converted`
                )
              ),
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Active Pipeline Leads'),
                h('div', { className: 'summary-tile-value' }, leadMetrics.active),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  'New, Contacted, and Interested'
                )
              ),
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Closed Lost Leads'),
                h('div', { className: 'summary-tile-value' }, leadMetrics.lost),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  'Opportunities marked Lost'
                )
              )
            ),

            h(
              'div',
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
                    h('h2', { className: 'card-title' }, 'Conversion Funnel by Status'),
                    h(
                      'p',
                      { className: 'card-subtitle' },
                      'Lead volume and share at each stage'
                    )
                  )
                ),
                h(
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
                        h('th', null, 'Stage'),
                        h('th', null, 'Leads'),
                        h('th', null, 'Pipeline Share')
                      )
                    ),
                    h(
                      'tbody',
                      null,
                      leadMetrics.byStatus.map((row) =>
                        h(
                          'tr',
                          { key: row.status },
                          h('td', { className: 'cell-primary' }, row.status),
                          h('td', null, row.count),
                          h(
                            'td',
                            null,
                            h(
                              'div',
                              { className: 'progress-inline' },
                              h(
                                'div',
                                { className: 'progress-bar-bg' },
                                h('div', {
                                  className: 'progress-bar-fg',
                                  style: { width: row.share + '%' }
                                })
                              ),
                              h(
                                'span',
                                { style: { fontWeight: 600, minWidth: '44px' } },
                                row.share + '%'
                              )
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
                { className: 'card' },
                h(
                  'div',
                  { className: 'card-header' },
                  h(
                    'div',
                    null,
                    h('h2', { className: 'card-title' }, 'Conversion by Lead Source'),
                    h(
                      'p',
                      { className: 'card-subtitle' },
                      'Channel effectiveness & win rate'
                    )
                  )
                ),
                h(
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
                        h('th', null, 'Source'),
                        h('th', null, 'Leads'),
                        h('th', null, 'Converted'),
                        h('th', null, 'Win Rate')
                      )
                    ),
                    h(
                      'tbody',
                      null,
                      leadMetrics.bySource.map((row) =>
                        h(
                          'tr',
                          { key: row.source },
                          h('td', { className: 'cell-primary' }, row.source),
                          h('td', null, row.total),
                          h('td', null, row.converted),
                          h(
                            'td',
                            null,
                            h(
                              'span',
                              { className: 'badge badge-converted' },
                              row.conversionRate + '%'
                            )
                          )
                        )
                      )
                    )
                  )
                )
              )
            )
          )
        : null,

      /* FOLLOW-UP REPORTS */
      reportTab === 'followups'
        ? h(
            'div',
            null,
            h(
              'div',
              { className: 'report-summary-grid' },
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Completion Rate'),
                h(
                  'div',
                  { className: 'summary-tile-value' },
                  followUpMetrics.completionRate + '%'
                ),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  `${followUpMetrics.completed} of ${followUpMetrics.total} completed`
                )
              ),
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Pending Follow-ups'),
                h(
                  'div',
                  { className: 'summary-tile-value' },
                  followUpMetrics.pending
                ),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  'Open items awaiting completion'
                )
              ),
              h(
                'div',
                { className: 'summary-tile' },
                h('div', { className: 'summary-tile-label' }, 'Overdue Items'),
                h(
                  'div',
                  { className: 'summary-tile-value' },
                  followUpMetrics.overdue
                ),
                h(
                  'div',
                  { className: 'summary-tile-note' },
                  'Pending past scheduled date'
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
                  h('h2', { className: 'card-title' }, 'Follow-up Execution Log'),
                  h(
                    'p',
                    { className: 'card-subtitle' },
                    'Chronological summary of pending, overdue, and completed follow-ups'
                  )
                )
              ),
              followUpMetrics.rows.length === 0
                ? h(
                    'div',
                    { className: 'empty-state' },
                    h('p', null, 'No follow-up records available.')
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
                            h('th', null, 'Date'),
                            h('th', null, 'Client'),
                            h('th', null, 'Status'),
                            h('th', null, 'Notes')
                          )
                        ),
                        h(
                          'tbody',
                          null,
                          followUpMetrics.rows.map((item) => {
                            const isOverdue =
                              item.status === 'Pending' && item.date < todayISO;
                            return h(
                              'tr',
                              { key: item.id },
                              h(
                                'td',
                                { style: { whiteSpace: 'nowrap' } },
                                formatReadableDate(item.date)
                              ),
                              h('td', { className: 'cell-primary' }, item.clientName),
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
                                        : isOverdue
                                        ? 'badge-overdue'
                                        : 'badge-pending')
                                  },
                                  isOverdue ? 'Overdue' : item.status
                                )
                              ),
                              h('td', null, item.notes)
                            );
                          })
                        )
                      )
                    ),

                    h(
                      'div',
                      { className: 'mobile-card-list' },
                      followUpMetrics.rows.map((item) => {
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
                                formatReadableDate(item.date)
                              )
                            ),
                            h(
                              'span',
                              {
                                className:
                                  'badge ' +
                                  (item.status === 'Completed'
                                    ? 'badge-completed'
                                    : isOverdue
                                    ? 'badge-overdue'
                                    : 'badge-pending')
                              },
                              isOverdue ? 'Overdue' : item.status
                            )
                          ),
                          h(
                            'div',
                            { className: 'mobile-item-meta' },
                            h('span', null, item.notes)
                          )
                        );
                      })
                    )
                  )
            )
          )
        : null
    );
  }

  CRM.Reports = Reports;
})((window.CRM = window.CRM || {}));
