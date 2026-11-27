import React, { useEffect, useState } from 'react';
import { api, DEFAULT_LABOUR, DEFAULT_PROJECTS } from '../api/client';
import { 
  HiOutlineUserGroup as Users, 
  HiOutlineUserGroup as HardHat, 
  HiOutlineCurrencyRupee as IndianRupee, 
  HiOutlineCheckCircle as CheckCircle2, 
  HiOutlineClock as Clock, 
  HiOutlineExclamationCircle as AlertCircle, 
  HiPlus as Plus, 
  HiOutlineBuildingOffice2 as Building2,
  HiOutlineCalendarDays as Calendar,
  HiOutlineFunnel as Filter,
  HiArrowLeft as ArrowLeft,
  HiOutlineShieldCheck as ShieldCheck,
  HiOutlineUserPlus as UserCheck,
  HiChevronLeft as ChevronLeft,
  HiChevronRight as ChevronRight,
  HiOutlinePencilSquare as EditIcon,
  HiOutlineTrash as TrashIcon,
  HiOutlinePhone as PhoneIcon,
  HiOutlineIdentification as AadhaarIcon,
  HiOutlineMapPin as MapPinIcon,
  HiOutlineXMark as CloseIcon
} from 'react-icons/hi2';
import RupeeIcon from './common/RupeeIcon';

export default function LabourView() {
  const [activeSubTab, setActiveSubTab] = useState('workers'); // 'workers' (Individual Muster) or 'gangs' (Gang Register & Muster)
  const [labour, setLabour] = useState(DEFAULT_LABOUR);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editWorker, setEditWorker] = useState(null); // When worker is selected for editing
  const [selectedProjectFilter, setSelectedProjectFilter] = useState('');

  // Gang Register State (Group B Point 4)
  const [gangsData, setGangsData] = useState({ gangs: [], stats: {}, todayMuster: [] });
  const [showGangModal, setShowGangModal] = useState(false);
  const [showMusterModal, setShowMusterModal] = useState(false);
  const [selectedGangForMuster, setSelectedGangForMuster] = useState(null);

  const [gangForm, setGangForm] = useState({
    project_id: '1',
    gang_name: '',
    contractor_agency: 'Om Construction & Shuttering',
    lead_mukadam_name: '',
    lead_mukadam_phone: '',
    trade_specialization: 'Civil & RCC',
    total_workers_strength: '15',
    masons_count: '3',
    helpers_count: '9',
    bar_benders_count: '2',
    carpenters_count: '1',
    default_wage_rate: '700'
  });

  const [musterForm, setMusterForm] = useState({
    muster_date: new Date().toISOString().split('T')[0],
    shift_timing: 'DAY_SHIFT',
    present_count: '',
    absent_count: '0',
    half_day_count: '0',
    overtime_hours: '0',
    work_zone: '',
    supervisor_incharge: 'Er. Rajesh Verma',
    remarks: ''
  });

  // Add Worker Form State
  const [formData, setFormData] = useState({
    project_id: '1',
    worker_name: '',
    category: 'MASON',
    contractor_agency: '',
    daily_wage: '850',
    phone: '',
    aadhaar_no: '',
    address: '',
    attendance_status: 'PRESENT',
    work_date: new Date().toISOString().split('T')[0],
    payment_status: 'PENDING'
  });

  const [disbursing, setDisbursing] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [deleteConfirmModal, setDeleteConfirmModal] = useState({
    isOpen: false,
    workerId: null,
    workerName: ''
  });

  const showFeedback = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Reset any old stored arrears to ensure fresh, clean database-driven wages
  useEffect(() => {
    try {
      localStorage.removeItem('sitepilot_worker_arrears');
      localStorage.removeItem('sitepilot_weekly_paid_days');
      localStorage.removeItem('sitepilot_weekly_muster');
    } catch (e) {}
  }, []);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.getLabour(selectedProjectFilter),
      api.getProjects(),
      api.getLabourGangs(selectedProjectFilter)
    ])
      .then(([labourRes, projRes, gangsRes]) => {
        setLabour(labourRes);
        setProjects(projRes);
        if (gangsRes) setGangsData(gangsRes);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const loadGangs = () => {
    api.getLabourGangs(selectedProjectFilter)
      .then(res => { if (res) setGangsData(res); })
      .catch(console.error);
  };

  const handleCreateGang = (e) => {
    e.preventDefault();
    api.createLabourGang(gangForm).then(() => {
      setShowGangModal(false);
      showFeedback(`Gang "${gangForm.gang_name}" registered successfully!`);
      loadGangs();
      setGangForm({
        project_id: projects[0]?.id || '1',
        gang_name: '',
        contractor_agency: 'Om Construction & Shuttering',
        lead_mukadam_name: '',
        lead_mukadam_phone: '',
        trade_specialization: 'Civil & RCC',
        total_workers_strength: '15',
        masons_count: '3',
        helpers_count: '9',
        bar_benders_count: '2',
        carpenters_count: '1',
        default_wage_rate: '700'
      });
    });
  };

  const handleRecordGangMuster = (e) => {
    e.preventDefault();
    if (!selectedGangForMuster) return;
    api.recordGangDailyMuster({
      ...musterForm,
      gang_id: selectedGangForMuster.id,
      project_id: selectedGangForMuster.project_id
    }).then(() => {
      setShowMusterModal(false);
      setSelectedGangForMuster(null);
      showFeedback(`Daily muster for "${selectedGangForMuster.gang_name}" recorded successfully!`);
      loadGangs();
      setMusterForm({
        muster_date: new Date().toISOString().split('T')[0],
        shift_timing: 'DAY_SHIFT',
        present_count: '',
        absent_count: '0',
        half_day_count: '0',
        overtime_hours: '0',
        work_zone: '',
        supervisor_incharge: 'Er. Rajesh Verma',
        remarks: ''
      });
    });
  };

  const handleDisburseMuster = (musterId) => {
    api.disburseGangMuster(musterId).then(() => {
      showFeedback('Gang daily wages disbursed & synced to accounting expense ledger!');
      loadGangs();
    });
  };

  const handleDeleteGang = (gangId, gangName) => {
    if (window.confirm(`Are you sure you want to delete gang "${gangName}"?`)) {
      api.deleteLabourGang(gangId).then(() => {
        showFeedback(`Gang "${gangName}" removed.`);
        loadGangs();
      });
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProjectFilter]);

  // Handle Add Worker Submit
  const handleAddWorkerSubmit = (e) => {
    e.preventDefault();
    api.createLabour({
      ...formData,
      daily_wage: parseFloat(formData.daily_wage) || 600
    }).then(() => {
      setShowModal(false);
      showFeedback(`Worker ${formData.worker_name} added to roster and saved to database!`);
      loadData();
      setFormData({
        project_id: projects[0]?.id || '1',
        worker_name: '',
        category: 'MASON',
        contractor_agency: '',
        daily_wage: '850',
        phone: '',
        aadhaar_no: '',
        address: '',
        attendance_status: 'PRESENT',
        work_date: new Date().toISOString().split('T')[0],
        payment_status: 'PENDING'
      });
    });
  };

  // Weekly attendance storage mapped by week offset: { [offset]: { [workerId]: { mon, tue, ... } } }
  const [weeklyAttendanceByOffset, setWeeklyAttendanceByOffset] = useState({});

  // Active week offset: 0 is Current Week, -1 is Previous Week, -2 is 2 Weeks Ago, +1 is Next Week
  const [weekOffset, setWeekOffset] = useState(0);

  const getWeekInfo = (offset) => {
    const base = new Date();
    const day = base.getDay();
    const diffToMon = base.getDate() - day + (day === 0 ? -6 : 1);

    const mon = new Date(base.getFullYear(), base.getMonth(), diffToMon + offset * 7);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);

    const f = (d) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const label = `${f(mon)} – ${f(sun)}`;

    let statusText = 'Current Week';
    if (offset === -1) statusText = '1 Week Ago';
    else if (offset < -1) statusText = `${Math.abs(offset)} Weeks Ago`;
    else if (offset === 1) statusText = 'Next Week';
    else if (offset > 1) statusText = `+${offset} Weeks`;

    return { label, statusText, isCurrent: offset === 0, isPast: offset < 0, isFuture: offset > 0 };
  };

  const currentWeekInfo = getWeekInfo(weekOffset);

  const handlePrevWeek = () => {
    const nextOffset = weekOffset - 1;
    setWeekOffset(nextOffset);
    showFeedback(`Switched to previous week (${getWeekInfo(nextOffset).label})`);
  };

  const handleNextWeek = () => {
    const nextOffset = weekOffset + 1;
    setWeekOffset(nextOffset);
    showFeedback(`Switched to next week (${getWeekInfo(nextOffset).label})`);
  };

  const handleResetToCurrentWeek = () => {
    setWeekOffset(0);
    showFeedback('Returned to Current Active Week.');
  };

  const WEEKDAYS = [
    { key: 'mon', label: 'Mon', dayName: 'Monday' },
    { key: 'tue', label: 'Tue', dayName: 'Tuesday' },
    { key: 'wed', label: 'Wed', dayName: 'Wednesday' },
    { key: 'thu', label: 'Thu', dayName: 'Thursday' },
    { key: 'fri', label: 'Fri', dayName: 'Friday' },
    { key: 'sat', label: 'Sat', dayName: 'Saturday' },
    { key: 'sun', label: 'Sun', dayName: 'Sunday' },
  ];

  // Get attendance for a worker in the currently active week
  const getWorkerWeek = (workerId) => {
    // 1. Session in-memory edits for this specific week
    if (weeklyAttendanceByOffset[weekOffset]?.[workerId]) {
      return weeklyAttendanceByOffset[weekOffset][workerId];
    }

    // 2. Future week (Next Week): workers have NOT worked yet!
    // Start clean with all Absent ('A') so Days Worked = 0 and Salary = 0
    if (weekOffset > 0) {
      return {
        mon: 'A',
        tue: 'A',
        wed: 'A',
        thu: 'A',
        fri: 'A',
        sat: 'A',
        sun: 'A'
      };
    }

    // 3. Past week: show completed 6-day attendance
    if (weekOffset < 0) {
      return {
        mon: 'P',
        tue: 'P',
        wed: 'P',
        thu: 'P',
        fri: 'P',
        sat: 'P',
        sun: 'A'
      };
    }

    // 4. Current week: Read directly from MySQL Database record!
    const worker = labour.find(w => String(w.id) === String(workerId));
    if (worker?.weekly_attendance) {
      try {
        const parsed = typeof worker.weekly_attendance === 'string'
          ? JSON.parse(worker.weekly_attendance)
          : worker.weekly_attendance;
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }

    return {
      mon: 'P',
      tue: 'P',
      wed: 'P',
      thu: 'P',
      fri: 'P',
      sat: 'P',
      sun: 'A'
    };
  };

  // Attended days count in the active week (P = 1.0, H = 0.5, A = 0.0)
  const getWorkerDaysCount = (workerId) => {
    const week = getWorkerWeek(workerId);
    let total = 0;
    WEEKDAYS.forEach(d => {
      const v = week[d.key] || 'A';
      if (v === 'P') total += 1.0;
      else if (v === 'H') total += 0.5;
    });
    return total;
  };

  // Clean days format: 1 Day, 2 Days, 2.5 Days, 6 Days, 7 Days, 0 Days
  const formatDaysWorked = (days) => {
    if (!days || days === 0) return '0 Days';
    const rounded = Math.round(days * 10) / 10;
    const isWhole = rounded % 1 === 0;
    const num = isWhole ? rounded.toFixed(0) : rounded.toFixed(1);
    return `${num} ${num === '1' ? 'Day' : 'Days'}`;
  };

  // Weekly wage strictly based on actual attendance marked for this week!
  const getTotalWeeklyWage = (worker) => {
    const days = getWorkerDaysCount(worker.id);
    const rate = Number(worker.daily_wage) || 0;
    return Math.round(days * rate);
  };

  // Cycle day attendance: P -> H -> A -> P. Also persists straight to MySQL DB!
  const handleCycleDayAttendance = async (workerId, dayKey, isWorkerPaid) => {
    if (isWorkerPaid) {
      showFeedback('Attendance is locked because week wage has already been settled and PAID.');
      return;
    }
    const currentWeek = getWorkerWeek(workerId);
    const currentVal = currentWeek[dayKey] || 'A';
    const nextVal = currentVal === 'P' ? 'H' : currentVal === 'H' ? 'A' : 'P';
    const updatedWeek = { ...currentWeek, [dayKey]: nextVal };

    // Update state for current week offset
    setWeeklyAttendanceByOffset(prev => ({
      ...prev,
      [weekOffset]: {
        ...(prev[weekOffset] || {}),
        [workerId]: updatedWeek
      }
    }));

    // If current week, save straight into MySQL database!
    if (weekOffset === 0) {
      try {
        await api.updateLabour(workerId, { weekly_attendance: updatedWeek });
      } catch (e) {
        console.error('Failed to persist attendance update to DB', e);
      }
    }

    showFeedback(`${dayKey.toUpperCase()}: ${nextVal === 'P' ? 'Present (1.0 Day)' : nextVal === 'H' ? 'Half Day (0.5 Day)' : 'Absent (0.0 Day)'}`);
  };

  // Open Edit Worker Modal -> Full Page View
  const handleOpenEditModal = (worker) => {
    const currentWeek = getWorkerWeek(worker.id);
    setEditWorker({
      id: worker.id,
      worker_name: worker.worker_name || '',
      category: worker.category || 'MASON',
      project_id: String(worker.project_id || '1'),
      contractor_agency: worker.contractor_agency || '',
      daily_wage: String(worker.daily_wage || '850'),
      phone: worker.phone || '',
      aadhaar_no: worker.aadhaar_no || '',
      address: worker.address || '',
      payment_status: worker.payment_status || 'PENDING',
      attendance: { ...currentWeek }
    });
  };

  // Cycle day attendance in Edit View
  const handleEditModalCycleDay = (dayKey) => {
    if (!editWorker) return;
    const currentVal = editWorker.attendance[dayKey] || 'A';
    const nextVal = currentVal === 'P' ? 'H' : currentVal === 'H' ? 'A' : 'P';
    setEditWorker({
      ...editWorker,
      attendance: {
        ...editWorker.attendance,
        [dayKey]: nextVal
      }
    });
  };

  // Save Edit Worker Changes straight to MySQL Database!
  const handleSaveEditWorker = async (e) => {
    e.preventDefault();
    if (!editWorker) return;

    try {
      await api.updateLabour(editWorker.id, {
        worker_name: editWorker.worker_name,
        category: editWorker.category,
        project_id: editWorker.project_id,
        contractor_agency: editWorker.contractor_agency,
        daily_wage: parseFloat(editWorker.daily_wage) || 600,
        phone: editWorker.phone,
        aadhaar_no: editWorker.aadhaar_no,
        address: editWorker.address,
        payment_status: editWorker.payment_status,
        weekly_attendance: editWorker.attendance
      });

      // Update state for active week
      setWeeklyAttendanceByOffset(prev => ({
        ...prev,
        [weekOffset]: {
          ...(prev[weekOffset] || {}),
          [editWorker.id]: editWorker.attendance
        }
      }));

      showFeedback(`Worker ${editWorker.worker_name} details and attendance saved to database!`);
      setEditWorker(null);
      loadData();
    } catch (err) {
      console.error(err);
      showFeedback('Failed to update worker in database.');
    }
  };

  // Delete Worker from MySQL Database (via Themed Liquid Glass Modal)
  const handleDeleteWorker = (workerId, workerName) => {
    setDeleteConfirmModal({
      isOpen: true,
      workerId,
      workerName
    });
  };

  const executeDeleteWorker = async () => {
    if (!deleteConfirmModal.workerId) return;
    try {
      await api.deleteLabour(deleteConfirmModal.workerId);
      showFeedback(`Worker "${deleteConfirmModal.workerName}" removed from database.`);
      setDeleteConfirmModal({ isOpen: false, workerId: null, workerName: '' });
      loadData();
    } catch (err) {
      console.error(err);
      showFeedback('Failed to delete worker.');
    }
  };

  // Settle weekly payment for a worker (locks as PAID in MySQL Database)
  const handleDisburseWeeklyPayment = async (worker) => {
    const totalWage = getTotalWeeklyWage(worker);
    const totalDays = getWorkerDaysCount(worker.id);

    try {
      await api.updateLabourPayment(worker.id, 'PAID');
      showFeedback(`Disbursed ₹${totalWage.toLocaleString('en-IN')} for ${formatDaysWorked(totalDays)} to ${worker.worker_name}! Status locked as PAID in database.`);
      loadData();
    } catch (e) {
      showFeedback('Failed to disburse payment.');
    }
  };

  // Batch Disburse: settles all pending workers in MySQL Database
  const handleBatchDisburse = async () => {
    const pendingWorkers = labour.filter(w => w.payment_status !== 'PAID');
    if (pendingWorkers.length === 0) return;
    setDisbursing(true);
    try {
      await Promise.all(pendingWorkers.map(w => api.updateLabourPayment(w.id, 'PAID')));
      showFeedback(`Successfully disbursed weekly wages for ${pendingWorkers.length} workers! Status locked as PAID in database.`);
      loadData();
    } catch (err) {
      console.error(err);
      showFeedback('Error processing batch disbursement');
    } finally {
      setDisbursing(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>Loading workforce and site attendance telemetry from database...</div>;
  }

  // Attendance & Wage calculations for the selected week
  const totalWagePool = labour.reduce((acc, l) => acc + getTotalWeeklyWage(l), 0);
  const pendingWeeklyPayouts = labour
    .filter(l => (weekOffset < 0 ? false : l.payment_status !== 'PAID'))
    .reduce((acc, l) => acc + getTotalWeeklyWage(l), 0);
  const uniqueContractors = [...new Set(labour.map(l => l.contractor_agency).filter(Boolean))].length;

  const trades = [
    { id: 'MASON', label: 'Mason (Rajmistri)', color: '#3B82F6' },
    { id: 'BAR_BENDER', label: 'Bar Bender (Sariya)', color: '#F59E0B' },
    { id: 'CARPENTER', label: 'Carpenter (Shuttering)', color: '#8B5CF6' },
    { id: 'ELECTRICIAN', label: 'Electrician', color: '#06B6D4' },
    { id: 'PLUMBER', label: 'Plumber', color: '#10B981' },
    { id: 'GENERAL_LABOUR', label: 'General Labour (Beldar)', color: '#64748B' },
  ];

  const selectedTradeObj = trades.find(t => t.id === formData.category) || trades[0];
  const selectedProjObj = projects.find(p => String(p.id) === String(formData.project_id)) || projects[0];

  // =========================================================================
  // VIEW MODAL: REGISTER NEW LABOUR GANG (DEDICATED FULL-SCREEN VIEW)
  // =========================================================================
  if (showGangModal) {
    const gangProjObj = projects.find(p => String(p.id) === String(gangForm.project_id)) || projects[0];
    const totalCalc = (Number(gangForm.masons_count) || 0) + 
                      (Number(gangForm.helpers_count) || 0) + 
                      (Number(gangForm.bar_benders_count) || 0) + 
                      (Number(gangForm.carpenters_count) || 0);

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '14px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.6)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowGangModal(false)}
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
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Workforce</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Register Contractor Labour Gang
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Organize subcontractor work teams under Lead Mukadam with trade headcounts and standard wage rates
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowGangModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {/* 2-Column Full Form */}
        <form onSubmit={handleCreateGang} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. GANG IDENTITY & LEAD MUKADAM
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  LABOUR GANG NAME *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Om Shuttering & Scaffolding Gang"
                  value={gangForm.gang_name} 
                  onChange={e => setGangForm({ ...gangForm, gang_name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  TRADE SPECIALIZATION
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Shuttering & Formwork"
                  value={gangForm.trade_specialization} 
                  onChange={e => setGangForm({ ...gangForm, trade_specialization: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CONTRACTOR / AGENCY FIRM *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Om Construction & Shuttering"
                  value={gangForm.contractor_agency} 
                  onChange={e => setGangForm({ ...gangForm, contractor_agency: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DEPLOYED SITE *
                </label>
                <select 
                  value={gangForm.project_id} 
                  onChange={e => setGangForm({ ...gangForm, project_id: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.project_name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  LEAD MUKADAM NAME *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Mukadam Babulal"
                  value={gangForm.lead_mukadam_name} 
                  onChange={e => setGangForm({ ...gangForm, lead_mukadam_name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MUKADAM PHONE NUMBER
                </label>
                <input 
                  type="text" 
                  placeholder="+91 98260 11223"
                  value={gangForm.lead_mukadam_phone} 
                  onChange={e => setGangForm({ ...gangForm, lead_mukadam_phone: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px', marginTop: '6px' }}>
              2. TRADE STRENGTH & STANDARD WAGE
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Masons</label>
                <input 
                  type="number" 
                  value={gangForm.masons_count} 
                  onChange={e => setGangForm({ ...gangForm, masons_count: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 700, textAlign: 'center' }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Helpers</label>
                <input 
                  type="number" 
                  value={gangForm.helpers_count} 
                  onChange={e => setGangForm({ ...gangForm, helpers_count: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 700, textAlign: 'center' }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Bar Benders</label>
                <input 
                  type="number" 
                  value={gangForm.bar_benders_count} 
                  onChange={e => setGangForm({ ...gangForm, bar_benders_count: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 700, textAlign: 'center' }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>Carpenters</label>
                <input 
                  type="number" 
                  value={gangForm.carpenters_count} 
                  onChange={e => setGangForm({ ...gangForm, carpenters_count: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12.5px', fontWeight: 700, textAlign: 'center' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                AVERAGE DAILY WAGE RATE (₹ / WORKER / DAY) *
              </label>
              <input 
                type="number" 
                required 
                placeholder="700"
                value={gangForm.default_wage_rate} 
                onChange={e => setGangForm({ ...gangForm, default_wage_rate: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  fontSize: '14px',
                  fontWeight: 800,
                  color: '#0F172A'
                }}
              />
            </div>
          </div>

          {/* Right Column: Live Gang Preview */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.75))'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Gang Roster Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#2563EB', background: 'rgba(255, 255, 255, 0.9)' }}>
                  ACTIVE GANG
                </span>
              </div>

              <div style={{ padding: '16px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Total Team Strength</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  {totalCalc} Headcount
                </div>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '4px' }}>
                  ● Standard daily gang wage: ₹{(totalCalc * (Number(gangForm.default_wage_rate) || 0)).toLocaleString('en-IN')}/day
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Gang Name:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{gangForm.gang_name || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Contractor Agency:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{gangForm.contractor_agency || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Lead Mukadam:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{gangForm.lead_mukadam_name || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Deployed Site:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{gangProjObj?.project_name || 'Site'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Daily site gang muster tracking with 1-click wage payout sync</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
              <button 
                type="submit" 
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#0F172A',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <CheckCircle2 size={16} />
                <span>Register Gang & Save to MySQL</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowGangModal(false)}
                className="glass-pill"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                  background: 'rgba(255, 255, 255, 0.6)',
                  color: '#475569',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                Cancel & Return
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // VIEW MODAL: RECORD DAILY GANG MUSTER (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showMusterModal && selectedGangForMuster) {
    const presentVal = Number(musterForm.present_count || selectedGangForMuster.total_workers_strength);
    const wageRate = Number(selectedGangForMuster.default_wage_rate) || 650;
    const halfVal = Number(musterForm.half_day_count) || 0;
    const otVal = Number(musterForm.overtime_hours) || 0;
    const calcWage = Math.round((presentVal * wageRate) + (halfVal * wageRate * 0.5) + (otVal * (wageRate / 8)));

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '14px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.6)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => { setShowMusterModal(false); setSelectedGangForMuster(null); }}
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
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Gang Register</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record Daily Gang Attendance Muster
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Gang: <b>{selectedGangForMuster.gang_name}</b> ({selectedGangForMuster.lead_mukadam_name}) • Total Roster: {selectedGangForMuster.total_workers_strength} Workers
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => { setShowMusterModal(false); setSelectedGangForMuster(null); }}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {/* 2-Column Equal Height Layout */}
        <form onSubmit={handleRecordGangMuster} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. MUSTER DATE & HEADCOUNT VERIFICATION
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MUSTER DATE *
                </label>
                <input 
                  type="date"
                  value={musterForm.muster_date}
                  onChange={e => setMusterForm({ ...musterForm, muster_date: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  SHIFT SCHEDULE
                </label>
                <select 
                  value={musterForm.shift_timing}
                  onChange={e => setMusterForm({ ...musterForm, shift_timing: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                >
                  <option value="DAY_SHIFT">Day Shift (8:00 AM - 6:00 PM)</option>
                  <option value="NIGHT_SHIFT">Night Concreting Shift (8:00 PM - 5:00 AM)</option>
                  <option value="OVERTIME">Extended Overtime</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A' }}>PRESENT WORKERS *</label>
                <input 
                  type="number"
                  placeholder={String(selectedGangForMuster.total_workers_strength)}
                  value={musterForm.present_count}
                  onChange={e => setMusterForm({ ...musterForm, present_count: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1.5px solid #16A34A', fontSize: '14px', fontWeight: 800, textAlign: 'center', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#E11D48' }}>ABSENT WORKERS</label>
                <input 
                  type="number"
                  value={musterForm.absent_count}
                  onChange={e => setMusterForm({ ...musterForm, absent_count: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '14px', fontWeight: 700, textAlign: 'center', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#D97706' }}>OVERTIME HOURS</label>
                <input 
                  type="number"
                  step="0.5"
                  value={musterForm.overtime_hours}
                  onChange={e => setMusterForm({ ...musterForm, overtime_hours: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '14px', fontWeight: 700, textAlign: 'center', color: '#0F172A' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  WORK ZONE / LOCATION
                </label>
                <input 
                  type="text"
                  placeholder="e.g. Tower B - 5th Floor Slab Beam Tying"
                  value={musterForm.work_zone}
                  onChange={e => setMusterForm({ ...musterForm, work_zone: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  SITE SUPERVISOR INCHARGE
                </label>
                <input 
                  type="text"
                  value={musterForm.supervisor_incharge}
                  onChange={e => setMusterForm({ ...musterForm, supervisor_incharge: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                DAILY OBSERVATION / PROGRESS REMARKS
              </label>
              <textarea 
                rows="2"
                placeholder="Details of progress achieved today, shuttering area completed in sqm..."
                value={musterForm.remarks}
                onChange={e => setMusterForm({ ...musterForm, remarks: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A', resize: 'none' }}
              />
            </div>
          </div>

          {/* Right Column: Live Wage Calculation */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.75))'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Gang Daily Wage Sheet
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#16A34A', background: 'rgba(255, 255, 255, 0.9)' }}>
                  DAILY MUSTER
                </span>
              </div>

              <div style={{ padding: '16px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Total Day Gang Wage Payable</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{calcWage.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '4px' }}>
                  ● {presentVal} Workers Present @ ₹{wageRate}/day
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Gang Name:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedGangForMuster.gang_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Lead Mukadam:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedGangForMuster.lead_mukadam_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Muster Date:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{musterForm.muster_date}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Shift:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{musterForm.shift_timing}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Attendance certified on-site by field project supervisor</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
              <button 
                type="submit" 
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#0F172A',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <CheckCircle2 size={16} />
                <span>Submit & Lock Daily Gang Muster</span>
              </button>

              <button 
                type="button" 
                onClick={() => { setShowMusterModal(false); setSelectedGangForMuster(null); }}
                className="glass-pill"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.8)',
                  background: 'rgba(255, 255, 255, 0.6)',
                  color: '#475569',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                Cancel & Return
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }
  if (editWorker) {
    const editTradeObj = trades.find(t => t.id === editWorker.category) || trades[0];
    const editProjObj = projects.find(p => String(p.id) === String(editWorker.project_id)) || projects[0];
    const editWageNum = parseFloat(editWorker.daily_wage) || 0;

    let modalDaysCount = 0;
    WEEKDAYS.forEach(d => {
      const v = editWorker.attendance[d.key] || 'A';
      if (v === 'P') modalDaysCount += 1.0;
      else if (v === 'H') modalDaysCount += 0.5;
    });
    const modalWageTotal = Math.round(modalDaysCount * editWageNum);

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        {/* Full-View Top Navigation Bar */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '14px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.6)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setEditWorker(null)}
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
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Workforce</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Edit Worker Profile <span className="amp">&</span> Weekly Attendance
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Update salary rate, site allocation, contact details, and correct mistaken daily attendance (Mon – Sun)
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setEditWorker(null)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {/* 2-Column Full Screen Form: BOTH BOXES ARE EQUAL IN HEIGHT (alignItems: stretch) */}
        <form onSubmit={handleSaveEditWorker} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch',
          marginTop: '20px'
        }}>
          {/* Left Column Box: Form Inputs */}
          <div className="glass-card" style={{ 
            padding: '26px 28px', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '16px',
            borderRadius: '24px',
            height: '100%'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Row 1: Worker Name & Trade Classification */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    WORKER FULL NAME *
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={editWorker.worker_name} 
                    onChange={e => setEditWorker({ ...editWorker, worker_name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    TRADE CLASSIFICATION *
                  </label>
                  <select 
                    value={editWorker.category} 
                    onChange={e => setEditWorker({ ...editWorker, category: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    {trades.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Deployed Site & Daily Salary */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#2563EB', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Building2 size={13} color="#2563EB" />
                    <span>DEPLOYED SITE (1 OF 8 SITES) *</span>
                  </label>
                  <select 
                    value={editWorker.project_id} 
                    onChange={e => setEditWorker({ ...editWorker, project_id: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #2563EB',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.project_name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    DAILY WAGE / SALARY (₹ INR) *
                  </label>
                  <input 
                    type="number" 
                    required 
                    value={editWorker.daily_wage} 
                    onChange={e => setEditWorker({ ...editWorker, daily_wage: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '14px',
                      fontWeight: 800,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Row 3: Contractor Agency & Mobile Phone Number */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    CONTRACTOR / LABOUR AGENCY
                  </label>
                  <input 
                    type="text" 
                    placeholder="Devendra Labour Supply"
                    value={editWorker.contractor_agency} 
                    onChange={e => setEditWorker({ ...editWorker, contractor_agency: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <PhoneIcon size={12} color="#2563EB" />
                    <span>MOBILE PHONE NUMBER</span>
                  </label>
                  <input 
                    type="tel" 
                    placeholder="e.g. 98260 12345"
                    value={editWorker.phone} 
                    onChange={e => setEditWorker({ ...editWorker, phone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Row 4: Aadhaar & Complete Address */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AadhaarIcon size={13} color="#059669" />
                    <span>AADHAAR CARD NUMBER</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. 4589 1234 5678"
                    value={editWorker.aadhaar_no} 
                    onChange={e => setEditWorker({ ...editWorker, aadhaar_no: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPinIcon size={12} color="#E11D48" />
                    <span>COMPLETE RESIDENTIAL ADDRESS</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Gram Palda, Nemawar Road, Indore"
                    value={editWorker.address} 
                    onChange={e => setEditWorker({ ...editWorker, address: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Row 5: 7-Day Attendance Correction Matrix */}
            <div style={{
              background: 'rgba(241, 245, 249, 0.75)',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '16px 18px',
              marginTop: 'auto'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div>
                  <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A', display: 'block' }}>
                    7-Day Week Attendance Muster (Mon – Sun)
                  </span>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>
                    Click any day button to correct mistaken attendance entries:
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#2563EB', background: '#DBEAFE', padding: '3px 10px', borderRadius: '9999px' }}>
                    {formatDaysWorked(modalDaysCount)} · ₹{modalWageTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                {WEEKDAYS.map(d => {
                  const status = editWorker.attendance[d.key] || 'A';
                  const isPresent = status === 'P';
                  const isHalf = status === 'H';

                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => handleEditModalCycleDay(d.key)}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px 2px',
                        borderRadius: '10px',
                        border: isPresent 
                          ? '1.5px solid #10B981' 
                          : isHalf 
                            ? '1.5px solid #F59E0B' 
                            : '1.5px solid #CBD5E1',
                        background: isPresent 
                          ? 'rgba(16, 185, 129, 0.12)' 
                          : isHalf 
                            ? 'rgba(245, 158, 11, 0.12)' 
                            : 'rgba(255, 255, 255, 0.9)',
                        color: isPresent ? '#059669' : isHalf ? '#D97706' : '#94A3B8',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span style={{ fontSize: '9.5px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                        {d.label}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 900, marginTop: '2px' }}>
                        {status}
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 600, marginTop: '1px' }}>
                        {isPresent ? '1.0d' : isHalf ? '0.5d' : '0.0d'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column Box: Live Profile Card & Actions (EQUAL HEIGHT TO LEFT BOX) */}
          <div className="glass-card" style={{ 
            padding: '26px 28px', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '16px',
            borderRadius: '24px',
            height: '100%',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.45))'
          }}>
            {/* Top Header of Right Box */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Worker Profile & Wage Sheet
                </span>
                <span className="glass-pill" style={{ padding: '3px 12px', fontSize: '11px', fontWeight: 800, color: '#2563EB', background: 'rgba(37, 99, 235, 0.1)', border: '1px solid rgba(37, 99, 235, 0.25)' }}>
                  {editWorker.payment_status}
                </span>
              </div>

              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                  {editWorker.worker_name || 'Worker Name'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                  <HardHat size={14} color="#2563EB" />
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{editTradeObj.label}</span>
                  <span>•</span>
                  <span>{editProjObj?.project_name || 'Site'}</span>
                </div>
              </div>
            </div>

            {/* Financial Telemetry Table */}
            <div style={{ 
              padding: '18px 20px', 
              borderRadius: '16px', 
              background: 'rgba(255, 255, 255, 0.7)', 
              border: '1px solid rgba(255, 255, 255, 0.95)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.03)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Daily Salary Rate:</span>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>₹{editWageNum.toLocaleString('en-IN')}/day</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Days Attended (This Week):</span>
                <span style={{ fontWeight: 800, color: '#2563EB', background: 'rgba(37, 99, 235, 0.1)', padding: '2px 10px', borderRadius: '9999px' }}>
                  {formatDaysWorked(modalDaysCount)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Earned Weekly Wage:</span>
                <span style={{ fontWeight: 900, color: '#10B981', fontSize: '17px' }}>
                  ₹{modalWageTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ height: '1px', background: 'rgba(226, 232, 240, 0.8)', margin: '2px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Site Allocation:</span>
                <span style={{ fontWeight: 700, color: '#2563EB' }}>{editProjObj?.project_name || 'Site'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Contractor / Agency:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{editWorker.contractor_agency || 'Direct Site Hire'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Mobile Contact:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{editWorker.phone || 'Not Provided'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Aadhaar Card:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{editWorker.aadhaar_no || 'Not Provided'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Residential Address:</span>
                <span style={{ fontWeight: 600, color: '#0F172A', textAlign: 'right', maxWidth: '60%' }}>
                  {editWorker.address || 'Not Provided'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#10B981', fontWeight: 600, padding: '2px 6px' }}>
              <ShieldCheck size={16} />
              <span>Attendance records verified on daily site muster roll</span>
            </div>

            {/* Bottom Action Buttons (Anchored at bottom to match left card height) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
              <button 
                type="submit" 
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(37, 99, 235, 0.3)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.15s ease'
                }}
              >
                <CheckCircle2 size={16} />
                <span>Save Worker Details <span className="amp">&</span> Attendance</span>
              </button>

              <button 
                type="button" 
                onClick={() => setEditWorker(null)}
                className="glass-pill"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.75)',
                  color: '#475569',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                Cancel & Return
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // 2. FULL-SCREEN / FULL-VIEW ADD WORKER ATTENDANCE ENTRY PAGE
  // =========================================================================
  if (showModal) {
    const wageNum = Number(formData.daily_wage) || 0;

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        
        {/* Full-View Top Navigation Bar */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '14px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.6)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowModal(false)}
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
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Workforce</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Add New Worker <span className="amp">&</span> Record Daily Attendance
              </h1>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: 'rgba(255, 255, 255, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {/* 2-Column Full Screen Form: BOTH BOXES ARE EQUAL IN HEIGHT */}
        <form onSubmit={handleAddWorkerSubmit} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch',
          marginTop: '20px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{ 
            padding: '26px 28px', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '16px',
            borderRadius: '24px',
            height: '100%'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Row 1: Worker Full Name & Trade */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    WORKER FULL NAME *
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Rameshwar Patel"
                    value={formData.worker_name} 
                    onChange={e => setFormData({ ...formData, worker_name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    TRADE CLASSIFICATION *
                  </label>
                  <select 
                    value={formData.category} 
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    {trades.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Deployed Site & Daily Rate */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#2563EB', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Building2 size={13} color="#2563EB" />
                    <span>DEPLOYED SITE (1 OF 8 SITES) *</span>
                  </label>
                  <select 
                    value={formData.project_id} 
                    onChange={e => setFormData({ ...formData, project_id: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #2563EB',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.project_name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    DAILY WAGE RATE (₹ INR) *
                  </label>
                  <input 
                    type="number" 
                    required 
                    placeholder="850"
                    value={formData.daily_wage} 
                    onChange={e => setFormData({ ...formData, daily_wage: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '14px',
                      fontWeight: 800,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Row 3: Contractor & Mobile */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                    CONTRACTOR / LABOUR AGENCY
                  </label>
                  <input 
                    type="text" 
                    placeholder="Devendra Labour Supply"
                    value={formData.contractor_agency} 
                    onChange={e => setFormData({ ...formData, contractor_agency: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <PhoneIcon size={12} color="#2563EB" />
                    <span>MOBILE PHONE NUMBER</span>
                  </label>
                  <input 
                    type="tel" 
                    placeholder="e.g. 98260 12345"
                    value={formData.phone} 
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Row 4: Aadhaar & Complete Address */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '14px' }}>
                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AadhaarIcon size={13} color="#059669" />
                    <span>AADHAAR CARD NUMBER</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. 4589 1234 5678"
                    value={formData.aadhaar_no} 
                    onChange={e => setFormData({ ...formData, aadhaar_no: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPinIcon size={12} color="#E11D48" />
                    <span>COMPLETE RESIDENTIAL ADDRESS</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Gram Palda, Nemawar Road, Indore"
                    value={formData.address} 
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Attendance Status Buttons */}
            <div style={{
              background: 'rgba(241, 245, 249, 0.75)',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '16px 18px',
              marginTop: 'auto'
            }}>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '8px' }}>
                INITIAL ATTENDANCE STATUS
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {[
                  { id: 'PRESENT', label: 'Present (Full Day)', color: '#10B981' },
                  { id: 'HALF_DAY', label: 'Half Day', color: '#F59E0B' },
                  { id: 'ABSENT', label: 'Absent', color: '#EF4444' },
                ].map(att => {
                  const isAttActive = formData.attendance_status === att.id;
                  return (
                    <button
                      key={att.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, attendance_status: att.id })}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '9999px',
                        border: isAttActive ? '1px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.8)',
                        background: isAttActive ? '#2563EB' : 'rgba(255, 255, 255, 0.8)',
                        color: isAttActive ? '#ffffff' : '#475569',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {att.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Live Worker Preview & Submit (EQUAL HEIGHT TO LEFT BOX) */}
          <div className="glass-card" style={{ 
            padding: '26px 28px', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '16px',
            borderRadius: '24px',
            height: '100%',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.45))'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Worker ID Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 700, color: '#10B981' }}>
                  {formData.attendance_status}
                </span>
              </div>

              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                  {formData.worker_name || 'Worker Name'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                  <HardHat size={14} color="#2563EB" />
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedTradeObj.label}</span>
                  <span>•</span>
                  <span>{selectedProjObj?.project_name || 'Site'}</span>
                </div>
              </div>
            </div>

            <div style={{ 
              padding: '18px 20px', 
              borderRadius: '16px', 
              background: 'rgba(255, 255, 255, 0.7)', 
              border: '1px solid rgba(255, 255, 255, 0.95)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.03)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Daily Wage Rate:</span>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>₹{wageNum}/day</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ color: '#64748B' }}>Calculated Earned Wage:</span>
                <span style={{ fontWeight: 900, color: '#10B981', fontSize: '17px' }}>
                  ₹{formData.attendance_status === 'HALF_DAY' ? Math.round(wageNum * 0.5) : formData.attendance_status === 'ABSENT' ? 0 : wageNum}
                </span>
              </div>
              <div style={{ height: '1px', background: 'rgba(226, 232, 240, 0.8)', margin: '2px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Site Allocation:</span>
                <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedProjObj?.project_name || 'Site'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Contractor / Agency:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.contractor_agency || 'Direct Site Hire'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Mobile Contact:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.phone || 'Not Provided'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: '#64748B' }}>Aadhaar:</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.aadhaar_no || 'Not Provided'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#10B981', fontWeight: 600, padding: '2px 6px' }}>
              <ShieldCheck size={16} />
              <span>Attendance records verified on daily site muster roll</span>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
              <button 
                type="submit" 
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #0F172A, #1E293B)',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <UserCheck size={16} />
                <span>Add Worker to Roster</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowModal(false)}
                className="glass-pill"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.75)',
                  color: '#475569',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                Cancel & Return
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN LABOUR WORKFORCE DASHBOARD VIEW
  // =========================================================================
  return (
    <div className="module-view-container">
      {/* Floating Fixed Toast Feedback: ZERO layout shift when appearing/disappearing */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          right: '28px',
          zIndex: 99999,
          padding: '12px 22px',
          borderRadius: '14px',
          background: 'rgba(15, 23, 42, 0.94)',
          color: '#ffffff',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          fontSize: '13px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          animation: 'fadeIn 0.2s ease-in'
        }}>
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 1. Action Header (Title on left, Add Button on top RIGHT) */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">
            {activeSubTab === 'workers' ? (
              <>Labour <span className="amp">&</span> Contractor Workforce</>
            ) : (
              <>Contractor Labour Gangs <span className="amp">&</span> Daily Site Muster</>
            )}
          </h2>
          <p className="module-subtitle">
            {activeSubTab === 'workers' 
              ? <>Daily site attendance, contractor agencies, trade classifications <span className="amp">&</span> wage payouts</>
              : <>Subcontractor work teams, Mukadam supervision, trade headcounts <span className="amp">&</span> daily wage disbursements</>}
          </p>
        </div>
        {activeSubTab === 'workers' ? (
          <button className="btn-dubai-gold" onClick={() => setShowModal(true)}>
            <Plus size={16} />
            <span>Add New Worker</span>
          </button>
        ) : (
          <button className="btn-dubai-gold" onClick={() => setShowGangModal(true)}>
            <Plus size={16} />
            <span>Register Labour Gang</span>
          </button>
        )}
      </div>

      {/* 2. 4 Workforce KPI Cards */}
      {activeSubTab === 'workers' ? (
        <div className="financial-kpi-grid">
          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">7-Day Muster Workforce</span>
              <span className="fin-icon-pill icon-gold"><HardHat size={18} /></span>
            </div>
            <div className="fin-val">{labour.length} Workers</div>
            <div className="fin-sub">Active Monday – Sunday Weekly Muster Roll</div>
          </div>

          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">7-Day Weekly Wage Pool</span>
              <span className="fin-icon-pill icon-green"><IndianRupee size={18} /></span>
            </div>
            <div className="fin-val text-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <RupeeIcon size={20} color="#16A34A" />
              <span>{totalWagePool.toLocaleString('en-IN')}</span>
            </div>
            <div className="fin-sub">Gross weekly payroll for selected week cycle</div>
          </div>

          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">Pending Weekly Payouts</span>
              <span className="fin-icon-pill icon-rose"><Clock size={18} /></span>
            </div>
            <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <RupeeIcon size={20} color="#E11D48" />
              <span>{pendingWeeklyPayouts.toLocaleString('en-IN')}</span>
            </div>
            <div className="fin-sub">Unsettled weekly payouts awaiting bank disbursement</div>
          </div>

          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">Active Contractor Agencies</span>
              <span className="fin-icon-pill icon-amber"><Users size={18} /></span>
            </div>
            <div className="fin-val text-amber">{uniqueContractors} Suppliers</div>
            <div className="fin-sub">Subcontractor workforce supply firms</div>
          </div>
        </div>
      ) : (
        <div className="financial-kpi-grid">
          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">Registered Gangs</span>
              <span className="fin-icon-pill icon-gold"><Users size={18} /></span>
            </div>
            <div className="fin-val">{gangsData.stats?.total_gangs || gangsData.stats?.totalGangs || gangsData.gangs?.length || 0} Gangs</div>
            <div className="fin-sub">Organized subcontractor work teams deployed on site</div>
          </div>

          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">Total Gang Strength</span>
              <span className="fin-icon-pill icon-green"><HardHat size={18} /></span>
            </div>
            <div className="fin-val text-green">{gangsData.stats?.total_gang_strength || gangsData.stats?.totalStrength || 0} Workers</div>
            <div className="fin-sub">Cumulative headcount across all registered gangs</div>
          </div>

          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">Trade Breakdown</span>
              <span className="fin-icon-pill icon-amber"><ShieldCheck size={18} /></span>
            </div>
            <div className="fin-val text-amber" style={{ fontSize: '18px' }}>
              {gangsData.stats?.total_masons || gangsData.stats?.masons || 0} Masons · {gangsData.stats?.total_helpers || gangsData.stats?.helpers || 0} Helpers
            </div>
            <div className="fin-sub">
              {gangsData.stats?.total_bar_benders || gangsData.stats?.barBenders || 0} Bar Benders · {gangsData.stats?.total_carpenters || gangsData.stats?.carpenters || 0} Carpenters
            </div>
          </div>

          <div className="dubai-card fin-stat-card">
            <div className="fin-card-top">
              <span className="fin-label">Today's Gang Wage Pool</span>
              <span className="fin-icon-pill icon-rose"><IndianRupee size={18} /></span>
            </div>
            <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <RupeeIcon size={20} color="#E11D48" />
              <span>{(gangsData.todayMuster?.reduce((acc, m) => acc + (parseFloat(m.total_day_wage) || 0), 0) || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="fin-sub">Verified daily muster wage disbursement commitment</div>
          </div>
        </div>
      )}

      {/* 3. Sub-Tab Switcher (Placed below 7-Day week KPI cards) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px',
        background: 'rgba(255, 255, 255, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.9)',
        borderRadius: '16px',
        width: 'fit-content',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
        marginTop: '8px',
        marginBottom: '20px'
      }}>
        <button
          type="button"
          onClick={() => setActiveSubTab('workers')}
          style={{
            padding: '8px 18px',
            borderRadius: '12px',
            border: 'none',
            fontSize: '12.5px',
            fontWeight: activeSubTab === 'workers' ? 800 : 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            background: activeSubTab === 'workers' ? '#0F172A' : 'transparent',
            color: activeSubTab === 'workers' ? '#FFFFFF' : '#64748B',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <HardHat size={15} />
          <span>Individual Worker Muster</span>
          <span style={{
            fontSize: '11px',
            padding: '2px 7px',
            borderRadius: '9999px',
            background: activeSubTab === 'workers' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'workers' ? '#FFFFFF' : '#475569'
          }}>
            {labour.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('gangs')}
          style={{
            padding: '8px 18px',
            borderRadius: '12px',
            border: 'none',
            fontSize: '12.5px',
            fontWeight: activeSubTab === 'gangs' ? 800 : 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            background: activeSubTab === 'gangs' ? '#0F172A' : 'transparent',
            color: activeSubTab === 'gangs' ? '#FFFFFF' : '#64748B',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Users size={15} />
          <span>Contractor Gang Register & Daily Muster</span>
          <span style={{
            fontSize: '11px',
            padding: '2px 7px',
            borderRadius: '9999px',
            background: activeSubTab === 'gangs' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'gangs' ? '#FFFFFF' : '#475569'
          }}>
            {gangsData.gangs?.length || 0} Gangs
          </span>
        </button>
      </div>

      {/* Main Tables Switcher: Workers 7-Day Muster vs Contractor Gangs */}
      {activeSubTab === 'workers' ? (
        <div className="dubai-card clear-table-card">
        {/* Row 1: Section Title & Site Filter */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'nowrap',
          gap: '16px',
          paddingBottom: '12px'
        }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <Users size={20} className="gold-text" style={{ flexShrink: 0 }} />
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap' }}>
                Workforce 7-Day Muster Roll <span className="amp">&</span> Wages
              </h3>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500, whiteSpace: 'nowrap' }}>
                Monday to Sunday weekly muster tracking with 1-click disbursement (Direct MySQL Database Sync)
              </span>
            </div>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <Filter size={14} color="#64748B" style={{ flexShrink: 0 }} />
            <select 
              className="select-filter-dubai"
              value={selectedProjectFilter} 
              onChange={e => setSelectedProjectFilter(e.target.value)}
              style={{ maxWidth: '260px' }}
            >
              <option value="">All 8 Construction Sites ({labour.length} Workers)</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.project_name} {p.site_location ? `(${p.site_location})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: FIXED Toolbar (Week Navigator is permanently anchored here and NEVER moves or jumps up!) */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'nowrap',
          gap: '12px', 
          paddingTop: '4px',
          paddingBottom: '14px', 
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          minHeight: '44px'
        }}>
          {/* Week History Navigation in Professional English: < Previous Week | Active Week | Next Week > */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.95)',
            border: '1px solid rgba(203, 213, 225, 0.85)',
            borderRadius: '9999px',
            padding: '2px 4px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
            gap: '4px',
            flexShrink: 0
          }}>
            {/* Previous Week Button */}
            <button
              type="button"
              onClick={handlePrevWeek}
              title="View Previous Week Muster & Records"
              style={{
                padding: '5px 12px',
                borderRadius: '9999px',
                border: 'none',
                background: 'rgba(241, 245, 249, 0.85)',
                color: '#475569',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <ChevronLeft size={13} style={{ flexShrink: 0 }} />
              <span>Previous Week</span>
            </button>

            {/* Active Week Label / Reset Button */}
            <div 
              onClick={weekOffset !== 0 ? handleResetToCurrentWeek : undefined}
              title={weekOffset !== 0 ? 'Click to jump back to Current Active Week' : 'Current Active Week'}
              style={{
                padding: '4px 12px',
                borderRadius: '9999px',
                background: weekOffset === 0 ? '#2563EB' : 'rgba(241, 245, 249, 0.95)',
                color: weekOffset === 0 ? '#ffffff' : '#0F172A',
                fontSize: '11px',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: weekOffset !== 0 ? 'pointer' : 'default',
                transition: 'all 0.15s ease'
              }}
            >
              <Calendar size={12} style={{ flexShrink: 0 }} />
              <span>{currentWeekInfo.label}</span>
              <span style={{
                fontSize: '9px',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: '9999px',
                background: weekOffset === 0 ? 'rgba(255, 255, 255, 0.25)' : '#CBD5E1',
                color: weekOffset === 0 ? '#ffffff' : '#475569'
              }}>
                {currentWeekInfo.statusText}
              </span>
            </div>

            {/* Next Week Button */}
            <button
              type="button"
              onClick={handleNextWeek}
              title="View Next Week Cycle"
              style={{
                padding: '5px 12px',
                borderRadius: '9999px',
                border: 'none',
                background: 'rgba(241, 245, 249, 0.85)',
                color: '#2563EB',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <span>Next Week</span>
              <ChevronRight size={13} style={{ flexShrink: 0 }} />
            </button>
          </div>

          {/* Batch Disburse Button: Permanently anchored on right of Row 2 with fixed width so it NEVER shifts */}
          <button 
            onClick={handleBatchDisburse}
            disabled={disbursing || pendingWeeklyPayouts === 0}
            style={{
              padding: '7px 16px',
              borderRadius: '9999px',
              border: pendingWeeklyPayouts > 0 ? 'none' : '1px solid #E2E8F0',
              background: pendingWeeklyPayouts > 0 ? 'linear-gradient(135deg, #10B981, #059669)' : 'rgba(241, 245, 249, 0.9)',
              color: pendingWeeklyPayouts > 0 ? '#ffffff' : '#94A3B8',
              fontSize: '11.5px',
              fontWeight: 800,
              cursor: pendingWeeklyPayouts > 0 && !disbursing ? 'pointer' : 'default',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              boxShadow: pendingWeeklyPayouts > 0 ? '0 4px 14px rgba(16, 185, 129, 0.3)' : 'none',
              transition: 'all 0.2s ease'
            }}
            title={pendingWeeklyPayouts > 0 ? "Disburse wages for all pending workers in 1 click" : "All weekly wages are settled"}
          >
            <CheckCircle2 size={14} style={{ flexShrink: 0 }} />
            <span>
              {disbursing 
                ? 'Disbursing...' 
                : pendingWeeklyPayouts > 0 
                  ? `Batch Disburse Week (₹${pendingWeeklyPayouts.toLocaleString('en-IN')})` 
                  : 'All Week Wages Settled'}
            </span>
          </button>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th style={{ width: '20%' }}>Worker Name <span className="amp">&</span> Trade</th>
                <th style={{ width: '18%' }}>Site <span className="amp">&</span> Contractor</th>
                <th style={{ width: '10%' }}>Daily Rate</th>
                <th style={{ width: '24%', textAlign: 'center' }}>
                  <div>
                    <span>7-Day Attendance (Mon – Sun)</span>
                    <div style={{ fontSize: '9.5px', fontWeight: 500, color: '#64748B', textTransform: 'none' }}>
                      Toggle: <span style={{ color: '#059669', fontWeight: 700 }}>P (1.0)</span> · <span style={{ color: '#D97706', fontWeight: 700 }}>H (0.5)</span> · <span style={{ color: '#DC2626', fontWeight: 700 }}>A (0.0)</span>
                    </div>
                  </div>
                </th>
                <th style={{ width: '10%', textAlign: 'center' }}>Days Worked</th>
                <th style={{ width: '10%' }}>Weekly Wage</th>
                <th style={{ width: '18%', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {labour.map(w => {
                const week = getWorkerWeek(w.id);
                const daysWorked = getWorkerDaysCount(w.id);
                const totalWage = getTotalWeeklyWage(w);
                const isPaid = weekOffset < 0 ? true : w.payment_status === 'PAID';

                return (
                  <tr key={w.id}>
                    {/* Col 1: Worker Name & Trade */}
                    <td>
                      <div className="table-cell-title">{w.worker_name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                        <span className="trade-pill">{w.category}</span>
                        {w.phone && (
                          <span style={{ fontSize: '10.5px', color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <PhoneIcon size={11} color="#64748B" />
                            <span>{w.phone}</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Col 2: Site & Contractor */}
                    <td>
                      <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '12px' }}>{w.project_name}</div>
                      <div style={{ color: '#64748B', fontSize: '11px', marginTop: '2px' }}>{w.contractor_agency || 'Direct Site Hire'}</div>
                    </td>

                    {/* Col 3: Daily Rate */}
                    <td>
                      <span style={{ fontWeight: 600, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        <RupeeIcon size={12} color="#64748B" />
                        <span>{Number(w.daily_wage || 0).toLocaleString('en-IN')}/day</span>
                      </span>
                    </td>

                    {/* Col 4: Attendance Muster (Clean Day Buttons) */}
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                        {WEEKDAYS.map(d => {
                          const status = week[d.key] || 'A';
                          const isPresent = status === 'P';
                          const isHalf = status === 'H';

                          return (
                            <button
                              key={d.key}
                              type="button"
                              onClick={() => handleCycleDayAttendance(w.id, d.key, isPaid)}
                              disabled={isPaid}
                              title={isPaid ? `Locked - Week already paid` : `${d.dayName}: ${isPresent ? 'Present (1.0)' : isHalf ? 'Half Day (0.5)' : 'Absent (0.0)'}. Click to toggle.`}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '32px',
                                padding: '4px 0',
                                borderRadius: '8px',
                                border: isPaid
                                  ? '1.5px solid rgba(16, 185, 129, 0.4)'
                                  : isPresent 
                                    ? '1.5px solid rgba(16, 185, 129, 0.7)' 
                                    : isHalf 
                                      ? '1.5px solid rgba(245, 158, 11, 0.7)' 
                                      : '1.5px solid rgba(203, 213, 225, 0.8)',
                                background: isPaid
                                  ? 'rgba(16, 185, 129, 0.08)'
                                  : isPresent 
                                    ? 'rgba(16, 185, 129, 0.14)' 
                                    : isHalf 
                                      ? 'rgba(245, 158, 11, 0.14)' 
                                      : 'rgba(241, 245, 249, 0.7)',
                                color: isPresent ? '#059669' : isHalf ? '#D97706' : '#94A3B8',
                                cursor: isPaid ? 'default' : 'pointer',
                                opacity: isPaid ? 0.9 : 1,
                                transition: 'all 0.15s ease'
                              }}
                            >
                              <span style={{ fontSize: '9px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                                {d.label}
                              </span>
                              <span style={{ fontSize: '11px', fontWeight: 900, marginTop: '1px' }}>
                                {status}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    {/* Col 5: Days Worked (Clean single blue pill: 6 Days, 7 Days, 2.5 Days - NO sub-line!) */}
                    <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        background: daysWorked >= 5 
                          ? 'rgba(37, 99, 235, 0.12)' 
                          : 'rgba(241, 245, 249, 0.9)',
                        color: daysWorked >= 5 
                          ? '#2563EB' 
                          : '#475569',
                        fontSize: '11.5px',
                        fontWeight: 800,
                        whiteSpace: 'nowrap'
                      }}>
                        {formatDaysWorked(daysWorked)}
                      </span>
                    </td>

                    {/* Col 6: Weekly Wage (Clean single bold wage - NO sub-line!) */}
                    <td>
                      <span style={{ 
                        fontWeight: 800, 
                        color: totalWage > 0 ? '#0F172A' : '#94A3B8',
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '2px',
                        fontSize: '13px',
                        whiteSpace: 'nowrap'
                      }}>
                        <RupeeIcon size={13} color={totalWage > 0 ? '#0F172A' : '#94A3B8'} />
                        <span>{totalWage.toLocaleString('en-IN')}</span>
                      </span>
                    </td>

                    {/* Col 7: Actions (Pay Week / PAID badge + Edit Button + Delete Button) */}
                    <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        {/* 1. Pay Week Button or PAID Badge */}
                        {isPaid ? (
                          <span 
                            title="Weekly muster roll wage disbursed & settled in ledger."
                            style={{
                              padding: '5px 12px',
                              borderRadius: '9999px',
                              background: 'rgba(16, 185, 129, 0.15)',
                              color: '#059669',
                              fontSize: '11px',
                              fontWeight: 800,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              whiteSpace: 'nowrap',
                              border: '1px solid rgba(16, 185, 129, 0.35)',
                              cursor: 'default'
                            }}
                          >
                            <CheckCircle2 size={13} style={{ flexShrink: 0 }} />
                            <span>PAID</span>
                          </span>
                        ) : totalWage === 0 ? (
                          <span style={{ fontSize: '11px', fontWeight: 600, color: '#94A3B8', whiteSpace: 'nowrap', padding: '5px 8px' }}>
                            ₹0 Due
                          </span>
                        ) : (
                          <button 
                            type="button"
                            onClick={() => handleDisburseWeeklyPayment(w)}
                            title="Click to disburse 7-day weekly wage"
                            style={{
                              padding: '5px 12px',
                              borderRadius: '9999px',
                              border: 'none',
                              background: 'linear-gradient(135deg, #10B981, #059669)',
                              color: '#ffffff',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              whiteSpace: 'nowrap',
                              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <IndianRupee size={12} style={{ flexShrink: 0 }} />
                            <span>Pay Week (₹{totalWage.toLocaleString('en-IN')})</span>
                          </button>
                        )}

                        {/* 2. Edit Worker Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(w)}
                          title={`Edit details, salary & attendance for ${w.worker_name}`}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            border: '1px solid rgba(59, 130, 246, 0.4)',
                            background: 'rgba(59, 130, 246, 0.1)',
                            color: '#2563EB',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <EditIcon size={14} />
                        </button>

                        {/* 3. Delete Worker Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteWorker(w.id, w.worker_name)}
                          title={`Delete ${w.worker_name} from roster`}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            border: '1px solid rgba(239, 68, 68, 0.35)',
                            background: 'rgba(239, 68, 68, 0.08)',
                            color: '#DC2626',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <TrashIcon size={14} />
                        </button>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Card 1: Registered Gangs Table */}
          <div className="dubai-card clear-table-card">
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Users size={20} className="gold-text" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    Contractor Labour Gangs Directory
                  </h3>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    Organized gang units, lead Mukadams, trade strength distribution & base wage rates
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Filter size={14} color="#64748B" />
                <select 
                  className="select-filter-dubai"
                  value={selectedProjectFilter} 
                  onChange={e => setSelectedProjectFilter(e.target.value)}
                  style={{ maxWidth: '240px' }}
                >
                  <option value="">All Sites ({gangsData.gangs?.length || 0} Gangs)</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.project_name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowGangModal(true)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: '#0F172A',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Plus size={14} />
                  <span>Register Gang</span>
                </button>
              </div>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Gang Code & Name</th>
                    <th>Contractor / Agency</th>
                    <th>Lead Mukadam</th>
                    <th>Site Allocation</th>
                    <th>Gang Strength Breakdown</th>
                    <th>Daily Wage Rate</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(!gangsData.gangs || gangsData.gangs.length === 0) ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                        No labour gangs registered yet. Click "+ Register Gang" above to add one.
                      </td>
                    </tr>
                  ) : (
                    gangsData.gangs.map(g => {
                      const proj = projects.find(p => String(p.id) === String(g.project_id));
                      return (
                        <tr key={g.id}>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13.5px' }}>{g.gang_name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                              <span className="glass-pill" style={{ padding: '2px 8px', fontSize: '10px', fontWeight: 800, color: '#2563EB' }}>
                                {g.gang_code}
                              </span>
                              <span style={{ fontSize: '11px', color: '#64748B' }}>{g.trade_specialization}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '12.5px' }}>{g.contractor_agency}</div>
                            <span style={{ fontSize: '10.5px', color: '#64748B' }}>Subcontractor Partner</span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{g.lead_mukadam_name}</div>
                            {g.lead_mukadam_phone && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#2563EB', marginTop: '2px' }}>
                                <PhoneIcon size={11} />
                                <span>{g.lead_mukadam_phone}</span>
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                              <Building2 size={13} color="#2563EB" />
                              <span>{proj?.project_name || `Site #${g.project_id}`}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                                {g.total_workers_strength} Workers
                              </span>
                              <span style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                padding: '2px 8px',
                                borderRadius: '6px',
                                background: '#F1F5F9',
                                color: '#475569'
                              }}>
                                {g.masons_count}M · {g.helpers_count}H · {g.bar_benders_count}B · {g.carpenters_count}C
                              </span>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 800, color: '#16A34A', fontSize: '13.5px' }}>
                              ₹{parseFloat(g.default_wage_rate).toLocaleString('en-IN')}<span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 500 }}>/day</span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedGangForMuster(g);
                                  setMusterForm({
                                    muster_date: new Date().toISOString().split('T')[0],
                                    shift_timing: 'DAY_SHIFT',
                                    present_count: String(g.total_workers_strength),
                                    absent_count: '0',
                                    half_day_count: '0',
                                    overtime_hours: '0',
                                    work_zone: '',
                                    supervisor_incharge: 'Er. Rajesh Verma',
                                    remarks: ''
                                  });
                                  setShowMusterModal(true);
                                }}
                                style={{
                                  padding: '6px 14px',
                                  borderRadius: '9999px',
                                  border: 'none',
                                  background: '#0F172A',
                                  color: '#ffffff',
                                  fontSize: '11px',
                                  fontWeight: 800,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px'
                                }}
                              >
                                <CheckCircle2 size={13} />
                                <span>Record Muster</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteGang(g.id, g.gang_name)}
                                title="Remove Gang"
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: '1px solid rgba(239, 68, 68, 0.35)',
                                  background: 'rgba(239, 68, 68, 0.08)',
                                  color: '#DC2626',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer'
                                }}
                              >
                                <TrashIcon size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Card 2: Today's Daily Gang Muster & Wage Disbursement Roll */}
          <div className="dubai-card clear-table-card">
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={20} className="gold-text" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    Today's Daily Gang Muster Roll & Wage Ledger
                  </h3>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    Live daily muster verification with instant 1-click accounting expense disbursement
                  </span>
                </div>
              </div>

              <span className="glass-pill" style={{ padding: '4px 12px', fontSize: '11px', fontWeight: 700, color: '#0F172A' }}>
                {gangsData.todayMuster?.length || 0} Entries Today
              </span>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Muster Code & Date</th>
                    <th>Labour Gang & Mukadam</th>
                    <th>Shift & Work Zone</th>
                    <th style={{ textAlign: 'center' }}>Headcount (P / A / OT)</th>
                    <th>Total Day Wage</th>
                    <th>Status & Verification</th>
                    <th style={{ textAlign: 'center' }}>Disbursement Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(!gangsData.todayMuster || gangsData.todayMuster.length === 0) ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                        No gang daily muster recorded yet for today. Click "Record Muster" next to any gang above!
                      </td>
                    </tr>
                  ) : (
                    gangsData.todayMuster.map(m => {
                      const isPaid = m.payment_status === 'PAID';
                      return (
                        <tr key={m.id}>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{m.muster_code}</div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>{m.muster_date}</div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{m.gang_name}</div>
                            <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600 }}>Mukadam: {m.lead_mukadam_name}</div>
                          </td>
                          <td>
                            <span className="glass-pill" style={{ padding: '2px 8px', fontSize: '10px', fontWeight: 800, color: '#0F172A' }}>
                              {m.shift_timing}
                            </span>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px' }}>{m.work_zone || 'Site Core'}</div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '12px', fontWeight: 800, color: '#16A34A', background: '#DCFCE7', padding: '2px 8px', borderRadius: '6px' }}>
                                {m.present_count} P
                              </span>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: '#DC2626', background: '#FEE2E2', padding: '2px 8px', borderRadius: '6px' }}>
                                {m.absent_count} A
                              </span>
                              {parseFloat(m.overtime_hours) > 0 && (
                                <span style={{ fontSize: '11px', fontWeight: 700, color: '#D97706', background: '#FEF3C7', padding: '2px 6px', borderRadius: '6px' }}>
                                  +{m.overtime_hours}h OT
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>
                              ₹{parseFloat(m.total_day_wage).toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                              {isPaid ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '3px 10px',
                                  borderRadius: '9999px',
                                  fontSize: '11px',
                                  fontWeight: 800,
                                  background: '#DCFCE7',
                                  color: '#16A34A',
                                  width: 'fit-content'
                                }}>
                                  <CheckCircle2 size={12} />
                                  <span>PAID / DISBURSED</span>
                                </span>
                              ) : (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '3px 10px',
                                  borderRadius: '9999px',
                                  fontSize: '11px',
                                  fontWeight: 800,
                                  background: '#FEF3C7',
                                  color: '#D97706',
                                  width: 'fit-content'
                                }}>
                                  <Clock size={12} />
                                  <span>PENDING DISBURSEMENT</span>
                                </span>
                              )}
                              <span style={{ fontSize: '10.5px', color: '#64748B' }}>
                                Sup: {m.supervisor_incharge}
                              </span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {isPaid ? (
                              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#16A34A', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <ShieldCheck size={14} />
                                <span>Synced to Accounts</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDisburseMuster(m.id)}
                                style={{
                                  padding: '6px 14px',
                                  borderRadius: '9999px',
                                  border: 'none',
                                  background: 'linear-gradient(135deg, #10B981, #059669)',
                                  color: '#ffffff',
                                  fontSize: '11.5px',
                                  fontWeight: 800,
                                  cursor: 'pointer',
                                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px'
                                }}
                              >
                                <RupeeIcon size={12} color="#ffffff" />
                                <span>1-Click Disburse</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Themed Liquid Glassmorphism Delete Confirmation Modal (No browser alert/confirm) */}
      {deleteConfirmModal.isOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '20px',
            animation: 'fadeIn 0.2s ease-out'
          }}
          onClick={() => setDeleteConfirmModal({ ...deleteConfirmModal, isOpen: false })}
        >
          <div 
            style={{
              width: '100%',
              maxWidth: '440px',
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(248, 250, 252, 0.95))',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              borderRadius: '24px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
              padding: '28px',
              overflow: 'hidden'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '14px',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <TrashIcon size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Delete Worker Record
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Permanent Removal from Roster
                </span>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: '0 0 20px 0' }}>
              Are you sure you want to remove <b style={{ color: '#0F172A' }}>{deleteConfirmModal.workerName}</b> from the construction workforce roster and database? This action cannot be undone.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setDeleteConfirmModal({ ...deleteConfirmModal, isOpen: false })}
                className="glass-pill"
                style={{
                  padding: '12px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.8)',
                  color: '#64748B',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteWorker}
                style={{
                  padding: '12px 18px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
                  color: '#ffffff',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 6px 18px rgba(220, 38, 38, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <TrashIcon size={14} />
                <span>Delete Worker</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
