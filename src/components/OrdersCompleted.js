import React, { useState, useEffect } from 'react';

const OrdersCompleted = () => {
  const [completedOrders, setCompletedOrders] = useState([]); // All completed orders
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch completed orders when the component loads
  useEffect(() => {
    const fetchCompletedOrders = async () => {
      try {
        const response = await fetch('/api/admin/orders-completed');
        if (response.status === 404) {
          // Handle no completed orders
          setCompletedOrders([]);
        } else if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        } else {
          const result = await response.json();
          if (Array.isArray(result)) {
            setCompletedOrders(result);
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

    fetchCompletedOrders();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Completed Orders</h1>

      {error && <div style={{ color: 'red', textAlign: 'center' }}>Error: {error}</div>}

      {completedOrders.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Book Title</th>
              <th style={styles.th}>User Name</th>
              <th style={styles.th}>User Email</th>
              <th style={styles.th}>Order Date</th>
            </tr>
          </thead>
          <tbody>
            {completedOrders.map((order) => (
              <tr key={order._id} style={styles.row}>
                <td style={styles.td}>
                  {/* Combine all book titles separated by commas */}
                  {order.items.map((item, index) => (
                    <span key={index}>
                      {item.title}
                      {index < order.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </td>
                <td style={styles.td}>
                  {order.customerDetails.firstName} {order.customerDetails.lastName}
                </td>
                <td style={styles.td}>
                  <a href={`mailto:${order.userEmail}`} style={styles.link}>
                    {order.userEmail}
                  </a>
                </td>
                <td style={styles.td}>{new Date(order.orderDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div style={styles.noDataMessage}>No completed orders found.</div>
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
  noDataMessage: {
    textAlign: 'center',
    color: '#666',
    fontSize: '16px',
    padding: '20px',
  },
};

export default OrdersCompleted;
