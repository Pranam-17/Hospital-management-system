import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const PatientDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [bills, setBills] = useState([]);
    
    // Booking state
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [docsRes, appsRes, billsRes] = await Promise.all([
                api.get('/doctors'),
                api.get('/appointments'),
                api.get('/billing')
            ]);
            setDoctors(docsRes.data);
            setAppointments(appsRes.data);
            setBills(billsRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleBook = async (e) => {
        e.preventDefault();
        try {
            await api.post('/appointments', { doctorId: selectedDoctor, date, time });
            alert('Appointment booked successfully!');
            fetchData();
            setSelectedDoctor(''); setDate(''); setTime('');
        } catch (err) {
            alert('Error booking appointment.');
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
            <header className="bg-primary text-white p-4 flex justify-between items-center shadow-md">
                <h1 className="text-xl font-bold">Patient Dashboard</h1>
                <div className="flex items-center gap-4">
                    <span>Welcome, {user.name}</span>
                    <button onClick={handleLogout} className="btn bg-white text-primary btn-sm">Logout</button>
                </div>
            </header>

            <main className="container py-8 flex flex-col gap-8">
                
                {/* Book Appointment Section */}
                <section className="card">
                    <h2 className="text-2xl font-bold mb-4">Book New Appointment</h2>
                    <form onSubmit={handleBook} className="flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[200px]">
                            <label>Select Doctor</label>
                            <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} required>
                                <option value="">-- Choose a Doctor --</option>
                                {doctors.map(d => (
                                    <option key={d.id} value={d.id}>{d.name} ({d.specialization}) - {d.availableDays}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <label>Date</label>
                            <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        </div>
                        <div className="flex-1 min-w-[200px]">
                            <label>Time</label>
                            <input type="time" value={time} onChange={e => setTime(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary">Book</button>
                    </form>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Appointments List */}
                    <section className="card">
                        <h2 className="text-2xl font-bold mb-4">Your Appointments</h2>
                        {appointments.length === 0 ? <p className="text-muted">No appointments found.</p> : (
                            <ul className="flex flex-col gap-3">
                                {appointments.map(a => (
                                    <li key={a.id} className="p-3 border rounded border-border flex justify-between items-center bg-gray-50">
                                        <div>
                                            <p className="font-bold">Dr. {a.doctorName}</p>
                                            <p className="text-sm text-muted">{a.date} at {a.time}</p>
                                            {a.diagnosis && <p className="text-sm text-primary mt-1">Diagnosis: {a.diagnosis}</p>}
                                        </div>
                                        <span className={`px-2 py-1 text-xs rounded font-bold ${a.status === 'Completed' ? 'bg-success text-white' : 'bg-warning text-white'}`}>{a.status}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Bills List */}
                    <section className="card">
                        <h2 className="text-2xl font-bold mb-4">Your Bills</h2>
                        {bills.length === 0 ? <p className="text-muted">No bills found.</p> : (
                            <ul className="flex flex-col gap-3">
                                {bills.map(b => (
                                    <li key={b.id} className="p-3 border rounded border-border flex justify-between items-center bg-gray-50">
                                        <div>
                                            <p className="font-bold">Dr. {b.doctorName} (${b.amount})</p>
                                            <p className="text-sm text-muted">Visit on {b.date}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-1 text-xs rounded font-bold ${b.paymentStatus === 'Paid' ? 'bg-success text-white' : 'bg-error text-white'}`}>{b.paymentStatus}</span>
                                            {b.paymentStatus === 'Unpaid' && (
                                                <button 
                                                    className="btn btn-outline text-xs px-2 py-1"
                                                    onClick={async () => {
                                                        try {
                                                            await api.put(`/billing/${b.id}/pay`);
                                                            fetchData();
                                                        } catch (e) { alert('Error paying bill'); }
                                                    }}
                                                >Pay Now</button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

            </main>
        </div>
    );
};

export default PatientDashboard;
