import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  User, 
  AlertCircle, 
  TrendingUp, 
  Layers, 
  Sparkles, 
  FileText, 
  Check, 
  ArrowLeft,
  Building2,
  HardHat,
  Truck,
  Package,
  CloudSun,
  Camera,
  Download,
  Printer,
  ChevronRight,
  ShieldCheck,
  Fuel,
  Info,
  Trash2,
  RefreshCw,
  Search
} from 'lucide-react';
import api from '../../services/api';

export default function DailyActivityView({ onBack }) {
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedSiteFilter, setSelectedSiteFilter] = useState('ALL_SITES');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('LOG'); // 'LOG' or 'REPORTS'
  const [uploadedPhoto, setUploadedPhoto] = useState(null);

  // Form State
  const [form, setForm] = useState({
    title: '',
    project_id: '',
    workZone: 'Tower B - 5th Floor Slab',
    category: 'Civil Structure',
    stage: 'Slab Casting & Concrete Pour',
    amount: '185000',
    date: new Date().toISOString().split('T')[0],
    shift: 'General Day Shift (8:00 AM - 6:00 PM)',
    supervisor: 'Er. Rajesh Verma (Project Manager)',
    contractorAgency: 'Om Construction & Shuttering Gang',
    masonsCount: '12',
    helpersCount: '28',
    steelFixersCount: '8',
    carpentersCount: '6',
    cementConsumed: '420', // Bags
    steelConsumed: '6.5', // MT
    sandConsumed: '450', // cft
    machineryUsed: 'Transit Mixer (3 Trips), Concrete Pump 36m, Tower Crane 1, Vibrator needles (4 units)',
    weather: 'Clear Sunny (32°C)',
    workHindrance: 'None - Continuous Work Execution',
    status: 'Completed',
    notes: 'Concrete grade M25 poured continuously. Cube testing samples (6 cubes) taken for 7-day and 28-day curing strength.'
  });

  // Load activities and projects live from MySQL
  const loadData = async () => {
    try {
      setLoading(true);
      const [actRes, projRes] = await Promise.all([
        api.get('/modules/daily-activities'),
        api.get('/projects')
      ]);
      const actData = Array.isArray(actRes) ? actRes : (actRes?.data || []);
      const projData = Array.isArray(projRes) ? projRes : (projRes?.data || []);
      
      setActivities(actData);
      setProjects(projData);

      if (projData.length > 0 && !form.project_id) {
        setForm(prev => ({ ...prev, project_id: projData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load Daily Site Activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fakeUrl = URL.createObjectURL(file);
      setUploadedPhoto({ name: file.name, url: fakeUrl, size: (file.size / 1024).toFixed(0) + ' KB' });
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const totalManpower = (Number(form.masonsCount) || 0) + 
                          (Number(form.helpersCount) || 0) + 
                          (Number(form.steelFixersCount) || 0) + 
                          (Number(form.carpentersCount) || 0);

    const materialsStr = `Cement: ${form.cementConsumed || 0} Bags, Steel: ${form.steelConsumed || 0} MT, Sand: ${form.sandConsumed || 0} cft`;

    try {
      const payload = {
        project_id: form.project_id || (projects[0]?.id || 1),
        title: form.title.trim(),
        activity_date: form.date,
        shift: form.shift.includes('Night') ? 'NIGHT' : 'DAY',
        work_area: form.workZone,
        tasks_performed: form.notes || form.title,
        materials_consumed: materialsStr,
        manpower_count: totalManpower || 36,
        engineer_incharge: form.supervisor,
        weather: form.weather,
        machinery_used: form.machineryUsed,
        contractor_agency: form.contractorAgency,
        status: form.status,
        notes: form.notes
      };

      const res = await api.post('/modules/daily-activities', payload);
      const created = res?.data || res;
      setActivities(prev => [created, ...prev]);

      setSuccessMsg(`Daily Site Activity "${form.title}" successfully logged and broadcasted to Site DPR Feed!`);
      setTimeout(() => {
        setSuccessMsg('');
      }, 4000);

      // Reset title
      setForm(prev => ({
        ...prev,
        title: '',
        notes: ''
      }));
    } catch (err) {
      console.error('Failed to save daily site activity:', err);
      alert('Failed to save activity to MySQL.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title || 'this activity'}"?`)) return;
    try {
      await api.delete(`/modules/daily-activities/${id}`);
      setActivities(prev => prev.filter(a => a.id !== id));
      setSuccessMsg('Daily site activity deleted from database.');
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      console.error(err);
      alert('Failed to delete activity.');
    }
  };

  const exportCSV = () => {
    const headers = ['ID,Title,Project,Work Area,Date,Shift,Manpower,Engineer,Materials,Machinery,Weather,Status'];
    const rows = filteredActivities.map(a => {
      return `"${a.id}","${(a.title || a.tasks_performed || '').replace(/"/g, '""')}","${a.project_name || ''}","${a.work_area || ''}","${a.activity_date}","${a.shift}",${a.manpower_count || 0},"${a.engineer_incharge || ''}","${(a.materials_consumed || '').replace(/"/g, '""')}","${(a.machinery_used || '').replace(/"/g, '""')}","${a.weather || ''}","${a.status || 'Completed'}"`;
    });
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Daily_Site_Activities_DSR.csv`;
    a.click();
  };

  const totalManpowerCalculated = (Number(form.masonsCount) || 0) + 
                                  (Number(form.helpersCount) || 0) + 
                                  (Number(form.steelFixersCount) || 0) + 
                                  (Number(form.carpentersCount) || 0);

  const selectedProjObj = projects.find(p => String(p.id) === String(form.project_id)) || projects[0];

  const filteredActivities = activities.filter(a => {
    const matchesSite = selectedSiteFilter === 'ALL_SITES' || String(a.project_id) === String(selectedSiteFilter);
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || 
      (a.title || '').toLowerCase().includes(q) ||
      (a.work_area || '').toLowerCase().includes(q) ||
      (a.tasks_performed || '').toLowerCase().includes(q) ||
      (a.project_name || '').toLowerCase().includes(q) ||
      (a.engineer_incharge || '').toLowerCase().includes(q);
    return matchesSite && matchesSearch;
  });

  return (
    <div className="module-view-container animate-fade-in" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* Top Header Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        paddingBottom: '16px',
        borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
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
                background: '#FFFFFF',
                border: '1px solid #CBD5E1'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          )}

          <div>
            <h1 className="module-title" style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Daily Site Activity <span className="amp">&</span> Progress Telemetry (DSR)
            </h1>
            <p className="module-subtitle" style={{ fontSize: '12.5px', color: '#64748B', margin: '3px 0 0' }}>
              Field engineer muster logs, work zone progress, material consumption <span className="amp">&</span> milestone sign-off
            </p>
          </div>
        </div>

        {/* Action Toggle Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button 
            type="button"
            onClick={loadData}
            className="glass-pill"
            style={{
              padding: '9px 14px',
              borderRadius: '12px',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              cursor: 'pointer'
            }}
            title="Refresh from MySQL"
          >
            <RefreshCw size={14} color="#64748B" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('LOG')}
            className={`glass-pill ${activeTab === 'LOG' ? 'active-blue' : ''}`}
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              background: activeTab === 'LOG' ? '#0F172A' : '#FFFFFF',
              color: activeTab === 'LOG' ? '#ffffff' : '#475569',
              border: activeTab === 'LOG' ? '1px solid #0F172A' : '1px solid #CBD5E1',
              boxShadow: activeTab === 'LOG' ? '0 4px 14px rgba(15, 23, 42, 0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            + Log New Activity
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('REPORTS')}
            className={`glass-pill ${activeTab === 'REPORTS' ? 'active-blue' : ''}`}
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              background: activeTab === 'REPORTS' ? '#0F172A' : '#FFFFFF',
              color: activeTab === 'REPORTS' ? '#ffffff' : '#475569',
              border: activeTab === 'REPORTS' ? '1px solid #0F172A' : '1px solid #CBD5E1',
              boxShadow: activeTab === 'REPORTS' ? '0 4px 14px rgba(15, 23, 42, 0.25)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            View Site Log Feed ({activities.length})
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMsg && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(220, 252, 231, 0.95), rgba(240, 253, 244, 0.95))',
          border: '1px solid rgba(34, 197, 94, 0.3)',
          borderRadius: '16px',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#15803D',
          fontWeight: 700,
          fontSize: '13px',
          boxShadow: '0 4px 14px rgba(34, 197, 94, 0.12)'
        }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* MAIN VIEW: FORM OR FEED */}
      {activeTab === 'LOG' ? (
        <form onSubmit={handlePublish} style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
          gap: '24px',
          alignItems: 'stretch'
        }}>
          {/* Left Column: Form Controls */}
          <div className="dubai-card" style={{ 
            padding: '28px 30px', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '20px', 
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            height: '100%'
          }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Step 1: Work Item Title with Quick Presets */}
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  WORK ACTIVITY TITLE / TASK MILESTONE *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5th Floor Slab Casting & Concrete Pour"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />

                {/* Quick Template Presets */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 700 }}>Quick Presets:</span>
                  {[
                    '5th Floor Slab Casting',
                    'Retaining Wall Rebar Tying',
                    'External 9" Brickwork Masonry',
                    'Footing PCC & Shuttering',
                    'Electrical Conduit Laying'
                  ].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm({ ...form, title: preset })}
                      style={{
                        padding: '3px 10px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        background: '#F8FAFC',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#2563EB',
                        cursor: 'pointer'
                      }}
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Site & Specific Work Zone */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    CONSTRUCTION PROJECT SITE *
                  </label>
                  <select
                    required
                    value={form.project_id}
                    onChange={e => setForm({ ...form, project_id: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.project_name} ({p.site_location || 'Active Site'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    WORK ZONE / FLOOR / WING *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tower B - 5th Floor Slab"
                    value={form.workZone}
                    onChange={e => setForm({ ...form, workZone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Step 3: Work Category & Shift Timing */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    TRADE CLASSIFICATION
                  </label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    <option value="Civil Structure">Civil Structure (RCC / Concreting)</option>
                    <option value="Rebar & Steel">Rebar & Steel Shuttering</option>
                    <option value="Brickwork & Masonry">Brickwork & Block Masonry</option>
                    <option value="Earthwork & Foundation">Earthwork & Foundation Excavation</option>
                    <option value="Plastering & Waterproofing">Plastering & Waterproofing</option>
                    <option value="MEP & Electrical">MEP / Electrical & Plumbing</option>
                    <option value="Finishing & Flooring">Finishing, Tiles & Flooring</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    SHIFT SCHEDULE
                  </label>
                  <select
                    value={form.shift}
                    onChange={e => setForm({ ...form, shift: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  >
                    <option value="General Day Shift (8:00 AM - 6:00 PM)">General Day Shift (8 AM - 6 PM)</option>
                    <option value="Night Concreting Shift (8:00 PM - 5:00 AM)">Night Concreting Shift (8 PM - 5 AM)</option>
                    <option value="Overtime / Extended Pour (6:00 PM - 10:00 PM)">Overtime / Extended Pour</option>
                  </select>
                </div>
              </div>

              {/* Step 4: Workforce / Gang Muster Deployment */}
              <div style={{
                background: '#F8FAFC',
                borderRadius: '14px',
                padding: '16px',
                border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HardHat size={15} color="#2563EB" />
                    <span>ON-SITE LABOUR GANG MUSTER</span>
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#2563EB', background: '#EFF6FF', padding: '2px 8px', borderRadius: '6px', border: '1px solid #BFDBFE' }}>
                    Total: {totalManpowerCalculated} Workers
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Masons</span>
                    <input
                      type="number"
                      value={form.masonsCount}
                      onChange={e => setForm({ ...form, masonsCount: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Helpers</span>
                    <input
                      type="number"
                      value={form.helpersCount}
                      onChange={e => setForm({ ...form, helpersCount: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Steel Fixers</span>
                    <input
                      type="number"
                      value={form.steelFixersCount}
                      onChange={e => setForm({ ...form, steelFixersCount: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Carpenters</span>
                    <input
                      type="number"
                      value={form.carpentersCount}
                      onChange={e => setForm({ ...form, carpentersCount: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                </div>
              </div>

              {/* Step 5: Materials Consumed Today */}
              <div style={{
                background: '#F8FAFC',
                borderRadius: '14px',
                padding: '16px',
                border: '1px solid #E2E8F0'
              }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                  <Package size={15} color="#D97706" />
                  <span>KEY RAW MATERIALS CONSUMED</span>
                </span>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Cement (Bags)</span>
                    <input
                      type="number"
                      value={form.cementConsumed}
                      onChange={e => setForm({ ...form, cementConsumed: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Steel Rebar (MT)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={form.steelConsumed}
                      onChange={e => setForm({ ...form, steelConsumed: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Sand (cft)</span>
                    <input
                      type="number"
                      value={form.sandConsumed}
                      onChange={e => setForm({ ...form, sandConsumed: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: 700, textAlign: 'center', background: '#fff' }}
                    />
                  </div>
                </div>
              </div>

              {/* Step 6: Engineer Incharge & Contractor Agency */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    SUPERVISING ENGINEER INCHARGE *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.supervisor}
                    onChange={e => setForm({ ...form, supervisor: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    CONTRACTOR / GANG AGENCY
                  </label>
                  <input
                    type="text"
                    value={form.contractorAgency}
                    onChange={e => setForm({ ...form, contractorAgency: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 800, color: '#334155', display: 'block', marginBottom: '6px' }}>
                  FIELD OBSERVATIONS & DETAILED WORK PROGRESS
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  placeholder="Details of concrete pour, slump test, curing status, cube moulds cast..."
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>

            {/* Bottom Actions inside Left Card */}
            <div style={{ paddingTop: '16px', borderTop: '1px solid #E2E8F0' }}>
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '14px',
                  fontSize: '14px',
                  fontWeight: 800,
                  background: '#0F172A',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
                  cursor: 'pointer',
                  border: 'none'
                }}
              >
                <CheckCircle2 size={18} />
                <span>Broadcast & Publish Daily Site Activity (DSR)</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Real-time Blueprint DSR & Audit Stream */}
          <div className="dubai-card" style={{ 
            padding: '28px 30px', 
            background: '#FFFFFF', 
            borderRadius: '20px', 
            border: '1px solid rgba(226, 232, 240, 0.9)', 
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '16px' 
          }}>
            {/* 1. Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10B981', display: 'inline-block', boxShadow: '0 0 10px rgba(16, 185, 129, 0.7)' }} />
                <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A', letterSpacing: '0.04em' }}>LIVE DSR PREVIEW SLIP</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: '#059669', background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '4px 11px', borderRadius: '7px' }}>
                  REALTIME SYNC
                </span>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#2563EB', background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '4px 11px', borderRadius: '7px' }}>
                  {form.date}
                </span>
              </div>
            </div>

            {/* 2. Active Work Package */}
            <div style={{ background: '#F8FAFC', padding: '16px 18px', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '4px' }}>
                Active Work Package & Location
              </div>
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0, lineHeight: 1.35 }}>
                {form.title || 'Untitled Site Activity'}
              </h3>
              <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <MapPin size={14} color="#2563EB" />
                {selectedProjObj?.project_name || 'Active Site'} • {form.workZone}
              </span>
            </div>

            {/* 3. KPI Matrix */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Total Gang Manpower</span>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                  {totalManpowerCalculated} Workers
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Shift Timing</span>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
                  {form.shift.includes('Night') ? 'Night Shift' : 'Day Shift'}
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Cement Consumed</span>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                  {form.cementConsumed || 0} Bags
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Steel Rebar</span>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                  {form.steelConsumed || 0} MT
                </div>
              </div>
            </div>

            {/* 4. Machinery & Weather */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Truck size={18} color="#2563EB" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 600 }}>Machinery On-Site</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{form.machineryUsed}</div>
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CloudSun size={18} color="#D97706" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 600 }}>Weather Condition</div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{form.weather}</div>
                </div>
              </div>
            </div>

            {/* 5. Supervising Engineer Incharge */}
            <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={18} color="#10B981" style={{ flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 600 }}>Supervising Engineer Incharge</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{form.supervisor}</div>
              </div>
            </div>

            {/* 6. Site Quality & Concrete Pour Checklist */}
            <div style={{ padding: '16px 18px', background: '#F8FAFC', borderRadius: '14px', border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} color="#10B981" />
                <span>Quality Assurance & Statutory Checks</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '11.5px', color: '#475569' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#10B981', fontWeight: 900 }}>✓</span> Slump Test Passed (110mm)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#10B981', fontWeight: 900 }}>✓</span> Cover Blocks Checked (50mm)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#10B981', fontWeight: 900 }}>✓</span> Cube Moulds Cast (6 Sets)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#10B981', fontWeight: 900 }}>✓</span> Line & Level Verified
                </div>
              </div>
            </div>

            {/* 7. Bottom Card Summary Aligned with Left Box Bottom */}
            <div style={{
              padding: '16px 18px',
              borderRadius: '14px',
              background: '#F1F5F9',
              fontSize: '11.5px',
              color: '#475569',
              lineHeight: 1.5,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <ShieldCheck size={18} color="#2563EB" style={{ flexShrink: 0 }} />
              <span>Daily Site Activity (DSR) logs sync live with Project Milestone schedules and Material deduction ledgers in MySQL.</span>
            </div>
          </div>
        </form>
      ) : (
        /* RECENT LOGGED ACTIVITIES FEED VIEW */
        <div className="dubai-card" style={{ padding: '24px', background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Historical Daily Site Progress (DSR) Logs
              </h3>
              <span style={{ fontSize: '12px', color: '#64748B' }}>Showing {filteredActivities.length} published field activity records from MySQL</span>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '10px',
                padding: '6px 12px',
                minWidth: '220px'
              }}>
                <Search size={14} color="#94A3B8" />
                <input 
                  type="text"
                  placeholder="Search DSR logs..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '12px',
                    width: '100%',
                    color: '#0F172A'
                  }}
                />
              </div>

              <select
                value={selectedSiteFilter}
                onChange={e => setSelectedSiteFilter(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '10px',
                  border: '1px solid #CBD5E1',
                  background: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0F172A'
                }}
              >
                <option value="ALL_SITES">All Construction Sites</option>
                {projects.map(p => (
                  <option key={p.id} value={String(p.id)}>{p.project_name}</option>
                ))}
              </select>

              <button 
                onClick={exportCSV}
                className="glass-pill"
                style={{
                  padding: '7px 14px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={13} />
                <span>Export CSV</span>
              </button>

              <button 
                onClick={() => window.print()}
                className="glass-pill"
                style={{
                  padding: '7px 14px',
                  borderRadius: '10px',
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#0F172A',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Printer size={13} />
                <span>Print DSR</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table className="dubai-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>DSR ID</th>
                  <th>ACTIVITY & WORK ZONE</th>
                  <th>SITE & ENGINEER</th>
                  <th>MANPOWER</th>
                  <th>SHIFT</th>
                  <th>STATUS</th>
                  <th>DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredActivities.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No site activities logged for the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredActivities.map(act => (
                    <tr key={act.id}>
                      <td style={{ fontWeight: 800, color: '#2563EB', fontSize: '12px' }}>
                        #DSR-{String(act.id).padStart(3, '0')}
                      </td>
                      <td>
                        <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                          {act.title || act.tasks_performed || 'Daily Site Progress'}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                          {act.work_area || 'Main Site Zone'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#334155', fontSize: '12.5px' }}>
                          {act.project_name || 'Active Site'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>
                          {act.engineer_incharge || 'Site Engineer'}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 800, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <HardHat size={13} color="#2563EB" />
                          {act.manpower_count || 0} Workers
                        </span>
                      </td>
                      <td>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: act.shift === 'NIGHT' ? '#FEF3C7' : '#EFF6FF',
                          color: act.shift === 'NIGHT' ? '#D97706' : '#2563EB'
                        }}>
                          {act.shift || 'DAY'}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: '#DCFCE7',
                          color: '#15803D'
                        }}>
                          <Check size={11} /> {act.status || 'Completed'}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap' }}>
                        {act.formatted_date || act.activity_date}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleDelete(act.id, act.title)}
                          style={{
                            padding: '5px 8px',
                            borderRadius: '8px',
                            border: '1px solid #FEE2E2',
                            background: '#FEF2F2',
                            color: '#EF4444',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                          title="Delete DSR record"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
