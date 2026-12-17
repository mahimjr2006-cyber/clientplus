(function (CRM) {
  const h = React.createElement;
  const { useState } = React;
  const {
    BrandBriefcaseIcon,
    ClientsIcon,
    EyeIcon,
    EyeOffIcon,
    FollowUpsIcon,
    LeadsIcon,
    LockIcon,
    MailIcon,
    ShieldCheckIcon,
    UserIcon
  } = CRM.Icons;
  const { DEFAULT_DEMO_USER } = CRM.storage;
  const { isValidEmail } = CRM.validation;

  function Login(props) {
    const { onLoginSuccess, onRegisterSuccess, stats } = props;

    const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
    const [name, setName] = useState('');
    const [role, setRole] = useState('Sales Manager');
    const [email, setEmail] = useState(DEFAULT_DEMO_USER.email);
    const [password, setPassword] = useState(DEFAULT_DEMO_USER.password);
    const [rememberMe, setRememberMe] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotHelp, setShowForgotHelp] = useState(false);
    const [errors, setErrors] = useState({});
    const [authError, setAuthError] = useState('');

    function switchMode(nextMode) {
      setMode(nextMode);
      setErrors({});
      setAuthError('');
      setShowForgotHelp(false);
      if (nextMode === 'signup') {
        setEmail('');
        setPassword('');
      } else {
        setEmail(DEFAULT_DEMO_USER.email);
        setPassword(DEFAULT_DEMO_USER.password);
      }
    }

    function handleFillDemo() {
      setMode('signin');
      setEmail(DEFAULT_DEMO_USER.email);
      setPassword(DEFAULT_DEMO_USER.password);
      setErrors({});
      setAuthError('');
    }

    function handleInstantDemoLogin() {
      onLoginSuccess(DEFAULT_DEMO_USER.email, DEFAULT_DEMO_USER.password, true);
    }

    function validateForm() {
      const nextErrors = {};
      const cleanEmail = email.trim();

      if (mode === 'signup') {
        if (!name.trim()) {
          nextErrors.name = 'Full name is required.';
        } else if (name.trim().length < 2) {
          nextErrors.name = 'Name must be at least 2 characters.';
        }
      }

      if (!cleanEmail) {
        nextErrors.email = 'Work email is required.';
      } else if (!isValidEmail(cleanEmail)) {
        nextErrors.email = 'Enter a valid email address.';
      }

      if (!password) {
        nextErrors.password = 'Password is required.';
      } else if (mode === 'signup' && password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }

      setErrors(nextErrors);
      return Object.keys(nextErrors).length === 0;
    }

    function handleSubmit(e) {
      e.preventDefault();
      setAuthError('');
      if (!validateForm()) return;

      if (mode === 'signin') {
        const result = onLoginSuccess(email.trim(), password, rememberMe);
        if (result && !result.ok) {
          setAuthError(result.error || 'Invalid email or password.');
        }
      } else {
        const result = onRegisterSuccess(
          {
            name: name.trim(),
            role: role.trim() || 'CRM Member',
            email: email.trim(),
            password
          },
          rememberMe
        );
        if (result && !result.ok) {
          setAuthError(result.error || 'Unable to create account.');
        }
      }
    }

    const features = [
      {
        icon: ClientsIcon,
        title: 'Unified Client Registry',
        desc: 'Centralize company contacts, phone records, and account history.'
      },
      {
        icon: LeadsIcon,
        title: 'Real-Time Lead Pipeline',
        desc: 'Track inbound opportunities from first touch to conversion.'
      },
      {
        icon: FollowUpsIcon,
        title: 'Scheduled Follow-ups',
        desc: 'Never miss a client check-in with clear pending and overdue alerts.'
      }
    ];

    return h(
      'div',
      { className: 'login-page' },
      h(
        'div',
        { className: 'login-shell' },
        /* Left Brand & Value Panel */
        h(
          'section',
          { className: 'login-showcase', 'aria-label': 'ClientPulse CRM overview' },
          h(
            'div',
            { className: 'login-showcase-top' },
            h(
              'div',
              { className: 'login-brand' },
              h(
                'div',
                { className: 'login-brand-logo' },
                h(BrandBriefcaseIcon, { size: 22 })
              ),
              h(
                'div',
                null,
                h('div', { className: 'login-brand-name' }, 'ClientPulse CRM'),
                h('div', { className: 'login-brand-tag' }, 'Business Client & Lead Suite')
              )
            ),
            h(
              'span',
              { className: 'login-status-pill' },
              h(ShieldCheckIcon, { size: 14 }),
              h('span', null, 'Local Workspace Ready')
            )
          ),

          h(
            'div',
            { className: 'login-showcase-body' },
            h(
              'h1',
              { className: 'login-hero-heading' },
              'Every client relationship, organized in one workspace.'
            ),
            h(
              'p',
              { className: 'login-hero-copy' },
              'Sign in to manage registered clients, monitor your active sales pipeline, and stay ahead of upcoming follow-ups.'
            ),
            h(
              'div',
              { className: 'login-feature-list' },
              features.map((feat, idx) => {
                const Icon = feat.icon;
                return h(
                  'div',
                  { key: idx, className: 'login-feature-item' },
                  h('div', { className: 'login-feature-icon' }, h(Icon, { size: 17 })),
                  h(
                    'div',
                    null,
                    h('div', { className: 'login-feature-title' }, feat.title),
                    h('div', { className: 'login-feature-desc' }, feat.desc)
                  )
                );
              })
            )
          ),

          h(
            'div',
            { className: 'login-showcase-stats' },
            h(
              'div',
              { className: 'login-stat-chip' },
              h('strong', null, stats.clients),
              h('span', null, 'Clients')
            ),
            h(
              'div',
              { className: 'login-stat-chip' },
              h('strong', null, stats.leads),
              h('span', null, 'Active Leads')
            ),
            h(
              'div',
              { className: 'login-stat-chip' },
              h('strong', null, stats.pendingFollowUps),
              h('span', null, 'Pending Follow-ups')
            )
          )
        ),

        /* Right Authentication Form Panel */
        h(
          'section',
          { className: 'login-card', 'aria-label': 'Account authentication' },
          h(
            'div',
            { className: 'login-tabs', role: 'tablist' },
            h(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': mode === 'signin',
                className: 'login-tab' + (mode === 'signin' ? ' active' : ''),
                onClick: () => switchMode('signin')
              },
              'Sign In'
            ),
            h(
              'button',
              {
                type: 'button',
                role: 'tab',
                'aria-selected': mode === 'signup',
                className: 'login-tab' + (mode === 'signup' ? ' active' : ''),
                onClick: () => switchMode('signup')
              },
              'Create Account'
            )
          ),

          h(
            'div',
            { className: 'login-card-header' },
            h(
              'h2',
              { className: 'login-title' },
              mode === 'signin' ? 'Welcome back' : 'Create your workspace account'
            ),
            h(
              'p',
              { className: 'login-subtitle' },
              mode === 'signin'
                ? 'Enter your credentials to access your ClientPulse dashboard.'
                : 'Register a local team profile to start managing clients and leads.'
            )
          ),

          authError
            ? h(
                'div',
                { className: 'login-alert login-alert-error', role: 'alert' },
                authError
              )
            : null,

          h(
            'form',
            { className: 'login-form', onSubmit: handleSubmit, noValidate: true },
            mode === 'signup'
              ? h(
                  'div',
                  { className: 'login-signup-row' },
                  h(
                    'div',
                    { className: 'form-group' },
                    h(
                      'label',
                      { className: 'form-label', htmlFor: 'login-name' },
                      'Full Name',
                      h('span', { className: 'required-star' }, '*')
                    ),
                    h(
                      'div',
                      { className: 'input-with-icon' },
                      h('span', { className: 'input-icon' }, h(UserIcon, { size: 16 })),
                      h('input', {
                        id: 'login-name',
                        type: 'text',
                        className:
                          'form-control input-padded-left' +
                          (errors.name ? ' has-error' : ''),
                        placeholder: 'e.g., Jordan Lee',
                        value: name,
                        onChange: (e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors({ ...errors, name: '' });
                        }
                      })
                    ),
                    errors.name
                      ? h('span', { className: 'form-error' }, errors.name)
                      : null
                  ),
                  h(
                    'div',
                    { className: 'form-group' },
                    h(
                      'label',
                      { className: 'form-label', htmlFor: 'login-role' },
                      'Role'
                    ),
                    h('input', {
                      id: 'login-role',
                      type: 'text',
                      className: 'form-control',
                      placeholder: 'e.g., Sales Manager',
                      value: role,
                      onChange: (e) => setRole(e.target.value)
                    })
                  )
                )
              : null,

            h(
              'div',
              { className: 'form-group' },
              h(
                'label',
                { className: 'form-label', htmlFor: 'login-email' },
                'Work Email',
                h('span', { className: 'required-star' }, '*')
              ),
              h(
                'div',
                { className: 'input-with-icon' },
                h('span', { className: 'input-icon' }, h(MailIcon, { size: 16 })),
                h('input', {
                  id: 'login-email',
                  type: 'email',
                  autoComplete: 'email',
                  className:
                    'form-control input-padded-left' +
                    (errors.email ? ' has-error' : ''),
                  placeholder: 'name@company.com',
                  value: email,
                  onChange: (e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }
                })
              ),
              errors.email
                ? h('span', { className: 'form-error' }, errors.email)
                : null
            ),

            h(
              'div',
              { className: 'form-group' },
              h(
                'div',
                { className: 'login-label-row' },
                h(
                  'label',
                  { className: 'form-label', htmlFor: 'login-password' },
                  'Password',
                  h('span', { className: 'required-star' }, '*')
                ),
                mode === 'signin'
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'login-text-link',
                        onClick: () => setShowForgotHelp((v) => !v)
                      },
                      'Forgot password?'
                    )
                  : null
              ),
              h(
                'div',
                { className: 'input-with-icon' },
                h('span', { className: 'input-icon' }, h(LockIcon, { size: 16 })),
                h('input', {
                  id: 'login-password',
                  type: showPassword ? 'text' : 'password',
                  autoComplete:
                    mode === 'signin' ? 'current-password' : 'new-password',
                  className:
                    'form-control input-padded-left input-padded-right' +
                    (errors.password ? ' has-error' : ''),
                  placeholder:
                    mode === 'signin' ? 'Enter your password' : 'At least 6 characters',
                  value: password,
                  onChange: (e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }
                }),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'input-action-btn',
                    onClick: () => setShowPassword((v) => !v),
                    'aria-label': showPassword ? 'Hide password' : 'Show password'
                  },
                  h(showPassword ? EyeOffIcon : EyeIcon, { size: 16 })
                )
              ),
              errors.password
                ? h('span', { className: 'form-error' }, errors.password)
                : null
            ),

            showForgotHelp && mode === 'signin'
              ? h(
                  'div',
                  { className: 'login-alert login-alert-info' },
                  h(
                    'div',
                    null,
                    h('strong', null, 'Demo workspace access: '),
                    'Use ',
                    h('code', null, DEFAULT_DEMO_USER.email),
                    ' and password ',
                    h('code', null, DEFAULT_DEMO_USER.password),
                    ', or switch to Create Account to add your own profile.'
                  )
                )
              : null,

            h(
              'div',
              { className: 'login-options-row' },
              h(
                'label',
                { className: 'login-checkbox-label' },
                h('input', {
                  type: 'checkbox',
                  checked: rememberMe,
                  onChange: (e) => setRememberMe(e.target.checked)
                }),
                h('span', null, 'Keep me signed in on this browser')
              )
            ),

            h(
              'button',
              { type: 'submit', className: 'btn btn-primary btn-full login-submit-btn' },
              mode === 'signin' ? 'Sign In to Workspace' : 'Create Account & Enter'
            )
          ),

          h(
            'div',
            { className: 'login-demo-box' },
            h(
              'div',
              { className: 'login-demo-meta' },
              h('div', { className: 'login-demo-title' }, 'Quick Demo Access'),
              h(
                'div',
                { className: 'login-demo-creds' },
                `${DEFAULT_DEMO_USER.email} • ${DEFAULT_DEMO_USER.password}`
              )
            ),
            h(
              'div',
              { className: 'login-demo-actions' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-secondary btn-sm',
                  onClick: handleFillDemo
                },
                'Fill'
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-soft-blue btn-sm',
                  onClick: handleInstantDemoLogin
                },
                'Demo Sign In'
              )
            )
          )
        )
      )
    );
  }

  CRM.Login = Login;
})((window.CRM = window.CRM || {}));
