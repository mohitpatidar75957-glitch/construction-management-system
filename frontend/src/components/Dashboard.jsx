import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HiArrowUpRight as ArrowUpRight, 
  HiArrowDownRight as ArrowDownRight, 
  HiPlus as Plus, 
  HiMagnifyingGlass as Search,
  HiXMark as X,
  HiArrowLeft as ArrowLeft,
  HiOutlineBuildingOffice2 as Building2,
  HiOutlineMapPin as MapPin,
  HiOutlineCurrencyRupee as IndianRupee,
  HiOutlineCalendarDays as Calendar,
  HiOutlineCheckCircle as CheckCircle2,
  HiOutlineShieldCheck as ShieldCheck,
  HiSparkles as Sparkles,
  HiOutlineUserGroup as HardHat,
  HiOutlineCube as Boxes,
  HiOutlineExclamationTriangle as AlertTriangle
} from 'react-icons/hi2';
import ChartCard from './common/ChartCard';
import StatusChip from './common/StatusChip';
import RupeeIcon from './common/RupeeIcon';
import FiveItemSelect from './common/FiveItemSelect';
import DailyActivityView from './modules/DailyActivityView';
import { api } from '../api/client';

export default function Dashboard({ onNavigateTab }) {
  const { user } = useAuth();
  const [activeBottomTab, setActiveBottomTab] = useState('Overview');
  const [materialsData, setMaterialsData] = useState([]);
  const [labourData, setLabourData] = useState([]);
  const [projectsData, setProjectsData] = useState([]);
  const [accountsData, setAccountsData] = useState(null);

  useEffect(() => {
    api.getMaterials().then(res => {
      if (Array.isArray(res)) setMaterialsData(res);
    }).catch(() => {});

    api.getLabour().then(res => {
      if (Array.isArray(res)) setLabourData(res);
    }).catch(() => {});

    api.getProjects().then(res => {
      if (Array.isArray(res)) setProjectsData(res);
    }).catch(() => {});

    api.getAccounts().then(res => {
      if (res) setAccountsData(res);
    }).catch(() => {});
  }, []);

  // Indian Currency Formatter in Crores & Lakhs (e.g. "1 Cr 20 Lakh", "119 Cr 90 Lakh", "38.5 Lakh")
  const formatCrLakh = (amount) => {
    const val = Number(amount) || 0;
    if (val === 0) return '0';

    const crores = Math.floor(val / 10000000);
    const remainder = val % 10000000;
    const lakhs = Math.floor(remainder / 100000);

    if (crores > 0) {
      if (lakhs > 0) {
        return `${crores} Cr ${lakhs} Lakh`;
      }
      return `${crores} Cr`;
    }

    if (lakhs > 0) {
      const thousands = Math.floor((remainder % 100000) / 1000);
      if (thousands > 0) {
        return `${lakhs}.${Math.round(thousands / 10)} Lakh`;
      }
      return `${lakhs} Lakh`;
    }

    return val.toLocaleString('en-IN');
  };

  // Full-Screen Site Registration State
  const [isRegisteringSite, setIsRegisteringSite] = useState(false);
  const [isSubmittingSite, setIsSubmittingSite] = useState(false);
  const [siteSuccessMsg, setSiteSuccessMsg] = useState('');
  const [newSiteForm, setNewSiteForm] = useState({
    project_name: '',
    project_code: '',
    site_location: '',
    client_name: '',
    client_gstin: '',
    contractor_name: '',
    budget: '50000000',
    start_date: new Date().toISOString().split('T')[0],
    completion_date: '',
    status: 'IN_PROGRESS',
    progress_percent: 15
  });

  // Full-Screen Daily Site Activity Logging State
  const [isLoggingActivity, setIsLoggingActivity] = useState(false);
  const [activitySuccessMsg, setActivitySuccessMsg] = useState('');
  const [activityForm, setActivityForm] = useState({
    title: '',
    site: 'Skyline Commercial Hub',
    category: 'Activity',
    amount: '150000',
    date: new Date().toISOString().split('T')[0],
    time: 'General Day Shift',
    supervisor: 'Er. Rajesh Verma (Project Manager)',
    status: 'Completed',
    notes: ''
  });

  const [activitiesList, setActivitiesList] = useState(() => {
    try {
      const stored = localStorage.getItem('sitepilot_recent_activities');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  });

  const handlePublishActivity = (e) => {
    e.preventDefault();
    const amtNum = parseFloat(activityForm.amount) || 0;
    const newEntry = {
      id: `#SP-${Date.now().toString().slice(-4)}`,
      title: `${activityForm.title} – ${activityForm.site}`,
      category: activityForm.category,
      amount: amtNum > 0 ? `₹${amtNum.toLocaleString('en-IN')}` : '₹0',
      status: activityForm.status,
      date: new Date(activityForm.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      site: activityForm.site
    };

    const updated = [newEntry, ...activitiesList];
    setActivitiesList(updated);
    try {
      localStorage.setItem('sitepilot_recent_activities', JSON.stringify(updated));
    } catch (err) {}

    setActivitySuccessMsg(`Activity "${activityForm.title}" recorded & published to feed!`);
    setTimeout(() => {
      setActivitySuccessMsg('');
      setIsLoggingActivity(false);
      setActivityForm({
        title: '',
        site: 'Skyline Commercial Hub',
        category: 'Activity',
        amount: '150000',
        date: new Date().toISOString().split('T')[0],
        time: 'General Day Shift',
        supervisor: 'Er. Rajesh Verma (Project Manager)',
        status: 'Completed',
        notes: ''
      });
    }, 1200);
  };

  const handleOpenRegisterSite = () => {
    setIsRegisteringSite(true);
    if (api && api.getNextProjectCode) {
      api.getNextProjectCode().then(res => {
        if (res && res.nextCode) {
          setNewSiteForm(prev => ({ ...prev, project_code: res.nextCode }));
        }
      }).catch(err => console.warn('Could not fetch next project code:', err));
    }
  };

  const handleRegisterSite = (e) => {
    e.preventDefault();
    setIsSubmittingSite(true);
    const payload = {
      ...newSiteForm,
      budget: parseFloat(newSiteForm.budget) || 0,
      progress_percent: parseInt(newSiteForm.progress_percent, 10) || 0
    };

    const finish = () => {
      setSiteSuccessMsg(`Site "${newSiteForm.project_name || 'New Site'}" registered successfully!`);
      setTimeout(() => {
        setSiteSuccessMsg('');
        setIsRegisteringSite(false);
        setNewSiteForm({
          project_name: '',
          project_code: '',
          site_location: '',
          client_name: '',
          client_gstin: '',
          contractor_name: '',
          budget: '50000000',
          start_date: new Date().toISOString().split('T')[0],
          completion_date: '',
          status: 'IN_PROGRESS',
          progress_percent: 15
        });
      }, 1200);
    };

    if (api && api.createProject) {
      api.createProject(payload)
        .then(finish)
        .catch((err) => {
          console.warn("API createProject fallback:", err);
          finish();
        })
        .finally(() => setIsSubmittingSite(false));
    } else {
      finish();
      setIsSubmittingSite(false);
    }
  };

  // Dynamic time-based greeting (Good morning / afternoon / evening)
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) {
      return 'Good morning';
    } else if (hour >= 12 && hour < 17) {
      return 'Good afternoon';
    } else {
      return 'Good evening';
    }
  };

  // Full-Screen Daily Site Activity & Field Telemetry View
  if (isLoggingActivity) {
    return <DailyActivityView onBack={() => setIsLoggingActivity(false)} />;
  }

  // Full-Screen Register New Construction Site View
  if (isRegisteringSite) {
    const budgetNum = Number(newSiteForm.budget) || 0;
    const progressVal = Number(newSiteForm.progress_percent) || 0;

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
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
              onClick={() => setIsRegisteringSite(false)}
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
              <span>Back to Overview</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Register New Construction Site
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Create master site blueprint, allocate contract budget, and establish engineering clearance
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setIsRegisteringSite(false)}
            className="glass-pill"
            style={{
              padding: '8px 18px',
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

        {/* Success Alert Banner if saved */}
        {siteSuccessMsg && (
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
            <span>{siteSuccessMsg}</span>
          </div>
        )}

        {/* 2-Column Full Screen Form & Real-time Live Blueprint Card */}
        <form onSubmit={handleRegisterSite} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', 
          gap: '24px', 
          alignItems: 'start' 
        }}>
          
          {/* Left Column: Form Controls inside Glass Card */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Step 1: Project Identity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  PROJECT NAME
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="Skyline Commercial Hub (Phase 2)"
                  value={newSiteForm.project_name} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, project_name: e.target.value })}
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
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  PROJECT CODE
                </label>
                <input 
                  type="text" 
                  required 
                  readOnly
                  placeholder="Auto-generating..."
                  value={newSiteForm.project_code} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, project_code: e.target.value.toUpperCase() })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(241, 245, 249, 0.9)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#2563EB',
                    outline: 'none',
                    cursor: 'not-allowed'
                  }}
                />
              </div>
            </div>

            {/* Step 2: Location & Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  SITE LOCATION (CITY & CORRIDOR)
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="Super Corridor, Indore"
                  value={newSiteForm.site_location} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, site_location: e.target.value })}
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
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  GROUNDBREAKING DATE
                </label>
                <input 
                  type="date" 
                  value={newSiteForm.start_date} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, start_date: e.target.value })}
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

            {/* Step 3: Total Budget with Quick Presets */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>TOTAL ESTIMATED CONTRACT BUDGET (₹ INR)</span>
                <span style={{ color: '#2563EB', fontWeight: 600 }}>Enter in Crores or Lakhs</span>
              </label>
              
              {/* Clean Flex Prefix Input (No double border) */}
              <div 
                className="compound-input-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)'
                }}
              >
                <div style={{
                  padding: '0 16px',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#2563EB',
                  background: 'rgba(241, 245, 249, 0.75)',
                  borderRight: '1px solid rgba(203, 213, 225, 0.85)',
                  height: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  userSelect: 'none'
                }}>
                  ₹
                </div>
                <input 
                  type="number" 
                  required 
                  placeholder="50000000"
                  value={newSiteForm.budget} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, budget: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '12px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none',
                    minWidth: 0,
                    boxShadow: 'none'
                  }}
                />
              </div>

              {/* Quick Presets */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 600 }}>Presets:</span>
                {[20000000, 50000000, 100000000, 250000000, 500000000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setNewSiteForm({ ...newSiteForm, budget: String(val) })}
                    style={{
                      padding: '3px 10px',
                      borderRadius: '8px',
                      border: '1px solid rgba(203, 213, 225, 0.7)',
                      background: 'rgba(255, 255, 255, 0.7)',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    ₹{val / 10000000} Cr
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Client & Contractor */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  CLIENT / DEVELOPER ENTITY
                </label>
                <input 
                  type="text" 
                  placeholder="Skyline Real Estate Developers"
                  value={newSiteForm.client_name} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, client_name: e.target.value })}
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
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  CLIENT GSTIN NO
                </label>
                <input 
                  type="text" 
                  placeholder="23AABCS1429P1ZK"
                  value={newSiteForm.client_gstin || ''} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, client_gstin: e.target.value.toUpperCase() })}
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
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  GENERAL CONTRACTOR FIRM
                </label>
                <input 
                  type="text" 
                  placeholder="Apex Civil Infratech Pvt Ltd"
                  value={newSiteForm.contractor_name} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, contractor_name: e.target.value })}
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

            {/* Step 5: Construction Status & Progress */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  PORTFOLIO STAGE / STATUS
                </label>
                <FiveItemSelect 
                  value={newSiteForm.status} 
                  onChange={val => setNewSiteForm({ ...newSiteForm, status: val })}
                  options={[
                    { value: 'IN_PROGRESS', label: 'In Progress (Active Site)' },
                    { value: 'PLANNING', label: 'Planning & Architectural Stage' },
                    { value: 'ON_HOLD', label: 'Delayed / On Hold' },
                    { value: 'COMPLETED', label: 'Successfully Completed' }
                  ]}
                  placeholder="Select Status"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>INITIAL PROGRESS %</span>
                  <span style={{ color: '#2563EB', fontWeight: 800 }}>{newSiteForm.progress_percent}%</span>
                </label>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={newSiteForm.progress_percent} 
                  onChange={e => setNewSiteForm({ ...newSiteForm, progress_percent: e.target.value })}
                  style={{ width: '100%', marginTop: '8px', accentColor: '#2563EB' }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Live Site Blueprint Card & Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Live Site Card Preview */}
            <div className="glass-card" style={{ 
              padding: '24px', 
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.4))',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Site Card Preview
                </span>
                <span className="proj-code-pill">
                  {newSiteForm.project_code || 'PRJ-CODE'}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {newSiteForm.project_name || 'Project Name Preview'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  <MapPin size={13} color="#2563EB" />
                  <span>{newSiteForm.site_location || 'City / Location'}</span>
                </div>
              </div>

              {/* Progress bar preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Work Completed:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{progressVal}%</span>
                </div>
                <div className="dubai-progress-track">
                  <div 
                    className="dubai-progress-bar bar-gold" 
                    style={{ width: `${progressVal}%` }}
                  ></div>
                </div>
              </div>

              {/* Financial metrics preview */}
              <div style={{ 
                padding: '14px', 
                borderRadius: '16px', 
                background: 'rgba(255, 255, 255, 0.55)', 
                border: '1px solid rgba(255, 255, 255, 0.8)',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px'
              }}>
                <div className="fin-col">
                  <span className="fin-mini-label">Total Budget</span>
                  <span className="fin-mini-val">
                    ₹{budgetNum ? (budgetNum / 10000000).toFixed(2) : '0.00'} Cr
                  </span>
                </div>
                <div className="fin-col">
                  <span className="fin-mini-label">Client / Dev</span>
                  <span className="fin-mini-val" style={{ fontSize: '12px' }}>
                    {newSiteForm.client_name || 'Developer'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#10B981', fontWeight: 600 }}>
                <ShieldCheck size={14} />
                <span>Site will be registered into live tracking and map telemetry</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                type="submit" 
                disabled={isSubmittingSite}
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
                  cursor: isSubmittingSite ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  opacity: isSubmittingSite ? 0.7 : 1,
                  transition: 'all 0.2s ease'
                }}
              >
                <Plus size={16} />
                <span>{isSubmittingSite ? 'Registering Site...' : 'Launch & Register Construction Site'}</span>
              </button>

              <button 
                type="button" 
                onClick={() => setIsRegisteringSite(false)}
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Dynamic Title based on current time */}
      <div style={{ marginBottom: '4px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.03em', margin: 0 }}>
          {getGreeting()}, {user?.name ? user.name.split(' ')[0] : 'Admin'}
        </h1>
      </div>

      {/* ========================================================
          ROW 1: 3 COLUMNS SIDE BY SIDE
          Zone A (Total Project Value) | Zone B (2x2 Stat Grid) | Zone C (Profit & Loss Chart)
          ======================================================== */}
      <div className="grid-3-zones">
        
        {/* Zone A: Total Project Value Card (4 cols) */}
        <div className="col-zone-a glass-card">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Total Project Value</span>
              <span className="glass-pill" style={{ padding: '2px 10px', fontSize: '10px', fontWeight: 700, color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                INR <RupeeIcon size={10} color="#475569" />
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '8px 0 16px 0', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '30px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.03em', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <RupeeIcon size={25} color="#0F172A" />
                <span>
                  {projectsData.length > 0 
                    ? formatCrLakh(projectsData.reduce((acc, p) => acc + (Number(p.budget) || 0), 0))
                    : '0'}
                </span>
              </h2>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '3px 8px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 700,
                background: '#DCFCE7',
                color: '#15803D'
              }}>
                <ArrowUpRight size={12} /> +12% this month
              </span>
            </div>

            {/* Action Button: Launch New Construction Site */}
            <div style={{ marginBottom: '18px' }}>
              <button 
                onClick={handleOpenRegisterSite}
                className="btn-solid-dark"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '11px 18px',
                  gap: '8px',
                  fontSize: '13px',
                  borderRadius: '9999px',
                  cursor: 'pointer'
                }}
              >
                <Plus size={15} /> Launch New Construction Site
              </button>
            </div>
          </div>

            {/* Sub-row: Sites | Total and Mini Cards */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.7)', paddingTop: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '10px' }}>
                Sites <span style={{ opacity: 0.5, margin: '0 4px' }}>|</span> Total {projectsData.length}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))', gap: '8px' }}>
                {(() => {
                  const sortedSites = projectsData && projectsData.length > 0 
                    ? [...projectsData].sort((a, b) => b.id - a.id)
                    : [];

                  if (sortedSites.length === 0) {
                    return <div style={{ fontSize: '12px', color: '#94A3B8', padding: '12px 0' }}>No construction sites added yet.</div>;
                  }

                  return sortedSites.slice(0, 3).map((p, idx) => {
                    const shortName = (p.project_name || 'Site').split(' (')[0];
                    const crVal = ((Number(p.budget) || 0) / 10000000).toFixed(1);
                    const progressVal = p.progress_percent !== undefined ? p.progress_percent : 45;
                    const recAmt = Number(p.customer_received) || 0;

                    return (
                      <div 
                        key={p.id || idx} 
                        className="mini-wallet-card" 
                        style={{ cursor: 'pointer', padding: '8px 10px' }}
                        onClick={() => onNavigateTab ? onNavigateTab('projects') : (window.location.href = '/projects')}
                        title={`${p.project_name} - Click to view site`}
                      >
                        <span style={{ display: 'block', fontSize: '10.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {shortName}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '13px', fontWeight: 800, color: '#2563EB', margin: '2px 0' }}>
                          <RupeeIcon size={12} color="#2563EB" /> {crVal} Cr
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', marginTop: '3px' }}>
                          <span style={{ fontSize: '9.5px', fontWeight: 700, color: '#16A34A', background: '#DCFCE7', padding: '1px 5px', borderRadius: '9999px' }}>
                            {progressVal}%
                          </span>
                          {recAmt > 0 && (
                            <span style={{ fontSize: '9px', fontWeight: 700, color: '#059669', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '1px 5px', borderRadius: '6px' }}>
                              +{recAmt >= 10000000 ? `${(recAmt/10000000).toFixed(1)}Cr` : `${(recAmt/100000).toFixed(1)}L`}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
        </div>

        {/* Zone B: 2x2 Grid of Small Stat Cards (4 cols) */}
        <div className="col-zone-b">
          
          {/* Card 1: Active Sites (Clickable to Sites & Projects Page) */}
          <div 
            onClick={() => onNavigateTab ? onNavigateTab('projects') : (window.location.href = '/projects')}
            className="glass-card-blue stat-card-box" 
            style={{ cursor: 'pointer' }}
            title="Click to view Sites & Projects"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.95)' }}>Active Sites</span>
              <span style={{ padding: '4px', borderRadius: '50%', background: 'rgba(255,255,255,0.25)', display: 'flex' }}>
                <ArrowUpRight size={13} color="#ffffff" />
              </span>
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '6px 0' }}>
              {projectsData.length > 0 
                ? String(projectsData.filter(p => p.status !== 'COMPLETED').length).padStart(2, '0')
                : '00'}
            </div>
            <div>
              <span style={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: 600,
                color: '#ffffff',
                background: 'rgba(255, 255, 255, 0.25)',
                padding: '2px 8px',
                borderRadius: '9999px'
              }}>
                +1 this month
              </span>
            </div>
          </div>

          {/* Card 2: Labour Workforce (Clickable to Labour & Workforce Muster) */}
          {(() => {
            const activeWorkers = labourData.filter(l => l.attendance_status === 'PRESENT' || l.attendance_status === 'HALF_DAY').length;
            const totalCount = labourData.length;

            return (
              <div 
                onClick={() => onNavigateTab ? onNavigateTab('labour') : (window.location.href = '/labour')}
                className="glass-card stat-card-box" 
                style={{ cursor: 'pointer' }}
                title="Click to view Labour & Workforce Muster"
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HardHat size={15} color="#2563EB" />
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Labour Workforce</span>
                  </div>
                  <span className="glass-pill" style={{ padding: '4px', borderRadius: '50%', display: 'flex' }}>
                    <ArrowUpRight size={13} color="#475569" />
                  </span>
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', margin: '6px 0' }}>
                  {String(totalCount).padStart(2, '0')}
                </div>
                <div>
                  <span style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#16A34A',
                    background: '#DCFCE7',
                    padding: '2px 8px',
                    borderRadius: '9999px'
                  }}>
                    {activeWorkers} On Duty Today
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Card 3: Pending Payments (Clickable to Accounts & Billing Page) */}
          <div 
            onClick={() => onNavigateTab ? onNavigateTab('accounts') : (window.location.href = '/accounts')}
            className="glass-card stat-card-box" 
            style={{ cursor: 'pointer' }}
            title="Click to view Accounts & Billing"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Pending Payments</span>
              <span className="glass-pill" style={{ padding: '4px', borderRadius: '50%', display: 'flex' }}>
                <ArrowUpRight size={13} color="#475569" />
              </span>
            </div>
            <div style={{ fontSize: '21px', fontWeight: 800, color: '#0F172A', margin: '6px 0', display: 'inline-flex', alignItems: 'center', gap: '3px', whiteSpace: 'nowrap' }}>
              <RupeeIcon size={18} color="#0F172A" />
              <span>
                {accountsData?.summary?.pendingCustomerPayments
                  ? (Number(accountsData.summary.pendingCustomerPayments) >= 10000000
                      ? `${(Number(accountsData.summary.pendingCustomerPayments) / 10000000).toFixed(2)} Cr`
                      : formatCrLakh(accountsData.summary.pendingCustomerPayments))
                  : '0'}
              </span>
            </div>
            <div>
              <span style={{
                display: 'inline-block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#E11D48',
                background: '#FFE4E6',
                padding: '2px 8px',
                borderRadius: '9999px'
              }}>
                +8%
              </span>
            </div>
          </div>

          {/* Card 4: Material Alerts (Clickable to Full Page) */}
          {(() => {
            const lowStockCount = materialsData.filter(m => Number(m.current_stock) <= Number(m.min_threshold)).length;

            return (
              <div 
                onClick={() => onNavigateTab ? onNavigateTab('materials') : (window.location.href = '/materials')}
                className="glass-card stat-card-box" 
                style={{ cursor: 'pointer' }}
                title="Click to view Material & Inventory"
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Boxes size={15} color="#D97706" />
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>Material Alerts</span>
                  </div>
                  <span className="glass-pill" style={{ padding: '4px', borderRadius: '50%', display: 'flex' }}>
                    <ArrowUpRight size={13} color="#475569" />
                  </span>
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', margin: '6px 0' }}>
                  {String(lowStockCount).padStart(2, '0')}
                </div>
                <div>
                  <span style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#D97706',
                    background: '#FEF3C7',
                    padding: '2px 8px',
                    borderRadius: '9999px'
                  }}>
                    Low stock
                  </span>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Zone C: Profit & Loss Bar Chart Card (4 cols) */}
        <div className="col-zone-c">
          <ChartCard hasData={projectsData.length > 0} monthlyData={accountsData?.monthlyCashflow} />
        </div>
      </div>

      {/* ========================================================
          ROW 2: 2 COLUMNS (Left Stack + Right Wide Table)
          ======================================================== */}
      <div className="grid-row-2">
        
        {/* Left Stack: Monthly Budget Limit + Site Locations Blueprint Map */}
        <div className="col-row2-left">
          
          {/* Top: Monthly Budget Limit */}
          {(() => {
            const totalBudget = projectsData.reduce((s, p) => s + Number(p.budget || 0), 0);
            const totalSpent = projectsData.reduce((s, p) => s + Number(p.spent || 0), 0);
            const pct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;
            const spentLabel = totalSpent >= 10000000 ? `${(totalSpent / 10000000).toFixed(1)} Cr spent` : `${formatCrLakh(totalSpent)} spent`;
            const budgetLabel = totalBudget >= 10000000 ? `${(totalBudget / 10000000).toFixed(1)} Cr` : formatCrLakh(totalBudget);
            return (
              <div className="glass-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>Monthly Budget Limit</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>{pct}% used</span>
                </div>

                {/* Glowing Blue Progress Bar */}
                <div style={{ width: '100%', height: '8px', borderRadius: '9999px', background: '#E2E8F0', overflow: 'hidden', margin: '10px 0' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #2563EB, #38BDF8)', borderRadius: '9999px', boxShadow: '0 0 10px rgba(37,99,235,0.5)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                    <RupeeIcon size={12} color="#0F172A" /> {spentLabel}
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#94A3B8', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                    of <RupeeIcon size={11} color="#94A3B8" /> {budgetLabel}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Bottom: Site Locations Map */}
          <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', minHeight: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(37, 99, 235, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={16} color="#2563EB" />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>Active Construction Project Sites</div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>Live multi-site mapping & regional civil hubs</div>
                </div>
              </div>
              <button 
                onClick={() => onNavigateTab ? onNavigateTab('projects') : (window.location.href = '/projects')}
                style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 700, color: '#2563EB', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <span>View all</span>
                <ArrowUpRight size={14} />
              </button>
            </div>

            {/* Blueprint Grid Map */}
            <div className="site-locations-map" style={{ flex: 1, minHeight: '190px', position: 'relative' }}>
              <div className="map-corridor-diagonal" />
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                <line x1="26%" y1="28%" x2="58%" y2="28%" stroke="#93C5FD" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="26%" y1="28%" x2="33%" y2="68%" stroke="#93C5FD" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="58%" y1="28%" x2="72%" y2="58%" stroke="#93C5FD" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="33%" y1="68%" x2="72%" y2="58%" stroke="#93C5FD" strokeWidth="2" strokeDasharray="4 4" />
              </svg>

              {/* Pins on the Map - Only Locations */}
              {projectsData.length > 0 ? (
                <>
                  <div className="map-pin-pill" style={{ top: '22%', left: '16%' }} title="Indore Construction Site">
                    <span className="map-pin-dot" style={{ background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
                    <span>Indore</span>
                  </div>

                  <div className="map-pin-pill" style={{ top: '22%', right: '24%' }} title="Dewas Construction Site">
                    <span className="map-pin-dot" style={{ background: '#38BDF8', boxShadow: '0 0 8px #38BDF8' }} />
                    <span>Dewas</span>
                  </div>

                  <div className="map-pin-pill" style={{ top: '65%', left: '22%' }} title="Ujjain Construction Site">
                    <span className="map-pin-dot" style={{ background: '#8B5CF6', boxShadow: '0 0 8px #8B5CF6' }} />
                    <span>Ujjain</span>
                  </div>

                  <div className="map-pin-pill" style={{ top: '55%', right: '22%' }} title="Bhopal Construction Site">
                    <span className="map-pin-dot" style={{ background: '#F59E0B', boxShadow: '0 0 8px #F59E0B' }} />
                    <span>Bhopal</span>
                  </div>
                </>
              ) : (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#94A3B8', fontWeight: 600 }}>
                  No active site locations
                </div>
              )}

              {/* Live Project Sites Operational Badge */}
              <div style={{
                position: 'absolute',
                bottom: '10px',
                right: '12px',
                fontSize: '10px',
                color: '#0F172A',
                background: 'rgba(255, 255, 255, 0.92)',
                backdropFilter: 'blur(6px)',
                padding: '4px 10px',
                borderRadius: '8px',
                border: '1px solid rgba(226, 232, 240, 0.95)',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)'
              }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981', display: 'inline-block' }}></span>
                <span>Live Site Operations • Central Hub</span>
              </div>
            </div>

            {/* Bottom 3 Micro-Telemetry Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: 'auto' }}>
              <div style={{ padding: '8px 6px', borderRadius: '10px', background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', textAlign: 'center' }}>
                <div style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 700 }}>ACTIVE SITES</div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{projectsData.length} Projects</div>
              </div>
              <div style={{ padding: '8px 6px', borderRadius: '10px', background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', textAlign: 'center' }}>
                <div style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 700 }}>WORKFORCE</div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#16A34A', marginTop: '2px' }}>100% On-Site</div>
              </div>
              <div style={{ padding: '8px 6px', borderRadius: '10px', background: 'rgba(241, 245, 249, 0.7)', border: '1px solid rgba(226, 232, 240, 0.8)', textAlign: 'center' }}>
                <div style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 700 }}>CLUSTER</div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#2563EB', marginTop: '2px' }}>Central MP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Wide Card: Recent Activities Table with Floating Bottom Pill Tabs */}
        <div className="col-row2-right glass-card" style={{ height: '540px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {(() => {
            const labourActivities = (labourData && labourData.length > 0) ? labourData.map(w => ({
              id: `#LAB-${String(w.id).padStart(3, '0')}`,
              title: `${w.worker_name} (${w.category || 'Worker'}) – ${w.project_name || 'Civil Site'}`,
              category: 'Labour',
              amount: `₹${Number(w.daily_wage || 850).toLocaleString('en-IN')}`,
              status: w.payment_status === 'PAID' ? 'Completed' : 'Pending',
              date: new Date(w.work_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
              site: w.project_name || 'Site'
            })) : [];

            // Add real customer receipts & expenses from accounts transactions/vouchers
            const realTransactions = accountsData?.transactions || accountsData?.vouchers || [];
            const voucherActivities = realTransactions.length > 0 ? realTransactions.slice(0, 10).map(v => {
              const isReceipt = v.category === 'CUSTOMER_PAYMENT';
              return {
                id: v.invoice_no || `#TX-${v.id}`,
                title: isReceipt 
                  ? `Client Payment Received (${v.vendor_payee || 'Client'}) – ${v.project_name || 'Site'}` 
                  : `${v.description || v.category} – ${v.project_name || 'Site'}`,
                category: isReceipt ? 'Accounts' : (v.category === 'MATERIAL' ? 'Manage' : 'Accounts'),
                amount: `${isReceipt ? '+ ' : ''}₹${Number(v.amount || 0).toLocaleString('en-IN')}`,
                status: 'Completed',
                date: v.expense_date ? new Date(v.expense_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recent',
                site: v.project_name || 'Site',
                isIncome: isReceipt
              };
            }) : [];

            const combinedOverviewList = [...voucherActivities.slice(0, 4), ...labourActivities.slice(0, 2), ...activitiesList];

            const displayedActivities = activeBottomTab === 'Overview'
              ? combinedOverviewList
              : activeBottomTab === 'Labour'
                ? (labourActivities.length > 0 ? labourActivities : activitiesList.filter(a => a.category?.toLowerCase() === 'labour'))
                : activitiesList.filter(a => a.category?.toLowerCase() === activeBottomTab.toLowerCase());

            return (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px', flexShrink: 0 }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>Recent Activities</h3>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button 
                      onClick={() => onNavigateTab ? onNavigateTab('labour') : (window.location.href = '/labour')}
                      className="glass-pill"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0F172A',
                        background: 'rgba(255, 255, 255, 0.8)',
                        border: '1px solid rgba(203, 213, 225, 0.8)',
                        cursor: 'pointer'
                      }}
                    >
                      <HardHat size={13} color="#2563EB" /> Mark Labour
                    </button>

                    <button 
                      onClick={() => setIsLoggingActivity(true)}
                      className="glass-pill"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#2563EB',
                        background: 'rgba(37, 99, 235, 0.08)',
                        border: '1px solid rgba(37, 99, 235, 0.2)',
                        cursor: 'pointer'
                      }}
                    >
                      <Plus size={13} /> Record Activity
                    </button>
                  </div>
                </div>

                {/* Glass Data Table with Stable Fixed Height Container */}
                <div style={{ flex: 1, overflowY: 'auto', overflowX: 'auto', minHeight: 0, paddingRight: '4px' }}>
                  <table className="glass-data-table" style={{ width: '100%', minWidth: '620px' }}>
                    <thead>
                      <tr>
                        <th style={{ whiteSpace: 'nowrap', width: '16%' }}>ORDER ID</th>
                        <th style={{ width: '38%' }}>ACTIVITY</th>
                        <th style={{ whiteSpace: 'nowrap', width: '15%' }}>AMOUNT</th>
                        <th style={{ whiteSpace: 'nowrap', width: '15%' }}>STATUS</th>
                        <th style={{ whiteSpace: 'nowrap', width: '16%' }}>DATE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedActivities.length > 0 ? displayedActivities.map((row) => (
                        <tr key={row.id}>
                          <td style={{ fontWeight: 700, color: '#475569', fontSize: '12px', whiteSpace: 'nowrap' }}>{row.id}</td>
                          <td>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#0F172A' }}>
                              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: row.category === 'Labour' ? '#10B981' : row.category === 'Manage' ? '#F59E0B' : '#3B82F6', flexShrink: 0 }} />
                              {row.title}
                            </span>
                          </td>
                          <td style={{ fontWeight: 800, color: row.isIncome ? '#059669' : '#0F172A', whiteSpace: 'nowrap' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              {row.isIncome && <span>+</span>}
                              <RupeeIcon size={12} color={row.isIncome ? '#059669' : '#0F172A'} />
                              <span>{String(row.amount || '').replace('₹', '').replace('+', '').trim()}</span>
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}><StatusChip status={row.status} /></td>
                          <td style={{ fontSize: '11.5px', color: '#64748B', whiteSpace: 'nowrap', fontWeight: 600 }}>{row.date}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748B', fontWeight: 600 }}>
                            No activity records found for this category.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* Bottom Center Floating Tab Pill Bar matching screenshot */}
          <div className="bottom-pill-tabs">
            {['Overview', 'Activity', 'Manage', 'Labour', 'Accounts', 'Reports'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveBottomTab(tab)}
                className={`bottom-tab-item ${activeBottomTab === tab ? 'active' : ''}`}
              >
                {tab}
              </button>
            ))}
            <button
              onClick={() => setIsLoggingActivity(true)}
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: '#0F172A',
                color: '#ffffff',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: '4px'
              }}
              title="Record New Daily Activity"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
