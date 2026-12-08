import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user, role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="card">
      <div className="page-header">
        <h1>Doctor Panel</h1>
        <p>Welcome, {user?.name || 'Doctor'}. Manage patient visit workflow and availability.</p>
      </div>

      <div
        style={{
          padding: '1.25rem',
          border: '1px dashed var(--border)',
          borderRadius: '8px',
          backgroundColor: '#f8fafc',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
          Appointment Status Updates
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.94rem' }}>
          Placeholder for status updates: move appointments sequentially from{' '}
          <strong>booked</strong> → <strong>checked-in</strong> →{' '}
          <strong>in-consultation</strong> → <strong>completed</strong>, or toggle
          doctor availability via <code>PATCH /api/v1/doctors/:id</code> and{' '}
          <code>PATCH /api/v1/appointments/:id/status</code>.
        </p>
      </div>
    </div>
  );
}
