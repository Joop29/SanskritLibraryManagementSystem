import React, { useEffect, useState } from 'react';
import { useParams, Link, Route, Routes } from 'react-router-dom';
import AddBook from './AddBook.js';
import AddPickupTimes from './AddPickupTimes.js';
import BooksOnOrder from './BooksOnOrder.js';
import RegisteredUsers from './RegisteredUsers.js';
import OrdersCompleted from './OrdersCompleted.js';
import CancelledOrders from './CancelledOrders.js';
import BookReturns from './BookReturns.js';
import LostOrder from './LostOrder.js';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { userId } = useParams();
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) {
      setError("User ID is missing");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const response = await fetch(`/api/dashboard/${userId}`);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        if (data.user && data.user.role == 'user') {
          alert('You do not have permission to access this page');
          navigate('/'); // Redirect to home page
          return;
        }

        setUserInfo(data.user);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId, navigate]);

  if (loading) {
    return <div style={styles.loading}>Loading...</div>;
  }

  if (error) {
    return <div style={styles.error}>Error: {error}</div>;
  }

  return (
    <div className="dashboard" style={styles.dashboard}>
      <div className="sidebar" style={styles.sidebar}>
        <h2 style={styles.sidebarHeading}>Admin Dashboard</h2>
        <ul style={styles.sidebarList}>
          <li>
            <Link to={`/admin-dashboard/${userId}/add-book`} style={styles.sidebarLink}>
              Add Book
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/add-pickup-times`} style={styles.sidebarLink}>
              Add Pickup/Return Times
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/books-on-order`} style={styles.sidebarLink}>
              Books on Order
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/registered-users`} style={styles.sidebarLink}>
              Registered Users
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/orders-completed`} style={styles.sidebarLink}>
              Orders Completed
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/cancelled-orders`} style={styles.sidebarLink}>
              Cancelled Orders
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/book-returns`} style={styles.sidebarLink}>
              Book Returns
            </Link>
          </li>
          <li>
            <Link to={`/admin-dashboard/${userId}/lost-order`} style={styles.sidebarLink}>
              Lost Orders
            </Link>
          </li>
        </ul>
      </div>

      <div className="content" style={styles.content}>
        <Routes>
          <Route path="/add-book" element={<AddBook />} />
          <Route path="/add-pickup-times" element={<AddPickupTimes />} />
          <Route path="/books-on-order" element={<BooksOnOrder />} />
          <Route path="/registered-users" element={<RegisteredUsers />} />
          <Route path="/orders-completed" element={<OrdersCompleted />} />
          <Route path="/cancelled-orders" element={<CancelledOrders />} />
          <Route path="/book-returns" element={<BookReturns />} />
          <Route path="/lost-order" element={<LostOrder />} />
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
    backgroundColor: '#f9f9f9', // Grey background for the whole page
  },
  sidebar: {
    width: '250px',
    padding: '20px',
    backgroundColor: '#f5f5f5', // Grey background for sidebar
    borderRight: '1px solid #ddd',
    position: 'relative',
    height: '100vh', // Sidebar should cover the full height of the screen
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
    height: '100vh', // Content should also cover the full height of the screen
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

export default AdminDashboard;
