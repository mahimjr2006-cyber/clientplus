(function (CRM) {
  const h = React.createElement;
  const { useCallback, useEffect, useState } = React;
  const Sidebar = CRM.Sidebar;
  const Header = CRM.Header;
  const Dashboard = CRM.Dashboard;
  const Clients = CRM.Clients;
  const Leads = CRM.Leads;
  const FollowUps = CRM.FollowUps;
  const Reports = CRM.Reports;
  const Login = CRM.Login;
  const ConfirmDialog = CRM.ConfirmDialog;
  const ToastContainer = CRM.ToastContainer;

  const {
    STORAGE_KEYS,
    loadInitialCRMData,
    resetCRMDataToSample,
    safeWrite,
    safeReadUsers,
    saveUsers,
    loadAuthSession,
    saveAuthSession,
    clearAuthSession
  } = CRM.storage;
  const { getTodayISO } = CRM.sampleData;
  const { generateId } = CRM.validation;

  function App() {
    const [initialData] = useState(() => loadInitialCRMData());
    const [clients, setClients] = useState(initialData.clients);
    const [leads, setLeads] = useState(initialData.leads);
    const [followUps, setFollowUps] = useState(initialData.followUps);

    const [users, setUsers] = useState(() => safeReadUsers());
    const [currentUser, setCurrentUser] = useState(() => loadAuthSession());

    const [activeTab, setActiveTab] = useState('dashboard');
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
    const [toasts, setToasts] = useState([]);

    const [clientModalSignal, setClientModalSignal] = useState(0);
    const [leadModalSignal, setLeadModalSignal] = useState(0);
    const [followUpModalSignal, setFollowUpModalSignal] = useState(0);

    useEffect(() => {
      safeWrite(STORAGE_KEYS.CLIENTS, clients);
    }, [clients]);

    useEffect(() => {
      safeWrite(STORAGE_KEYS.LEADS, leads);
    }, [leads]);

    useEffect(() => {
      safeWrite(STORAGE_KEYS.FOLLOWUPS, followUps);
    }, [followUps]);

    const dismissToast = useCallback((id) => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const notify = useCallback(
      (message, type) => {
        const id = generateId('toast');
        setToasts((prev) => [...prev, { id, message, type: type || 'success' }]);
        window.setTimeout(() => {
          dismissToast(id);
        }, 3600);
      },
      [dismissToast]
    );

    function handleAddClient(data) {
      const newClient = {
        id: generateId('cli'),
        ...data,
        createdAt: getTodayISO()
      };
      setClients((prev) => [newClient, ...prev]);
      notify(`Client "${data.name}" registered.`, 'success');
    }

    function handleUpdateClient(clientId, data) {
      setClients((prev) =>
        prev.map((c) => (c.id === clientId ? { ...c, ...data } : c))
      );
      setFollowUps((prev) =>
        prev.map((f) =>
          f.clientId === clientId ? { ...f, clientName: data.name } : f
        )
      );
      notify(`Updated "${data.name}".`, 'success');
    }

    function handleDeleteClient(clientId) {
      const target = clients.find((c) => c.id === clientId);
      setClients((prev) => prev.filter((c) => c.id !== clientId));
      notify(
        target ? `Removed client "${target.name}".` : 'Client removed.',
        'info'
      );
    }

    function handleAddLead(data) {
      const newLead = {
        id: generateId('lead'),
        ...data,
        createdAt: getTodayISO()
      };
      setLeads((prev) => [newLead, ...prev]);
      notify(`Lead "${data.name}" added.`, 'success');
    }

    function handleUpdateLead(leadId, data) {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, ...data } : l))
      );
      notify(`Updated lead "${data.name}".`, 'success');
    }

    function handleUpdateLeadStatus(leadId, nextStatus) {
      const target = leads.find((l) => l.id === leadId);
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l))
      );
      if (target) {
        notify(
          `${target.name} moved to "${nextStatus}".`,
          nextStatus === 'Converted' ? 'success' : 'info'
        );
      }
    }

    function handleDeleteLead(leadId) {
      const target = leads.find((l) => l.id === leadId);
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      notify(target ? `Deleted lead "${target.name}".` : 'Lead deleted.', 'info');
    }

    function handleConvertLeadToClient(lead) {
      const exists = clients.some(
        (c) => c.email.trim().toLowerCase() === lead.email.trim().toLowerCase()
      );
      if (exists) {
        notify(`"${lead.name}" is already in your client registry.`, 'info');
        return;
      }
      const newClient = {
        id: generateId('cli'),
        name: lead.name,
        phone: lead.phone || 'Not provided',
        email: lead.email,
        company: lead.company,
        createdAt: getTodayISO()
      };
      setClients((prev) => [newClient, ...prev]);
      notify(`Added "${lead.name}" to Client Registry.`, 'success');
    }

    function handleAddFollowUp(data) {
      const newFollowUp = {
        id: generateId('fu'),
        ...data,
        createdAt: getTodayISO()
      };
      setFollowUps((prev) => [newFollowUp, ...prev]);
      notify(`Follow-up scheduled for ${data.clientName}.`, 'success');
    }

    function handleUpdateFollowUp(followUpId, data) {
      setFollowUps((prev) =>
        prev.map((f) => (f.id === followUpId ? { ...f, ...data } : f))
      );
      notify(`Follow-up for ${data.clientName} updated.`, 'success');
    }

    function handleToggleFollowUpStatus(followUpId) {
      const target = followUps.find((f) => f.id === followUpId);
      if (!target) return;
      const nextStatus = target.status === 'Pending' ? 'Completed' : 'Pending';
      setFollowUps((prev) =>
        prev.map((f) =>
          f.id === followUpId ? { ...f, status: nextStatus } : f
        )
      );
      notify(
        `Follow-up for ${target.clientName} marked ${nextStatus}.`,
        nextStatus === 'Completed' ? 'success' : 'info'
      );
    }

    function handleDeleteFollowUp(followUpId) {
      setFollowUps((prev) => prev.filter((f) => f.id !== followUpId));
      notify('Follow-up deleted.', 'info');
    }

    function handleQuickAddClient() {
      setActiveTab('clients');
      setClientModalSignal((n) => n + 1);
    }

    function handleQuickAddLead() {
      setActiveTab('leads');
      setLeadModalSignal((n) => n + 1);
    }

    function handleHeaderPrimaryAction() {
      if (activeTab === 'dashboard') {
        handleQuickAddLead();
        return;
      }
      if (activeTab === 'clients') {
        setClientModalSignal((n) => n + 1);
        return;
      }
      if (activeTab === 'leads') {
        setLeadModalSignal((n) => n + 1);
        return;
      }
      if (activeTab === 'followups') {
        setFollowUpModalSignal((n) => n + 1);
      }
    }

    function handleResetSampleData() {
      const fresh = resetCRMDataToSample();
      setClients(fresh.clients);
      setLeads(fresh.leads);
      setFollowUps(fresh.followUps);
      setIsResetDialogOpen(false);
      notify('Sample demonstration data restored.', 'success');
    }

    function handleLoginSuccess(email, password, rememberMe) {
      const matched = users.find(
        (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase()
      );
      if (!matched || matched.password !== password) {
        return {
          ok: false,
          error: 'Invalid email or password. Try the Quick Demo Access below.'
        };
      }
      saveAuthSession(matched, rememberMe);
      setCurrentUser({
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role
      });
      setActiveTab('dashboard');
      notify(`Welcome back, ${matched.name}.`, 'success');
      return { ok: true };
    }

    function handleRegisterSuccess(accountData, rememberMe) {
      const exists = users.some(
        (u) =>
          u.email.trim().toLowerCase() === accountData.email.trim().toLowerCase()
      );
      if (exists) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please sign in instead.'
        };
      }
      const newUser = {
        id: generateId('usr'),
        name: accountData.name,
        role: accountData.role,
        email: accountData.email,
        password: accountData.password
      };
      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      saveUsers(updatedUsers);
      saveAuthSession(newUser, rememberMe);
      setCurrentUser({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      });
      setActiveTab('dashboard');
      notify(`Account created. Welcome, ${newUser.name}!`, 'success');
      return { ok: true };
    }

    function handleLogout() {
      clearAuthSession();
      setCurrentUser(null);
      setIsMobileSidebarOpen(false);
      notify('Signed out of ClientPulse CRM.', 'info');
    }

    const sidebarCounts = {
      clients: clients.length,
      leads: leads.length,
      pendingFollowUps: followUps.filter((f) => f.status === 'Pending').length
    };

    if (!currentUser) {
      return h(
        React.Fragment,
        null,
        h(Login, {
          onLoginSuccess: handleLoginSuccess,
          onRegisterSuccess: handleRegisterSuccess,
          stats: sidebarCounts
        }),
        h(ToastContainer, { toasts, onDismiss: dismissToast })
      );
    }

    return h(
      'div',
      { className: 'app-shell' },
      h(Sidebar, {
        activeTab,
        onSelectTab: setActiveTab,
        isOpenMobile: isMobileSidebarOpen,
        onCloseMobile: () => setIsMobileSidebarOpen(false),
        counts: sidebarCounts,
        onRequestResetData: () => setIsResetDialogOpen(true),
        currentUser,
        onLogout: handleLogout
      }),

      h(
        'div',
        { className: 'main-wrapper' },
        h(Header, {
          activeTab,
          onSelectTab: setActiveTab,
          onOpenMobileMenu: () => setIsMobileSidebarOpen(true),
          onPrimaryAction: handleHeaderPrimaryAction
        }),

        h(
          'main',
          { className: 'main-content' },
          activeTab === 'dashboard'
            ? h(Dashboard, {
                clients,
                leads,
                followUps,
                onNavigate: setActiveTab,
                onQuickAddClient: handleQuickAddClient,
                onQuickAddLead: handleQuickAddLead,
                onToggleFollowUpStatus: handleToggleFollowUpStatus
              })
            : null,

          activeTab === 'clients'
            ? h(Clients, {
                clients,
                onAddClient: handleAddClient,
                onUpdateClient: handleUpdateClient,
                onDeleteClient: handleDeleteClient,
                externalModalSignal: clientModalSignal
              })
            : null,

          activeTab === 'leads'
            ? h(Leads, {
                leads,
                clients,
                onAddLead: handleAddLead,
                onUpdateLead: handleUpdateLead,
                onUpdateLeadStatus: handleUpdateLeadStatus,
                onDeleteLead: handleDeleteLead,
                onConvertLeadToClient: handleConvertLeadToClient,
                externalModalSignal: leadModalSignal
              })
            : null,

          activeTab === 'followups'
            ? h(FollowUps, {
                followUps,
                clients,
                onAddFollowUp: handleAddFollowUp,
                onUpdateFollowUp: handleUpdateFollowUp,
                onToggleStatus: handleToggleFollowUpStatus,
                onDeleteFollowUp: handleDeleteFollowUp,
                externalModalSignal: followUpModalSignal
              })
            : null,

          activeTab === 'reports'
            ? h(Reports, {
                clients,
                leads,
                followUps,
                onNotify: notify
              })
            : null
        ),

        h(
          'footer',
          { className: 'site-footer' },
          h(
            'span',
            null,
            'ClientPulse CRM • Business Client, Lead & Follow-up Management'
          ),
          h(
            'div',
            { className: 'footer-links' },
            [
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'clients', label: 'Clients' },
              { id: 'leads', label: 'Leads' },
              { id: 'followups', label: 'Follow-ups' },
              { id: 'reports', label: 'Reports' }
            ].map((link) =>
              h(
                'button',
                {
                  key: link.id,
                  type: 'button',
                  className: 'footer-link',
                  onClick: () => {
                    setActiveTab(link.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                },
                link.label
              )
            )
          )
        )
      ),

      h(ConfirmDialog, {
        isOpen: isResetDialogOpen,
        title: 'Reset Sample Data',
        message:
          'This will replace your current localStorage records with the default demonstration clients, leads, and follow-ups. Continue?',
        confirmLabel: 'Restore Demo Data',
        confirmVariant: 'primary',
        onConfirm: handleResetSampleData,
        onCancel: () => setIsResetDialogOpen(false)
      }),

      h(ToastContainer, { toasts, onDismiss: dismissToast })
    );
  }

  const rootEl = document.getElementById('root');
  if (rootEl && window.ReactDOM && window.ReactDOM.createRoot) {
    window.ReactDOM.createRoot(rootEl).render(h(App));
  } else if (rootEl) {
    rootEl.innerHTML =
      '<div class="boot-fallback">Unable to load React. Please check your internet connection and reload.</div>';
  }
})((window.CRM = window.CRM || {}));
