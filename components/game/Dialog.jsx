import { useLayoutEffect, useRef } from 'react';

export function Dialog({ id, title, labelledBy, className = '', onDismiss, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      id={id}
      className={'game-dialog ' + className}
      aria-label={title}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss?.();
      }}
    >
      {children}
    </dialog>
  );
}

export function TaskDialog({ title, task, children, footer, onClose }) {
  return (
    <Dialog id="modal-overlay" labelledBy="modal-title" onDismiss={onClose}>
      <div className="modal-panel" data-task={task}>
        <header className="modal-header">
          <h2 className="modal-title" id="modal-title">
            {title}
          </h2>
          <button className="modal-close" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="modal-body">{children}</div>
        <footer className="modal-footer">{footer}</footer>
      </div>
    </Dialog>
  );
}

export function TaskActions({ onClose, onConfirm, label, disabled }) {
  return (
    <>
      <button className="btn-ghost" onClick={onClose}>
        {onConfirm ? 'Cancel' : 'Close'}
      </button>
      {onConfirm && (
        <button className="btn-primary" disabled={disabled} onClick={onConfirm}>
          {label}
        </button>
      )}
    </>
  );
}
