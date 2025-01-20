const AccountDeleted = () => {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h1>Your account has been deleted successfully</h1>
        <p>We’re sorry to see you go. Thank you for being a part of Samskrita Bharati.</p>
        <a href="/" style={{ textDecoration: 'none' }}>
          <button
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#007BFF',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
            }}
          >
            Go to Home
          </button>
        </a>
      </div>
    );
  };
  
  export default AccountDeleted;
  