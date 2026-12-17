(function (CRM) {
  const h = React.createElement;
  const Modal = CRM.Modal;

  function ConfirmDialog(props) {
    const {
      isOpen,
      title,
      message,
      confirmLabel = 'Confirm',
      confirmVariant = 'danger',
      onConfirm,
      onCancel
    } = props;

    return h(
      Modal,
      {
        isOpen,
        onClose: onCancel,
        title,
        small: true,
        footer: h(
          React.Fragment,
          null,
          h(
            'button',
            { type: 'button', className: 'btn btn-secondary', onClick: onCancel },
            'Cancel'
          ),
          h(
            'button',
            {
              type: 'button',
              className:
                'btn ' +
                (confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary'),
              onClick: onConfirm
            },
            confirmLabel
          )
        )
      },
      h(
        'p',
        {
          style: {
            margin: 0,
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6
          }
        },
        message
      )
    );
  }

  CRM.ConfirmDialog = ConfirmDialog;
})((window.CRM = window.CRM || {}));
