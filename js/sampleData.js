(function (CRM) {
  const LEAD_SOURCES = [
    'Website',
    'Referral',
    'LinkedIn',
    'Cold Outreach',
    'Trade Show',
    'Partner'
  ];

  const LEAD_STATUSES = [
    'New',
    'Contacted',
    'Interested',
    'Converted',
    'Lost'
  ];

  const FOLLOWUP_STATUSES = ['Pending', 'Completed'];

  function formatDateOffset(offsetDays) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getTodayISO() {
    return formatDateOffset(0);
  }

  function createSampleClients() {
    return [
      {
        id: 'cli_101',
        name: 'Sarah Jenkins',
        phone: '+1 (415) 890-2341',
        email: 'sarah.jenkins@apexlogistics.com',
        company: 'Apex Logistics',
        createdAt: formatDateOffset(-45)
      },
      {
        id: 'cli_102',
        name: 'Marcus Chen',
        phone: '+1 (212) 643-7810',
        email: 'm.chen@horizonfintech.io',
        company: 'Horizon FinTech',
        createdAt: formatDateOffset(-36)
      },
      {
        id: 'cli_103',
        name: 'Priya Nair',
        phone: '+1 (312) 509-1184',
        email: 'priya@bluewavehealth.org',
        company: 'BlueWave Health',
        createdAt: formatDateOffset(-28)
      },
      {
        id: 'cli_104',
        name: 'David Morales',
        phone: '+1 (512) 774-9032',
        email: 'dmorales@sterlingretail.com',
        company: 'Sterling Retail Group',
        createdAt: formatDateOffset(-21)
      },
      {
        id: 'cli_105',
        name: 'Elena Vance',
        phone: '+1 (206) 431-6620',
        email: 'elena.vance@summitarch.com',
        company: 'Summit Architecture',
        createdAt: formatDateOffset(-14)
      },
      {
        id: 'cli_106',
        name: 'Omar Farooq',
        phone: '+1 (617) 329-4405',
        email: 'omar@brightpathedu.com',
        company: 'BrightPath Education',
        createdAt: formatDateOffset(-9)
      },
      {
        id: 'cli_107',
        name: 'Hannah Abbott',
        phone: '+1 (303) 918-5527',
        email: 'hannah@cloudscalesys.com',
        company: 'CloudScale Systems',
        createdAt: formatDateOffset(-4)
      }
    ];
  }

  function createSampleLeads() {
    return [
      {
        id: 'lead_201',
        name: 'Rachel Foster',
        company: 'Northstar Manufacturing',
        email: 'rfoster@northstarmfg.com',
        phone: '+1 (404) 552-1940',
        source: 'Website',
        status: 'New',
        notes: 'Requested enterprise onboarding quote via pricing page.',
        createdAt: formatDateOffset(-2)
      },
      {
        id: 'lead_202',
        name: 'Liam O’Connor',
        company: 'Harbor Marine Supply',
        email: 'liam@harbormarine.co',
        phone: '+1 (207) 844-3190',
        source: 'LinkedIn',
        status: 'Contacted',
        notes: 'Intro call completed; sending product overview deck.',
        createdAt: formatDateOffset(-6)
      },
      {
        id: 'lead_203',
        name: 'Sofia Patel',
        company: 'Verve Analytics',
        email: 'sofia.patel@verveanalytics.ai',
        phone: '+1 (650) 712-8834',
        source: 'Referral',
        status: 'Interested',
        notes: 'Referred by Marcus Chen. Scheduling technical demo next week.',
        createdAt: formatDateOffset(-8)
      },
      {
        id: 'lead_204',
        name: 'Hannah Abbott',
        company: 'CloudScale Systems',
        email: 'hannah@cloudscalesys.com',
        phone: '+1 (303) 918-5527',
        source: 'Partner',
        status: 'Converted',
        notes: 'Signed annual 25-seat subscription agreement.',
        createdAt: formatDateOffset(-16)
      },
      {
        id: 'lead_205',
        name: 'Omar Farooq',
        company: 'BrightPath Education',
        email: 'omar@brightpathedu.com',
        phone: '+1 (617) 329-4405',
        source: 'Website',
        status: 'Converted',
        notes: 'Completed pilot and upgraded to annual plan.',
        createdAt: formatDateOffset(-22)
      },
      {
        id: 'lead_206',
        name: 'Trevor Grant',
        company: 'Crestline Builders',
        email: 'tgrant@crestlinebuild.com',
        phone: '+1 (704) 388-9211',
        source: 'Cold Outreach',
        status: 'Lost',
        notes: 'Selected an in-house legacy tool for Q1.',
        createdAt: formatDateOffset(-25)
      },
      {
        id: 'lead_207',
        name: 'Nadia Kowalski',
        company: 'Metro Fleet Services',
        email: 'nadia@metrofleet.io',
        phone: '+1 (313) 609-4720',
        source: 'Trade Show',
        status: 'Interested',
        notes: 'Met at Operations Expo; evaluating multi-branch workflow.',
        createdAt: formatDateOffset(-5)
      },
      {
        id: 'lead_208',
        name: 'Daniel Brooks',
        company: 'SilverOak Capital',
        email: 'dbrooks@silveroakcap.com',
        phone: '+1 (212) 901-3372',
        source: 'Referral',
        status: 'Converted',
        notes: 'Converted after security compliance review.',
        createdAt: formatDateOffset(-30)
      },
      {
        id: 'lead_209',
        name: 'Grace Lin',
        company: 'PureLeaf Organics',
        email: 'grace@pureleaforganics.com',
        phone: '+1 (503) 442-6159',
        source: 'Website',
        status: 'Contacted',
        notes: 'Left voicemail and sent follow-up email with case study.',
        createdAt: formatDateOffset(-3)
      },
      {
        id: 'lead_210',
        name: 'Victor Alvarez',
        company: 'Atlas Freight',
        email: 'valvarez@atlasfreight.net',
        phone: '+1 (305) 771-2088',
        source: 'Cold Outreach',
        status: 'New',
        notes: 'Inbound reply asking for regional pricing options.',
        createdAt: formatDateOffset(-1)
      },
      {
        id: 'lead_211',
        name: 'Claire Bennett',
        company: 'Keystone Legal',
        email: 'cbennett@keystonelegal.com',
        phone: '+1 (202) 615-7943',
        source: 'LinkedIn',
        status: 'Lost',
        notes: 'Budget freeze until next fiscal year.',
        createdAt: formatDateOffset(-19)
      }
    ];
  }

  function createSampleFollowUps() {
    return [
      {
        id: 'fu_301',
        clientId: 'cli_101',
        clientName: 'Sarah Jenkins',
        date: formatDateOffset(-2),
        notes: 'Review Q4 freight analytics integration milestones and confirm training session.',
        status: 'Pending',
        createdAt: formatDateOffset(-7)
      },
      {
        id: 'fu_302',
        clientId: 'cli_102',
        clientName: 'Marcus Chen',
        date: formatDateOffset(0),
        notes: 'Send updated API rate-limit documentation and schedule security check-in.',
        status: 'Pending',
        createdAt: formatDateOffset(-4)
      },
      {
        id: 'fu_303',
        clientId: 'cli_103',
        clientName: 'Priya Nair',
        date: formatDateOffset(2),
        notes: 'Prepare renewal proposal for 15 additional clinic coordinator seats.',
        status: 'Pending',
        createdAt: formatDateOffset(-3)
      },
      {
        id: 'fu_304',
        clientId: 'cli_105',
        clientName: 'Elena Vance',
        date: formatDateOffset(5),
        notes: 'Check adoption metrics after team onboarding workshop.',
        status: 'Pending',
        createdAt: formatDateOffset(-2)
      },
      {
        id: 'fu_305',
        clientId: 'cli_107',
        clientName: 'Hannah Abbott',
        date: formatDateOffset(1),
        notes: 'Confirm billing contact and kickoff call agenda with IT lead.',
        status: 'Pending',
        createdAt: formatDateOffset(-1)
      },
      {
        id: 'fu_306',
        clientId: 'cli_104',
        clientName: 'David Morales',
        date: formatDateOffset(-5),
        notes: 'Delivered POS reconciliation summary and confirmed zero open tickets.',
        status: 'Completed',
        createdAt: formatDateOffset(-10)
      },
      {
        id: 'fu_307',
        clientId: 'cli_106',
        clientName: 'Omar Farooq',
        date: formatDateOffset(-3),
        notes: 'Completed administrator permissions walkthrough with campus directors.',
        status: 'Completed',
        createdAt: formatDateOffset(-8)
      },
      {
        id: 'fu_308',
        clientId: 'cli_101',
        clientName: 'Sarah Jenkins',
        date: formatDateOffset(-11),
        notes: 'Shared monthly executive KPI report and verified invoice receipt.',
        status: 'Completed',
        createdAt: formatDateOffset(-15)
      }
    ];
  }

  CRM.sampleData = {
    LEAD_SOURCES,
    LEAD_STATUSES,
    FOLLOWUP_STATUSES,
    getTodayISO,
    createSampleClients,
    createSampleLeads,
    createSampleFollowUps
  };
})((window.CRM = window.CRM || {}));
