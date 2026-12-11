import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  footer?: React.ReactNode;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-full mx-4',
};

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', showCloseButton = true, footer }) => (
  <Transition appear show={isOpen} as={Fragment}>
    <Dialog as="div" className="relative z-50" onClose={onClose}>
      <Transition.Child
        as={Fragment}
        enter="ease-out duration-200" enterFrom="opacity-0" enterTo="opacity-100"
        leave="ease-in duration-150" leaveFrom="opacity-100" leaveTo="opacity-0"
      >
        <div className="fixed inset-0 bg-black/55 backdrop-blur-[3px]" />
      </Transition.Child>

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <Transition.Child
            as={Fragment}
            enter="transition ease-expo duration-300" enterFrom="opacity-0 translate-y-3 scale-[0.98]" enterTo="opacity-100 translate-y-0 scale-100"
            leave="transition ease-in duration-150" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-[0.98]"
          >
            <Dialog.Panel
              className={cn(
                'w-full overflow-hidden rounded-[var(--r-xl)] border border-[var(--hair-strong)] bg-[var(--panel)] shadow-pop',
                sizeClasses[size]
              )}
            >
              {(title || showCloseButton) && (
                <div className="hairline-b flex items-center justify-between px-6 py-4">
                  {title ? (
                    <Dialog.Title className="text-[15px] font-semibold tracking-tight text-text-primary">{title}</Dialog.Title>
                  ) : <span />}
                  {showCloseButton && (
                    <button
                      onClick={onClose}
                      aria-label="Close"
                      className="-mr-2 rounded-md p-1.5 text-text-muted transition-colors hover:bg-[var(--wash)] hover:text-text-primary"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              )}
              <div className="p-6">{children}</div>
              {footer && <div className="hairline-t bg-[var(--sink)] px-6 py-4">{footer}</div>}
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </div>
    </Dialog>
  </Transition>
);
