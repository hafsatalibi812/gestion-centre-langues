import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaBook,
  FaUsers
} from 'react-icons/fa';

function Dashboard() {
  const stats = [
    {
      title: 'Total élèves',
      value: '120',
      icon: FaUserGraduate,
      color: 'blue'
    },
    {
      title: 'Professeurs',
      value: '8',
      icon: FaChalkboardTeacher,
      color: 'green'
    },
    {
      title: 'Formations',
      value: '6',
      icon: FaBook,
      color: 'orange'
    },
    {
      title: 'Groupes',
      value: '12',
      icon: FaUsers,
      color: 'purple'
    }
  ];

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h2>Tableau de bord</h2>
          <p>Bienvenue dans votre espace de gestion.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon />
              </div>

              <div>
                <p>{stat.title}</p>
                <h3>{stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-section">
        <h3>Activité récente</h3>

        <div className="activity-card">
          <p>Aucune activité récente pour le moment.</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;