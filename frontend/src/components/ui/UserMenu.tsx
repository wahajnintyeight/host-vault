import React from 'react';
import { Menu, Transition } from '@headlessui/react';
import { User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../lib/constants';

export const UserMenu: React.FC = () => {
  const { user, logout: logoutUser, isGuestMode, exitGuestMode } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    logoutUser();
    navigate(ROUTES.LOGIN);
  };

  const handleSignIn = () => {
    exitGuestMode();
    navigate(ROUTES.LOGIN);
  };

  // Get user initials for avatar
  const getInitials = () => {
    if (user?.email) {
      return user.email
        .split('@')[0]
        .split('.')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return 'GU';
  };

  return (
    <Menu as="div" className="relative">
      {({ open }) => (
        <>
          <Menu.Button
            className={cn(
              'flex h-8 items-center gap-2 rounded-[var(--r-md)] pl-1 pr-2 transition-colors duration-150',
              'hover:bg-[var(--wash)]',
              open && 'bg-[var(--wash)]'
            )}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-primary/30 bg-primary/15">
              <span className="text-[10px] font-semibold text-primary">{getInitials()}</span>
            </div>
            <span className="hidden text-[13px] font-medium text-text-primary md:block">
              {user?.email?.split('@')[0] || 'Guest'}
            </span>
            <ChevronDown
              size={14}
              className={cn(
                'text-text-muted transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </Menu.Button>

          {/* <Transition
            as={React.Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          > */}
            <Menu.Items
              className={cn(
                'animate-rise absolute right-0 mt-2 w-60 origin-top-right rounded-[var(--r-lg)]',
                'border border-[var(--hair-strong)] bg-[var(--panel)] shadow-pop',
                'focus:outline-none z-50 overflow-hidden'
              )}
            >
              <div className="hairline-b px-4 py-3">
                <p className="truncate text-[13px] font-medium text-text-primary">
                  {user?.email || 'Guest user'}
                </p>
              </div>

              <div className="p-1.5">
                {isGuestMode ? (
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={handleSignIn}
                        className={cn(
                          'w-full flex items-center gap-3 rounded-[var(--r-sm)] px-3 h-9 text-[13px] transition-colors',
                          active
                            ? 'bg-[var(--wash)] text-text-primary'
                            : 'text-text-secondary'
                        )}
                      >
                        <User size={16} />
                        <span>Sign In</span>
                      </button>
                    )}
                  </Menu.Item>
                ) : (
                  <>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => navigate(ROUTES.SETTINGS)}
                          className={cn(
                            'w-full flex items-center gap-3 rounded-[var(--r-sm)] px-3 h-9 text-[13px] transition-colors',
                            active
                              ? 'bg-[var(--wash)] text-text-primary'
                              : 'text-text-secondary'
                          )}
                        >
                          <Settings size={16} />
                          <span>Settings</span>
                        </button>
                      )}
                    </Menu.Item>
                    <div className="my-1 hairline-t" />
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleLogout}
                          className={cn(
                            'w-full flex items-center gap-3 rounded-[var(--r-sm)] px-3 h-9 text-[13px] transition-colors',
                            active
                              ? 'bg-danger/10 text-danger'
                              : 'text-text-secondary',
                            'hover:bg-danger/10 hover:text-danger'
                          )}
                        >
                          <LogOut size={16} />
                          <span>Logout</span>
                        </button>
                      )}
                    </Menu.Item>
                  </>
                )}
              </div>
            </Menu.Items>
          {/* </Transition> */}
        </>
      )}
    </Menu>
  );
};









