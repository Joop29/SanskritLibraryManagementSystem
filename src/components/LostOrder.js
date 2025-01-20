import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LostOrder = () => {
  const [lostOrders, setLostOrders] = useState([]); // List of lost orders
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch lost orders when the component loads
  useEffect(() => {
    const fetchLostOrders = async () => {
      try {
        const response = await fetch('/api/admin/lost-orders'); // Make sure this is correct
        if (!response.ok) {
          throw new Error(`Failed to fetch data, status: ${response.status}`);
        }

        const result = await response.json();
        console.log("Fetched lost orders:", result);

        if (Array.isArray(result)) {
          setLostOrders(result);
        } else {
          throw new Error("Invalid data format");
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching lost orders:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchLostOrders();
  }, []);

  // Handle completing an order
  const completeOrder = async (orderId) => {
    const confirmComplete = window.confirm('Are you sure you want to complete this order?');

    if (!confirmComplete) return; // If the user cancels, don't proceed

    try {
      const response = await fetch(`/api/admin/complete-order/${orderId}`, {
        method: 'PUT',
      });

      if (!response.ok) {
        throw new Error('Failed to complete the order.');
      }

      // Directly update the lostOrders state to remove the completed order
      setLostOrders((prevOrders) =>
        prevOrders.filter((order) => order._id !== orderId)
      );

      alert('Order completed successfully.');
    } catch (error) {
      console.error('Error completing order:', error.message);
      alert('Failed to complete order.');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>Error: {error}</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Lost Orders</h1>

      {/* Lost Orders Table */}
      {lostOrders.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>User Email</th>
              <th style={styles.th}>Book Titles</th>
              <th style={styles.th}>Order Date</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lostOrders.map((order) => (
              <tr key={order._id} style={styles.row}>
                <td style={styles.td}>
                  <a href={`mailto:${order.userEmail}`} style={styles.link}>
                    {order.userEmail}
                  </a>
                </td>
                <td style={styles.td}>
                  {order.items.map((item, index) => (
                    <span key={index}>
                      {item.title}
                      {index < order.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </td>
                <td style={styles.td}>{new Date(order.orderDate).toLocaleDateString()}</td>
                <td style={styles.td}>{order.status}</td>
                <td style={styles.td}>
                  <button
                    style={styles.button}
                    onClick={() => completeOrder(order._id)}
                  >
                    Complete Order
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div style={styles.noDataMessage}>No lost orders available right now.</div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    maxWidth: '1200px',
    margin: '20px auto',
  },
  heading: {
    marginBottom: '20px',
    fontSize: '24px',
    color: '#333',
    textAlign: 'center',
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
  link: {
    color: '#007BFF',
    textDecoration: 'none',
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

export default LostOrder;
