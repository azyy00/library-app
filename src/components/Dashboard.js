import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StudentProfile from './StudentProfile';

function Dashboard() {
  const [stats, setStats] = useState({
    totalVisits: 0,
    activeVisitors: 0,
    visitsByPurpose: []
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [studentProfile, setStudentProfile] = useState(null);
  const [searchMessage, setSearchMessage] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setSearchMessage('Please enter a student ID');
      return;
    }

    try {
      setSearchMessage('Searching...');
      const response = await axios.get(`http://localhost:3001/api/students/profile/${searchTerm}`);
      setStudentProfile(response.data);
      setSearchMessage('');
    } catch (error) {
      console.error('Search error:', error);
      setSearchMessage(error.response?.data?.error || 'Student not found');
      setStudentProfile(null);
    }
  };

  const closeProfile = () => {
    setStudentProfile(null);
    setSearchTerm('');
    setSearchMessage('');
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Dashboard</h2>
        
        {/* Student Search Bar */}
        <div className="d-flex align-items-center gap-2">
          <div className="input-group" style={{ width: '300px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search by Student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button 
              className="btn btn-outline-primary" 
              onClick={handleSearch}
              disabled={!searchTerm.trim()}
            >
              <i className="bi bi-search"></i> Search
            </button>
          </div>
        </div>
      </div>

      {searchMessage && (
        <div className={`alert ${searchMessage.includes('not found') || searchMessage.includes('Error') ? 'alert-danger' : 'alert-info'} mb-3`}>
          {searchMessage}
        </div>
      )}

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Total Visits</h5>
              <h2>{stats.totalVisits}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Active Visitors</h5>
              <h2>{stats.activeVisitors}</h2>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Welcome</h5>
              <p className="card-text">Library Attendance System</p>
            </div>
          </div>
        </div>
      </div>
      
      {stats.visitsByPurpose.length > 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Visits by Purpose</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {stats.visitsByPurpose.map((item, index) => (
                    <div key={index} className="col-md-3 mb-2">
                      <div className="d-flex justify-content-between">
                        <span>{item.purpose}</span>
                        <span className="badge bg-primary">{item.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Profile Modal */}
      {studentProfile && (
        <StudentProfile 
          studentData={studentProfile} 
          onClose={closeProfile} 
        />
      )}
    </div>
  );
}

export default Dashboard;
