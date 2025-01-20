import React, { useEffect, useState } from 'react';
import { useParams, Link, Route, Routes, useNavigate } from 'react-router-dom';
import PersonalInfo from './PersonalInfo.js';
import PickupOrders from './PickupOrders.js';
import PastOrders from './PastOrders.js';
import UserCancelledOrders from './UserCancelledOrders.js';
import UserBookReturns from './UserBookReturns.js';

const Dashboard = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState(null);
  const [pastOrders, setPastOrders] = useState([]);
  const [pickupOrders, setPickupOrders] = useState([]); // Unified list for both ready and pending pickups
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) {
      setError("User ID is missing");
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const response = await fetch(`/api/dashboard/${userId}`);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        // Check if the user account is disabled
        if (data.user && data.user.disabled) {
          alert('Your account has been disabled, so you cannot access this dashboard. Please contact support if you think this is a mistake.');
          navigate('/contact');
          return;
        }
        if (data.user && data.user.role == 'admin') {
          alert('Please login as a user to access this page');
          return;
        }

        setUserInfo(data.user || {});
        setPastOrders(data.pastOrders || []);
        setPickupOrders([
          ...(data.readyForPickup || []), 
          ...(data.pendingPickup || [])
        ]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId, navigate]);

  if (loading) return <div style={styles.loading}>Loading...</div>;
  if (error) return <div style={styles.error}>Error: {error}</div>;

  return (
    <div className="dashboard" style={styles.dashboard}>
      <div className="sidebar" style={styles.sidebar}>
        <h2 style={styles.sidebarHeading}>Dashboard</h2>
        <ul style={styles.sidebarList}>
          <li>
            <Link to={`/dashboard/${userId}/personal-info`} style={styles.sidebarLink}>
              Personal Info
            </Link>
          </li>
          <li>
            <Link to={`/dashboard/${userId}/pickup-orders`} style={styles.sidebarLink}>
              Books On Order
            </Link>
          </li>
          <li>
            <Link to={`/dashboard/${userId}/past-orders`} style={styles.sidebarLink}>
              Past Orders
            </Link>
          </li>
          <li>
            <Link to={`/dashboard/${userId}/user-cancelled-orders`} style={styles.sidebarLink}>
              Cancelled Orders
            </Link>
          </li> 
          <li>
            <Link to={`/dashboard/${userId}/user-book-returns`} style={styles.sidebarLink}>
              Book Returns
            </Link>
          </li>
        </ul>
      </div>

      <div className="content" style={styles.content}>
        <Routes>
          <Route path="/personal-info" element={<PersonalInfo userInfo={userInfo} />} />
          <Route path="/pickup-orders" element={<PickupOrders orders={pickupOrders} />} />
          <Route path="/past-orders" element={<PastOrders pastOrders={pastOrders} />} />
          <Route path="/user-cancelled-orders" element={<UserCancelledOrders userId={userId} />} />
          <Route path="/user-book-returns" element={<UserBookReturns userId={userId} />} />
        </Routes>
      </div>
    </div>
  );
};

const styles = {
  dashboard: {
    display: 'flex',
    fontFamily: 'Arial, sans-serif',
    minHeight: '100vh',  // Ensure the entire height is covered
    backgroundColor: '#f9f9f9',
  },
  sidebar: {
    width: '250px',
    padding: '20px',
    backgroundColor: '#f5f5f5',
    borderRight: '1px solid #ddd',
    position: 'relative',
    height: '100vh', // Make the sidebar extend full height
  },
  sidebarHeading: {
    marginBottom: '15px',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#444',
  },
  sidebarList: {
    listStyleType: 'none',
    padding: 0,
  },
  sidebarLink: {
    textDecoration: 'none',
    color: '#333',
    display: 'block',
    margin: '10px 0',
    fontWeight: 'bold',
    padding: '8px',
    borderRadius: '4px',
    transition: 'background-color 0.3s',
  },
  sidebarLinkHover: {
    backgroundColor: '#ddd',
  },
  content: {
    flex: 1,
    padding: '20px',
    backgroundColor: '#fff',
    height: '100vh', // Ensure content takes up full screen
    overflowY: 'auto', // Make content scrollable if it overflows
  },
  loading: {
    textAlign: 'center',
    color: '#666',
    fontSize: '16px',
  },
  error: {
    color: 'red',
    fontSize: '16px',
    textAlign: 'center',
  },
};

export default Dashboard;