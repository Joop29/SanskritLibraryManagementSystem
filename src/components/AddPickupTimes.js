import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AddPickupTimes = () => {
  const [pickupTimes, setPickupTimes] = useState([]);
  const [newPickupTime, setNewPickupTime] = useState({
    location: '',
    day: '',
    timeSlots: [{ time: '', maxBookings: 10 }],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [editingPickupTime, setEditingPickupTime] = useState(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    const fetchPickupTimes = async () => {
      try {
        const response = await axios.get('/api/admin/pickup-times');
        setPickupTimes(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load pickup times');
        setLoading(false);
      }
    };

    fetchPickupTimes();
  }, []);

  useEffect(() => {
    const fetchAvailableTimeSlots = async () => {
      if (newPickupTime.location && newPickupTime.day) {
        try {
          console.log('Fetching available time slots with:', {
            location: newPickupTime.location,
            day: newPickupTime.day,
          });

          const response = await axios.get('/api/admin/location-suggestions', {
            params: {
              query: newPickupTime.location.trim(),
              day: newPickupTime.day.trim(),
            },
          });

          console.log('Response from backend:', response.data);

          const { availableTimeSlots } = response.data;
          setAvailableTimeSlots(availableTimeSlots || []);
        } catch (error) {
          console.error('Error fetching available time slots:', error);
        }
      }
    };

    fetchAvailableTimeSlots();
  }, [newPickupTime.location, newPickupTime.day]);


  const handleInputChange = (e, index) => {
    const { name, value } = e.target;

    if (name === 'location' || name === 'day') {
      setNewPickupTime((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    } else {
      const timeSlots = [...newPickupTime.timeSlots];
      timeSlots[index][name] = value;
      setNewPickupTime((prevState) => ({
        ...prevState,
        timeSlots,
      }));
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    const sortedData = [...pickupTimes].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setPickupTimes(sortedData);
  };

  const handleDeletePickupTime = async (id) => {
    try {
      await axios.delete(`/api/admin/pickup-times/${id}`);
      setPickupTimes((prevTimes) => prevTimes.filter((schedule) => schedule._id !== id));
    } catch (err) {
      console.error('Error deleting pickup schedule:', err);
      setError('Failed to delete pickup schedule');
    }
  };

  const addTimeSlot = () => {
    setNewPickupTime({
      ...newPickupTime,
      timeSlots: [...newPickupTime.timeSlots, { time: '', maxBookings: 10 }],
    });
  };

  const removeTimeSlot = (index) => {
    const timeSlots = newPickupTime.timeSlots.filter((_, i) => i !== index);
    setNewPickupTime((prevState) => ({
      ...prevState,
      timeSlots,
    }));
  };

  const handleAddPickupTime = async () => {
    const { location, day, timeSlots } = newPickupTime;

    // Check for duplicate time slots in the new array
    const seenTimes = new Set();
    const hasDuplicates = timeSlots.some((slot) => {
      if (seenTimes.has(slot.time)) {
        return true;
      }
      seenTimes.add(slot.time);
      return false;
    });

    if (hasDuplicates) {
      setFormError('Please do not select duplicate time slots.');
      return;
    }

    if (!day) {
      setFormError('Please select a day.');
      return;
    }

    try {
      await axios.post('/api/admin/pickup-times', { location, day, timeSlots });

      // Trigger a page refresh after adding the pickup time
      window.location.reload();
    } catch (err) {
      console.error('Error adding pickup time:', err);
      setFormError('Failed to add pickup time. Please try again.');
    }
  };


  const handleModifyPickupTime = async (schedule) => {
    setEditingPickupTime(schedule);

    // Explicitly update `newPickupTime.day` to match the selected row
    setNewPickupTime({
      location: schedule.location,
      day: schedule.day || '', // Use the correct day or fallback to empty
      timeSlots: schedule.timeSlots,
    });

    try {
      const response = await axios.get(`/api/admin/pickup-times/filter-slots/${schedule._id}`, {
        params: { location: schedule.location, day: schedule.day },
      });

      const { availableTimeSlots } = response.data;
      setAvailableTimeSlots(availableTimeSlots || []);
      setIsModalOpen(true);
    } catch (error) {
      console.error('Error fetching available time slots for modification:', error);
    }
  };



  const handleSavePickupTime = async () => {
    const { location, day, timeSlots } = newPickupTime;

    // Check for duplicate time slots in the updated array
    const seenTimes = new Set();
    const hasDuplicates = timeSlots.some((slot) => {
      if (seenTimes.has(slot.time)) {
        return true;
      }
      seenTimes.add(slot.time);
      return false;
    });

    if (hasDuplicates) {
      setFormError('Please do not select duplicate time slots.');
      return;
    }

    try {
      // Final time slots are simply the updated time slots from the frontend
      const finalTimeSlots = timeSlots;

      // Send the updated data to the backend
      const response = await axios.put(`/api/admin/pickup-times/${editingPickupTime._id}`, {
        location,
        day,
        timeSlots: finalTimeSlots,
      });

      // Update state with modified booking
      const updatedTimes = pickupTimes.map((schedule) =>
        schedule._id === editingPickupTime._id ? response.data : schedule
      );
      setPickupTimes(updatedTimes);
      resetForm();
    } catch (err) {
      console.error('Error saving pickup time:', err);
      setError('Failed to save pickup time');
    }
  };

  const resetForm = () => {
    setNewPickupTime({
      location: '',
      day: '',
      timeSlots: [{ time: '', maxBookings: 10 }],
    });
    setFormError(null);
    setIsModalOpen(false);
    setEditingPickupTime(null);
  };


  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div style={styles.container}>
      <h2>Pickup/Return Times</h2>
      <button style={styles.addButton} onClick={() => setIsModalOpen(true)}>Add Pickup/Return Time</button>
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th onClick={() => handleSort('location')}>Location</th>
              <th onClick={() => handleSort('day')}>Day</th>
              <th>Time Slots</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pickupTimes.map((schedule) => (
              <tr key={schedule._id}>
                <td>{schedule.location}</td>
                <td>{schedule.day}</td>
                <td>
                  {schedule.timeSlots.map((slot, index) => (
                    <div key={index} style={styles.timeSlotRow}>
                      Time: {slot.time}, Max Bookings: {slot.maxBookings}
                    </div>
                  ))}
                </td>
                <td>
                  <button onClick={() => handleModifyPickupTime(schedule)} style={styles.modifyButton}>
                    Modify Booking
                  </button>
                  <button onClick={() => handleDeletePickupTime(schedule._id)} style={styles.deleteButton}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>{editingPickupTime ? 'Edit Pickup Time' : 'Add a New Pickup Time'}</h3>
            <button style={styles.closeButton} onClick={resetForm}>✕</button>
            <div style={styles.form}>
              <div style={styles.fieldContainer}>
                <label style={styles.label}>Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="Enter location"
                  value={newPickupTime.location}
                  onChange={(e) => handleInputChange(e)}
                  style={styles.input}
                  list="location-suggestions"
                  required
                />
                <datalist id="location-suggestions">
                  {locationSuggestions.map((location, index) => (
                    <option key={index} value={location} />
                  ))}
                </datalist>
              </div>

              <div style={styles.fieldContainer}>
                <label style={styles.label}>Day of the Week</label>
                <select
                  name="day"
                  value={newPickupTime.day || ''}
                  onChange={(e) => handleInputChange(e)}
                  style={styles.input}
                >
                  <option value="" disabled hidden>
                    Select the day
                  </option>
                  {daysOfWeek.map((day, index) => (
                    <option key={index} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <h4>Time Slots</h4>
              {newPickupTime.timeSlots.map((slot, index) => (
                <div key={index} style={styles.timeSlotContainer}>
                  <div>
                    <label style={styles.label}>Time Slot</label>
                    <select
                      name="time"
                      value={slot.time}
                      onChange={(e) => handleInputChange(e, index)}
                      style={styles.input}
                      required
                    >
                      <option value="" disabled hidden>
                        Select a time slot
                      </option>
                      {availableTimeSlots.map((time, i) => (
                        <option key={i} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={styles.label}>Max Bookings</label>
                    <input
                      type="number"
                      name="maxBookings"
                      value={slot.maxBookings}
                      onChange={(e) => handleInputChange(e, index)}
                      style={styles.input}
                      required
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(index)}
                    style={styles.removeButton}
                  >
                    Remove
                  </button>
                </div>
              ))}

              {formError && <div style={styles.formError}>{formError}</div>}

              <button type="button" onClick={addTimeSlot} style={styles.addButton}>
                Add Time Slot
              </button>


              <div style={styles.buttonsContainer}>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={editingPickupTime ? handleSavePickupTime : handleAddPickupTime}
                  style={styles.saveButton}
                >
                  {editingPickupTime ? 'Save' : 'Add'} Pickup Time
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '1000px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' },
  addButton: { backgroundColor: 'blue', color: 'white', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', marginBottom: '20px', border: 'none' },
  tableContainer: { overflowX: 'auto', marginTop: '20px' },
  table: { width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' },
  deleteButton: { backgroundColor: '#f44336', color: 'white', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', border: 'none' },
  modifyButton: { backgroundColor: 'blue', color: 'white', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', border: 'none', marginRight: '5px' },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Darker overlay
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    padding: '30px',
    borderRadius: '12px', // More rounded corners
    width: '600px',
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)', // Softer shadow
    position: 'relative',
    animation: 'fadeIn 0.3s ease-in-out',
  },
  closeButton: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    outline: 'none',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px', // Better spacing between fields
  },
  fieldContainer: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '15px',
  },
  inputFocus: {
    borderColor: '#4CAF50',
  },
  submitButton: {
    backgroundColor: '#007BFF',
    color: 'white',
    padding: '12px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '16px',
    border: 'none',
    marginTop: '20px',
  },
  timeSlotContainer: {
    display: 'grid',
    gridTemplateColumns: '2fr 2fr 1fr', // Adjust column proportions for better alignment
    gap: '15px', // Increase spacing for clarity
    alignItems: 'center', // Center all items vertically
    marginBottom: '15px', // Add spacing between rows
  },
  label: {
    fontWeight: 'bold',
    fontSize: '14px',
    marginBottom: '5px',
    display: 'block', // Ensure labels are above inputs
  },
  input: {
    padding: '8px',
    borderRadius: '5px',
    border: '1px solid #ccc',
    fontSize: '14px',
    width: '100%', // Ensure inputs stretch properly
  },
  removeButton: {
    backgroundColor: '#f44336',
    color: 'white',
    padding: '5px 10px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    border: 'none',
    justifySelf: 'center', // Center the button within its grid cell
  },
  buttonsContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '20px',
  },
  cancelButton: {
    backgroundColor: '#ddd',
    color: '#333',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    border: 'none',
  },
  saveButton: {
    backgroundColor: 'blue',
    color: 'white',
    padding: '10px 15px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    border: 'none',
  },
  formError: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: '14px',
    textAlign: 'center',
    marginBottom: '10px',
  },
  timeSlotRow: {
    marginBottom: '8px',
    padding: '5px 0',
    fontSize: '14px',
    color: '#555',
  },
};


export default AddPickupTimes;
