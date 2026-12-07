
import { Routes, Route, Navigate } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';

import Dashboard from './pages/Dashboard';
import Eleves from './pages/Eleves';
import Professeurs from './pages/Professeurs';
import Formations from './pages/Formations';
import Groupes from './pages/Groupes';
import Salles from './pages/Salles';
import Seances from './pages/Seances';
import Inscriptions from './pages/Inscriptions';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/eleves" element={<Eleves />} />
        <Route path="/professeurs" element={<Professeurs />} />
        <Route path="/formations" element={<Formations />} />
        <Route path="/groupes" element={<Groupes />} />
        <Route path="/salles" element={<Salles />} />
        <Route path="/seances" element={<Seances />} />
        <Route path="/inscriptions" element={<Inscriptions />} />
      </Route>
    </Routes>
  );
}

export default App;
