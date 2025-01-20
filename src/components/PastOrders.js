import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PastOrders = ({ pastOrders, userId }) => {
  const [errorMessage, setErrorMessage] = useState(null);
  const navigate = useNavigate();

  const handleReorder = async (item) => {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user._id) {
      setErrorMessage('You must be logged in to reorder a book.');
      return;
    }

    const userId = user._id;
    console.log('Reorder button clicked for:', item.title);

    try {
      const response = await fetch(`/api/dashboard/reorder/${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isbn: item.isbn,
          title: item.title,
          image: item.image,
          publication: item.publication,
          standard: item.standard,
          description: item.description,
        }),
      });

      const data = await response.json();
      if (response.status === 400) {
        console.error('Error: Book is already in the cart:', data.message);
        setErrorMessage(data.message);
      } else if (data.redirectToCart) {
        console.log('Redirecting to cart...');
        navigate('/cart');
      }
    } catch (error) {
      setErrorMessage('There was an error adding the book to your cart.');
    }
  };

  if (!pastOrders || pastOrders.length === 0) {
    return <div>
      <h1>Past Orders</h1>
      <br />
      <br />
      No past orders found.
      </div>;
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Past Orders</h2>
      {errorMessage && <div style={styles.errorMessage}>{errorMessage}</div>}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Book Title</th>
            <th style={styles.th}>Order Date</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pastOrders.map((order) =>
            <tr key={order._id}>
              <td style={styles.td}>
                {/* Combine all book titles for the order, properly formatted */}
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
                  onClick={() => handleReorder(order.items[0])} // Reorder the first item of the order
                  style={styles.reorderButton}
                >
                  Reorder
                </button>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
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
    textAlign: 'left', // Align column headers to the left
  },
  td: {
    borderBottom: '1px solid #ddd',
    padding: '10px',
    textAlign: 'left', // Align content in the cells to the left
  },
  row: {
    transition: 'background-color 0.2s ease',
  },
  reorderButton: {
    padding: '5px 10px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    borderRadius: '4px',
    textAlign: 'center',
  },
  errorMessage: {
    color: 'red',
    textAlign: 'center',
    margin: '10px 0',
  },
};

export default PastOrders;
