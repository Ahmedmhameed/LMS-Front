import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Styles the confirm button as a destructive action (e.g. delete). */
  danger?: boolean;
};

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((opts) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (result: boolean) => {
    resolver.current?.(result);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {options && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-message"
          onClick={() => close(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm p-4">
            <Panel variant="bordered" className="w-full p-6 bg-surface-elevated border-border">
              <h2 id="confirm-dialog-title" className="text-base font-semibold text-text mb-2">
                {options.title}
              </h2>
              <p id="confirm-dialog-message" className="text-xs text-muted leading-relaxed mb-6">
                {options.message}
              </p>
              <div className="flex items-center justify-end gap-3">
                <Button variant="ghost" size="sm" onClick={() => close(false)}>
                  {options.cancelLabel ?? 'Cancel'}
                </Button>
                <Button
                  variant={options.danger ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => close(true)}
                >
                  {options.confirmLabel ?? 'Confirm'}
                </Button>
              </div>
            </Panel>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used within a ConfirmDialogProvider');
  }
  return ctx;
}
