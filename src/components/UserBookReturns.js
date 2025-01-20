import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import './UserBookReturns.css';

const UserBookReturns = () => {
  const [orders, setOrders] = useState([]); // All picked up and scheduled return orders
  const [filteredOrders, setFilteredOrders] = useState([]); // Filtered orders
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(''); // Filter state

  const navigate = useNavigate(); // Initialize useNavigate hook

  // Handle filter change
  const handleFilterChange = (e) => {
    const filter = e.target.value;
    setSelectedFilter(filter);

    if (filter === '') {
      setFilteredOrders(orders);
    } else if (filter === 'scheduledReturn') {
      setFilteredOrders(orders.filter(order => order.status === 'Scheduled Return'));
    } else if (filter === 'unscheduledReturn') {
      setFilteredOrders(orders.filter(order => order.status === 'Picked Up'));
    }
  };

  useEffect(() => {
    const fetchBookReturns = async () => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) {
        setError('No user found. Please log in.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/dashboard/book-returns/${user._id}`);
        if (response.status === 404) {
          setOrders([]);
          setFilteredOrders([]);
        } else if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        } else {
          const result = await response.json();
          if (Array.isArray(result)) {
            setOrders(result);
            setFilteredOrders(result);
          } else {
            throw new Error('Unexpected API response format');
          }
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchBookReturns();
  }, []);

  // Handle navigation to the schedule return page
  const navigateToScheduleReturn = (orderId) => {
    navigate(`/schedule-return?id=${orderId}`);
  };

  // Render loading state
  if (loading) {
    return <div>Loading book returns...</div>;
  }

  // Render error state
  if (error) {
    return (
      <div>
        <p>{error}</p>
      </div>
    );
  }

  // Render table with book return orders
  return (
    <div>
      <h1>Book Returns</h1>

      {/* Filter Dropdown */}
      <div className="filter-container">
        <label htmlFor="filter" className="filter-label">
          Filter by Status:
        </label>
        <select
          id="filter"
          value={selectedFilter}
          onChange={handleFilterChange}
          className="filter-dropdown"
        >
          <option value="">All</option>
          <option value="scheduledReturn">Scheduled Return</option>
          <option value="unscheduledReturn">Unscheduled Return</option>
        </select>
      </div>

      {filteredOrders.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Book Title</th><th>Order Date</th><th>Return Location</th><th>Return Date</th><th>Return Time</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order._id}>
                <td>
                  {order.items.map((item, index) => (
                    <span key={index}>{item.title}{index < order.items.length - 1 ? ', ' : ''}</span>
                  ))}
                </td>
                <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                <td>{order.returnLocation || 'N/A'}</td>
                <td>{order.returnDate ? new Date(order.returnDate).toLocaleDateString() : 'N/A'}</td>
                <td>{order.returnTime || 'N/A'}</td>
                <td>{order.status}</td>
                <td>
                  {order.status === 'Picked Up' && (
                    <button onClick={() => navigateToScheduleReturn(order._id)}>
                      Schedule Return
                    </button>
                  )}
                  {order.status === 'Scheduled Return' && (
                    <button onClick={() => navigateToScheduleReturn(order._id)}>
                      Reschedule Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      ) : (
        <div>No book returns found.</div>
      )}
    </div>
  );
};

export default UserBookReturns;
