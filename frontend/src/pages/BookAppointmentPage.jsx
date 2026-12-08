import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL, ALLOWED_TIME_SLOTS } from '../config';

function getTodayInputDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayInputDate());
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (!ignore && res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
          const firstAvailable =
            data.doctors.find((d) => d.isAvailable) || data.doctors[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load doctor list.');
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derive payable fee during render rather than storing it in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Could not book appointment.');
        return;
      }

      setBookedAppointmentNo(data.appointment.appointmentNo);
    } catch {
      setError('Failed to submit booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: '580px', margin: '0 auto' }}>
      <div className="page-header">
        <h1>Book Appointment</h1>
        <p>Select a doctor, date, time slot, and visit type (20% off on video visits).</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedAppointmentNo && (
        <div className="alert alert-success">
          Appointment booked! Reference No: <strong>{bookedAppointmentNo}</strong>
        </div>
      )}

      {loadingDoctors ? (
        <div className="loading-state">Loading doctors...</div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="doctor">Doctor</label>
            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              min={getTodayInputDate()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot">Time Slot</label>
            <select
              id="timeSlot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {ALLOWED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Visit Type</label>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="visitType"
                  value="in-person"
                  checked={visitType === 'in-person'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                In-Person
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="visitType"
                  value="video"
                  checked={visitType === 'video'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                Video (80% fee)
              </label>
            </div>
          </div>

          <div className="fee-banner">Payable fee: ₹{payableFee}</div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !doctorId}
          >
            {submitting ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </form>
      )}
    </div>
  );
}
