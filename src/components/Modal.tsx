import { useEffect } from 'react';
import type { ReactNode, RefObject } from 'react';

export function Modal({ dialogRef, label, className, onClose, children }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  label: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.setAttribute('closedby', 'any');
    dialog.showModal();
  }, [dialogRef]);

  return (
    <dialog
      aria-label={label}
      className={`modal ${className}`}
      ref={dialogRef}
      onClose={onClose}
    >
      {children}
    </dialog>
  );
}
