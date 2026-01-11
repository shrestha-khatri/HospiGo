import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import '../../CSS/UserDashboard.css';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalHospitals: 0,
    availableBeds: 0,
    totalBeds: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const bedsRes = await api.get("/hospitals/beds");
        
        const totalBeds = bedsRes.data.reduce((sum, b) => sum + (b.total_beds || b.total || 0), 0);
        const availableBeds = bedsRes.data.reduce((sum, b) => sum + (b.available_beds || b.available || 0), 0);
        const totalHospitals = bedsRes.data.filter(b => b.hospital_id).length;

        setStats({
          totalHospitals,
          availableBeds,
          totalBeds
        });
      } catch (err) {
        console.error("Stats fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const features = [
    {
      id: 'hospitals',
      title: 'View Hospitals',
      description: 'Find available hospitals near you',
      icon: '🏥',
      color: 'orange',
      path: '/user/hospitals'
    },
    {
      id: 'beds',
      title: 'My Bed Bookings',
      description: 'Manage your bed reservations',
      icon: '🛏️',
      color: 'green',
      path: '/user/my-beds'
    },
    {
      id: 'appointments',
      title: 'My Appointments',
      description: 'View and manage appointments',
      icon: '📅',
      color: 'blue',
      path: '/user/my-appointments'
    }
  ];

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="user-avatar">👤</div>
          <div className="header-content">
            <h1 className="dashboard-title">Dashboard</h1>
            <div className="stats-row">
              <div className="stat-item">
                <div className="stat-number">{stats.availableBeds}</div>
                <div className="stat-label">Available Beds</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{stats.totalHospitals}</div>
                <div className="stat-label">Hospitals</div>
              </div>
              <div className="stat-item">
                <div className="stat-number total">{stats.totalBeds}</div>
                <div className="stat-label">Total Beds</div>
              </div>
            </div>
            <p className="dashboard-subtitle">Welcome back! Choose what you'd like to do</p>
          </div>
        </header>

        {/* ✅ ONLY 3 FEATURE CARDS - PERFECTLY CLEAN */}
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
      </div>
    </div>
  );
}
