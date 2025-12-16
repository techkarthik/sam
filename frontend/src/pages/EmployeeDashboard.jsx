import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import CompanyLogo from '../components/CompanyLogo';
import ExpenseReports from '../components/ExpenseReports';

const EmployeeDashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('attendance');
    const [todayAttendance, setTodayAttendance] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);

    const [expenseForm, setExpenseForm] = useState({
        category: 'Petrol',
        amount: '',
        description: '',
        expenseDate: new Date().toISOString().split('T')[0],
        receipt: null
    });

    useEffect(() => {
        fetchTodayAttendance();
        fetchExpenses();
        fetchAttendanceRecords();
        fetchSummary();
    }, []);

    const fetchTodayAttendance = async () => {
        try {
            const response = await api.get('/attendance/today');
            setTodayAttendance(response.data);
        } catch (error) {
            console.error('Error fetching attendance:', error);
        }
    };

    const fetchExpenses = async () => {
        try {
            const response = await api.get('/expenses');
            setExpenses(response.data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        }
    };

    const fetchAttendanceRecords = async () => {
        try {
            const response = await api.get('/attendance');
            setAttendanceRecords(response.data.slice(0, 10));
        } catch (error) {
            console.error('Error fetching attendance records:', error);
        }
    };

    const fetchSummary = async () => {
        try {
            const response = await api.get('/reports/expenses/summary');
            setSummary(response.data);
        } catch (error) {
            console.error('Error fetching summary:', error);
        }
    };

    const handleCheckIn = async () => {
        setLoading(true);
        try {
            const position = await getCurrentPosition();
            await api.post('/attendance/checkin', {
                location: `${position.coords.latitude}, ${position.coords.longitude}`
            });
            alert('✅ Checked in successfully!');
            fetchTodayAttendance();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to check in');
        }
        setLoading(false);
    };

    const handleCheckOut = async () => {
        setLoading(true);
        try {
            const position = await getCurrentPosition();
            await api.post('/attendance/checkout', {
                location: `${position.coords.latitude}, ${position.coords.longitude}`
            });
            alert('✅ Checked out successfully!');
            fetchTodayAttendance();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to check out');
        }
        setLoading(false);
    };

    const getCurrentPosition = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
            }
            navigator.geolocation.getCurrentPosition(resolve, reject);
        });
    };

    const handleExpenseSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('category', expenseForm.category);
        formData.append('amount', expenseForm.amount);
        formData.append('description', expenseForm.description);
        formData.append('expenseDate', expenseForm.expenseDate);
        if (expenseForm.receipt) {
            formData.append('receipt', expenseForm.receipt);
        }

        try {
            await api.post('/expenses', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('✅ Expense submitted successfully!');
            setExpenseForm({
                category: 'Petrol',
                amount: '',
                description: '',
                expenseDate: new Date().toISOString().split('T')[0],
                receipt: null
            });
            fetchExpenses();
            fetchSummary();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to submit expense');
        }
        setLoading(false);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved':
                return { background: '#d1fae5', color: '#065f46', border: '1px solid #6ee7b7' };
            case 'Rejected':
                return { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' };
            default:
                return { background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' };
        }
    };

    const isCheckedIn = todayAttendance?.checkInTime && !todayAttendance?.checkOutTime;
    const isCheckedOut = todayAttendance?.checkOutTime;

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            {/* Header */}
            <header style={{
                background: 'white',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                borderBottom: '1px solid #e5e7eb',
                position: 'sticky',
                top: 0,
                zIndex: 10
            }}>
                <div style={{
                    maxWidth: '1280px',
                    margin: '0 auto',
                    padding: '16px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <CompanyLogo textSize="text-lg" />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 500, margin: 0 }}>Welcome back,</p>
                            <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827', margin: 0 }}>{user?.fullName}</p>
                        </div>
                        <button
                            onClick={logout}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 16px',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: '#374151',
                                background: 'white',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.color = '#dc2626';
                                e.currentTarget.style.background = '#fee2e2';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.color = '#374151';
                                e.currentTarget.style.background = 'white';
                            }}
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </header>

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
                {/* Summary Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '24px',
                    marginBottom: '32px'
                }}>
                    <div className="card" style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        color: 'white'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Total Expenses</p>
                                <p style={{ fontSize: '32px', fontWeight: 700, margin: 0 }}>₹{summary?.totalAmount?.toFixed(2) || '0.00'}</p>
                            </div>
                            <div style={{ fontSize: '48px', opacity: 0.5 }}>💰</div>
                        </div>
                    </div>

                    <div className="card" style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Approved</p>
                                <p style={{ fontSize: '32px', fontWeight: 700, margin: 0 }}>₹{summary?.approvedAmount?.toFixed(2) || '0.00'}</p>
                            </div>
                            <div style={{ fontSize: '48px', opacity: 0.5 }}>✅</div>
                        </div>
                    </div>

                    <div className="card" style={{
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                        color: 'white'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Pending</p>
                                <p style={{ fontSize: '32px', fontWeight: 700, margin: 0 }}>₹{summary?.pendingAmount?.toFixed(2) || '0.00'}</p>
                            </div>
                            <div style={{ fontSize: '48px', opacity: 0.5 }}>⏳</div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #e5e7eb',
                    marginBottom: '24px'
                }}>
                    <div style={{
                        display: 'flex',
                        borderBottom: '2px solid #e5e7eb',
                        gap: '8px'
                    }}>
                        <button
                            onClick={() => setActiveTab('attendance')}
                            style={{
                                padding: '16px 24px',
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 600,
                                color: activeTab === 'attendance' ? '#FF6B35' : '#6b7280',
                                borderBottom: activeTab === 'attendance' ? '2px solid #FF6B35' : '2px solid transparent',
                                marginBottom: '-2px',
                                transition: 'all 0.2s'
                            }}
                        >
                            🕐 Attendance
                        </button>
                        <button
                            onClick={() => setActiveTab('expenses')}
                            style={{
                                padding: '16px 24px',
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 600,
                                color: activeTab === 'expenses' ? '#FF6B35' : '#6b7280',
                                borderBottom: activeTab === 'expenses' ? '2px solid #FF6B35' : '2px solid transparent',
                                marginBottom: '-2px',
                                transition: 'all 0.2s'
                            }}
                        >
                            📝 Expenses
                        </button>
                        <button
                            onClick={() => setActiveTab('reports')}
                            style={{
                                padding: '16px 24px',
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 600,
                                color: activeTab === 'reports' ? '#FF6B35' : '#6b7280',
                                borderBottom: activeTab === 'reports' ? '2px solid #FF6B35' : '2px solid transparent',
                                marginBottom: '-2px',
                                transition: 'all 0.2s'
                            }}
                        >
                            📊 Reports
                        </button>
                    </div>

                    <div style={{ padding: '24px' }}>
                        {activeTab === 'attendance' && (
                            <div>
                                {/* Today's Status */}
                                <div style={{
                                    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                                    borderRadius: '12px',
                                    padding: '24px',
                                    border: '1px solid #bfdbfe',
                                    marginBottom: '24px'
                                }}>
                                    <h3 style={{
                                        fontSize: '18px',
                                        fontWeight: 700,
                                        color: '#111827',
                                        margin: '0 0 16px 0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        📅 Today's Attendance
                                    </h3>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: '16px',
                                        marginBottom: '24px'
                                    }}>
                                        {todayAttendance?.checkInTime && (
                                            <div style={{
                                                background: 'white',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                border: '1px solid #bfdbfe'
                                            }}>
                                                <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 500, margin: '0 0 4px 0' }}>Check-In Time</p>
                                                <p style={{ fontSize: '18px', fontWeight: 700, color: '#10b981', margin: 0 }}>
                                                    {new Date(todayAttendance.checkInTime).toLocaleTimeString('en-IN', {
                                                        timeZone: 'Asia/Kolkata',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        second: '2-digit',
                                                        hour12: true
                                                    })}
                                                </p>
                                            </div>
                                        )}

                                        {todayAttendance?.checkOutTime && (
                                            <div style={{
                                                background: 'white',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                border: '1px solid #bfdbfe'
                                            }}>
                                                <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 500, margin: '0 0 4px 0' }}>Check-Out Time</p>
                                                <p style={{ fontSize: '18px', fontWeight: 700, color: '#ef4444', margin: 0 }}>
                                                    {new Date(todayAttendance.checkOutTime).toLocaleTimeString('en-IN', {
                                                        timeZone: 'Asia/Kolkata',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        second: '2-digit',
                                                        hour12: true
                                                    })}
                                                </p>
                                            </div>
                                        )}

                                        {todayAttendance?.totalHours && (
                                            <div style={{
                                                background: 'white',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                border: '1px solid #bfdbfe'
                                            }}>
                                                <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 500, margin: '0 0 4px 0' }}>Total Hours</p>
                                                <p style={{ fontSize: '18px', fontWeight: 700, color: '#3b82f6', margin: 0 }}>
                                                    {todayAttendance.totalHours} hrs
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', gap: '16px' }}>
                                        <button
                                            onClick={handleCheckIn}
                                            disabled={loading || isCheckedIn || isCheckedOut}
                                            className="btn-primary"
                                            style={{
                                                flex: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px',
                                                opacity: (loading || isCheckedIn || isCheckedOut) ? 0.5 : 1,
                                                cursor: (loading || isCheckedIn || isCheckedOut) ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            📍 Check In
                                        </button>
                                        <button
                                            onClick={handleCheckOut}
                                            disabled={loading || !isCheckedIn || isCheckedOut}
                                            className="btn-secondary"
                                            style={{
                                                flex: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px',
                                                opacity: (loading || !isCheckedIn || isCheckedOut) ? 0.5 : 1,
                                                cursor: (loading || !isCheckedIn || isCheckedOut) ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            🕐 Check Out
                                        </button>
                                    </div>
                                </div>

                                {/* Attendance History */}
                                <div>
                                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: '0 0 16px 0' }}>
                                        Recent Attendance
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {attendanceRecords.map((record) => (
                                            <div key={record.id} style={{
                                                background: 'white',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                border: '1px solid #e5e7eb',
                                                transition: 'box-shadow 0.2s'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div>
                                                        <p style={{ fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>
                                                            {new Date(record.workDate).toLocaleDateString('en-US', {
                                                                weekday: 'long',
                                                                year: 'numeric',
                                                                month: 'long',
                                                                day: 'numeric'
                                                            })}
                                                        </p>
                                                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                                                            {record.checkInTime && `In: ${new Date(record.checkInTime).toLocaleTimeString('en-IN', {
                                                                timeZone: 'Asia/Kolkata',
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                hour12: true
                                                            })}`}
                                                            {record.checkOutTime && ` • Out: ${new Date(record.checkOutTime).toLocaleTimeString('en-IN', {
                                                                timeZone: 'Asia/Kolkata',
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                hour12: true
                                                            })}`}
                                                        </p>
                                                    </div>
                                                    {record.totalHours && (
                                                        <div style={{ textAlign: 'right' }}>
                                                            <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Total Hours</p>
                                                            <p style={{ fontSize: '18px', fontWeight: 700, color: '#3b82f6', margin: 0 }}>
                                                                {record.totalHours} hrs
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'expenses' && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '24px'
                            }}>
                                {/* Expense Form */}
                                <div>
                                    <h3 style={{
                                        fontSize: '18px',
                                        fontWeight: 700,
                                        color: '#111827',
                                        margin: '0 0 16px 0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        📤 Submit New Expense
                                    </h3>

                                    <form onSubmit={handleExpenseSubmit}>
                                        <div style={{ marginBottom: '16px' }}>
                                            <label className="label">Category</label>
                                            <select
                                                value={expenseForm.category}
                                                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                                                className="input-field"
                                                required
                                            >
                                                <option value="Petrol">Petrol</option>
                                                <option value="Food">Food</option>
                                                <option value="Transport">Transport</option>
                                                <option value="Accommodation">Accommodation</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div style={{ marginBottom: '16px' }}>
                                            <label className="label">Amount (₹)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={expenseForm.amount}
                                                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                                                className="input-field"
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>

                                        <div style={{ marginBottom: '16px' }}>
                                            <label className="label">Date</label>
                                            <input
                                                type="date"
                                                value={expenseForm.expenseDate}
                                                onChange={(e) => setExpenseForm({ ...expenseForm, expenseDate: e.target.value })}
                                                className="input-field"
                                                required
                                            />
                                        </div>

                                        <div style={{ marginBottom: '16px' }}>
                                            <label className="label">Description</label>
                                            <textarea
                                                value={expenseForm.description}
                                                onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                                                className="input-field"
                                                rows="3"
                                                placeholder="Enter expense details..."
                                            />
                                        </div>

                                        <div style={{ marginBottom: '20px' }}>
                                            <label className="label">Receipt Image</label>
                                            <input
                                                type="file"
                                                accept="image/*,application/pdf"
                                                onChange={(e) => setExpenseForm({ ...expenseForm, receipt: e.target.files[0] })}
                                                className="input-field"
                                            />
                                            {expenseForm.receipt && (
                                                <p style={{ fontSize: '12px', color: '#10b981', margin: '4px 0 0 0' }}>
                                                    ✓ {expenseForm.receipt.name}
                                                </p>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="btn-primary"
                                            style={{
                                                width: '100%',
                                                opacity: loading ? 0.5 : 1,
                                                cursor: loading ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            {loading ? 'Submitting...' : 'Submit Expense'}
                                        </button>
                                    </form>
                                </div>

                                {/* Expense List */}
                                <div>
                                    <h3 style={{
                                        fontSize: '18px',
                                        fontWeight: 700,
                                        color: '#111827',
                                        margin: '0 0 16px 0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        📊 Your Expenses
                                    </h3>

                                    <div style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px',
                                        maxHeight: '600px',
                                        overflowY: 'auto'
                                    }}>
                                        {expenses.map((expense) => (
                                            <div key={expense.id} style={{
                                                background: 'white',
                                                borderRadius: '8px',
                                                padding: '16px',
                                                border: '1px solid #e5e7eb',
                                                transition: 'box-shadow 0.2s'
                                            }}>
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'start',
                                                    marginBottom: '8px'
                                                }}>
                                                    <div>
                                                        <p style={{ fontWeight: 700, color: '#111827', margin: 0 }}>{expense.category}</p>
                                                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                                                            {new Date(expense.expenseDate).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <p style={{ fontSize: '18px', fontWeight: 700, color: '#FF6B35', margin: 0 }}>
                                                        ₹{expense.amount}
                                                    </p>
                                                </div>

                                                {expense.description && (
                                                    <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
                                                        {expense.description}
                                                    </p>
                                                )}

                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                    <span style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        padding: '4px 12px',
                                                        borderRadius: '12px',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        ...getStatusStyle(expense.status)
                                                    }}>
                                                        {expense.status}
                                                    </span>

                                                    {expense.receiptPath && (
                                                        <a
                                                            href={`http://localhost:5000${expense.receiptPath}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                                fontSize: '12px',
                                                                color: '#2563eb',
                                                                textDecoration: 'none'
                                                            }}
                                                        >
                                                            View Receipt
                                                        </a>
                                                    )}
                                                </div>

                                                {expense.adminComment && (
                                                    <div style={{
                                                        marginTop: '8px',
                                                        padding: '8px',
                                                        background: '#f9fafb',
                                                        borderRadius: '4px',
                                                        border: '1px solid #e5e7eb'
                                                    }}>
                                                        <p style={{ fontSize: '11px', color: '#6b7280', fontWeight: 500, margin: '0 0 2px 0' }}>
                                                            Admin Comment:
                                                        </p>
                                                        <p style={{ fontSize: '13px', color: '#374151', margin: 0 }}>
                                                            {expense.adminComment}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {expenses.length === 0 && (
                                            <div style={{
                                                textAlign: 'center',
                                                padding: '48px 0',
                                                color: '#6b7280'
                                            }}>
                                                <div style={{ fontSize: '64px', marginBottom: '12px', opacity: 0.3 }}>📝</div>
                                                <p>No expenses submitted yet</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <ExpenseReports isAdmin={false} userId={user?.id} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
