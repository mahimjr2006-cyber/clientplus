(function (CRM) {
  const h = React.createElement;
  const { useEffect } = React;
  const { CloseIcon } = CRM.Icons;

  function Modal(props) {
    const { isOpen, onClose, title, children, footer, small } = props;

    useEffect(() => {
      if (!isOpen) return undefined;
      const handleKeyDown = (event) => {
        if (event.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return h(
      'div',
      {
        className: 'modal-overlay',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'modal-title',
        onClick: (e) => {
          if (e.target === e.currentTarget) onClose();
        }
      },
      h(
        'div',
        { className: 'modal-panel' + (small ? ' modal-sm' : '') },
        h(
          'div',
          { className: 'modal-header' },
          h('h3', { id: 'modal-title', className: 'modal-title' }, title),
          h(
            'button',
            {
              type: 'button',
              className: 'icon-btn',
              onClick: onClose,
              'aria-label': 'Close modal'
            },
            h(CloseIcon, { size: 16 })
          )
        ),
        h('div', { className: 'modal-body' }, children),
        footer ? h('div', { className: 'modal-footer' }, footer) : null
      )
    );
  }

  CRM.Modal = Modal;
})((window.CRM = window.CRM || {}));
