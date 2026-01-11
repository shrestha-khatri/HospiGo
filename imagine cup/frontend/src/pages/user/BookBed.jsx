import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/api";
import '../../CSS/UserDashboard.css';

export default function BookBed() {
  const navigate = useNavigate();
  const location = useLocation();
  const hospitalId = new URLSearchParams(location.search).get('hospital');
  
  const [beds, setBeds] = useState([]);
  const [hospitalName, setHospitalName] = useState("Hospital #" + hospitalId);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(localStorage.getItem("user_id"));

  useEffect(() => {
    if (!hospitalId || !userId) {
      navigate("/user/dashboard");
      return;
    }
    
    const fetchHospitalData = async () => {
      try {
        setLoading(true);
        
        // Fetch beds first
        const bedsRes = await api.get("/hospitals/beds");
        const hospitalBeds = bedsRes.data.filter(bed => bed.hospital_id == hospitalId);
        setBeds(hospitalBeds);
        
        // Try to get hospital name from beds data or localStorage
        if (hospitalBeds.length > 0 && hospitalBeds[0].hospital?.name) {
          setHospitalName(hospitalBeds[0].hospital.name);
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
  }, [hospitalId]);

  const confirmBedBooking = async () => {
    const totalAvailable = beds.reduce((sum, bed) => sum + (bed.available_beds || bed.available || 0), 0);
    if (totalAvailable <= 0) {
      alert("No beds available");
      return;
    }

    try {
      setLoading(true);
      await api.post(`/hospital/${hospitalId}/bed-book`, {
        user_id: parseInt(userId)
      });
      alert("✅ Booking request sent to " + hospitalName + "!");
      navigate("/user/dashboard");
    } catch (err) {
      alert("Booking failed. Please try again.");
    } finally {
      setLoading(true);
    }
  };

  const totalAvailable = beds.reduce((sum, bed) => sum + (bed.available_beds || bed.available || 0), 0);
  const totalBeds = beds.reduce((sum, bed) => sum + (bed.total_beds || bed.total || 0), 0);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <div className="loading-container">
            <div className="spinner-large"></div>
            <p>Loading {hospitalName} beds...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        {/* ✅ CLEAN HEADER - Swiggy Style */}
        <header className="dashboard-header">
          <button 
            onClick={() => navigate(-1)} 
            className="back-button"
          >
            ← Back
          </button>
          <h1 className="dashboard-title">Book Bed</h1>
          <div className="stats-overview">
            <div className="stat-card beds-stat">
              <div className="stat-icon">🏥</div>
              <div className="stat-content">
                <span className="stat-number">{hospitalName}</span>
                <span className="stat-label">Hospital</span>
              </div>
            </div>
            <div className="stat-card beds-stat">
              <div className="stat-icon">🛏️</div>
              <div className="stat-content">
                <span className="stat-number">{totalAvailable}</span>
                <span className="stat-label">Available Beds</span>
              </div>
            </div>
          </div>
        </header>

        {/* ✅ SINGLE CLEAN SECTION - NO GREEN BORDER */}
        <section className="dashboard-section beds-section">
          <div className="section-header">
            <div className="section-icon">🛏️</div>
            <h2 className="section-title">Bed Availability</h2>
          </div>

          <div className="beds-grid">
            {beds.length > 0 ? (
              beds.map((bed, index) => {
                const available = bed.available_beds || bed.available || 0;
                const total = bed.total_beds || bed.total || 0;
                return (
                  <div key={bed.id || index} className="bed-card">
                    <div className="bed-header">
                      <span className="hospital-badge">{hospitalName}</span>
                      <div className="bed-icon">🛏️</div>
                    </div>
                    <div className="bed-stats">
                      <div className="bed-availability">
                        <span className="availability-number">{available}</span>
                        <span className="availability-label">of {total}</span>
                      </div>
                      <div className="bed-progress">
                        <div 
                          className="progress-fill"
                          style={{ width: `${total > 0 ? (available / total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-beds-available">
                <div style={{fontSize: '64px', marginBottom: '24px'}}>🛏️</div>
                <h3>No beds available</h3>
                <p>{hospitalName} hasn't updated bed availability yet</p>
                <button 
                  onClick={() => navigate('/user/dashboard')}
                  className="book-bed-button"
                  style={{marginTop: '24px'}}
                >
                  Find Other Hospitals
                </button>
              </div>
            )}
          </div>

          {/* ✅ SINGLE MASSIVE BUTTON - Matches specialists */}
          {totalAvailable > 0 && (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px 24px',
              marginTop: '24px'
            }}>
              <button 
                className="book-button primary-btn"
                onClick={confirmBedBooking}
                disabled={loading}
                style={{
                  width: '100%',
                  maxWidth: '300px',
                  padding: '18px 32px',
                  fontSize: '18px',
                  fontWeight: '700'
                }}
              >
                {loading ? 'Processing...' : `✅ Book Bed at ${hospitalName}`}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
