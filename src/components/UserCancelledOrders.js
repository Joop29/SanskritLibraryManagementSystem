import React, { useState, useEffect } from 'react';

const UserCancelledOrders = () => {
  const [orders, setOrders] = useState([]); // All cancelled orders
  const [filteredOrders, setFilteredOrders] = useState([]); // Filtered orders after status change
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch cancelled orders when the component loads
  useEffect(() => {
    const fetchCancelledOrders = async () => {
      const user = JSON.parse(localStorage.getItem('user')); // Get the user from localStorage
      if (!user) {
        setError('No user found. Please log in.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/dashboard/cancelled-orders/${user._id}`);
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

    fetchCancelledOrders();
  }, []);

  // Render loading state
  if (loading) {
    return <div>Loading cancelled orders...</div>;
  }

  // Render error state
  if (error) {
    return (
      <div>
        <p>{error}</p>
      </div>
    );
  }

  // Render table with cancelled orders
  return (
    <div>
      <h1>Cancelled Orders</h1>
      <br /><br />
      
      {filteredOrders.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Book Name</th>
              <th>Order Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order._id}>
                <td>
                  {order.items.map((item, index) => (
                    <span key={index}>
                      {item.title}
                      {index < order.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </td>
                <td>{new Date(order.orderDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div>No cancelled orders found.</div>
      )}
    </div>
  );
};

export default UserCancelledOrders;
