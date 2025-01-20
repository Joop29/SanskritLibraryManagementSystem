import React, { useState, useEffect } from 'react';

const BooksOnOrder = () => {
  const [orders, setOrders] = useState([]); // All orders from the API
  const [filteredOrders, setFilteredOrders] = useState([]); // Orders displayed after filtering
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(''); // Filter dropdown state

  // Handle status filtering
  const handleFilterChange = (e) => {
    const status = e.target.value;
    setSelectedStatus(status);

    if (status === '') {
      // Show all orders when no filter is selected
      setFilteredOrders(orders);
    } else {
      // Filter orders based on the selected status
      const filtered = orders.filter((order) => order.status === status);
      setFilteredOrders(filtered);
    }
  };

  // Fetch books on order when the component loads
  useEffect(() => {
    const fetchBooksOnOrder = async () => {
      try {
        const response = await fetch('/api/admin/books-with-users');
        if (response.status === 404) {
          // Handle no books on order case
          setOrders([]);
          setFilteredOrders([]);
        } else if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        } else {
          const result = await response.json();
          if (Array.isArray(result)) {
            // Keep all orders and initially display those with a default filter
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
  }, []);

  const handlePickedUp = async (orderId) => {
    const confirmUpdate = window.confirm('Are you sure you want to mark this order as picked up?');
  
    if (!confirmUpdate) return;
  
    try {
      const response = await fetch(`/api/admin/update-order-status/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Picked Up' }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Unknown error');
      }
  
      const updatedOrder = await response.json();
  
      // Update the `orders` and `filteredOrders` state
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, status: updatedOrder.order.status } : order
        )
      );
  
      setFilteredOrders((prevFilteredOrders) =>
        prevFilteredOrders.filter((order) => order._id !== orderId) // Remove the "Picked Up" order
      );
  
      alert('Order marked as Picked Up successfully');
    } catch (error) {
      console.error('Error updating status:', error.message);
      alert(`Failed to mark order as picked up: ${error.message}`);
    }
  };
  
  const handleCancelOrder = async (orderId) => {
    const confirmUpdate = window.confirm('Are you sure you want to cancel this order?');
  
    if (!confirmUpdate) return;
  
    try {
      const response = await fetch(`/api/admin/cancel-order/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });
  
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const updatedOrder = await response.json();
  
      // Update the orders list (for all orders)
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, status: updatedOrder.order.status } : order
        )
      );
  
      // Update the filtered orders list (if filtered by status)
      setFilteredOrders((prevOrders) =>
        prevOrders
          .map((order) =>
            order._id === orderId ? { ...order, status: updatedOrder.order.status } : order
          )
          .filter((order) => order.status !== 'Cancelled') // Remove cancelled orders
      );
  
      alert('Order cancelled successfully and book copies updated');
    } catch (error) {
      console.error('Error cancelling order:', error.message);
      alert('Failed to cancel order');
    }
  };
  

  if (loading) return <div>Loading...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Books on Order</h1>

      {/* Filter Dropdown */}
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

      {/* Orders Table or No Data Message */}
      {filteredOrders.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Book Title</th>
              <th style={styles.th}>User Email</th>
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
                <td rowSpan={1} style={styles.td}>
                  {/* Combine book titles separated by commas */}
                  {order.items.map((item, index) => (
                    <span key={index}>
                      {item.title}
                      {index < order.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* User Email */}
                  <a href={`mailto:${order.userEmail}`} style={styles.link}>
                    {order.userEmail}
                  </a>
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* Order Date */}
                  {new Date(order.orderDate).toLocaleDateString()}
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* Pickup Location */}
                  {order.pickupLocation || 'N/A'}
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* Pickup Date */}
                  {order.pickupDate
                    ? new Date(order.pickupDate).toLocaleDateString()
                    : 'N/A'}
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* Pickup Time */}
                  {order.pickupTime || 'N/A'}
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* Status */}
                  {order.status}
                </td>
                <td rowSpan={1} style={styles.td}>
                  {/* Action buttons */}
                  <div style={styles.buttonGroup}>
                    <button
                      style={styles.button}
                      onClick={() => handlePickedUp(order._id)}
                      disabled={order.status === 'Picked Up'}
                    >
                      Mark as Picked Up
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
  link: {
    color: '#007BFF',
    textDecoration: 'none',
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

export default BooksOnOrder;
