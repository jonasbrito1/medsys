import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Ticket,
  Stethoscope,
  Pill,
  FlaskRound,
  CreditCard,
  BarChart3,
  Activity,
} from 'lucide-react';

const menuItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Visão Geral' },
  { to: '/patients', icon: Users, label: 'Pacientes' },
  { to: '/appointments', icon: Calendar, label: 'Agendamentos' },
  { to: '/queue', icon: Ticket, label: 'Fila de Atendimento' },
  { to: '/medical', icon: Stethoscope, label: 'Atendimento Médico' },
  { to: '/pharmacy', icon: Pill, label: 'Farmácia' },
  { to: '/laboratory', icon: FlaskRound, label: 'Laboratório' },
  { to: '/billing', icon: CreditCard, label: 'Faturamento' },
  { to: '/reports', icon: BarChart3, label: 'Relatórios' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          {/* Hexágono com H */}
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 5 L30 11.34 L30 24.66 L20 31 L10 24.66 L10 11.34 Z"
                  fill="#0066FF" opacity="0.1"/>
            <path d="M20 5 L30 11.34 L30 24.66 L20 31 L10 24.66 L10 11.34 Z"
                  stroke="#0066FF" strokeWidth="2" fill="none"/>
            <rect x="16.5" y="13" width="2" height="10" fill="#0066FF" rx="1"/>
            <rect x="21.5" y="13" width="2" height="10" fill="#0066FF" rx="1"/>
            <rect x="16.5" y="17" width="7" height="2" fill="#00D9A3" rx="1"/>
            <circle cx="20" cy="18" r="1.2" fill="#00D9A3"/>
          </svg>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Healthix
            </span>
            <span className="text-[10px] text-gray-500 -mt-1">Gestão Inteligente</span>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Healthix © {new Date().getFullYear()}
        </p>
        <p className="text-[10px] text-gray-400 text-center mt-1">
          v1.0.0
        </p>
      </div>
    </aside>
  );
}
