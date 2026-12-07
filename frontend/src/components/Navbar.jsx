
import { useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  const pageTitles = {
    '/dashboard': 'Tableau de bord',
    '/eleves': 'Gestion des élèves',
    '/professeurs': 'Gestion des professeurs',
    '/formations': 'Gestion des formations',
    '/groupes': 'Gestion des groupes',
    '/salles': 'Gestion des salles',
    '/seances': 'Gestion des séances',
    '/inscriptions': 'Gestion des inscriptions',
  };

  const title = pageTitles[location.pathname] || 'Gestion Centre';

  return (
    <header className="navbar">
      <div>
        <h1>{title}</h1>
        <p>Bienvenue dans votre espace de gestion</p>
      </div>

      <div className="navbar-user">
        <div className="user-avatar">A</div>
        <div className="user-info">
          <strong>Administrateur</strong>
          <span>Administration</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
