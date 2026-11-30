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
    if (dialog && !dialog.open) dialog.showModal();
  }, [dialogRef]);

  return (
    <dialog
      aria-label={label}
      className={`modal ${className}`}
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) event.currentTarget.close();
      }}
    >
      {children}
    </dialog>
  );
}
