import { LayoutDashboard, LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  return (
    <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow">
      <div className="flex items-center gap-2">
        <LayoutDashboard className="w-6 h-6 text-indigo-400" />
        <h1 className="text-lg font-bold tracking-tight">Task Manager Kanban</h1>
      </div>

      {user && (
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-300">
            {user.name || user.email}
          </span>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-sm px-3 py-1.5 rounded-md transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
}