import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { Icon, type IconName } from './icon';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native modal dialog: the browser traps focus and restores it on close. */
function Modal({
  labelledBy,
  onClose,
  className,
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // jsdom has no showModal.
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    return () => {
      if (typeof dialog.close === 'function') dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Only a click on the backdrop targets the dialog itself; Escape arrives as cancel.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'bg-card text-foreground shadow-[0_18px_44px_rgba(30,34,70,.2)] backdrop:bg-[rgba(32,34,62,.42)]',
        className,
      )}
    >
      {children}
    </dialog>
  );
}

/** Centred confirmation or short form. Render it only while it is open. */
export function Dialog({
  title,
  icon,
  onClose,
  children,
  actions,
}: ModalProps & { icon?: IconName; actions: ReactNode }) {
  const id = useId();
  return (
    <Modal
      labelledBy={id}
      onClose={onClose}
      className="m-auto w-[min(400px,calc(100%-32px))] rounded-[26px]"
    >
      <div className="p-5 sm:p-6">
        {icon && (
          <span className="mb-4 grid size-[50px] place-items-center rounded-2xl bg-destructive/12 text-(--danger-text)">
            <Icon name={icon} size={24} />
          </span>
        )}
        <h2 id={id} className="mb-1.5 text-xl font-semibold tracking-tight">
          {title}
        </h2>
        <div className="text-muted-foreground">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5 max-sm:*:flex-1">{actions}</div>
      </div>
    </Modal>
  );
}

const drawerWidth = {
  default: 'w-[min(340px,88%)]',
  /** For forms with many fields. */
  wide: 'w-[min(560px,100%)]',
};

/** Side panel on the right. Render it only while it is open. */
export function Drawer({
  title,
  onClose,
  children,
  actions,
  size = 'default',
}: ModalProps & { actions: ReactNode; size?: keyof typeof drawerWidth }) {
  const id = useId();
  return (
    <Modal
      labelledBy={id}
      onClose={onClose}
      className={cn(
        'my-0 mr-0 ml-auto h-dvh max-h-none max-w-full rounded-l-3xl max-sm:rounded-none',
        drawerWidth[size],
      )}
    >
      <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id={id} className="text-[19px] font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-11 cursor-pointer place-items-center rounded-[14px] text-muted-foreground hover:bg-muted"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        {/* The content scrolls, so the title and the buttons stay in view. */}
        <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1 py-1">
          {children}
        </div>
        <div className="mt-auto flex gap-2.5 *:flex-1">{actions}</div>
      </div>
    </Modal>
  );
}
