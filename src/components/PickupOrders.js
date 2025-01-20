import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PickupOrders = () => {
  const [orders, setOrders] = useState([]); // All orders from the API
  const [filteredOrders, setFilteredOrders] = useState([]); // Orders displayed after filtering
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(''); // Filter dropdown state
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user ? user._id : null;

  // Handle status filtering
  const handleFilterChange = (e) => {
    const status = e.target.value;
    setSelectedStatus(status);

    if (status === '') {
      setFilteredOrders(orders); // Show all orders when no filter is selected
    } else {
      const filtered = orders.filter((order) => order.status === status);
      setFilteredOrders(filtered);
    }
  };

  // Fetch orders on component load
  useEffect(() => {
    const fetchBooksOnOrder = async () => {
      if (!userId) {
        alert('User not found or not logged in');
        navigate('/login');
        return;
      }

      try {
        const response = await fetch(
          `/api/dashboard/orders/filter/${userId}?status=Pending Pickup,Scheduled Pickup`
        );
        if (response.status === 404) {
          setOrders([]);
          setFilteredOrders([]);
        } else if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        } else {
          const result = await response.json();
          if (Array.isArray(result)) {
            setOrders(result);
            setFilteredOrders(result); // Initially show all orders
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

    fetchBooksOnOrder();
  }, [userId, navigate]);

  // Update filtered orders whenever selectedStatus or orders change
  useEffect(() => {
    if (selectedStatus === '') {
      setFilteredOrders(orders);
    } else {
      const filtered = orders.filter((order) => order.status === selectedStatus);
      setFilteredOrders(filtered);
    }
  }, [selectedStatus, orders]);

  const handleSchedulePickup = (orderId) => {
    navigate(`/book-pickup?id=${orderId}`);
  };

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm("Are you sure you want to cancel the order?");
    if (!confirmCancel) return;

    try {
      const response = await fetch(`/api/dashboard/cancel-order/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const updatedOrder = await response.json();

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, status: 'Cancelled' } : order
        )
      );

      setFilteredOrders((prevOrders) =>
        prevOrders.filter((order) =>
          order._id !== orderId && (selectedStatus === '' || order.status === selectedStatus)
        )
      );

      alert('Order status updated to Cancelled');
    } catch (error) {
      alert('Failed to cancel order');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Books on Order</h1>

      {orders.length > 0 && (
        <div style={styles.filterContainer}>
          <label htmlFor="filter" style={styles.filterLabel}>
            Filter by Status:
          </label>
          <select
            id="filter"
            value={selectedStatus}
            onChange={handleFilterChange}
            style={styles.dropdown}
          >
            <option value="">All</option>
            <option value="Scheduled Pickup">Scheduled Pickup</option>
            <option value="Pending Pickup">Pending Pickup</option>
          </select>
        </div>
      )}

      {filteredOrders.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Book Title</th>
              <th style={styles.th}>Order Date</th>
              <th style={styles.th}>Pickup Location</th>
              <th style={styles.th}>Pickup Date</th>
              <th style={styles.th}>Pickup Time</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order._id} style={styles.row}>
                <td style={styles.td}>
                  {order.items.map((item, index) => (
                    <span key={index}>
                      {item.title}
                      {index < order.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </td>
                <td style={styles.td}>{new Date(order.orderDate).toLocaleDateString()}</td>
                <td style={styles.td}>{order.pickupLocation || 'N/A'}</td>
                <td style={styles.td}>
                  {order.pickupDate ? new Date(order.pickupDate).toLocaleDateString() : 'N/A'}
                </td>
                <td style={styles.td}>{order.pickupTime || 'N/A'}</td>
                <td style={styles.td}>{order.status}</td>
                <td style={styles.td}>
                  <div style={styles.buttonGroup}>
                    <button
                      style={styles.button}
                      onClick={() => handleSchedulePickup(order._id)}
                    >
                      {order.status === 'Scheduled Pickup' ? 'Reschedule Pickup' : 'Schedule Pickup'}
                    </button>
                    <button
                      style={styles.button}
                      onClick={() => handleCancelOrder(order._id)}
                      disabled={order.status === 'Cancelled'}
                    >
                      Cancel Order
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div style={styles.noDataMessage}>No books on order right now.</div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    borderRadius: '8px',
    maxWidth: '1200px',
    margin: '20px auto',
  },
  heading: {
    marginBottom: '20px',
    fontSize: '24px',
    color: '#333',
    textAlign: 'center',
  },
  filterContainer: {
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
  },
  filterLabel: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#555',
  },
  dropdown: {
    padding: '8px',
    fontSize: '14px',
    borderRadius: '4px',
    border: '1px solid #ccc',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#fff',
  },
  th: {
    borderBottom: '2px solid #ddd',
    padding: '10px',
    textTransform: 'uppercase',
    fontWeight: 'bold',
    backgroundColor: '#f2f2f2',
  },
  td: {
    borderBottom: '1px solid #ddd',
    padding: '10px',
    color: '#333',
  },
  row: {
    transition: 'background-color 0.2s ease',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
  },
  button: {
    padding: '5px 10px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    backgroundColor: '#007BFF',
    color: '#fff',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  noDataMessage: {
    textAlign: 'center',
    color: '#666',
    fontSize: '16px',
    padding: '20px',
  },
};

export default PickupOrders;
