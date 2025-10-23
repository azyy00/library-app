import React from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">
          Library System
        </Link>
        <div className="navbar-nav">
          <Link className="nav-link" to="/">
            Dashboard
          </Link>
          <Link className="nav-link" to="/register">
            Register
          </Link>
          <Link className="nav-link" to="/attendance">
            Attendance
          </Link>
          <Link className="nav-link" to="/active">
            Active Visitors
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
