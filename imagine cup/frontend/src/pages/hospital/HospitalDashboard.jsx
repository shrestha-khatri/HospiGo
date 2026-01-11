import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import '../../CSS/HospitalDashboard.css';

export default function HospitalDashboard() {
  const hospitalId = localStorage.getItem("hospital_id");
  const hospitalName = localStorage.getItem("hospital_name") || "Your Hospital";
  const navigate = useNavigate();
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initializeDashboard = async () => {
      if (!hospitalId) {
        console.log("No hospital_id, redirecting to login");
        setTimeout(() => navigate("/hospital/login"), 1000);
        return;
      }

      try {
        setError(null);
        const bedsRes = await api.get("/hospitals/beds");
        const hospitalBeds = bedsRes.data.filter(b => b.hospital_id == hospitalId);
        setBeds(hospitalBeds || []);
      } catch (err) {
        console.error("Dashboard API Error:", err);
        setError("Failed to load hospital data. Please try refreshing.");
      } finally {
        setLoading(false);
      }
    };

    initializeDashboard();
  }, [hospitalId, navigate]);

  const logout = () => {
    localStorage.removeItem("hospital_id");
    localStorage.removeItem("hospital_name");
    navigate("/hospital/login");
  };

  const features = [
  {
    id: 'bed-requests',
    title: 'Bed Requests',
    description: 'View and manage bed booking requests',
    icon: '📋',
    color: 'orange',
    path: '/hospital/bed-requests'
  },
  {
    id: 'manage-beds',
    title: 'Manage Beds',
    description: 'Add, edit and update bed availability',
    icon: '🛏️',
    color: 'green',
    path: '/hospital/manage-beds'
  },
  {
    id: 'manage-opd',  // ✅ NEW - OPD Management
    title: 'Manage OPD',
    description: 'Update OPD queue and departments',
    icon: '🏥',
    color: 'teal',
    path: '/hospital/manage-opd'
  },
  {
    id: 'appointments',
    title: 'Appointments',
    description: 'Manage patient appointments',
    icon: '👨‍⚕️',
    color: 'blue',
    path: '/hospital/appointment-requests'
  },
  {
    id: 'manage-equipment',
    title: 'Manage Equipment',
    description: 'Track medical equipment inventory',
    icon: '🩼',
    color: 'purple',
    path: '/hospital/manage-equipment'
  },
  {
    id: 'manage-specialists',
    title: 'Specialists',
    description: 'Manage specialist doctors',
    icon: '🩺',
    color: 'red',
    path: '/hospital/manage-specialists'
  }
];


  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p className="loading-text">Loading hospital dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="hospital-avatar">🏥</div>
          <div className="header-content">
            <h1 className="dashboard-title">Dashboard</h1>
            <p className="dashboard-subtitle">
              Welcome back, {hospitalName}! Choose what you'd like to manage
            </p>
            <div className="bed-stats">
              <span>{beds.length} Total Beds</span>
              <span className="stat-divider">•</span>
              <span className="available">
                {beds.filter(b => b.status === 'available').length} Available
              </span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </header>

        <div className="features-grid">
          {features.map((feature) => (
            <div 
              key={feature.id}
              className={`feature-card ${feature.color}-card`}
              onClick={() => navigate(feature.path)}
            >
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
              <div className="feature-arrow">→</div>
            </div>
          ))}
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}
      </div>
    </div>
  );
}
