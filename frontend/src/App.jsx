import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import IncidentList   from './pages/IncidentList';
import IncidentDetail from './pages/IncidentDetail';
import CreateIncident from './pages/CreateIncident';
import './styles/global.css';

export default function App() {
  return (
    <Router>
      <div className="app-root">
        <Routes>
          <Route path="/"               element={<IncidentList />}   />
          <Route path="/incidents/:id"  element={<IncidentDetail />} />
          <Route path="/create"         element={<CreateIncident />} />
          <Route path="*"               element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}