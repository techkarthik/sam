import { useState, useEffect } from 'react';
import { Calendar, DollarSign, TrendingUp, FileText, Download, Filter, X, ChevronDown, BarChart3, PieChart, List, Grid, RefreshCw, CheckCircle, Clock, XCircle, TrendingDown } from 'lucide-react';
import api from '../utils/api';

const ExpenseReports = ({ isAdmin, userId }) => {
    const [filterType, setFilterType] = useState('monthly');
    const [customStartDate, setCustomStartDate] = useState('');
    const [customEndDate, setCustomEndDate] = useState('');
    const [viewMode, setViewMode] = useState('summary');
    const [loading, setLoading] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [expenseDetails, setExpenseDetails] = useState([]);
    const [categoryBreakdown, setCategoryBreakdown] = useState([]);
    const [employeeReport, setEmployeeReport] = useState([]);
    const [attendanceReport, setAttendanceReport] = useState([]);

    const getLocalISOString = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getDateRange = () => {
        const today = new Date();
        let startDate, endDate;

        switch (filterType) {
            case 'daily':
                startDate = endDate = getLocalISOString(today);
                break;
            case 'weekly':
                const weekStart = new Date(today);
                weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 6); // End of week (Saturday)
                startDate = getLocalISOString(weekStart);
                endDate = getLocalISOString(weekEnd);
                break;
            case 'monthly':
                const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                startDate = getLocalISOString(monthStart);
                endDate = getLocalISOString(monthEnd);
                break;
            case 'custom':
                startDate = customStartDate;
                endDate = customEndDate;
                break;
            default:
                startDate = endDate = getLocalISOString(today);
        }

        return { startDate, endDate };
    };

    const fetchReport = async () => {
        setLoading(true);
        try {
            const { startDate, endDate } = getDateRange();
            const params = { startDate, endDate };

            if (!isAdmin) {
                params.userId = userId;
            }

            console.log('📊 Fetching reports with params:', params);

            // Fetch summary
            console.log('1️⃣ Fetching summary...');
            const summaryRes = await api.get('/reports/expenses/summary', { params });
            console.log('✅ Summary received:', summaryRes.data);
            setReportData(summaryRes.data);

            // Fetch category breakdown
            console.log('2️⃣ Fetching category breakdown....');
            const categoryRes = await api.get('/reports/expenses/by-category', { params });
            console.log('✅ Category breakdown received:', categoryRes.data);
            setCategoryBreakdown(categoryRes.data);

            // Fetch expense details
            console.log('3️⃣ Fetching expense details...');
            const detailsRes = await api.get('/expenses', { params });
            console.log('✅ Expense details received:', detailsRes.data);
            setExpenseDetails(detailsRes.data);

            // Fetch employee report (Admin only)
            if (isAdmin) {
                console.log('4️⃣ Fetching employee report...');
                const employeeRes = await api.get('/reports/employees/expenses', { params });
                console.log('✅ Employee report received:', employeeRes.data);
                setEmployeeReport(employeeRes.data);

                console.log('5️⃣ Fetching attendance report...');
                const attendanceRes = await api.get('/reports/employees/attendance', { params });
                console.log('✅ Attendance report received:', attendanceRes.data);
                setAttendanceReport(attendanceRes.data);
            }

            console.log('🎉 All data fetched successfully!');

        } catch (error) {
            console.error('❌ Error fetching report:', error);
            console.error('Error details:', error.response?.data || error.message);
            alert(`Failed to fetch report data: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, [filterType]);

    const handleApplyCustomDates = () => {
        if (customStartDate && customEndDate) {
            fetchReport();
        } else {
            alert('Please select both start and end dates');
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getPeriodLabel = () => {
        const labels = {
            daily: 'Today',
            weekly: 'This Week',
            monthly: 'This Month',
            custom: 'Custom Period'
        };
        return labels[filterType] || '';
    };

    return (
        <div style={{ padding: '24px', background: '#f8f9fa' }}>
            {/* Modern Header Section */}
            <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                padding: '32px',
                marginBottom: '24px',
                boxShadow: '0 20px 60px rgba(102, 126, 234, 0.3)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <BarChart3 size={32} color="#fff" />
                            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#fff' }}>
                                Expense Reports
                            </h1>
                        </div>
                        <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                            {isAdmin ? 'Team expense analytics and insights' : 'Your personal expense overview'}
                        </p>
                    </div>
                    <button
                        onClick={fetchReport}
                        disabled={loading}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px 24px',
                            background: 'rgba(255,255,255,0.2)',
                            border: '2px solid rgba(255,255,255,0.3)',
                            borderRadius: '12px',
                            color: '#fff',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            transition: 'all 0.3s ease',
                            backdropFilter: 'blur(10px)'
                        }}
                        onMouseEnter={(e) => !loading && (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        {loading ? 'Refreshing...' : 'Refresh Data'}
                    </button>
                </div>
            </div>

            {/* Filter Controls - Modern Card */}
            <div style={{
                background: '#fff',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                    <Filter size={20} color="#667eea" />
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#2d3748' }}>Filters & View Options</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    {/* Period Filter */}
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4a5568', marginBottom: '8px' }}>
                            Time Period
                        </label>
                        <div style={{ position: 'relative' }}>
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '12px 36px 12px 16px',
                                    border: '2px solid #e2e8f0',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    color: '#2d3748',
                                    background: '#fff',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    appearance: 'none'
                                }}
                            >
                                <option value="daily">📅 Today</option>
                                <option value="weekly">📆 This Week</option>
                                <option value="monthly">📊 This Month</option>
                                <option value="custom">🔧 Custom Range</option>
                            </select>
                            <ChevronDown size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0', pointerEvents: 'none' }} />
                        </div>
                    </div>

                    {/* Custom Date Inputs */}
                    {filterType === 'custom' && (
                        <>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4a5568', marginBottom: '8px' }}>
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={customStartDate}
                                    onChange={(e) => setCustomStartDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        border: '2px solid #e2e8f0',
                                        borderRadius: '12px',
                                        fontSize: '14px',
                                        color: '#2d3748'
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4a5568', marginBottom: '8px' }}>
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={customEndDate}
                                    onChange={(e) => setCustomEndDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '12px 16px',
                                        border: '2px solid #e2e8f0',
                                        borderRadius: '12px',
                                        fontSize: '14px',
                                        color: '#2d3748'
                                    }}
                                />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                                <button
                                    onClick={handleApplyCustomDates}
                                    style={{
                                        width: '100%',
                                        padding: '12px 24px',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        border: 'none',
                                        borderRadius: '12px',
                                        color: '#fff',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                >
                                    Apply Dates
                                </button>
                            </div>
                        </>
                    )}

                    {/* View Mode Toggle */}
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#4a5568', marginBottom: '8px' }}>
                            View Mode
                        </label>
                        <div style={{ display: 'flex', gap: '8px', background: '#f7fafc', borderRadius: '12px', padding: '4px' }}>
                            <button
                                onClick={() => setViewMode('summary')}
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    padding: '10px 16px',
                                    background: viewMode === 'summary' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                    border: 'none',
                                    borderRadius: '10px',
                                    color: viewMode === 'summary' ? '#fff' : '#718096',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s'
                                }}
                            >
                                <PieChart size={16} />
                                Summary
                            </button>
                            <button
                                onClick={() => setViewMode('detail')}
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    padding: '10px 16px',
                                    background: viewMode === 'detail' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                    border: 'none',
                                    borderRadius: '10px',
                                    color: viewMode === 'detail' ? '#fff' : '#718096',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s'
                                }}
                            >
                                <List size={16} />
                                Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div style={{
                    background: '#fff',
                    borderRadius: '16px',
                    padding: '80px 20px',
                    textAlign: 'center',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                }}>
                    <div style={{
                        width: '60px',
                        height: '60px',
                        border: '4px solid #f3f4f6',
                        borderTop: '4px solid #667eea',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 20px'
                    }}></div>
                    <p style={{ fontSize: '16px', color: '#718096', margin: 0 }}>Loading report data...</p>
                </div>
            ) : viewMode === 'summary' ? (
                <div>
                    {/* Stats Cards */}
                    {reportData && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                            {/* Total Card */}
                            <div style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: '16px',
                                padding: '24px',
                                boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            background: 'rgba(255,255,255,0.2)',
                                            borderRadius: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <DollarSign size={24} color="#fff" />
                                        </div>
                                        <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>TOTAL</span>
                                    </div>
                                    <h2 style={{ margin: '0 0 4px 0', fontSize: '32px', fontWeight: '700', color: '#fff' }}>
                                        {formatCurrency(reportData.totalAmount)}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>
                                        {reportData.totalExpenses} expenses total
                                    </p>
                                </div>
                            </div>

                            {/* Approved Card */}
                            <div style={{
                                background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
                                borderRadius: '16px',
                                padding: '24px',
                                boxShadow: '0 10px 30px rgba(72, 187, 120, 0.3)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            background: 'rgba(255,255,255,0.2)',
                                            borderRadius: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <CheckCircle size={24} color="#fff" />
                                        </div>
                                        <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>APPROVED</span>
                                    </div>
                                    <h2 style={{ margin: '0 0 4px 0', fontSize: '32px', fontWeight: '700', color: '#fff' }}>
                                        {formatCurrency(reportData.approvedAmount)}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>
                                        {reportData.approvedCount} expenses approved
                                    </p>
                                </div>
                            </div>

                            {/* Pending Card */}
                            <div style={{
                                background: 'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)',
                                borderRadius: '16px',
                                padding: '24px',
                                boxShadow: '0 10px 30px rgba(237, 137, 54, 0.3)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            background: 'rgba(255,255,255,0.2)',
                                            borderRadius: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <Clock size={24} color="#fff" />
                                        </div>
                                        <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>PENDING</span>
                                    </div>
                                    <h2 style={{ margin: '0 0 4px 0', fontSize: '32px', fontWeight: '700', color: '#fff' }}>
                                        {formatCurrency(reportData.pendingAmount)}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>
                                        {reportData.pendingCount} awaiting approval
                                    </p>
                                </div>
                            </div>

                            {/* Rejected Card */}
                            <div style={{
                                background: 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)',
                                borderRadius: '16px',
                                padding: '24px',
                                boxShadow: '0 10px 30px rgba(245, 101, 101, 0.3)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                                <div style={{ position: 'relative', zIndex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            background: 'rgba(255,255,255,0.2)',
                                            borderRadius: '12px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <XCircle size={24} color="#fff" />
                                        </div>
                                        <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', fontWeight: '600' }}>REJECTED</span>
                                    </div>
                                    <h2 style={{ margin: '0 0 4px 0', fontSize: '32px', fontWeight: '700', color: '#fff' }}>
                                        {reportData.rejectedCount}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>
                                        expenses rejected
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Category Breakdown */}
                    {categoryBreakdown.length > 0 ? (
                        <div style={{
                            background: '#fff',
                            borderRadius: '16px',
                            padding: '28px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                                <PieChart size={24} color="#667eea" />
                                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#2d3748' }}>
                                    Expense Breakdown by Category
                                </h3>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                                    <thead>
                                        <tr style={{ background: '#f7fafc' }}>
                                            <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Category
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Count
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Total Amount
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                % of Total
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categoryBreakdown.map((item, index) => {
                                            const percentage = reportData ? (item.total / reportData.totalAmount * 100).toFixed(1) : 0;
                                            return (
                                                <tr key={index} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}
                                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                >
                                                    <td style={{ padding: '16px', fontSize: '14px', fontWeight: '600', color: '#2d3748' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <div style={{
                                                                width: '8px',
                                                                height: '8px',
                                                                borderRadius: '50%',
                                                                background: `hsl(${index * 60}, 70%, 50%)`
                                                            }}></div>
                                                            {item.category}
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600', color: '#4a5568' }}>
                                                        <span style={{
                                                            padding: '4px 12px',
                                                            background: '#f7fafc',
                                                            borderRadius: '8px',
                                                            fontSize: '13px',
                                                            fontWeight: '600'
                                                        }}>
                                                            {item.count}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '16px', textAlign: 'right', fontSize: '15px', fontWeight: '700', color: '#2d3748' }}>
                                                        {formatCurrency(item.total)}
                                                    </td>
                                                    <td style={{ padding: '16px', textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
                                                            <div style={{
                                                                flex: '0 0 100px',
                                                                height: '8px',
                                                                background: '#e2e8f0',
                                                                borderRadius: '4px',
                                                                overflow: 'hidden'
                                                            }}>
                                                                <div style={{
                                                                    height: '100%',
                                                                    background: `linear-gradient(90deg, hsl(${index * 60}, 70%, 50%), hsl(${index * 60}, 70%, 60%))`,
                                                                    width: `${percentage}%`,
                                                                    transition: 'width 0.5s ease'
                                                                }}></div>
                                                            </div>
                                                            <span style={{ fontSize: '13px', fontWeight: '600', color: '#667eea', minWidth: '45px', textAlign: 'right' }}>
                                                                {percentage}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div style={{
                            background: '#fff',
                            borderRadius: '16px',
                            padding: '80px 20px',
                            textAlign: 'center',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                        }}>
                            <FileText size={64} color="#e2e8f0" style={{ margin: '0 auto 20px' }} />
                            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600', color: '#4a5568' }}>
                                No Expenses Found
                            </h3>
                            <p style={{ margin: 0, fontSize: '14px', color: '#a0aec0' }}>
                                There are no expenses for {getPeriodLabel().toLowerCase()}
                            </p>
                        </div>
                    )}

                    {/* Employee Breakdown (Admin Only) */}
                    {isAdmin && employeeReport.length > 0 && (
                        <div style={{
                            background: '#fff',
                            borderRadius: '16px',
                            padding: '28px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            marginTop: '24px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                                <BarChart3 size={24} color="#667eea" />
                                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#2d3748' }}>
                                    Expenses by Employee
                                </h3>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                                    <thead>
                                        <tr style={{ background: '#f7fafc' }}>
                                            <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Employee
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Total Expenses
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Approved
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Pending
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Total Amount
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {employeeReport.map((emp, index) => (
                                            <tr key={index} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <td style={{ padding: '16px', fontSize: '14px', fontWeight: '600', color: '#2d3748' }}>
                                                    <div>
                                                        <p style={{ margin: 0 }}>{emp.fullName}</p>
                                                        <p style={{ margin: 0, fontSize: '12px', color: '#a0aec0' }}>{emp.department}</p>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600', color: '#4a5568' }}>
                                                    {emp.totalExpenses}
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', color: '#059669', fontWeight: '600' }}>
                                                    {formatCurrency(emp.approvedAmount)}
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', color: '#d97706', fontWeight: '600' }}>
                                                    {formatCurrency(emp.pendingAmount)}
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right', fontSize: '15px', fontWeight: '700', color: '#2d3748' }}>
                                                    {formatCurrency(emp.totalAmount)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Attendance Report (Admin Only) */}
                    {isAdmin && attendanceReport.length > 0 && (
                        <div style={{
                            background: '#fff',
                            borderRadius: '16px',
                            padding: '28px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            marginTop: '24px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                                <Clock size={24} color="#ed8936" />
                                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#2d3748' }}>
                                    Attendance Summary
                                </h3>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                                    <thead>
                                        <tr style={{ background: '#fffaf0' }}>
                                            <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#744210', borderBottom: '2px solid #fbd38d' }}>
                                                Employee
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#744210', borderBottom: '2px solid #fbd38d' }}>
                                                Days Present
                                            </th>
                                            <th style={{ padding: '14px 16px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#744210', borderBottom: '2px solid #fbd38d' }}>
                                                Total Hours
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceReport.map((emp, index) => (
                                            <tr key={index} style={{ borderBottom: '1px solid #fbd38d', transition: 'background 0.2s' }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#fffaf0'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <td style={{ padding: '16px', fontSize: '14px', fontWeight: '600', color: '#2d3748' }}>
                                                    <div>
                                                        <p style={{ margin: 0 }}>{emp.fullName}</p>
                                                        <p style={{ margin: 0, fontSize: '12px', color: '#a0aec0' }}>{emp.department}</p>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '600', color: '#4a5568' }}>
                                                    {emp.presentDays}
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right', fontSize: '15px', fontWeight: '700', color: '#ed8936' }}>
                                                    {emp.totalHours || '0.00'} hrs
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                /* Detail View */
                <div style={{
                    background: '#fff',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                }}>
                    <div style={{
                        padding: '24px 28px',
                        borderBottom: '2px solid #f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <List size={24} color="#667eea" />
                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#2d3748' }}>
                                Detailed Expense List
                            </h3>
                        </div>
                        {expenseDetails.length > 0 && (
                            <span style={{
                                padding: '6px 16px',
                                background: '#f7fafc',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: '600',
                                color: '#667eea'
                            }}>
                                {expenseDetails.length} items
                            </span>
                        )}
                    </div>

                    {expenseDetails.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                            Date
                                        </th>
                                        {isAdmin && (
                                            <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                                Employee
                                            </th>
                                        )}
                                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                            Category
                                        </th>
                                        <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                            Description
                                        </th>
                                        <th style={{ padding: '14px 20px', textAlign: 'right', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                            Amount
                                        </th>
                                        <th style={{ padding: '14px 20px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                            Status
                                        </th>
                                        <th style={{ padding: '14px 20px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                                            Receipt
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {expenseDetails.map((expense) => (
                                        <tr key={expense.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#fafbfc'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <td style={{ padding: '16px 20px', fontSize: '14px', color: '#718096', fontWeight: '500' }}>
                                                {formatDate(expense.expenseDate)}
                                            </td>
                                            {isAdmin && (
                                                <td style={{ padding: '16px 20px' }}>
                                                    <div>
                                                        <p style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: '600', color: '#2d3748' }}>
                                                            {expense.employeeName}
                                                        </p>
                                                        <p style={{ margin: 0, fontSize: '12px', color: '#a0aec0' }}>
                                                            {expense.department}
                                                        </p>
                                                    </div>
                                                </td>
                                            )}
                                            <td style={{ padding: '16px 20px', fontSize: '14px', fontWeight: '600', color: '#2d3748' }}>
                                                {expense.category}
                                            </td>
                                            <td style={{ padding: '16px 20px', fontSize: '14px', color: '#718096', maxWidth: '250px' }}>
                                                {expense.description || '-'}
                                            </td>
                                            <td style={{ padding: '16px 20px', textAlign: 'right', fontSize: '15px', fontWeight: '700', color: '#2d3748' }}>
                                                {formatCurrency(expense.amount)}
                                            </td>
                                            <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                                                <span style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '8px',
                                                    fontSize: '12px',
                                                    fontWeight: '600',
                                                    background: expense.status === 'Approved' ? '#d4f4dd' :
                                                        expense.status === 'Rejected' ? '#fed7d7' : '#feebc8',
                                                    color: expense.status === 'Approved' ? '#22543d' :
                                                        expense.status === 'Rejected' ? '#742a2a' : '#7c2d12'
                                                }}>
                                                    {expense.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                                                {expense.receiptPath ? (
                                                    <a
                                                        href={`http://localhost:5000${expense.receiptPath}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{
                                                            padding: '6px 12px',
                                                            background: '#ebf4ff',
                                                            color: '#3182ce',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '600',
                                                            textDecoration: 'none',
                                                            display: 'inline-block',
                                                            transition: 'background 0.2s'
                                                        }}
                                                        onMouseEnter={(e) => e.currentTarget.style.background = '#bee3f8'}
                                                        onMouseLeave={(e) => e.currentTarget.style.background = '#ebf4ff'}
                                                    >
                                                        View
                                                    </a>
                                                ) : (
                                                    <span style={{ color: '#cbd5e0', fontSize: '13px' }}>-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr style={{ background: '#f8fafc', borderTop: '2px solid #e2e8f0' }}>
                                        <td colSpan={isAdmin ? 4 : 3} style={{ padding: '16px 20px', textAlign: 'right', fontSize: '15px', fontWeight: '700', color: '#2d3748' }}>
                                            Grand Total:
                                        </td>
                                        <td style={{ padding: '16px 20px', textAlign: 'right', fontSize: '20px', fontWeight: '700', color: '#667eea' }}>
                                            {formatCurrency(expenseDetails.reduce((sum, exp) => sum + parseFloat(exp.amount), 0))}
                                        </td>
                                        <td colSpan="2"></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '80px 20px', textAlign: 'center' }}>
                            <FileText size={64} color="#e2e8f0" style={{ margin: '0 auto 20px' }} />
                            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600', color: '#4a5568' }}>
                                No Expenses Found
                            </h3>
                            <p style={{ margin: 0, fontSize: '14px', color: '#a0aec0' }}>
                                There are no expenses for {getPeriodLabel().toLowerCase()}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Add keyframe animation for spinner */}
            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin {
                    animation: spin 1s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default ExpenseReports;
