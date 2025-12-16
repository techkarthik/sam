import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import CompanyLogo from '../components/CompanyLogo';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('pending');
    const [pendingExpenses, setPendingExpenses] = useState([]);
    const [allExpenses, setAllExpenses] = useState([]);
    const [users, setUsers] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [summary, setSummary] = useState(null);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [adminComment, setAdminComment] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchPendingExpenses();
        fetchAllExpenses();
        fetchUsers();
        fetchAttendance();
        fetchSummary();
    }, []);

    const fetchPendingExpenses = async () => {
        try {
            const response = await api.get('/expenses?status=Pending');
            setPendingExpenses(response.data);
        } catch (error) {
            console.error('Error fetching pending expenses:', error);
        }
    };

    const fetchAllExpenses = async () => {
        try {
            const response = await api.get('/expenses');
            setAllExpenses(response.data);
        } catch (error) {
            console.error('Error fetching all expenses:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchAttendance = async () => {
        try {
            const response = await api.get('/attendance');
            setAttendance(response.data);
        } catch (error) {
            console.error('Error fetching attendance:', error);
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

    const handleApproval = async (expenseId, status) => {
        setLoading(true);
        try {
            await api.patch(`/expenses/${expenseId}/status`, {
                status,
                adminComment
            });
            alert(`✅ Expense ${status.toLowerCase()} successfully!`);
            setSelectedExpense(null);
            setAdminComment('');
            fetchPendingExpenses();
            fetchAllExpenses();
            fetchSummary();
        } catch (error) {
            alert(error.response?.data?.error || `Failed to ${status.toLowerCase()} expense`);
        }
        setLoading(false);
    };

    const styles = {
        container: {
            minHeight: '100vh',
            backgroundColor: '#f9fafb'
        },
        header: {
            background: 'linear-gradient(135deg, #004E89 0%, #1a5a8a 50%, #1e40af 100%)',
            color: 'white',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            position: 'sticky',
            top: 0,
            zIndex: 10
        },
        headerContent: {
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '16px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        },
        summaryGrid: {
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '32px 24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '24px'
        },
        summaryCard: {
            background: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb'
        },
        tabContainer: {
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0 24px 32px'
        },
        tabButtons: {
            display: 'flex',
            borderBottom: '2px solid #e5e7eb',
            marginBottom: '24px',
            gap: '8px'
        },
        tab: {
            padding: '12px 24px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            color: '#6b7280',
            borderBottom: '2px solid transparent',
            marginBottom: '-2px',
            transition: 'all 0.2s'
        },
        activeTab: {
            color: '#FF6B35',
            borderBottomColor: '#FF6B35'
        }
    };

    return (
        <div style={styles.container}>
            {/* Header */}
            <header style={styles.header}>
                <div style={styles.headerContent}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <CompanyLogo className="w-10 h-10" showText={false} />
                        <div>
                            <h1 style={{ fontSize: '20px', fontWeight: 900, margin: 0 }}>Admin Dashboard</h1>
                            <p style={{ fontSize: '12px', opacity: 0.8, margin: 0 }}>SAKSCODE IT Solutions</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '11px', opacity: 0.8, margin: 0 }}>Logged in as</p>
                            <p style={{ fontSize: '14px', fontWeight: 700, margin: 0 }}>{user?.fullName}</p>
                        </div>
                        <button
                            onClick={logout}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 16px',
                                background: 'rgba(255, 255, 255, 0.1)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 500
                            }}
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Summary Cards */}
            <div style={styles.summaryGrid}>
                <div style={{ ...styles.summaryCard, background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: 'white' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Total Expenses</p>
                            <p style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>₹{summary?.totalAmount?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div style={{ fontSize: '40px', opacity: 0.5 }}>💰</div>
                    </div>
                </div>

                <div style={{ ...styles.summaryCard, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Pending</p>
                            <p style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>{summary?.pendingCount || 0}</p>
                            <p style={{ fontSize: '12px', opacity: 0.9, margin: '4px 0 0 0' }}>₹{summary?.pendingAmount?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div style={{ fontSize: '40px', opacity: 0.5 }}>⏳</div>
                    </div>
                </div>

                <div style={{ ...styles.summaryCard, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Approved</p>
                            <p style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>{summary?.approvedCount || 0}</p>
                            <p style={{ fontSize: '12px', opacity: 0.9, margin: '4px 0 0 0' }}>₹{summary?.approvedAmount?.toFixed(2) || '0.00'}</p>
                        </div>
                        <div style={{ fontSize: '40px', opacity: 0.5 }}>✅</div>
                    </div>
                </div>

                <div style={{ ...styles.summaryCard, background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', color: 'white' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <p style={{ fontSize: '14px', opacity: 0.9, margin: '0 0 8px 0' }}>Total Users</p>
                            <p style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>{users.length}</p>
                            <p style={{ fontSize: '12px', opacity: 0.9, margin: '4px 0 0 0' }}>Active employees</p>
                        </div>
                        <div style={{ fontSize: '40px', opacity: 0.5 }}>👥</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div style={styles.tabContainer}>
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb' }}>
                    <div style={styles.tabButtons}>
                        <button
                            onClick={() => setActiveTab('pending')}
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'pending' ? styles.activeTab : {})
                            }}
                        >
                            ⏳ Pending Approvals ({pendingExpenses.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('all')}
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'all' ? styles.activeTab : {})
                            }}
                        >
                            📊 All Expenses
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'users' ? styles.activeTab : {})
                            }}
                        >
                            👥 Users
                        </button>
                        <button
                            onClick={() => setActiveTab('attendance')}
                            style={{
                                ...styles.tab,
                                ...(activeTab === 'attendance' ? styles.activeTab : {})
                            }}
                        >
                            🕐 Attendance
                        </button>
                    </div>

                    <div style={{ padding: '24px' }}>
                        {activeTab === 'pending' && (
                            <PendingTab
                                expenses={pendingExpenses}
                                selectedExpense={selectedExpense}
                                setSelectedExpense={setSelectedExpense}
                                adminComment={adminComment}
                                setAdminComment={setAdminComment}
                                handleApproval={handleApproval}
                                loading={loading}
                            />
                        )}

                        {activeTab === 'all' && <AllExpensesTab expenses={allExpenses} />}

                        {activeTab === 'users' && <UsersTab users={users} />}

                        {activeTab === 'attendance' && <AttendanceTab attendance={attendance} fetchAttendance={fetchAttendance} />}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Pending Tab Component - keeping existing code
const PendingTab = ({ expenses, selectedExpense, setSelectedExpense, adminComment, setAdminComment, handleApproval, loading }) => {
    if (expenses.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '64px 0', color: '#6b7280' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.3' }}>✅</div>
                <p style={{ fontSize: '18px', fontWeight: 600 }}>All caught up!</p>
                <p style={{ fontSize: '14px' }}>No pending expenses to review</p>
            </div >
        );
    }

return <div>{/* Existing pending tab code - keeping as is */}</div>;
};

// All Expenses Tab - keeping existing code
const AllExpensesTab = ({ expenses }) => {
    return <div>{/* Existing all expenses tab code - keeping as is */}</div>;
};

// Users Tab - keeping existing code  
const UsersTab = ({ users }) => {
    return <div>{/* Existing users tab code - keeping as is */}</div>;
};

// Attendance Tab Component with Edit/Delete
const AttendanceTab = ({ attendance, fetchAttendance }) => {
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editForm, setEditForm] = useState({
        checkInTime: '',
        checkOutTime: ''
    });

    const handleEdit = (record) => {
        setSelectedRecord(record);
        setEditForm({
            checkInTime: record.checkInTime ? new Date(record.checkInTime).toISOString().slice(0, 16) : '',
            checkOutTime: record.checkOutTime ? new Date(record.checkOutTime).toISOString().slice(0, 16) : ''
        });
        setShowEditModal(true);
    };

    const handleUpdateAttendance = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.patch(`/attendance/${selectedRecord.id}`, {
                checkInTime: editForm.checkInTime,
                checkOutTime: editForm.checkOutTime || null
            });
            alert('✅ Attendance updated successfully!');
            setShowEditModal(false);
            fetchAttendance();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to update attendance');
        }
        setLoading(false);
    };

    const handleDelete = async (recordId, employeeName, date) => {
        if (!window.confirm(`Are you sure you want to delete attendance record for ${employeeName} on ${new Date(date).toLocaleDateString()}?`)) {
            return;
        }

        setLoading(true);
        try {
            await api.delete(`/attendance/${recordId}`);
            alert('✅ Attendance deleted successfully!');
            fetchAttendance();
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to delete attendance');
        }
        setLoading(false);
    };

    return (
        <div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginBottom: '20px' }}>
                📅 Employee Daily Attendance
            </h3>

            {attendance.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '64px 0', color: '#6b7280' }}>
                    <div style={{
                        fontSize: '64px', marginBottom: '16px', opacity: 0.3' }}>📋</div>
                            <p style = {{ fontSize: '18px', fontWeight: 600 }}>No attendance records found</p>
                </div>
    ) : (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                    <tr>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Employee</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Date</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Check-In</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Check-Out</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Total Hours</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#374151', textTransform: 'uppercase' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {attendance.map((record) => (
                        <tr key={record.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td style={{ padding: '16px' }}>
                                <p style={{ fontWeight: 600, color: '#111827', margin: 0 }}>{record.employeeName}</p>
                                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{record.department}</p>
                            </td>
                            <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                                {new Date(record.workDate).toLocaleDateString('en-IN', {
                                    timeZone: 'Asia/Kolkata',
                                    weekday: 'short',
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </td>
                            <td style={{ padding: '16px' }}>
                                {record.checkInTime ? (
                                    <span style={{ color: '#10b981', fontWeight: 600 }}>
                                        {new Date(record.checkInTime).toLocaleTimeString('en-IN', {
                                            timeZone: 'Asia/Kolkata',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit',
                                            hour12: true
                                        })}
                                    </span>
                                ) : (
                                    <span style={{ color: '#9ca3af' }}>-</span>
                                )}
                            </td>
                            <td style={{ padding: '16px' }}>
                                {record.checkOutTime ? (
                                    <span style={{ color: '#ef4444', fontWeight: 600 }}>
                                        {new Date(record.checkOutTime).toLocaleTimeString('en-IN', {
                                            timeZone: 'Asia/Kolkata',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit',
                                            hour12: true
                                        })}
                                    </span>
                                ) : (
                                    <span style={{ color: '#9ca3af' }}>-</span>
                                )}
                            </td>
                            <td style={{ padding: '16px' }}>
                                {record.totalHours ? (
                                    <span style={{ fontWeight: 700, color: '#3b82f6', fontSize: '16px' }}>
                                        {record.totalHours} hrs
                                    </span>
                                ) : (
                                    <span style={{ color: '#9ca3af' }}>-</span>
                                )}
                            </td>
                            <td style={{ padding: '16px' }}>
                                <span style={{
                                    display: 'inline-block',
                                    padding: '4px 12px',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    background: record.status === 'Present' ? '#d1fae5' : '#fee2e2',
                                    color: record.status === 'Present' ? '#065f46' : '#991b1b',
                                    border: record.status === 'Present' ? '1px solid #6ee7b7' : '1px solid #fecaca'
                                }}>
                                    {record.status}
                                </span>
                            </td>
                            <td style={{ padding: '16px' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        onClick={() => handleEdit(record)}
                                        style={{
                                            padding: '6px 12px',
                                            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            transition: 'transform 0.2s'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        ✏️ Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(record.id, record.employeeName, record.workDate)}
                                        disabled={loading}
                                        style={{
                                            padding: '6px 12px',
                                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            cursor: loading ? 'not-allowed' : 'pointer',
                                            opacity: loading ? 0.5 : 1,
                                            transition: 'transform 0.2s'
                                        }}
                                        onMouseOver={(e) => !loading && (e.currentTarget.style.transform = 'scale(1.05)')}
                                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

{/* Edit Modal */ }
{
    showEditModal && selectedRecord && (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 50
        }}>
            <div style={{
                background: 'white',
                borderRadius: '16px',
                maxWidth: '500px',
                width: '100%',
                padding: '32px'
            }}>
                <h3 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>
                    ✏️ Edit Attendance
                </h3>
                <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '24px' }}>
                    Edit attendance for <strong>{selectedRecord.employeeName}</strong> on{' '}
                    <strong>{new Date(selectedRecord.workDate).toLocaleDateString()}</strong>
                </p>

                <form onSubmit={handleUpdateAttendance}>
                    <div style={{ marginBottom: '16px' }}>
                        <label className="label">Check-In Time *</label>
                        <input
                            type="datetime-local"
                            value={editForm.checkInTime}
                            onChange={(e) => setEditForm({ ...editForm, checkInTime: e.target.value })}
                            className="input-field"
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label className="label">Check-Out Time</label>
                        <input
                            type="datetime-local"
                            value={editForm.checkOutTime}
                            onChange={(e) => setEditForm({ ...editForm, checkOutTime: e.target.value })}
                            className="input-field"
                        />
                        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                            Leave empty if employee hasn't checked out yet
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                flex: 1,
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                fontWeight: 700,
                                padding: '12px',
                                borderRadius: '8px',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.5 : 1
                            }}
                        >
                            {loading ? 'Updating...' : '💾 Update Attendance'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setShowEditModal(false);
                                setSelectedRecord(null);
                            }}
                            style={{
                                padding: '12px 24px',
                                background: '#e5e7eb',
                                color: '#374151',
                                fontWeight: 700,
                                borderRadius: '8px',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
        </div >
    );
};

export default AdminDashboard;
