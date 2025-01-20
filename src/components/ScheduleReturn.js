import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, parse, isAfter } from 'date-fns';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './BookPickup.css'; // Using the same CSS for consistent design
import { useNavigate } from 'react-router-dom';

const ScheduleReturn = () => {
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [filteredSlots, setFilteredSlots] = useState([]);
  const [email, setEmail] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [disabledDates, setDisabledDates] = useState([]);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('id');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      setEmail(user.email);

      // Check order status before rendering the page
      axios.get(`/api/order/status?email=${user.email}&orderId=${orderId}`)
        .then(response => {
          const status = response.data.status;
          console.log(`Fetched order status: ${status}`); // Log the fetched status

          if (status !== 'Picked Up' && status !== 'Scheduled Return') {
            alert('You are not authorized to view this page');
            navigate('/');
          }
        })
        .catch(error => {
          console.error('Error fetching order status:', error);
          alert('You are not authorized to view this page');
          navigate('/');
        });

      // Fetch return locations
      axios.get('/api/pickup/locations', { params: { email: user.email } })
        .then(response => {
          if (response.data.locations) {
            setLocations(response.data.locations);
            setSelectedLocation(response.data.locations[0] || '');
          }
        })
        .catch(error => {
          if (error.response && error.response.status === 403) {
            alert('Your account has been disabled. Please contact support.');
            navigate('/contact');
          } else {
            console.error('Failed to load locations:', error);
            setError('Failed to load locations.');
          }
        });
    } else {
      setError('No user data found. Please log in.');
    }
  }, [navigate]);

  useEffect(() => {
    if (email) {
      axios.get('/api/pickup/fully-booked-dates', { params: { email } })
        .then(response => {
          const bookedDates = response.data.disabledDates.map(date => new Date(date));
          setDisabledDates(bookedDates);
        })
        .catch(error => {
          console.error('Failed to fetch fully booked dates:', error);
        });
    }
  }, [email]);

  useEffect(() => {
    if (selectedLocation) {
      // Fetch unavailable dates based on no time slots
      axios.get('/api/pickup/unavailable-dates', { params: { location: selectedLocation, email } })
        .then(response => {
          const unavailableDates = response.data.dates.map(date => new Date(date));
          setUnavailableDates(unavailableDates);
        })
        .catch(error => {
          console.error('Failed to fetch unavailable dates:', error);
        });
    }
  }, [selectedLocation, email]);

  useEffect(() => {
    if (selectedDate && selectedLocation) {
      const day = format(selectedDate, 'EEEE').toLowerCase();
      axios.get(`/api/pickup/available-slots?pickupDay=${day}&pickupLocation=${selectedLocation}`, { params: { email } })
        .then(response => {
          const slots = response.data;
          setAvailableSlots(slots.length === 0 ? null : slots); // Set to null if no slots are available
        })
        .catch(error => {
          console.error('Failed to fetch available time slots:', error);
          setAvailableSlots([]);
        });
    }
  }, [selectedDate, selectedLocation, email]);

  useEffect(() => {
    if (availableSlots && selectedDate) {
      const now = new Date();
      const today = format(now, 'yyyy-MM-dd');
      const selectedDay = format(selectedDate, 'yyyy-MM-dd');

      // Filter slots based on the current time for today's date
      const filtered = availableSlots.filter((slot) => {
        if (today === selectedDay) {
          const slotTime = parse(slot.time, 'HH:mm', selectedDate);
          return isAfter(slotTime, now); // Only show time slots after the current time
        }
        return true; // Show all slots for future dates
      });

      setFilteredSlots(filtered);
    }
  }, [availableSlots, selectedDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedTimeSlot || !email) {
      return;
    }

    axios.post('/api/pickup/schedule-return', {
      orderId,
      email,
      returnDate: selectedDate.toISOString(),
      returnTime: selectedTimeSlot,
      returnLocation: selectedLocation,
    })
      .then(() => {
        setBookingConfirmed(true);
        setError('');
      })
      .catch(error => {
        console.error('Failed to schedule return:', error);
        setError('Failed to schedule the return.');
      });
  };

  if (bookingConfirmed) {
    return (
      <div className="confirmation-container">
        <div className="confirmation-message">
          <h1>Return Scheduled Successfully</h1>
          <p>Your return at {selectedLocation} on {format(selectedDate, 'PP')} at {selectedTimeSlot} has been scheduled.</p>
        </div>
      </div>
    );
  }

  const today = new Date();

  return (
    <div className="book-pickup">
      <h1 className="page-title">Schedule Your Book Return</h1>
      {error && <p className="error">{error}</p>}
      <form className="pickup-form" onSubmit={handleSubmit}>
        <label className="form-label">
          Location:
          <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} className="form-input">
            {locations.map((location, index) => (
              <option key={index} value={location}>{location}</option>
            ))}
          </select>
        </label>

        <label className="form-label">
          Date:
          <div className="custom-calendar">
            <Calendar
              onChange={setSelectedDate} // Keep selectedDate state in sync
              value={selectedDate} // Ensure calendar reflects the selected date
              minDate={today} // Disable past dates
              tileDisabled={({ date, view }) =>
                view === 'month' &&
                (disabledDates.some(disabledDate =>
                  date.getFullYear() === disabledDate.getFullYear() &&
                  date.getMonth() === disabledDate.getMonth() &&
                  date.getDate() === disabledDate.getDate()
                ) ||
                  unavailableDates.some(unavailableDate =>
                    date.getFullYear() === unavailableDate.getFullYear() &&
                    date.getMonth() === unavailableDate.getMonth() &&
                    date.getDate() === unavailableDate.getDate()
                  ))
              }
              tileClassName={({ date }) => {
                const isDisabled = disabledDates.some(disabledDate =>
                  date.getFullYear() === disabledDate.getFullYear() &&
                  date.getMonth() === disabledDate.getMonth() &&
                  date.getDate() === disabledDate.getDate()
                ) || unavailableDates.some(unavailableDate =>
                  date.getFullYear() === unavailableDate.getFullYear() &&
                  date.getMonth() === unavailableDate.getMonth() &&
                  date.getDate() === unavailableDate.getDate()
                );
                return isDisabled ? 'react-calendar__tile--disabled' : '';
              }}
              prev2Label={null} // Remove double left arrow (<<)
              next2Label={null} // Remove double right arrow (>>)
              prevLabel={<button className="calendar-nav-btn">{'<'}</button>} // Single left arrow
              nextLabel={<button className="calendar-nav-btn">{'>'}</button>} // Single right arrow
              showNeighboringMonth={false} // Prevents displaying next/previous month
            />
          </div>
        </label>

        <label className="form-label">
          Time Slot:
          <select
            value={selectedTimeSlot}
            onChange={(e) => setSelectedTimeSlot(e.target.value)}
            className="form-input"
            disabled={!selectedDate || filteredSlots === null || filteredSlots.length === 0}
          >
            {filteredSlots && filteredSlots.length > 0 ? (
              <>
                <option value="" disabled>Select a Time Slot</option>
                {filteredSlots.map((slot, index) => (
                  <option key={index} value={slot.time}>{slot.time}</option>
                ))}
              </>
            ) : (
              <option disabled>No available time slots</option>
            )}
          </select>
        </label>

        <button type="submit" className="submit-btn">Schedule Return</button>
      </form>
    </div>
  );
};

export default ScheduleReturn;
