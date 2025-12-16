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
                    <div style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.3 }}>📋</div>
                    <p style={{ fontSize: '18px', fontWeight: 600 }}>No attendance records found</p>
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
            )}

            {/* Edit Modal */}
            {showEditModal && selectedRecord && (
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
            )}
        </div>
    );
};
