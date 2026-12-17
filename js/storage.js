(function (CRM) {
  const {
    createSampleClients,
    createSampleLeads,
    createSampleFollowUps
  } = CRM.sampleData;

  const STORAGE_KEYS = {
    CLIENTS: 'clientpulse_crm_clients_v1',
    LEADS: 'clientpulse_crm_leads_v1',
    FOLLOWUPS: 'clientpulse_crm_followups_v1',
    USERS: 'clientpulse_crm_users_v1',
    SESSION: 'clientpulse_crm_session_v1'
  };

  const DEFAULT_DEMO_USER = {
    id: 'usr_demo_admin',
    name: 'Alex Morgan',
    email: 'admin@clientpulse.io',
    password: 'ClientPulse123!',
    role: 'Account Director'
  };

  function safeReadUsers() {
    return safeRead(STORAGE_KEYS.USERS, () => [{ ...DEFAULT_DEMO_USER }]);
  }

  function saveUsers(users) {
    safeWrite(STORAGE_KEYS.USERS, users);
  }

  function loadAuthSession() {
    try {
      const localRaw = window.localStorage.getItem(STORAGE_KEYS.SESSION);
      const sessionRaw = window.sessionStorage.getItem(STORAGE_KEYS.SESSION);
      const raw = localRaw || sessionRaw;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.email) return null;
      return parsed;
    } catch (err) {
      console.error('Failed to read auth session:', err);
      return null;
    }
  }

  function saveAuthSession(user, rememberMe) {
    const payload = JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'CRM Member',
      signedInAt: new Date().toISOString()
    });
    try {
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      window.sessionStorage.removeItem(STORAGE_KEYS.SESSION);
      if (rememberMe) {
        window.localStorage.setItem(STORAGE_KEYS.SESSION, payload);
      } else {
        window.sessionStorage.setItem(STORAGE_KEYS.SESSION, payload);
      }
    } catch (err) {
      console.error('Failed to save auth session:', err);
    }
  }

  function clearAuthSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      window.sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (err) {
      console.error('Failed to clear auth session:', err);
    }
  }

  function safeRead(key, fallbackFactory) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        const initial = fallbackFactory();
        window.localStorage.setItem(key, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        const initial = fallbackFactory();
        window.localStorage.setItem(key, JSON.stringify(initial));
        return initial;
      }
      return parsed;
    } catch (err) {
      console.error('Failed to load "' + key + '" from localStorage:', err);
      return fallbackFactory();
    }
  }

  function safeWrite(key, data) {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.error('Failed to save "' + key + '" to localStorage:', err);
    }
  }

  function loadInitialCRMData() {
    return {
      clients: safeRead(STORAGE_KEYS.CLIENTS, createSampleClients),
      leads: safeRead(STORAGE_KEYS.LEADS, createSampleLeads),
      followUps: safeRead(STORAGE_KEYS.FOLLOWUPS, createSampleFollowUps)
    };
  }

  function resetCRMDataToSample() {
    const clients = createSampleClients();
    const leads = createSampleLeads();
    const followUps = createSampleFollowUps();
    safeWrite(STORAGE_KEYS.CLIENTS, clients);
    safeWrite(STORAGE_KEYS.LEADS, leads);
    safeWrite(STORAGE_KEYS.FOLLOWUPS, followUps);
    return { clients, leads, followUps };
  }

  CRM.storage = {
    STORAGE_KEYS,
    DEFAULT_DEMO_USER,
    safeWrite,
    loadInitialCRMData,
    resetCRMDataToSample,
    safeReadUsers,
    saveUsers,
    loadAuthSession,
    saveAuthSession,
    clearAuthSession
  };
})((window.CRM = window.CRM || {}));
