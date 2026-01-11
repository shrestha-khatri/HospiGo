import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/api";
import '../../CSS/UserDashboard.css';

export default function BookAppointment() {
  const navigate = useNavigate();
  const location = useLocation();
  const hospitalId = new URLSearchParams(location.search).get('hospital');
  
  const [specialists, setSpecialists] = useState([]);
  const [hospitalName, setHospitalName] = useState("Hospital #" + hospitalId);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(localStorage.getItem("user_id"));

  useEffect(() => {
    if (!hospitalId || !userId) {
      navigate("/user/hospitals");
      return;
    }
    
    const fetchHospitalData = async () => {
      try {
        setLoading(true);
        
        // Fetch specialists first
        const specialistsRes = await api.get("/hospitals/specialists");
        const hospitalSpecialists = specialistsRes.data.filter(specialist => specialist.hospital_id == hospitalId);
        setSpecialists(hospitalSpecialists);
        
        // Try to get hospital name from specialists data or localStorage
        if (hospitalSpecialists.length > 0 && hospitalSpecialists[0].hospital?.name) {
          setHospitalName(hospitalSpecialists[0].hospital.name);
        } else {
          // Fallback - try localStorage or keep ID
          const storedName = localStorage.getItem(`hospital_name_${hospitalId}`);
          if (storedName) {
            setHospitalName(storedName);
          }
        }
        
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHospitalData();
  }, [hospitalId, userId]);

  const confirmAppointmentBooking = async (specialistId) => {
    try {
      setLoading(true);
      await api.post(`/hospital/${hospitalId}/appointment`, {
        user_id: parseInt(userId),
        specialist_id: specialistId
      });
      alert("✅ Booking request sent to " + hospitalName + "!");
      navigate(-1);  // Back to hospital page
    } catch (err) {
      alert("Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Loading {hospitalName} specialists...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        {/* ✅ CLEAN HEADER - Swiggy Style (EXACT BookBed copy) */}
        <header className="dashboard-header">
          <button 
            onClick={() => navigate(-1)} 
            className="back-button"
          >
            ← Back
          </button>
          <h1 className="dashboard-title">Book Specialist</h1>
          <div className="stats-overview">
            <div className="stat-card specialists-stat">
              <div className="stat-icon">🏥</div>
              <div className="stat-content">
                <span className="stat-number">{hospitalName}</span>
                <span className="stat-label">Hospital</span>
              </div>
            </div>
            <div className="stat-card specialists-stat">
              <div className="stat-icon">👨‍⚕️</div>
              <div className="stat-content">
                <span className="stat-number">{specialists.length}</span>
                <span className="stat-label">Available Specialists</span>
              </div>
            </div>
          </div>
        </header>

        {/* ✅ SINGLE CLEAN SECTION - EXACT BookBed style */}
        <section className="dashboard-section specialists-section">
          <div className="section-header">
            <div className="section-icon">👨‍⚕️</div>
            <h2 className="section-title">Specialist Availability</h2>
          </div>

          <div className="specialists-grid">
            {specialists.length > 0 ? (
              specialists.map((specialist, index) => (
                <div key={specialist.id || index} className="specialist-card">
                  <div className="bed-header">
                    <span className="hospital-badge">{hospitalName}</span>
                    <div className="bed-icon">👨‍⚕️</div>
                  </div>
                  <div className="bed-stats">
                    <div className="bed-availability">
                      <span className="availability-number">{specialist.name}</span>
                      <span className="availability-label">{specialist.specialty}</span>
                    </div>
                    <div className="bed-progress">
                      <div 
                        className="progress-fill"
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div style={{ marginTop: '12px', fontSize: '16px', color: '#059669' }}>
                      🕒 {specialist.timing}
                    </div>
                  </div>
                  <button 
                    className="book-bed-button"
                    onClick={() => confirmAppointmentBooking(specialist.id)}
                    disabled={loading}
                  >
                    Book Specialist
                  </button>
                </div>
              ))
            ) : (
              <div className="no-beds-available">
                <div style={{fontSize: '64px', marginBottom: '24px'}}>👨‍⚕️</div>
                <h3>No specialists available</h3>
                <p>{hospitalName} hasn't listed any specialists yet</p>
                <button 
                  onClick={() => navigate('/user/hospitals')}
                  className="book-bed-button"
                  style={{marginTop: '24px'}}
                >
                  Find Other Hospitals
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
