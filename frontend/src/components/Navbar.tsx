import { LogOut, Ticket } from 'lucide-react';
import type { User } from '../types/api';

export type ActiveTab = 'events' | 'bookings' | 'admin';

interface NavbarProps {
  user: User;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onLogout: () => void;
}

export function Navbar({ user, activeTab, onSelectTab, onLogout }: NavbarProps) {
  function tabClass(tab: ActiveTab) {
    return `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
      activeTab === tab
        ? 'bg-stone-900 text-white'
        : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
    }`;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-stone-900 flex items-center justify-center">
            <Ticket className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-stone-900">
            StagePass
          </span>
        </div>

        <nav className="flex items-center gap-1" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => onSelectTab('events')}
            className={tabClass('events')}
          >
            Upcoming Events
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('bookings')}
            className={tabClass('bookings')}
          >
            My Bookings
          </button>

          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => onSelectTab('admin')}
              className={tabClass('admin')}
            >
              Admin Console
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block text-right text-xs leading-tight">
            <div className="font-medium text-stone-900">{user.name}</div>
            <div className="text-stone-500 capitalize">{user.role}</div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-stone-50 active:scale-[0.98] border border-stone-300 text-xs font-medium text-stone-700 transition-all duration-150 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
