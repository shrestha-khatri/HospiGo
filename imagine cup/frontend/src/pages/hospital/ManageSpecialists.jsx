import { useState, useEffect } from "react";
import api from "../../api/api";

export default function ManageSpecialists() {
  const hospitalId = localStorage.getItem("hospital_id");
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [timing, setTiming] = useState("");
  const [specialists, setSpecialists] = useState([]);

  // Fetch existing specialists
  useEffect(() => {
    const fetchSpecialists = async () => {
      try {
        const response = await api.get("/hospitals/specialists");
        setSpecialists(response.data.filter(s => s.hospital_id == hospitalId));
      } catch (error) {
        console.error("Failed to fetch specialists");
      }
    };
    if (hospitalId) fetchSpecialists();
  }, [hospitalId]);

  const addSpecialist = async () => {
    try {
      // ✅ FIXED - "specialists" (plural)
      await api.post(`/hospital/${hospitalId}/specialists`, {
        name,
        specialty,
        timing,
      });
      alert("Specialist added successfully");
      setName("");
      setSpecialty("");
      setTiming("");
      // Refresh list
      window.location.reload();
    } catch (error) {
      alert("Failed to add specialist");
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Manage Specialists</h2>

      <input
        placeholder="Doctor Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{width: '300px', padding: '10px', margin: '5px'}}
      />
      <br /><br />

      <input
        placeholder="Specialty (e.g. Cardiology)"
        value={specialty}
        onChange={(e) => setSpecialty(e.target.value)}
        style={{width: '300px', padding: '10px', margin: '5px'}}
      />
      <br /><br />

      <input
        placeholder="Timing (e.g. 10AM - 2PM)"
        value={timing}
        onChange={(e) => setTiming(e.target.value)}
        style={{width: '300px', padding: '10px', margin: '5px'}}
      />
      <br /><br />

      <button 
        onClick={addSpecialist}
        style={{
          padding: '12px 24px',
          background: '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px'
        }}
      >
        Add Specialist
      </button>

      {/* List existing specialists */}
      <div style={{marginTop: '40px'}}>
        <h3>Current Specialists ({specialists.length})</h3>
        {specialists.map(specialist => (
          <div key={specialist.id} style={{padding: '12px', border: '1px solid #ddd', margin: '8px 0'}}>
            {specialist.name} - {specialist.specialty} ({specialist.timing})
          </div>
        ))}
      </div>
    </div>
  );
}
