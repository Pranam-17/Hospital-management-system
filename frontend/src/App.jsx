import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/patient-dashboard/*" element={<PatientDashboard />} />
      <Route path="/doctor-dashboard/*" element={<DoctorDashboard />} />
    </Routes>
  );
}

export default App;
