
import { NavLink } from 'react-router-dom';
import {
  FaThLarge,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaBook,
  FaUsers,
  FaDoorOpen,
  FaCalendarAlt,
  FaClipboardList
} from 'react-icons/fa';

function Sidebar() {
  const menuItems = [
    { path: '/dashboard', icon: FaThLarge, label: 'Tableau de bord' },
    { path: '/eleves', icon: FaUserGraduate, label: 'Élèves' },
    { path: '/professeurs', icon: FaChalkboardTeacher, label: 'Professeurs' },
    { path: '/formations', icon: FaBook, label: 'Formations' },
    { path: '/groupes', icon: FaUsers, label: 'Groupes' },
    { path: '/salles', icon: FaDoorOpen, label: 'Salles' },
    { path: '/seances', icon: FaCalendarAlt, label: 'Séances' },
    { path: '/inscriptions', icon: FaClipboardList, label: 'Inscriptions' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>Gestion Centre</h2>
        <span>Administration</span>
      </div>

      <nav className="sidebar-nav">
        <p className="menu-title">MENU PRINCIPAL</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              <Icon className="nav-icon" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
