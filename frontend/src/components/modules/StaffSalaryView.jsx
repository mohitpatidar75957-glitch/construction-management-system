import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  IndianRupee, 
  Building2, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Clock, 
  Plus, 
  CreditCard, 
  ArrowLeft,
  FileText,
  BadgeCheck,
  Search,
  Filter,
  Calendar,
  CalendarDays,
  UserCheck,
  UserX,
  MapPin,
  AlertCircle,
  ShieldCheck,
  Palmtree,
  Sun,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Sparkles,
  Send,
  X
} from 'lucide-react';
import FiveItemSelect from '../common/FiveItemSelect';

export default function StaffSalaryView() {
  const { user, isSuperAdmin } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('ATTENDANCE'); // 'ATTENDANCE', 'PAYROLL', 'STAFF_LIST'
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [payrollList, setPayrollList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Full-Screen Sub-Views
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedStaffForPay, setSelectedStaffForPay] = useState(null);

  // Staff Monthly Attendance Full-Screen View State
  const [calendarModal, setCalendarModal] = useState({
    isOpen: false,
    staff: null,
    year: 2026,
    month: 11, // November
    records: {}, // dateStr -> { status, remarks, checkIn, duration }
    loading: false
  });

  // Declare Holiday Modal State (Super Admin Only)
  const [holidayModal, setHolidayModal] = useState({
    isOpen: false,
    date: new Date().toISOString().split('T')[0],
    remarks: 'Official Site / National Holiday',
    applyToAll: true
  });

  // Quick Day Edit Popover for Super Admin on Calendar
  const [selectedDayEdit, setSelectedDayEdit] = useState(null); // { dateStr, currentStatus, dayNum, remarks }

  // Themed Disburse & UTR Modal (No browser native prompt!)
  const [disburseModal, setDisburseModal] = useState({
    isOpen: false,
    payrollId: null,
    staffName: '',
    role: '',
    bankAccount: '',
    netPayable: 0,
    month: '',
    transactionRef: ''
  });

  // Themed Floating Toast Feedback
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success'); // 'success' | 'error'

  const showFeedback = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(''), 4500);
  };

  // Forms
  const [staffForm, setStaffForm] = useState({
    name: '',
    role: 'SITE_MANAGER',
    project_id: 1,
    phone: '',
    email: '',
    password: '',
    monthly_salary: '65000',
    bank_account_no: '',
    ifsc_code: 'HDFC0001824',
    pan_no: ''
  });

  const [payForm, setPayForm] = useState({
    salary_month: 'Nov 2026',
    base_salary: 0,
    site_allowance: 3000,
    overtime_bonus: 0,
    deductions: 1000,
    payment_mode: 'BANK_TRANSFER',
    transaction_ref: '',
    notes: 'Monthly manager salary processing'
  });

  const fetchStaffData = async () => {
    try {
      setLoading(true);
      const [staffRes, payrollRes, attRes, projRes] = await Promise.all([
        fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/staff'),
        fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/payroll'),
        fetch(`https://construction-management-system-6gn3.onrender.com/api/staff-payroll/attendance?date=${selectedDate}`),
        fetch('https://construction-management-system-6gn3.onrender.com/api/projects').catch(() => null)
      ]);
      const staffData = await staffRes.json();
      const payrollData = await payrollRes.json();
      const attData = await attRes.json();

      if (Array.isArray(staffData)) setStaffList(staffData);
      if (Array.isArray(payrollData)) setPayrollList(payrollData);
      if (attData && Array.isArray(attData.records)) setAttendanceRecords(attData.records);
      
      if (projRes && projRes.ok) {
        const projData = await projRes.json();
        if (Array.isArray(projData)) setProjects(projData);
      }
    } catch (e) {
      console.error('Error fetching staff payroll:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffData();
  }, [selectedDate]);

  const handleMarkAttendance = async (staffId, status) => {
    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staff_id: staffId,
          attendance_date: selectedDate,
          status: status,
          marked_by: 'Super Admin (Mohit Patidar)'
        })
      });
      if (res.ok) {
        const attRes = await fetch(`https://construction-management-system-6gn3.onrender.com/api/staff-payroll/attendance?date=${selectedDate}`);
        const attData = await attRes.json();
        if (attData && Array.isArray(attData.records)) setAttendanceRecords(attData.records);
        showFeedback(`Attendance status updated to ${status}`);
      }
    } catch (e) {
      showFeedback('Error updating attendance: ' + e.message, 'error');
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staffForm)
      });
      if (res.ok) {
        showFeedback(`Staff record created for ${staffForm.name}!`);
        setShowAddStaffModal(false);
        setStaffForm({
          name: '',
          role: 'SITE_MANAGER',
          project_id: projects[0]?.id || 1,
          phone: '',
          email: '',
          monthly_salary: '65000',
          bank_account_no: '',
          ifsc_code: 'HDFC0001824',
          pan_no: ''
        });
        fetchStaffData();
      } else {
        const err = await res.json().catch(() => ({}));
        showFeedback(err.error || 'Failed to create staff record', 'error');
      }
    } catch (err) {
      showFeedback('Error creating staff: ' + err.message, 'error');
    }
  };

  const handleDisburseSalary = async (e) => {
    e.preventDefault();
    if (!selectedStaffForPay) return;
    try {
      const payload = {
        staff_id: selectedStaffForPay.id,
        salary_month: payForm.salary_month,
        base_salary: parseFloat(payForm.base_salary) || 0,
        site_allowance: parseFloat(payForm.site_allowance) || 0,
        overtime_bonus: parseFloat(payForm.overtime_bonus) || 0,
        deductions: parseFloat(payForm.deductions) || 0,
        payment_status: 'PAID',
        payment_mode: payForm.payment_mode,
        transaction_ref: payForm.transaction_ref || `TXN-${Date.now().toString().slice(-6)}`,
        notes: payForm.notes
      };

      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showFeedback(`Salary slip disbursed for ${selectedStaffForPay.name}!`);
        setShowPayModal(false);
        fetchStaffData();
      } else {
        const err = await res.json().catch(() => ({}));
        showFeedback(err.error || 'Failed to process salary slip', 'error');
      }
    } catch (err) {
      showFeedback('Error processing salary: ' + err.message, 'error');
    }
  };

  const openProcessPayView = (staff) => {
    setSelectedStaffForPay(staff);
    const baseSal = parseFloat(staff.monthly_salary) || 0;
    setPayForm({
      salary_month: 'Nov 2026',
      base_salary: baseSal,
      site_allowance: 3000,
      overtime_bonus: 0,
      deductions: 1000,
      payment_mode: 'BANK_TRANSFER',
      transaction_ref: `NEFT-${Date.now().toString().slice(-6)}`,
      notes: `Monthly manager salary for ${staff.name}`
    });
    setShowPayModal(true);
  };

  const openThemedDisburseModal = (row) => {
    setDisburseModal({
      isOpen: true,
      payrollId: row.id,
      staffName: row.staff_name,
      role: row.role,
      bankAccount: row.bank_account_no,
      netPayable: parseFloat(row.net_payable) || 0,
      month: row.salary_month || 'Nov 2026',
      transactionRef: `NEFT-${Date.now().toString().slice(-6)}`
    });
  };

  const handleConfirmDisburse = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!disburseModal.payrollId) return;
    try {
      const finalTxn = disburseModal.transactionRef.trim() || `NEFT-${Date.now().toString().slice(-6)}`;
      const res = await fetch(`https://construction-management-system-6gn3.onrender.com/api/staff-payroll/payroll/${disburseModal.payrollId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          payment_status: 'PAID', 
          transaction_ref: finalTxn 
        })
      });

      if (res.ok) {
        showFeedback(`Salary disbursed to ${disburseModal.staffName}! UTR: ${finalTxn}`);
        setDisburseModal({ ...disburseModal, isOpen: false });
        fetchStaffData();
      } else {
        showFeedback('Failed to update payment status', 'error');
      }
    } catch (err) {
      showFeedback('Error updating payment: ' + err.message, 'error');
    }
  };

  // Helper: Fetch monthly staff attendance records
  const fetchMonthlyAttendance = async (staffId, year, month) => {
    try {
      const mStr = String(month).padStart(2, '0');
      const targetMonth = `${year}-${mStr}`;
      const res = await fetch(`https://construction-management-system-6gn3.onrender.com/api/staff-payroll/attendance/monthly?staff_id=${staffId}&month=${targetMonth}`);
      if (res.ok) {
        const data = await res.json();
        const map = {};
        if (Array.isArray(data.records)) {
          data.records.forEach(r => {
            const dateOnly = r.attendance_date.split('T')[0];
            let checkInTime = '09:15 AM';
            let duration = '9h 15m';
            if (r.status === 'HALF_DAY') {
              checkInTime = '09:30 AM';
              duration = '4h 30m';
            } else if (r.status === 'ON_SITE_VISIT') {
              checkInTime = '08:45 AM';
              duration = '10h 00m';
            }
            map[dateOnly] = {
              status: r.status,
              remarks: r.remarks || '',
              checkIn: checkInTime,
              duration: duration
            };
          });
        }
        return map;
      }
      return {};
    } catch (e) {
      console.error('Error fetching monthly staff attendance:', e);
      return {};
    }
  };

  // Open staff's monthly calendar when their name is tapped
  const openStaffCalendar = async (staff, year = 2026, month = 11) => {
    setCalendarModal({
      isOpen: true,
      staff,
      year,
      month,
      records: {},
      loading: true
    });
    setSelectedDayEdit(null);
    const records = await fetchMonthlyAttendance(staff.id, year, month);
    setCalendarModal(prev => ({ ...prev, records, loading: false }));
  };

  const handleCalendarMonthChange = async (delta) => {
    let nextMonth = calendarModal.month + delta;
    let nextYear = calendarModal.year;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setCalendarModal(prev => ({ ...prev, year: nextYear, month: nextMonth, loading: true }));
    setSelectedDayEdit(null);
    const records = await fetchMonthlyAttendance(calendarModal.staff.id, nextYear, nextMonth);
    setCalendarModal(prev => ({ ...prev, records, loading: false }));
  };

  const handleCalendarMonthSelect = async (m, y) => {
    setCalendarModal(prev => ({ ...prev, year: y, month: m, loading: true }));
    setSelectedDayEdit(null);
    const records = await fetchMonthlyAttendance(calendarModal.staff.id, y, m);
    setCalendarModal(prev => ({ ...prev, records, loading: false }));
  };

  // Super Admin updates a single day attendance on the calendar
  const handleUpdateCalendarDayStatus = async (dateStr, newStatus, remarks = '') => {
    if (!isSuperAdmin) {
      showFeedback('Access Denied: Only Super Admin can modify attendance records', 'error');
      return;
    }
    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staff_id: calendarModal.staff.id,
          attendance_date: dateStr,
          status: newStatus,
          remarks: remarks || (newStatus === 'HOLIDAY' ? 'Site Holiday' : ''),
          marked_by: `Super Admin (${user?.name || 'Mohit Patidar'})`
        })
      });

      if (res.ok) {
        setCalendarModal(prev => ({
          ...prev,
          records: {
            ...prev.records,
            [dateStr]: {
              status: newStatus,
              remarks: remarks,
              checkIn: newStatus === 'HALF_DAY' ? '09:30 AM' : (newStatus === 'ON_SITE_VISIT' ? '08:45 AM' : '09:15 AM'),
              duration: newStatus === 'HALF_DAY' ? '4h 30m' : (newStatus === 'ON_SITE_VISIT' ? '10h 00m' : '9h 15m')
            }
          }
        }));
        setSelectedDayEdit(null);
        showFeedback(`Updated ${dateStr} to ${newStatus} for ${calendarModal.staff.name}`);
        fetchStaffData();
      }
    } catch (e) {
      showFeedback('Error updating day status: ' + e.message, 'error');
    }
  };

  // Super Admin declares a site holiday
  const handleDeclareHoliday = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!isSuperAdmin) {
      showFeedback('Access Denied: Only Super Admin can declare holidays', 'error');
      return;
    }
    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/staff-payroll/attendance/holiday', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: holidayModal.date,
          holiday_date: holidayModal.date,
          remarks: holidayModal.remarks || 'Site / National Holiday',
          holiday_name: holidayModal.remarks || 'Site / National Holiday',
          apply_to_all: holidayModal.applyToAll,
          applyToAll: holidayModal.applyToAll,
          staff_id: holidayModal.applyToAll ? null : calendarModal.staff?.id
        })
      });

      if (res.ok) {
        showFeedback(`Holiday declared for ${holidayModal.date}!`);
        setHolidayModal({ ...holidayModal, isOpen: false });
        if (calendarModal.isOpen && calendarModal.staff) {
          const recs = await fetchMonthlyAttendance(calendarModal.staff.id, calendarModal.year, calendarModal.month);
          setCalendarModal(prev => ({ ...prev, records: recs }));
        }
        fetchStaffData();
      }
    } catch (e) {
      showFeedback('Error declaring holiday: ' + e.message, 'error');
    }
  };

  // =========================================================================
  // 1. FULL-SCREEN / FULL-VIEW ADD SITE MANAGER & TECHNICAL STAFF PAGE
  // =========================================================================
  if (showAddStaffModal) {
    const enteredSalary = parseFloat(staffForm.monthly_salary) || 0;
    const proRataPerDay = Math.round(enteredSalary / 30);
    const selectedProj = projects.find(p => String(p.id) === String(staffForm.project_id)) || { project_name: 'Skyline Commercial Hub (Project A)' };
    const avatarInitials = (staffForm.name || 'Site Manager')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('') || 'SM';

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', minHeight: '88vh' }}>
        {/* Full-View Top Navigation Bar */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowAddStaffModal(false)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                borderRadius: '9999px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Staff Directory</span>
            </button>
            <div>
              <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0, color: '#0F172A', letterSpacing: '-0.3px' }}>
                Add Site Manager <span className="amp">&</span> Technical Staff
              </h2>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                Onboard project managers, site engineers, supervisors and accountants with monthly salary liability
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowAddStaffModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.7)',
              border: '1px solid #CBD5E1',
              borderRadius: '9999px',
              cursor: 'pointer'
            }}
          >
            Cancel <span className="amp">&</span> Exit
          </button>
        </div>

        {/* 2 Equal-Height Balanced Columns Layout */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch' 
        }}>
          {/* Left Box: Form Inputs */}
          <div className="dubai-card" style={{ 
            background: 'rgba(255, 255, 255, 0.85)', 
            backdropFilter: 'blur(20px)',
            borderRadius: '20px', 
            padding: '28px', 
            border: '1px solid rgba(255, 255, 255, 0.9)', 
            boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)' }}>
                  <Users size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0F172A' }}>Staff Profile Details</h3>
                  <span style={{ fontSize: '11.5px', color: '#64748B' }}>Fill in personal, deployment and banking credentials</span>
                </div>
              </div>

              <form id="add-staff-form" onSubmit={handleCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                    Staff Full Name *
                  </label>
                  <input 
                    required 
                    type="text" 
                    placeholder="e.g. Er. Ankit Sharma" 
                    value={staffForm.name} 
                    onChange={e => setStaffForm({ ...staffForm, name: e.target.value })} 
                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Designation / Role *
                    </label>
                    <FiveItemSelect 
                      value={staffForm.role} 
                      onChange={val => setStaffForm({ ...staffForm, role: val })} 
                      options={[
                        { value: 'SITE_MANAGER', label: 'Site Manager' },
                        { value: 'PROJECT_MANAGER', label: 'Project Manager' },
                        { value: 'SITE_ENGINEER', label: 'Site Engineer' },
                        { value: 'ACCOUNTANT', label: 'Site Accountant' },
                        { value: 'SUPERVISOR', label: 'Supervisor' },
                        { value: 'SAFETY_OFFICER', label: 'Safety Officer' },
                        { value: 'QA_QC_ENGINEER', label: 'QA/QC Engineer' }
                      ]}
                      placeholder="Select Role"
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Deployed Site *
                    </label>
                    <FiveItemSelect 
                      value={staffForm.project_id} 
                      onChange={val => setStaffForm({ ...staffForm, project_id: val })} 
                      options={projects.length > 0 ? (
                        projects.map(p => ({
                          value: p.id,
                          label: p.project_name || `Project #${p.id}`
                        }))
                      ) : [
                        { value: '1', label: 'Skyline Commercial Hub (Project A)' },
                        { value: '2', label: 'Grand Horizon Enclave (Project B)' },
                        { value: '3', label: 'Crown Heights Tower (Project C)' },
                        { value: '4', label: 'Chamunda Industrial Park (Project D)' }
                      ]}
                      placeholder="Select Deployed Site"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Monthly Gross Salary (₹ CTC) *
                    </label>
                    <input 
                      required 
                      type="number" 
                      placeholder="e.g. 65000" 
                      value={staffForm.monthly_salary} 
                      onChange={e => setStaffForm({ ...staffForm, monthly_salary: e.target.value })} 
                      style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Mobile Phone Number *
                    </label>
                    <input 
                      required 
                      type="text" 
                      placeholder="e.g. +91 98260 12345" 
                      value={staffForm.phone} 
                      onChange={e => setStaffForm({ ...staffForm, phone: e.target.value })} 
                      style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Official Email Address (Login ID)
                    </label>
                    <input 
                      type="email" 
                      placeholder="e.g. engineer.ankit@sitepilot.in" 
                      value={staffForm.email} 
                      onChange={e => setStaffForm({ ...staffForm, email: e.target.value })} 
                      style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Login Password
                    </label>
                    <input 
                      type="password" 
                      placeholder="Set user login password" 
                      value={staffForm.password} 
                      onChange={e => setStaffForm({ ...staffForm, password: e.target.value })} 
                      style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Bank Account Number
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g. 501004128912" 
                      value={staffForm.bank_account_no} 
                      onChange={e => setStaffForm({ ...staffForm, bank_account_no: e.target.value })} 
                      style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                      Bank IFSC
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g. HDFC0001824" 
                      value={staffForm.ifsc_code} 
                      onChange={e => setStaffForm({ ...staffForm, ifsc_code: e.target.value })} 
                      style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                    Aadhaar / PAN Card Number
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. ABCDE1234F / 4589 1234 5678" 
                    value={staffForm.pan_no} 
                    onChange={e => setStaffForm({ ...staffForm, pan_no: e.target.value })} 
                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} 
                  />
                </div>
              </form>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '11.5px' }}>
              <ShieldCheck size={16} color="#2563EB" />
              <span>All staff contracts and bank credentials securely audited in MySQL SitePilot database.</span>
            </div>
          </div>

          {/* Right Box: Live Manager Preview Card (Equal Height) */}
          <div className="dubai-card" style={{ 
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.85))', 
            backdropFilter: 'blur(20px)',
            borderRadius: '20px', 
            padding: '28px', 
            border: '1px solid rgba(255, 255, 255, 0.9)', 
            boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              {/* Profile Card Header */}
              <div style={{ textAlign: 'center', paddingBottom: '24px', borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                <div style={{ 
                  width: '74px', 
                  height: '74px', 
                  borderRadius: '9999px', 
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)', 
                  color: '#FFFFFF', 
                  fontSize: '26px', 
                  fontWeight: 800, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  margin: '0 auto 14px auto',
                  boxShadow: '0 8px 24px rgba(37, 99, 235, 0.3)'
                }}>
                  {avatarInitials}
                </div>
                <h3 style={{ fontSize: '19px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                  {staffForm.name || 'Staff Member Name'}
                </h3>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#EFF6FF', color: '#1D4ED8', padding: '4px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: 700, border: '1px solid #BFDBFE' }}>
                  <BadgeCheck size={14} />
                  <span>{staffForm.role.replace(/_/g, ' ')}</span>
                </div>
              </div>

              {/* Telemetry Summary */}
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
                    Assigned Project Site
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#0F172A', fontWeight: 700, fontSize: '13.5px' }}>
                    <Building2 size={16} color="#2563EB" />
                    <span>{selectedProj.project_name || 'Skyline Commercial Hub'}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ background: '#F0FDF4', padding: '14px 16px', borderRadius: '14px', border: '1px solid #BBF7D0' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803D', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
                      Monthly CTC Liability
                    </span>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: '#166534' }}>
                      ₹ {enteredSalary.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div style={{ background: '#EFF6FF', padding: '14px 16px', borderRadius: '14px', border: '1px solid #BFDBFE' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#1D4ED8', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
                      Daily Pro-Rata
                    </span>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: '#1E40AF' }}>
                      ₹ {proRataPerDay.toLocaleString('en-IN')} <span style={{ fontSize: '11px', fontWeight: 600 }}>/day</span>
                    </span>
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>
                    Contact <span className="amp">&</span> Disbursement Account
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: '#334155' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Phone size={14} color="#64748B" />
                      <span>{staffForm.phone ? staffForm.phone.replace(/^\+91\s*/, '') : 'Not provided'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CreditCard size={14} color="#64748B" />
                      <span>A/C: {staffForm.bank_account_no || 'Pending Entry'} ({staffForm.ifsc_code || 'IFSC'})</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Form Actions */}
            <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                type="submit" 
                form="add-staff-form"
                className="btn-dubai-gold"
                style={{
                  width: '100%',
                  padding: '13px 20px',
                  borderRadius: '12px',
                  fontWeight: 800,
                  fontSize: '13.5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(37, 99, 235, 0.28)',
                  cursor: 'pointer'
                }}
              >
                <Plus size={18} />
                <span>Save Staff Record to Roster</span>
              </button>
              <button 
                type="button" 
                onClick={() => setShowAddStaffModal(false)}
                className="glass-pill"
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#64748B',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Cancel <span className="amp">&</span> Return
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. FULL-SCREEN / FULL-VIEW PROCESS MONTHLY SALARY SLIP PAGE
  // =========================================================================
  if (showPayModal && selectedStaffForPay) {
    const baseSal = parseFloat(payForm.base_salary) || 0;
    const allowances = parseFloat(payForm.site_allowance) || 0;
    const bonus = parseFloat(payForm.overtime_bonus) || 0;
    const deductions = parseFloat(payForm.deductions) || 0;
    const netPayable = Math.max(0, baseSal + allowances + bonus - deductions);

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', minHeight: '88vh' }}>
        {/* Full-View Top Navigation Bar */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowPayModal(false)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                borderRadius: '9999px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Payroll Register</span>
            </button>
            <div>
              <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0, color: '#0F172A', letterSpacing: '-0.3px' }}>
                Process Monthly Salary <span className="amp">&</span> Payout Slip
              </h2>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                Itemize base salary, site allowances and statutory deductions for {selectedStaffForPay.name}
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowPayModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.7)',
              border: '1px solid #CBD5E1',
              borderRadius: '9999px',
              cursor: 'pointer'
            }}
          >
            Cancel <span className="amp">&</span> Return
          </button>
        </div>

        {/* 2 Equal-Height Balanced Columns Layout */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch' 
        }}>
          {/* Left Box: Form Inputs */}
          <div className="dubai-card" style={{ 
            background: 'rgba(255, 255, 255, 0.85)', 
            backdropFilter: 'blur(20px)',
            borderRadius: '20px', 
            padding: '28px', 
            border: '1px solid rgba(255, 255, 255, 0.9)', 
            boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              {/* Employee Summary Card */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#F8FAFC', padding: '16px', borderRadius: '16px', border: '1px solid #E2E8F0', marginBottom: '20px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '9999px', background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '17px' }}>
                  {selectedStaffForPay.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0F172A' }}>{selectedStaffForPay.name}</h4>
                    <span style={{ fontSize: '11px', background: '#EFF6FF', color: '#1D4ED8', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700 }}>{selectedStaffForPay.role}</span>
                  </div>
                  <span style={{ fontSize: '12px', color: '#64748B', display: 'block', marginTop: '2px' }}>{selectedStaffForPay.project_name || 'Assigned Site'} • A/C: {selectedStaffForPay.bank_account_no || 'N/A'}</span>
                </div>
              </div>

              <form id="salary-slip-form" onSubmit={handleDisburseSalary} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Salary Month</label>
                    <input type="text" value={payForm.salary_month} onChange={e => setPayForm({ ...payForm, salary_month: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Base Fixed Salary (₹)</label>
                    <input type="number" required value={payForm.base_salary} onChange={e => setPayForm({ ...payForm, base_salary: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Site <span className="amp">&</span> Travel Allowance (₹)</label>
                    <input type="number" value={payForm.site_allowance} onChange={e => setPayForm({ ...payForm, site_allowance: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Performance / Overtime Bonus (₹)</label>
                    <input type="number" value={payForm.overtime_bonus} onChange={e => setPayForm({ ...payForm, overtime_bonus: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#DC2626', marginBottom: '6px' }}>Deductions / Unpaid Days (₹)</label>
                    <input type="number" value={payForm.deductions} onChange={e => setPayForm({ ...payForm, deductions: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #FCA5A5', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Disbursement Channel</label>
                    <FiveItemSelect 
                      value={payForm.payment_mode} 
                      onChange={val => setPayForm({ ...payForm, payment_mode: val })} 
                      options={[
                        { value: 'BANK_TRANSFER', label: 'Direct Bank Transfer' },
                        { value: 'NEFT', label: 'NEFT Settlement' },
                        { value: 'RTGS', label: 'RTGS Immediate' },
                        { value: 'UPI', label: 'Corporate UPI' },
                        { value: 'CHEQUE', label: 'Company Cheque' }
                      ]}
                      placeholder="Select Channel"
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Bank Transfer Ref / UTR Number *</label>
                  <input type="text" required placeholder="e.g. NEFT-948201" value={payForm.transaction_ref} onChange={e => setPayForm({ ...payForm, transaction_ref: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>Internal Payroll Notes</label>
                  <input type="text" value={payForm.notes} onChange={e => setPayForm({ ...payForm, notes: e.target.value })} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #CBD5E1', borderRadius: '12px', fontSize: '13px', outline: 'none', background: '#FFFFFF' }} />
                </div>
              </form>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', fontSize: '11.5px' }}>
              <ShieldCheck size={16} color="#16A34A" />
              <span>Direct integration with company bank clearing register. UTR is verifiable on audit.</span>
            </div>
          </div>

          {/* Right Box: Live Salary Slip Voucher Preview (Equal Height) */}
          <div className="dubai-card" style={{ 
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.85))', 
            backdropFilter: 'blur(20px)',
            borderRadius: '20px', 
            padding: '28px', 
            border: '1px solid rgba(255, 255, 255, 0.9)', 
            boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              {/* Voucher Header */}
              <div style={{ textAlign: 'center', paddingBottom: '20px', borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', letterSpacing: '1px', textTransform: 'uppercase' }}>
                  SITEPILOT INFRASTRUCTURE PVT LTD
                </span>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '4px 0 2px 0' }}>
                  Monthly Salary Disbursal Voucher
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Payroll Cycle: {payForm.salary_month} • Staff ID #SP-STF-{selectedStaffForPay.id}
                </span>
              </div>

              {/* Itemized Calculation Telemetry */}
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#F8FAFC', borderRadius: '10px', fontSize: '13px' }}>
                  <span style={{ color: '#475569', fontWeight: 600 }}>Base Monthly CTC / Salary:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>₹ {baseSal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#F0FDF4', borderRadius: '10px', fontSize: '13px' }}>
                  <span style={{ color: '#15803D', fontWeight: 600 }}>Site Allowance:</span>
                  <span style={{ fontWeight: 800, color: '#166534' }}>+ ₹ {allowances.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#EFF6FF', borderRadius: '10px', fontSize: '13px' }}>
                  <span style={{ color: '#1D4ED8', fontWeight: 600 }}>Performance Bonus:</span>
                  <span style={{ fontWeight: 800, color: '#1E40AF' }}>+ ₹ {bonus.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#FEF2F2', borderRadius: '10px', fontSize: '13px' }}>
                  <span style={{ color: '#DC2626', fontWeight: 600 }}>Deductions / Unpaid Leaves:</span>
                  <span style={{ fontWeight: 800, color: '#B91C1C' }}>- ₹ {deductions.toLocaleString('en-IN')}</span>
                </div>

                {/* Net Payable Highlight Card */}
                <div style={{ background: 'linear-gradient(135deg, #10B981, #059669)', color: '#FFFFFF', padding: '18px 20px', borderRadius: '16px', marginTop: '10px', boxShadow: '0 8px 24px rgba(16, 185, 129, 0.28)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.9, display: 'block' }}>
                        Net Payable Disbursal
                      </span>
                      <h2 style={{ fontSize: '26px', fontWeight: 900, margin: '4px 0 0 0' }}>
                        ₹ {netPayable.toLocaleString('en-IN')}
                      </h2>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 12px', borderRadius: '10px', fontSize: '11.5px', fontWeight: 700 }}>
                      {payForm.payment_mode}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0', marginTop: '6px', fontSize: '12px', color: '#475569' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Beneficiary A/C:</span>
                    <strong style={{ color: '#0F172A' }}>{selectedStaffForPay.bank_account_no || 'A/C Pending'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Bank IFSC:</span>
                    <strong style={{ color: '#0F172A' }}>{selectedStaffForPay.ifsc_code || 'HDFC0001824'}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Form Actions */}
            <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                type="submit" 
                form="salary-slip-form"
                className="btn-dubai-gold"
                style={{
                  width: '100%',
                  padding: '13px 20px',
                  borderRadius: '12px',
                  fontWeight: 800,
                  fontSize: '13.5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(16, 185, 129, 0.28)',
                  cursor: 'pointer'
                }}
              >
                <CheckCircle2 size={18} />
                <span>Confirm <span className="amp">&</span> Disburse Monthly Salary</span>
              </button>
              <button 
                type="button" 
                onClick={() => setShowPayModal(false)}
                className="glass-pill"
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#64748B',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Cancel <span className="amp">&</span> Return
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. FULL-SCREEN / FULL-VIEW MONTHLY ATTENDANCE CALENDAR (SCREENSHOT 2 STYLE)
  // =========================================================================
  if (calendarModal.isOpen && calendarModal.staff) {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const monthName = monthNames[calendarModal.month - 1];
    const daysInMonth = new Date(calendarModal.year, calendarModal.month, 0).getDate();
    const firstDayIndex = new Date(calendarModal.year, calendarModal.month - 1, 1).getDay(); // 0 is Sunday
    
    // Telemetry aggregators
    let presentCount = 0;
    let siteCount = 0;
    let halfDayCount = 0;
    let absentCount = 0;
    let holidayCount = 0;
    let offCount = 0;

    const calendarCells = [];
    // Blank padding cells for leading days
    for (let i = 0; i < firstDayIndex; i++) {
      calendarCells.push({ isBlank: true, key: `blank-${i}` });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = String(d).padStart(2, '0');
      const mStr = String(calendarModal.month).padStart(2, '0');
      const dateStr = `${calendarModal.year}-${mStr}-${dStr}`;
      const dateObj = new Date(calendarModal.year, calendarModal.month - 1, d);
      const isSunday = dateObj.getDay() === 0;

      const record = calendarModal.records[dateStr];
      let status = record ? record.status : (isSunday ? 'OFF' : 'PRESENT');
      let remarks = record ? record.remarks : '';
      let checkIn = record?.checkIn || (isSunday ? '' : '09:15 AM');
      let duration = record?.duration || (isSunday ? '' : '9h 15m');

      if (status === 'HOLIDAY') {
        holidayCount++;
      } else if (status === 'PRESENT') {
        presentCount++;
      } else if (status === 'ON_SITE_VISIT') {
        siteCount++;
      } else if (status === 'HALF_DAY') {
        halfDayCount++;
      } else if (status === 'ABSENT') {
        absentCount++;
      } else if (isSunday) {
        offCount++;
      }

      calendarCells.push({
        isBlank: false,
        key: dateStr,
        dateStr,
        dayNum: d,
        isSunday,
        status,
        remarks,
        checkIn,
        duration
      });
    }

    const totalPayableDays = presentCount + siteCount + (halfDayCount * 0.5) + holidayCount + offCount;

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', height: 'calc(100vh - 85px)', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        {/* ONLY THE NAME & ACTION LINE IS LOCKED AT TOP */}
        <div style={{
          flexShrink: 0,
          background: 'rgba(235, 241, 249, 0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          padding: '10px 14px 12px 14px',
          borderRadius: '14px',
          borderBottom: '1px solid rgba(203, 213, 225, 0.8)',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
          marginBottom: '10px',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'nowrap',
          gap: '12px'
        }}>
          {/* Left: Back button + Avatar + Staff Name & Site */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 auto', minWidth: 0 }}>
            <button 
              type="button"
              onClick={() => {
                setCalendarModal(prev => ({ ...prev, isOpen: false }));
                setSelectedDayEdit(null);
              }}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                borderRadius: '9999px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                flexShrink: 0,
                whiteSpace: 'nowrap'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Staff Attendance Roster</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '15px', flexShrink: 0 }}>
                {calendarModal.staff.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0F172A', whiteSpace: 'nowrap' }}>
                    {calendarModal.staff.name}
                  </h3>
                  <span style={{ fontSize: '11px', background: '#EFF6FF', color: '#1D4ED8', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700, border: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>
                    {calendarModal.staff.role}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Site: {calendarModal.staff.project_name || 'Deployed Construction Site'} • {calendarModal.staff.phone || '+91 98260 11990'}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {isSuperAdmin ? (
              <button
                type="button"
                onClick={() => setHolidayModal({ ...holidayModal, isOpen: true })}
                className="btn-dubai-gold"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '9999px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                <Palmtree size={15} />
                <span>Declare Site Holiday</span>
              </button>
            ) : (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#F1F5F9', padding: '7px 14px', borderRadius: '9999px', fontSize: '12px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>
                <Lock size={14} />
                <span>Read-Only Staff View</span>
              </div>
            )}

            <button 
              type="button"
              onClick={() => {
                setCalendarModal(prev => ({ ...prev, isOpen: false }));
                setSelectedDayEdit(null);
              }}
              className="glass-pill"
              style={{
                padding: '9px 16px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#64748B',
                background: 'rgba(255, 255, 255, 0.7)',
                border: '1px solid #CBD5E1',
                borderRadius: '9999px',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Close Calendar
            </button>
          </div>
        </div>

        {/* SCROLLABLE BODY: LEGEND & MONTH BAR + 6 KPI CARDS + 7-COLUMN GRID */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Legend Row & Month-Year Navigator Bar (SCROLLS WITH THE REST OF THE PAGE) */}
          <div style={{ 
            background: 'rgba(255, 255, 255, 0.9)', 
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRadius: '14px', 
            padding: '12px 18px', 
            border: '1px solid rgba(226, 232, 240, 0.8)', 
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
          {/* Status Color Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '12px', fontWeight: 700 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '9999px', background: '#10B981' }} />
              <span style={{ color: '#065F46' }}>Paid Leave / Present (PL)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '9999px', background: '#F59E0B' }} />
              <span style={{ color: '#92400E' }}>Site Visit (Site)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '9999px', background: '#3B82F6' }} />
              <span style={{ color: '#1E40AF' }}>Half Day (HD)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '9999px', background: '#EF4444' }} />
              <span style={{ color: '#991B1B' }}>Unpaid Leave / Absent (UL)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '9999px', background: '#8B5CF6' }} />
              <span style={{ color: '#5B21B6' }}>Official Holiday (H)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '9999px', background: '#F97316' }} />
              <span style={{ color: '#9A3412' }}>Sunday Off</span>
            </div>
          </div>

          {/* Month & Year Selectors */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => handleCalendarMonthChange(-1)}
              className="glass-pill"
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <ChevronLeft size={16} />
              <span>Prev Month</span>
            </button>

            <select
              value={calendarModal.month}
              onChange={e => handleCalendarMonthSelect(Number(e.target.value), calendarModal.year)}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1.5px solid #2563EB',
                background: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#1D4ED8',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {monthNames.map((name, idx) => (
                <option key={name} value={idx + 1}>{name}</option>
              ))}
            </select>

            <select
              value={calendarModal.year}
              onChange={e => handleCalendarMonthSelect(calendarModal.month, Number(e.target.value))}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#334155',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
              <option value={2027}>2027</option>
            </select>

            <button
              type="button"
              onClick={() => handleCalendarMonthChange(1)}
              className="glass-pill"
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>Next Month</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* 6 KPI Cards Row */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '14px', 
          marginBottom: '20px' 
        }}>
          <div style={{ background: '#F0FDF4', padding: '14px 18px', borderRadius: '16px', border: '1px solid #BBF7D0' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#15803D', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
              Present (PL)
            </span>
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#166534' }}>
              {presentCount} Days
            </span>
          </div>

          <div style={{ background: '#FFFBEB', padding: '14px 18px', borderRadius: '16px', border: '1px solid #FDE68A' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
              On-Site Visits
            </span>
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#92400E' }}>
              {siteCount} Days
            </span>
          </div>

          <div style={{ background: '#EFF6FF', padding: '14px 18px', borderRadius: '16px', border: '1px solid #BFDBFE' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#1D4ED8', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
              Half Days (HD)
            </span>
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#1E40AF' }}>
              {halfDayCount} Days
            </span>
          </div>

          <div style={{ background: '#FEF2F2', padding: '14px 18px', borderRadius: '16px', border: '1px solid #FECACA' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#DC2626', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
              Unpaid Absent
            </span>
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#991B1B' }}>
              {absentCount} Days
            </span>
          </div>

          <div style={{ background: '#F5F3FF', padding: '14px 18px', borderRadius: '16px', border: '1px solid #DDD6FE' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#7C3AED', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '4px' }}>
              Official Holidays
            </span>
            <span style={{ fontSize: '20px', fontWeight: 900, color: '#5B21B6' }}>
              {holidayCount} Days
            </span>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#FFFFFF', padding: '14px 18px', borderRadius: '16px', boxShadow: '0 4px 16px rgba(37, 99, 235, 0.25)' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', opacity: 0.9, display: 'block', marginBottom: '4px' }}>
              Total Payable Days
            </span>
            <span style={{ fontSize: '20px', fontWeight: 900 }}>
              {totalPayableDays} / {daysInMonth} Days
            </span>
          </div>
        </div>

        {/* 7-Column Wide Full-Screen Calendar Grid */}
        <div className="dubai-card" style={{ 
          background: 'rgba(255, 255, 255, 0.9)', 
          backdropFilter: 'blur(20px)',
          borderRadius: '20px', 
          padding: '24px', 
          border: '1px solid rgba(255, 255, 255, 0.9)', 
          boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)' 
        }}>
          {/* Day of Week Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '10px' }}>
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, idx) => (
              <div 
                key={day} 
                style={{ 
                  textAlign: 'center', 
                  fontSize: '12px', 
                  fontWeight: 800, 
                  color: idx === 0 ? '#DC2626' : '#475569', 
                  padding: '8px 0',
                  background: idx === 0 ? 'rgba(254, 242, 242, 0.6)' : 'rgba(241, 245, 249, 0.6)',
                  borderRadius: '10px',
                  letterSpacing: '0.5px'
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Cells */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
            {calendarCells.map(cell => {
              if (cell.isBlank) {
                return (
                  <div 
                    key={cell.key} 
                    style={{ 
                      minHeight: '100px', 
                      background: 'rgba(248, 250, 252, 0.35)', 
                      borderRadius: '14px', 
                      border: '1px dashed rgba(226, 232, 240, 0.6)' 
                    }} 
                  />
                );
              }

              // Styles based on status
              let cardBg = '#FFFFFF';
              let borderColor = '#E2E8F0';
              let badgeBg = '#F1F5F9';
              let badgeColor = '#475569';
              let statusText = cell.status;

              if (cell.isSunday && cell.status === 'OFF') {
                cardBg = 'rgba(255, 247, 237, 0.7)';
                borderColor = '#FED7AA';
                badgeBg = '#FFEDD5';
                badgeColor = '#C2410C';
                statusText = 'Sunday Off';
              } else if (cell.status === 'HOLIDAY') {
                cardBg = 'rgba(245, 243, 255, 0.85)';
                borderColor = '#DDD6FE';
                badgeBg = '#EDE9FE';
                badgeColor = '#6D28D9';
                statusText = cell.remarks ? `🌺 ${cell.remarks}` : '🌺 Site Holiday';
              } else if (cell.status === 'PRESENT') {
                cardBg = '#FFFFFF';
                borderColor = '#BBF7D0';
                badgeBg = '#DCFCE7';
                badgeColor = '#15803D';
                statusText = '✓ Present (PL)';
              } else if (cell.status === 'ON_SITE_VISIT') {
                cardBg = '#FFFFFF';
                borderColor = '#FDE68A';
                badgeBg = '#FEF3C7';
                badgeColor = '#B45309';
                statusText = '🚗 Site Visit';
              } else if (cell.status === 'HALF_DAY') {
                cardBg = '#FFFFFF';
                borderColor = '#BFDBFE';
                badgeBg = '#DBEAFE';
                badgeColor = '#1D4ED8';
                statusText = '⏱️ Half Day';
              } else if (cell.status === 'ABSENT') {
                cardBg = 'rgba(254, 242, 242, 0.85)';
                borderColor = '#FECACA';
                badgeBg = '#FEE2E2';
                badgeColor = '#B91C1C';
                statusText = '✕ Absent (UL)';
              }

              return (
                <div
                  key={cell.key}
                  style={{
                    minHeight: '108px',
                    background: cardBg,
                    border: `1.5px solid ${borderColor}`,
                    borderRadius: '14px',
                    padding: '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                    position: 'relative'
                  }}
                >
                  {/* Cell Top: Day Number and Sunday/Holiday Icon */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ 
                      fontSize: '14px', 
                      fontWeight: 800, 
                      width: '26px',
                      height: '26px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: cell.isSunday ? '#FEE2E2' : '#F1F5F9',
                      color: cell.isSunday ? '#DC2626' : '#0F172A'
                    }}>
                      {cell.dayNum}
                    </span>

                    {cell.isSunday && (
                      <span title="Sunday Off" style={{ display: 'flex', alignItems: 'center', color: '#EA580C' }}>
                        <Sun size={15} />
                      </span>
                    )}
                    {cell.status === 'HOLIDAY' && (
                      <span title="Official Holiday" style={{ display: 'flex', alignItems: 'center', color: '#7C3AED' }}>
                        <Palmtree size={15} />
                      </span>
                    )}
                  </div>

                  {/* Cell Body: Status Pill */}
                  <div style={{ margin: '6px 0' }}>
                    <div style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      background: badgeBg,
                      color: badgeColor,
                      fontSize: '11px',
                      fontWeight: 700,
                      textAlign: 'center',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {statusText}
                    </div>
                  </div>

                  {/* Cell Footer: Telemetry Time Check-in */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: '#64748B' }}>
                    {cell.checkIn ? (
                      <>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Clock size={11} color="#94A3B8" />
                          <span>{cell.checkIn}</span>
                        </span>
                        <span style={{ fontWeight: 600 }}>{cell.duration}</span>
                      </>
                    ) : (
                      <span style={{ color: '#CBD5E1', fontSize: '10px' }}>Weekly Off</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </div>

        {/* Declare Holiday Modal Popup (Only when triggered by Super Admin) */}
        {holidayModal.isOpen && (
          <div 
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(8px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setHolidayModal({ ...holidayModal, isOpen: false })}
          >
            <div 
              className="dubai-card animate-fade-in"
              style={{
                background: '#FFFFFF',
                borderRadius: '20px',
                padding: '28px',
                width: '100%',
                maxWidth: '460px',
                boxShadow: '0 24px 60px rgba(0,0,0,0.25)'
              }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Palmtree size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0F172A' }}>Declare Site Holiday</h3>
                    <span style={{ fontSize: '11.5px', color: '#64748B' }}>Marks date as fully paid holiday for technical staff</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHolidayModal({ ...holidayModal, isOpen: false })}
                  style={{ width: '30px', height: '30px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#64748B', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleDeclareHoliday} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '12.5px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Holiday Date *</label>
                  <input
                    type="date"
                    required
                    value={holidayModal.date}
                    onChange={e => setHolidayModal({ ...holidayModal, date: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #2563EB', fontSize: '13px', fontWeight: 700 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Festival / Holiday Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Diwali Festival / Independence Day"
                    value={holidayModal.remarks}
                    onChange={e => setHolidayModal({ ...holidayModal, remarks: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }}
                  />
                </div>

                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600, color: '#1E293B' }}>
                    <input
                      type="checkbox"
                      checked={holidayModal.applyToAll}
                      onChange={e => setHolidayModal({ ...holidayModal, applyToAll: e.target.checked })}
                      style={{ width: '16px', height: '16px', accentColor: '#2563EB' }}
                    />
                    <span>Apply holiday to all active site managers <span className="amp">&</span> staff</span>
                  </label>
                  <span style={{ fontSize: '11px', color: '#64748B', display: 'block', marginTop: '4px', marginLeft: '24px' }}>
                    Saves to MySQL staff attendance without salary deduction.
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="submit"
                    className="btn-dubai-gold"
                    style={{ flex: 1, padding: '11px', borderRadius: '9999px', fontWeight: 800, fontSize: '13px', cursor: 'pointer' }}
                  >
                    Confirm <span className="amp">&</span> Declare Holiday
                  </button>
                  <button
                    type="button"
                    onClick={() => setHolidayModal({ ...holidayModal, isOpen: false })}
                    className="glass-pill"
                    style={{ padding: '10px 16px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#64748B', fontWeight: 700, cursor: 'pointer' }}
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
  }

  // =========================================================================
  // 4. MAIN DASHBOARD VIEW (REGISTER, PAYROLL & ROSTER)
  // =========================================================================
  const totalMonthlyLiability = staffList.reduce((acc, s) => acc + (parseFloat(s.monthly_salary) || 0), 0);
  const filteredStaff = staffList.filter(s => 
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.project_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
      {/* Floating Fixed Toast Feedback */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          background: toastType === 'error' ? '#EF4444' : '#10B981',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 700,
          fontSize: '13px',
          animation: 'fadeIn 0.2s ease-in-out'
        }}>
          {toastType === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="module-header-row" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '22px', 
        flexWrap: 'nowrap', 
        gap: '16px', 
        width: '100%' 
      }}>
        <div style={{ flex: '1 1 auto', minWidth: 0 }}>
          <h2 className="module-title">Site Managers <span className="amp">&</span> Staff Payroll</h2>
          <p className="module-subtitle">Monthly salaries, daily attendance muster, UTR payment disbursals <span className="amp">&</span> company liabilities</p>
        </div>
        <button 
          className="btn-dubai-gold" 
          onClick={() => setShowAddStaffModal(true)} 
          style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        >
          <Plus size={16} />
          <span>Add Manager / Engineer</span>
        </button>
      </div>

      {/* 4 Financial & Staff Telemetry KPI Cards */}
      <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Total Active Managers</span>
            <Users size={18} className="fin-icon gold" />
          </div>
          <div className="fin-amount">{staffList.length} Incharges</div>
          <div className="fin-trend neutral">
            <span>Skyline, Bhopal, Ujjain, Dewas</span>
          </div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">On-Duty Today</span>
            <CheckCircle2 size={18} className="fin-icon green" />
          </div>
          <div className="fin-amount">
            {attendanceRecords.filter(r => r.status === 'PRESENT' || r.status === 'ON_SITE_VISIT').length} / {staffList.length}
          </div>
          <div className="fin-trend up">
            <span>Active on Site</span>
          </div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Active Construction Sites</span>
            <Building2 size={18} className="fin-icon cyan" />
          </div>
          <div className="fin-amount">
            {projects.length > 0 ? projects.length : 8} Sites
          </div>
          <div className="fin-trend up">
            <span>All monitored under live CCTV</span>
          </div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Total Monthly CTC</span>
            <IndianRupee size={18} className="fin-icon gold" />
          </div>
          <div className="fin-amount">
            ₹{totalMonthlyLiability.toLocaleString('en-IN')}
          </div>
          <div className="fin-trend neutral">
            <span>Fixed staff salary liability</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveSubTab('ATTENDANCE')}
          className="glass-pill"
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeSubTab === 'ATTENDANCE' ? '1.5px solid #2563EB' : '1px solid #CBD5E1',
            background: activeSubTab === 'ATTENDANCE' ? '#EFF6FF' : '#FFFFFF',
            color: activeSubTab === 'ATTENDANCE' ? '#1D4ED8' : '#64748B',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'ATTENDANCE' ? '0 4px 12px rgba(37, 99, 235, 0.15)' : 'none'
          }}
        >
          <CalendarDays size={16} />
          <span>Daily Attendance Register</span>
        </button>

        <button
          onClick={() => setActiveSubTab('PAYROLL')}
          className="glass-pill"
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeSubTab === 'PAYROLL' ? '1.5px solid #2563EB' : '1px solid #CBD5E1',
            background: activeSubTab === 'PAYROLL' ? '#EFF6FF' : '#FFFFFF',
            color: activeSubTab === 'PAYROLL' ? '#1D4ED8' : '#64748B',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'PAYROLL' ? '0 4px 12px rgba(37, 99, 235, 0.15)' : 'none'
          }}
        >
          <CreditCard size={16} />
          <span>Monthly Salary <span className="amp">&</span> Payouts ({payrollList.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('STAFF_LIST')}
          className="glass-pill"
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeSubTab === 'STAFF_LIST' ? '1.5px solid #2563EB' : '1px solid #CBD5E1',
            background: activeSubTab === 'STAFF_LIST' ? '#EFF6FF' : '#FFFFFF',
            color: activeSubTab === 'STAFF_LIST' ? '#1D4ED8' : '#64748B',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'STAFF_LIST' ? '0 4px 12px rgba(37, 99, 235, 0.15)' : 'none'
          }}
        >
          <Users size={16} />
          <span>Managers Directory ({staffList.length})</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* SUB-TAB 1: DAILY ATTENDANCE REGISTER */}
      {/* =================================================================== */}
      {activeSubTab === 'ATTENDANCE' && (
        <div className="dubai-card" style={{ 
          background: 'rgba(255, 255, 255, 0.85)', 
          backdropFilter: 'blur(20px)',
          borderRadius: '20px', 
          padding: '24px', 
          border: '1px solid rgba(255, 255, 255, 0.9)', 
          boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)' 
        }}>
          {/* Top Controls: Date Picker & Search */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px 0', color: '#0F172A' }}>
                Daily Staff Muster: {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </h3>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                Tap on any manager's name to view their full-screen monthly attendance calendar
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FFFFFF', padding: '6px 14px', borderRadius: '12px', border: '1px solid #CBD5E1' }}>
                <Calendar size={16} color="#2563EB" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>Select Date:</span>
                <input 
                  type="date" 
                  value={selectedDate} 
                  onChange={e => setSelectedDate(e.target.value)}
                  style={{ border: 'none', outline: 'none', fontSize: '13px', fontWeight: 700, color: '#0F172A', cursor: 'pointer', background: 'transparent' }}
                />
              </div>

              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={() => setHolidayModal({ ...holidayModal, isOpen: true, date: selectedDate })}
                  className="glass-pill"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    color: '#6D28D9',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <Palmtree size={14} color="#8B5CF6" />
                  <span>Declare Holiday</span>
                </button>
              )}
            </div>
          </div>

          {/* Attendance Table */}
          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table className="dubai-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #E2E8F0', textAlign: 'left', color: '#64748B' }}>
                  <th style={{ padding: '12px 14px' }}>Manager / Engineer</th>
                  <th style={{ padding: '12px 14px' }}>Assigned Construction Site</th>
                  <th style={{ padding: '12px 14px' }}>Role</th>
                  <th style={{ padding: '12px 14px' }}>Status on Date</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Mark Attendance (Super Admin)</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map(stf => {
                  const record = attendanceRecords.find(r => r.staff_id === stf.id);
                  const currentStatus = record ? record.status : 'PENDING';

                  return (
                    <tr key={stf.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 14px' }}>
                        <div 
                          onClick={() => openStaffCalendar(stf, 2026, 11)}
                          style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
                          title="Click to view full-screen monthly attendance calendar"
                        >
                          <span style={{ fontWeight: 800, color: '#1D4ED8', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                            {stf.name}
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>
                            {(stf.phone || '98260 00000').replace(/^\+91\s*/, '')}
                          </span>
                        </div>
                      </td>

                      <td style={{ padding: '12px 14px', fontWeight: 600, color: '#334155' }}>
                        {stf.project_name || 'Skyline Commercial Hub'}
                      </td>

                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ fontSize: '11px', background: '#F1F5F9', color: '#475569', padding: '3px 8px', borderRadius: '9999px', fontWeight: 700 }}>
                          {stf.role}
                        </span>
                      </td>

                      <td style={{ padding: '12px 14px' }}>
                        {currentStatus === 'PRESENT' && (
                          <span style={{ background: '#DCFCE7', color: '#15803D', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700, fontSize: '11px' }}>
                            ✓ Present
                          </span>
                        )}
                        {currentStatus === 'ON_SITE_VISIT' && (
                          <span style={{ background: '#FEF3C7', color: '#B45309', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700, fontSize: '11px' }}>
                            🚗 Site Visit
                          </span>
                        )}
                        {currentStatus === 'HALF_DAY' && (
                          <span style={{ background: '#DBEAFE', color: '#1D4ED8', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700, fontSize: '11px' }}>
                            ⏱️ Half Day
                          </span>
                        )}
                        {currentStatus === 'ABSENT' && (
                          <span style={{ background: '#FEE2E2', color: '#B91C1C', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700, fontSize: '11px' }}>
                            ✕ Absent
                          </span>
                        )}
                        {currentStatus === 'HOLIDAY' && (
                          <span style={{ background: '#EDE9FE', color: '#6D28D9', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700, fontSize: '11px' }}>
                            🌺 Holiday
                          </span>
                        )}
                        {currentStatus === 'PENDING' && (
                          <span style={{ background: '#F1F5F9', color: '#94A3B8', padding: '4px 10px', borderRadius: '9999px', fontWeight: 700, fontSize: '11px' }}>
                            Not Marked
                          </span>
                        )}
                      </td>

                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        {isSuperAdmin ? (
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => handleMarkAttendance(stf.id, 'PRESENT')}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #BBF7D0', background: currentStatus === 'PRESENT' ? '#15803D' : '#F0FDF4', color: currentStatus === 'PRESENT' ? '#fff' : '#15803D', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkAttendance(stf.id, 'ON_SITE_VISIT')}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #FDE68A', background: currentStatus === 'ON_SITE_VISIT' ? '#B45309' : '#FFFBEB', color: currentStatus === 'ON_SITE_VISIT' ? '#fff' : '#B45309', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Site
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkAttendance(stf.id, 'HALF_DAY')}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #BFDBFE', background: currentStatus === 'HALF_DAY' ? '#1D4ED8' : '#EFF6FF', color: currentStatus === 'HALF_DAY' ? '#fff' : '#1D4ED8', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Half
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkAttendance(stf.id, 'ABSENT')}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #FECACA', background: currentStatus === 'ABSENT' ? '#B91C1C' : '#FEF2F2', color: currentStatus === 'ABSENT' ? '#fff' : '#B91C1C', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Absent
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#94A3B8' }}>Super Admin Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: MONTHLY SALARY & PAYOUTS REGISTER */}
      {/* =================================================================== */}
      {activeSubTab === 'PAYROLL' && (
        <div className="dubai-card" style={{ 
          background: 'rgba(255, 255, 255, 0.85)', 
          backdropFilter: 'blur(20px)',
          borderRadius: '20px', 
          padding: '24px', 
          border: '1px solid rgba(255, 255, 255, 0.9)', 
          boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px 0', color: '#0F172A' }}>
                Monthly Salary Disbursal Register
              </h3>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                Disburse salaries with Bank Transfer UTR verification without native browser popups
              </span>
            </div>
          </div>

          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table className="dubai-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #E2E8F0', textAlign: 'left', color: '#64748B' }}>
                  <th style={{ padding: '12px 14px' }}>Manager / Staff</th>
                  <th style={{ padding: '12px 14px' }}>Assigned Site</th>
                  <th style={{ padding: '12px 14px' }}>Month</th>
                  <th style={{ padding: '12px 14px' }}>Base Salary</th>
                  <th style={{ padding: '12px 14px' }}>Allowances</th>
                  <th style={{ padding: '12px 14px' }}>Net Payable</th>
                  <th style={{ padding: '12px 14px' }}>Bank <span className="amp">&</span> UTR</th>
                  <th style={{ padding: '12px 14px' }}>Status</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {payrollList.map(row => (
                  <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <strong style={{ color: '#0F172A', display: 'block' }}>{row.staff_name}</strong>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>{row.role}</span>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#334155' }}>
                      {row.project_name || 'Skyline Commercial Hub'}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: '#475569' }}>
                      {row.salary_month}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>
                      ₹{parseFloat(row.base_salary || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#16A34A', fontWeight: 600 }}>
                      +₹{parseFloat(row.site_allowance || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                      ₹{parseFloat(row.net_payable || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '11.5px' }}>
                      <span style={{ display: 'block', color: '#334155' }}>A/C: {row.bank_account_no || 'N/A'}</span>
                      <span style={{ color: row.transaction_ref ? '#1D4ED8' : '#94A3B8', fontWeight: 600 }}>
                        {row.transaction_ref || 'Pending Transfer'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      {row.payment_status === 'PAID' ? (
                        <span style={{ background: '#DCFCE7', color: '#15803D', padding: '3px 8px', borderRadius: '9999px', fontSize: '11px', fontWeight: 700 }}>
                          ✓ PAID
                        </span>
                      ) : (
                        <span style={{ background: '#FEF3C7', color: '#B45309', padding: '3px 8px', borderRadius: '9999px', fontSize: '11px', fontWeight: 700 }}>
                          ⏱ PENDING
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      {row.payment_status === 'PENDING' ? (
                        <button
                          type="button"
                          onClick={() => openThemedDisburseModal(row)}
                          className="btn-dubai-gold"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Disburse Now
                        </button>
                      ) : (
                        <span style={{ fontSize: '11.5px', color: '#10B981', fontWeight: 700 }}>
                          Disbursed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: MANAGERS & TECHNICAL STAFF DIRECTORY */}
      {/* =================================================================== */}
      {activeSubTab === 'STAFF_LIST' && (
        <div className="dubai-card" style={{ 
          background: 'rgba(255, 255, 255, 0.85)', 
          backdropFilter: 'blur(20px)',
          borderRadius: '20px', 
          padding: '24px', 
          border: '1px solid rgba(255, 255, 255, 0.9)', 
          boxShadow: '0 12px 36px rgba(15, 23, 42, 0.05)' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px 0', color: '#0F172A' }}>
                Site Technical Staff Roster
              </h3>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                All registered project managers, site engineers, supervisors and accounting incharges
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FFFFFF', padding: '8px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', width: '280px' }}>
              <Search size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Search staff, role or site..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ border: 'none', outline: 'none', fontSize: '12.5px', width: '100%', background: 'transparent' }}
              />
            </div>
          </div>

          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table className="dubai-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #E2E8F0', textAlign: 'left', color: '#64748B' }}>
                  <th style={{ padding: '12px 14px' }}>Manager / Incharge</th>
                  <th style={{ padding: '12px 14px' }}>Role Classification</th>
                  <th style={{ padding: '12px 14px' }}>Deployed Project Site</th>
                  <th style={{ padding: '12px 14px' }}>Monthly Fixed CTC</th>
                  <th style={{ padding: '12px 14px' }}>Bank Account</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map(stf => (
                  <tr key={stf.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div 
                        onClick={() => openStaffCalendar(stf, 2026, 11)}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' }}
                        title="Click to view full-screen monthly attendance calendar"
                      >
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '14px' }}>
                          {stf.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <strong style={{ color: '#1D4ED8', textDecoration: 'underline', textUnderlineOffset: '3px' }}>{stf.name}</strong>
                          <span style={{ fontSize: '11px', color: '#64748B', display: 'block' }}>{(stf.phone || '98260 00000').replace(/^\+91\s*/, '')}</span>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontSize: '11px', background: '#F1F5F9', color: '#475569', padding: '3px 8px', borderRadius: '9999px', fontWeight: 700 }}>
                        {stf.role}
                      </span>
                    </td>

                    <td style={{ padding: '12px 14px', color: '#334155', fontWeight: 600 }}>
                      {stf.project_name || 'Skyline Commercial Hub'}
                    </td>

                    <td style={{ padding: '12px 14px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{parseFloat(stf.monthly_salary || 0).toLocaleString('en-IN')}
                    </td>

                    <td style={{ padding: '12px 14px', fontSize: '11.5px', color: '#64748B' }}>
                      <div>A/C: {stf.bank_account_no || 'Pending'}</div>
                      <div>IFSC: {stf.ifsc_code || 'HDFC0001824'}</div>
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => openStaffCalendar(stf, 2026, 11)}
                          className="glass-pill"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            background: '#FFFFFF',
                            color: '#1D4ED8',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Calendar size={13} />
                          <span>Calendar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openProcessPayView(stf)}
                          className="btn-dubai-gold"
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <CreditCard size={13} />
                          <span>Process Slip</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* THEMED DISBURSEMENT UTR MODAL (Zero browser native prompt!) */}
      {/* =================================================================== */}
      {disburseModal.isOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(8px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setDisburseModal({ ...disburseModal, isOpen: false })}
        >
          <div 
            className="dubai-card animate-fade-in"
            style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              padding: '28px',
              width: '100%',
              maxWidth: '460px',
              boxShadow: '0 24px 60px rgba(0,0,0,0.25)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #10B981, #059669)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0F172A' }}>Confirm Bank Disbursal</h3>
                  <span style={{ fontSize: '11.5px', color: '#64748B' }}>SitePilot Themed Bank UTR Settlement</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDisburseModal({ ...disburseModal, isOpen: false })}
                style={{ width: '30px', height: '30px', borderRadius: '9999px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#64748B', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '14px', border: '1px solid #E2E8F0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Beneficiary:</span>
                <strong style={{ color: '#0F172A' }}>{disburseModal.staffName} ({disburseModal.role})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Bank A/C:</span>
                <strong style={{ color: '#0F172A' }}>{disburseModal.bankAccount || '441029381209'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: '#16A34A', fontWeight: 700 }}>Disbursal Net Amount:</span>
                <strong style={{ color: '#166534', fontSize: '16px', fontWeight: 900 }}>₹{disburseModal.netPayable.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <form onSubmit={handleConfirmDisburse} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '12.5px', color: '#334155', marginBottom: '6px' }}>
                  Bank Reference / UTR Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NEFT-948201 or IMPS-391829"
                  value={disburseModal.transactionRef}
                  onChange={e => setDisburseModal({ ...disburseModal, transactionRef: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #2563EB',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  type="submit"
                  className="btn-dubai-gold"
                  style={{ flex: 1, padding: '12px', borderRadius: '12px', fontWeight: 800, fontSize: '13px', cursor: 'pointer' }}
                >
                  Confirm <span className="amp">&</span> Mark Disbursed
                </button>
                <button
                  type="button"
                  onClick={() => setDisburseModal({ ...disburseModal, isOpen: false })}
                  className="glass-pill"
                  style={{ padding: '12px 18px', borderRadius: '12px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#64748B', fontWeight: 700, cursor: 'pointer' }}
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
}
