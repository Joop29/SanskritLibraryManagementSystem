import React, { useState, useEffect } from 'react';

const BookReturns = () => {
  const [returns, setReturns] = useState([]); // All returned books
  const [filteredReturns, setFilteredReturns] = useState([]); // Filtered data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(''); // Filter state

  // Fetch returns when the component loads
  useEffect(() => {
    const fetchReturns = async () => {
      try {
        const response = await fetch('/api/admin/returns');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const result = await response.json();
        if (Array.isArray(result)) {
          setReturns(result);
          setFilteredReturns(result);
        } else {
          throw new Error('Unexpected API response format');
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchReturns();
  }, []);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const filter = e.target.value;
    setSelectedFilter(filter);

    if (filter === '') {
      setFilteredReturns(returns);
    } else if (filter === 'Scheduled Return') {
      setFilteredReturns(returns.filter((returnItem) => returnItem.status === 'Scheduled Return'));
    } else if (filter === 'Unscheduled Return') {
      setFilteredReturns(returns.filter((returnItem) => returnItem.status === 'Picked Up'));
    }
  };

  // Handle completing an order
  const completeOrder = async (orderId) => {
    try {
      const response = await fetch(`/api/admin/complete-order/${orderId}`, {
        method: 'PUT',
      });

      if (!response.ok) {
        throw new Error('Failed to complete the order.');
      }

      alert('Order completed successfully.');
      // Refresh data after update
      const updatedReturns = returns.filter((item) => item._id !== orderId);
      setReturns(updatedReturns);
      setFilteredReturns(updatedReturns);
    } catch (error) {
      console.error('Error completing order:', error.message);
      alert('Failed to complete order.');
    }
  };

  const markAsLost = async (orderId) => {
    const confirmMarkAsLost = window.confirm('Are you sure you want to mark this order as lost?');
    if (!confirmMarkAsLost) return; // If the user cancels, don't proceed
  
    try {
      // Mark the order as lost without disabling the account
      const response = await fetch(`/api/admin/lost-orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAccountDisabled: false }), // Initially set to false
      });
  
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const updatedOrder = await response.json();
  
      alert('The order has been marked as lost.');
  
      // Update the state to remove the order from the list
      const updatedReturns = returns.filter((item) => item._id !== orderId);
      setReturns(updatedReturns);
      setFilteredReturns(updatedReturns);
  
      // Prompt to disable the account
      const disableAccount = window.confirm("Do you also want to disable the user's account?");
      if (disableAccount) {
        const disableResponse = await fetch(`/api/admin/lost-orders/${orderId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isAccountDisabled: true }), // Now set to true
        });
  
        if (!disableResponse.ok) throw new Error(`HTTP error! status: ${disableResponse.status}`);
        const result = await disableResponse.json();
  
        alert('The user account has been disabled, and an email notification has been sent.');
      } else {
        alert('The user account has not been disabled. An email notification has been sent.');
      }
    } catch (error) {
      console.error('Error marking order as lost:', error.message);
      alert('Failed to mark order as lost.');
    }
  };  

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Book Returns</h1>

      {/* Filter Dropdown */}
      <div style={styles.filterContainer}>
        <label htmlFor="filter" style={styles.filterLabel}>
          Filter by:
        </label>
        <select
          id="filter"
          value={selectedFilter}
          onChange={handleFilterChange}
          style={styles.dropdown}
        >
          <option value="">All</option>
          <option value="Scheduled Return">Scheduled Return</option>
          <option value="Unscheduled Return">Unscheduled Return</option>
        </select>
      </div>

      {/* Returns Table */}
      {filteredReturns.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Book Title</th>
              <th style={styles.th}>User Email</th>
              <th style={styles.th}>Order Date</th>
              <th style={styles.th}>Return Location</th>
              <th style={styles.th}>Return Date</th>
              <th style={styles.th}>Return Time</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReturns.map((returnItem) => (
              <tr key={returnItem._id} style={styles.row}>
                <td style={styles.td}>
                  {/* Combine all book titles separated by commas */}
                  {returnItem.items.map((item, index) => (
                    <span key={index}>
                      {item.title}
                      {index < returnItem.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </td>
                <td style={styles.td}>
                  <a href={`mailto:${returnItem.userEmail}`} style={styles.link}>
                    {returnItem.userEmail}
                  </a>
                </td>
                <td style={styles.td}>{new Date(returnItem.orderDate).toLocaleDateString()}</td>
                <td style={styles.td}>{returnItem.returnLocation || 'N/A'}</td>
                <td style={styles.td}>
                  {returnItem.returnDate
                    ? new Date(returnItem.returnDate).toLocaleDateString()
                    : 'N/A'}
                </td>
                <td style={styles.td}>{returnItem.returnTime || 'N/A'}</td>
                <td style={styles.td}>{returnItem.status}</td>
                <td style={styles.td}>
                  <div style={styles.buttonGroup}>
                    <button
                      style={styles.button}
                      onClick={() => completeOrder(returnItem._id)}
                    >
                      Complete Order
                    </button>
                    <button
                      style={styles.button}
                      onClick={() => markAsLost(returnItem._id)}
                      disabled={returnItem.status === 'Order Lost'}
                    >
                      Mark as Lost
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div style={styles.noDataMessage}>No books to return right now.</div>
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

export default BookReturns;
