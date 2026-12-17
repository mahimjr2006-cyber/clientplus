(function (CRM) {
  const h = React.createElement;
  const { CheckCircleIcon, CloseIcon } = CRM.Icons;

  function ToastContainer({ toasts, onDismiss }) {
    if (!toasts.length) return null;

    return h(
      'div',
      { className: 'toast-container', role: 'status', 'aria-live': 'polite' },
      toasts.map((toast) =>
        h(
          'div',
          { key: toast.id, className: 'toast ' + (toast.type || 'info') },
          h(CheckCircleIcon, { size: 17 }),
          h('span', { style: { flex: 1 } }, toast.message),
          h(
            'button',
            {
              type: 'button',
              onClick: () => onDismiss(toast.id),
              'aria-label': 'Dismiss notification',
              style: {
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.75)',
                cursor: 'pointer',
                padding: '2px',
                display: 'flex'
              }
            },
            h(CloseIcon, { size: 14 })
          )
        )
      )
    );
  }

  CRM.ToastContainer = ToastContainer;
})((window.CRM = window.CRM || {}));
