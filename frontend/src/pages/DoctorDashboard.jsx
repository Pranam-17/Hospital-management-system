import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [appointments, setAppointments] = useState([]);
    
    // Form state for updating an appointment
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [status, setStatus] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [billAmount, setBillAmount] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser || JSON.parse(storedUser).role !== 'doctor') {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const res = await api.get('/appointments');
            setAppointments(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/appointments/${selectedAppt.id}`, { status, diagnosis });
            
            // If completed, optionally generate bill automatically if amount provided
            if (status === 'Completed' && billAmount) {
                await api.post('/billing', { 
                    appointmentId: selectedAppt.id, 
                    patientId: selectedAppt.patientId, 
                    amount: billAmount 
                });
                alert('Appointment completed and bill generated successfully!');
            } else {
                alert('Appointment updated successfully!');
            }
            
            setSelectedAppt(null); setStatus(''); setDiagnosis(''); setBillAmount('');
            fetchData();
        } catch (err) {
            alert('Error updating appointment.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    if (!user) return <p>Loading...</p>;

    return (
        <div className="min-h-screen bg-background">
            <header className="bg-secondary text-white p-4 flex justify-between items-center shadow-md">
                <h1 className="text-xl font-bold">Doctor Dashboard</h1>
                <div className="flex items-center gap-4">
                    <span>Welcome, Dr. {user.name}</span>
                    <button onClick={handleLogout} className="btn bg-white text-secondary btn-sm">Logout</button>
                </div>
            </header>

            <main className="container py-8 flex flex-col gap-8">
                
                {/* Update Appointment Form (if selected) */}
                {selectedAppt && (
                    <section className="card border-primary">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-primary">Update Appointment for {selectedAppt.patientName}</h2>
                            <button className="text-muted" onClick={() => setSelectedAppt(null)}>Close</button>
                        </div>
                        <form onSubmit={handleUpdate} className="flex flex-col gap-4">
                            <div>
                                <label>Status</label>
                                <select value={status} onChange={e => setStatus(e.target.value)} required>
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div>
                                <label>Diagnosis / Prescription Notes</label>
                                <textarea 
                                    rows="3" 
                                    value={diagnosis} 
                                    onChange={e => setDiagnosis(e.target.value)}
                                    placeholder="Enter medical notes here..."
                                ></textarea>
                            </div>
                            {status === 'Completed' && (
                                <div>
                                    <label>Bill Amount ($)</label>
                                    <input 
                                        type="number" 
                                        value={billAmount} 
                                        onChange={e => setBillAmount(e.target.value)}
                                        placeholder="Consultation Fee"
                                    />
                                </div>
                            )}
                            <button type="submit" className="btn btn-primary self-start">Save Changes</button>
                        </form>
                    </section>
                )}

                <section className="card">
                    <h2 className="text-2xl font-bold mb-4">Your Appointments</h2>
                    {appointments.length === 0 ? <p className="text-muted">No appointments found.</p> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="py-2">Date & Time</th>
                                        <th className="py-2">Patient</th>
                                        <th className="py-2">Status</th>
                                        <th className="py-2">Diagnosis</th>
                                        <th className="py-2">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map(a => (
                                        <tr key={a.id} className="border-b border-border hover:bg-gray-50">
                                            <td className="py-3">{a.date} at {a.time}</td>
                                            <td className="py-3 font-medium">{a.patientName}</td>
                                            <td className="py-3">
                                                <span className={`px-2 py-1 text-xs rounded font-bold ${a.status === 'Completed' ? 'bg-success text-white' : a.status === 'Confirmed' ? 'bg-secondary text-white' : 'bg-warning text-white'}`}>
                                                    {a.status}
                                                </span>
                                            </td>
                                            <td className="py-3 text-sm text-muted">{a.diagnosis || 'None'}</td>
                                            <td className="py-3">
                                                <button 
                                                    className="btn btn-outline text-xs px-3 py-1"
                                                    onClick={() => {
                                                        setSelectedAppt(a);
                                                        setStatus(a.status);
                                                        setDiagnosis(a.diagnosis || '');
                                                    }}
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
};

export default DoctorDashboard;
