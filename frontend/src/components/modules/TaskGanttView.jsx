import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Building2, 
  ArrowRight, 
  ArrowLeft, 
  TrendingUp, 
  Filter, 
  Check, 
  Edit2, 
  FileText, 
  Sliders, 
  ChevronRight, 
  ShieldCheck, 
  Sparkles,
  Trash2,
  RefreshCw,
  Search,
  Flag,
  User
} from 'lucide-react';
import api from '../../services/api';
import FiveItemSelect from '../common/FiveItemSelect';

export default function TaskGanttView() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSite, setSelectedSite] = useState('ALL_SITES');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [newMilestone, setNewMilestone] = useState({
    name: '',
    phase: 'Superstructure',
    project_id: '',
    start: new Date().toISOString().split('T')[0],
    end: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    lead: 'SitePilot Infratech Pvt Ltd',
    weight: '15',
    priority: 'MEDIUM',
    demandTrigger: ''
  });

  // Load tasks and projects live from MySQL
  const loadData = async () => {
    try {
      setLoading(true);
      const [taskRes, projRes] = await Promise.all([
        api.get('/modules/tasks'),
        api.get('/projects')
      ]);
      const taskData = Array.isArray(taskRes) ? taskRes : (taskRes?.data || []);
      const projData = Array.isArray(projRes) ? projRes : (projRes?.data || []);

      setTasks(taskData);
      setProjects(projData);

      if (projData.length > 0 && !newMilestone.project_id) {
        setNewMilestone(prev => ({ ...prev, project_id: projData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load project tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateMilestone = async (e) => {
    e.preventDefault();
    if (!newMilestone.name.trim()) return;

    try {
      const payload = {
        project_id: newMilestone.project_id || (projects[0]?.id || 1),
        task_name: newMilestone.name.trim(),
        phase: newMilestone.phase,
        start_date: newMilestone.start,
        end_date: newMilestone.end,
        progress_percent: 0,
        assigned_to: newMilestone.lead || 'Site Engineering Team',
        weightage: parseFloat(newMilestone.weight) || 15,
        priority: newMilestone.priority || 'MEDIUM',
        status: 'TODO',
        billing_trigger: newMilestone.demandTrigger || null
      };

      const res = await api.post('/modules/tasks', payload);
      const created = res?.data || res;
      setTasks(prev => [created, ...prev]);

      setSuccessMsg(`Milestone "${payload.task_name}" created and added to master schedule in MySQL!`);
      setTimeout(() => {
        setSuccessMsg('');
        setShowAdd(false);
      }, 1200);

      setNewMilestone({
        name: '',
        phase: 'Superstructure',
        project_id: projects[0]?.id || '',
        start: new Date().toISOString().split('T')[0],
        end: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        lead: 'SitePilot Infratech Pvt Ltd',
        weight: '15',
        priority: 'MEDIUM',
        demandTrigger: ''
      });
    } catch (err) {
      console.error('Failed to create task milestone:', err);
      alert('Failed to save milestone to MySQL.');
    }
  };

  const handleUpdateProgress = async (id, newProgress) => {
    const val = Math.min(100, Math.max(0, parseInt(newProgress) || 0));
    let nextStatus = val === 100 ? 'COMPLETED' : val > 0 ? 'IN_PROGRESS' : 'TODO';

    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, progress_percent: val, status: nextStatus } : t));

    try {
      await api.put(`/modules/tasks/${id}`, {
        progress_percent: val,
        status: nextStatus
      });
    } catch (err) {
      console.error('Failed to sync progress with MySQL:', err);
    }
  };

  const handleToggleStatus = async (task) => {
    const statusCycle = {
      'TODO': 'IN_PROGRESS',
      'IN_PROGRESS': 'COMPLETED',
      'COMPLETED': 'TODO',
      'REVIEW': 'COMPLETED'
    };
    const nextStatus = statusCycle[task.status] || 'IN_PROGRESS';
    const nextProgress = nextStatus === 'COMPLETED' ? 100 : (nextStatus === 'TODO' ? 0 : (task.progress_percent || 50));

    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: nextStatus, progress_percent: nextProgress } : t));

    try {
      await api.put(`/modules/tasks/${task.id}`, {
        status: nextStatus,
        progress_percent: nextProgress
      });
    } catch (err) {
      console.error('Failed to update status in MySQL:', err);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleDelete = (id, name) => {
    setDeleteTarget({ id, name: name || 'this task' });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    try {
      await api.delete(`/modules/tasks/${id}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      setSuccessMsg('Milestone task deleted from database.');
      setTimeout(() => setSuccessMsg(''), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter tasks
  const siteTasks = selectedSite === 'ALL_SITES' 
    ? tasks 
    : tasks.filter(t => String(t.project_id) === String(selectedSite));

  const filteredTasks = siteTasks.filter(t => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || 
      (t.task_name || '').toLowerCase().includes(q) ||
      (t.phase || '').toLowerCase().includes(q) ||
      (t.assigned_to || '').toLowerCase().includes(q) ||
      (t.project_name || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Calculate weighted progress
  const totalWeight = siteTasks.reduce((s, t) => s + (parseInt(t.weightage) || 10), 0) || 1;
  const weightedProgress = Math.round(siteTasks.reduce((s, t) => s + ((t.progress_percent || 0) * (parseInt(t.weightage) || 10)), 0) / totalWeight) || 0;
  const completedCount = siteTasks.filter(t => t.status === 'COMPLETED').length;
  const activeCount = siteTasks.filter(t => t.status === 'IN_PROGRESS').length;
  const todoCount = siteTasks.filter(t => t.status === 'TODO' || !t.status).length;
  const criticalCount = siteTasks.filter(t => t.priority === 'CRITICAL' || t.priority === 'HIGH').length;

  const selectedProjObj = projects.find(p => String(p.id) === String(newMilestone.project_id)) || projects[0];

  // Dedicated Full-Screen Add Milestone Page (Equal-Height Balanced Layout)
  if (showAdd) {
    return (
      <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          flexWrap: 'nowrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 auto', minWidth: 0 }}>
            <button 
              type="button" 
              onClick={() => setShowAdd(false)}
              className="glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '12px',
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#0F172A',
                cursor: 'pointer',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
                flexShrink: 0
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Gantt Schedule</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Schedule Construction Milestone <span className="amp">&</span> Critical Path
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Set up work package timelines, assign contractor execution leads, and link customer billing triggers
              </span>
            </div>
          </div>

          <button 
            type="button" 
            onClick={() => setShowAdd(false)}
            className="glass-pill"
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '9999px',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            Cancel <span className="amp">&</span> Exit
          </button>
        </div>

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
            boxShadow: '0 4px 14px rgba(34, 197, 94, 0.12)',
            marginBottom: '20px'
          }}>
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 2-Column Equal-Height Side-by-Side Form (Never Stacking, No Gaps) */}
        <form onSubmit={handleCreateMilestone} style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
          gap: '24px',
          alignItems: 'stretch',
          width: '100%'
        }}>
          {/* Left Column: Form Controls */}
          <div className="dubai-card" style={{ 
            padding: '28px 30px', 
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            gap: '18px',
            height: '100%'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                  MILESTONE / WORK PACKAGE TITLE *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. 7th Floor Slab Casting & Shuttering De-shuttering"
                  value={newMilestone.name} 
                  onChange={e => setNewMilestone({ ...newMilestone, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    CONSTRUCTION PROJECT SITE *
                  </label>
                  <FiveItemSelect
                    value={newMilestone.project_id}
                    onChange={val => setNewMilestone({ ...newMilestone, project_id: val })}
                    options={projects.map(p => ({
                      value: p.id,
                      label: `${p.project_name} (${p.site_location || 'Active Site'})`
                    }))}
                    placeholder="Select Project Site..."
                    buttonStyle={{
                      padding: '11px 16px',
                      fontSize: '13px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    CONSTRUCTION PHASE *
                  </label>
                  <FiveItemSelect
                    value={newMilestone.phase}
                    onChange={val => setNewMilestone({ ...newMilestone, phase: val })}
                    options={[
                      { value: 'Foundation', label: 'Foundation & Earthwork' },
                      { value: 'Substructure', label: 'Substructure & Raft' },
                      { value: 'Superstructure', label: 'Superstructure & RCC Frame' },
                      { value: 'Masonry', label: 'Brickwork & AAC Masonry' },
                      { value: 'MEP Infrastructure', label: 'MEP Conduits & Plumbing' },
                      { value: 'Finishing', label: 'Plaster & Flooring' },
                      { value: 'Handover', label: 'Testing & Client Handover' }
                    ]}
                    placeholder="Select Phase..."
                    buttonStyle={{
                      padding: '11px 16px',
                      fontSize: '13px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    START DATE *
                  </label>
                  <input 
                    type="date" 
                    required
                    value={newMilestone.start} 
                    onChange={e => setNewMilestone({ ...newMilestone, start: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 16px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    TARGET COMPLETION DATE *
                  </label>
                  <input 
                    type="date" 
                    required
                    value={newMilestone.end} 
                    onChange={e => setNewMilestone({ ...newMilestone, end: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 16px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    ASSIGNED CONTRACTOR / EXECUTION LEAD *
                  </label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Devendra Shuttering Agency"
                    value={newMilestone.lead} 
                    onChange={e => setNewMilestone({ ...newMilestone, lead: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 16px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    CRITICAL PRIORITY *
                  </label>
                  <FiveItemSelect
                    value={newMilestone.priority}
                    onChange={val => setNewMilestone({ ...newMilestone, priority: val })}
                    options={[
                      { value: 'LOW', label: 'Low Priority' },
                      { value: 'MEDIUM', label: 'Medium Priority' },
                      { value: 'HIGH', label: 'High Priority' },
                      { value: 'CRITICAL', label: 'Critical Path Priority' }
                    ]}
                    placeholder="Select Priority..."
                    buttonStyle={{
                      padding: '11px 16px',
                      fontSize: '13px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '0.6fr 1.4fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    WEIGHTAGE (%)
                  </label>
                  <input 
                    type="number" 
                    required
                    placeholder="15"
                    value={newMilestone.weight} 
                    onChange={e => setNewMilestone({ ...newMilestone, weight: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 16px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '7px' }}>
                    LINKED BILLING STAGE TRIGGER (OPTIONAL)
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Triggers Demand Note #04 (Upon 100% Casting Sign-off)"
                    value={newMilestone.demandTrigger} 
                    onChange={e => setNewMilestone({ ...newMilestone, demandTrigger: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 16px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{
              padding: '16px 18px',
              borderRadius: '14px',
              background: '#F1F5F9',
              fontSize: '12.5px',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              lineHeight: 1.5,
              marginTop: '10px'
            }}>
              <ShieldCheck size={18} color="#2563EB" style={{ flexShrink: 0 }} />
              <span>Milestones automatically update the Critical Path delay score and sync with Customer Demand Note invoicing.</span>
            </div>
          </div>

          {/* Right Column: Live Gantt Preview Card */}
          <div className="dubai-card" style={{
            padding: '28px 30px',
            background: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '18px',
            height: '100%'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Milestone Gantt Preview
                </span>
                <span className="glass-pill" style={{ padding: '5px 12px', fontSize: '12px', fontWeight: 800, color: '#2563EB', background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                  TODO • {newMilestone.priority}
                </span>
              </div>

              <div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {newMilestone.phase}
                </span>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', margin: '4px 0 8px 0', lineHeight: 1.35 }}>
                  {newMilestone.name || 'Milestone Title Preview'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    padding: '5px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}>
                    <Building2 size={14} color="#2563EB" style={{ flexShrink: 0 }} />
                    <span style={{ color: '#475569', fontWeight: 600 }}>Site:</span>
                    <span style={{ color: '#0F172A', fontWeight: 700 }}>{selectedProjObj?.project_name || 'Active Site'}</span>
                  </div>

                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    padding: '5px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}>
                    <User size={14} color="#D97706" style={{ flexShrink: 0 }} />
                    <span style={{ color: '#475569', fontWeight: 600 }}>Lead:</span>
                    <span style={{ color: '#0F172A', fontWeight: 700 }}>{newMilestone.lead || 'Site Engineering Team'}</span>
                  </div>
                </div>
              </div>

              <div style={{
                padding: '16px 18px',
                borderRadius: '16px',
                background: '#F8FAFC',
                border: '1px solid rgba(226, 232, 240, 0.9)',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '14px'
              }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700, letterSpacing: '0.03em' }}>SCHEDULE DURATION</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                    {newMilestone.start} → {newMilestone.end}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700, letterSpacing: '0.03em' }}>PROJECT WEIGHTAGE</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#2563EB', marginTop: '3px' }}>
                    {newMilestone.weight || 15}% of Total Scope
                  </div>
                </div>
              </div>

              {/* Work Execution Window Track */}
              <div style={{
                padding: '12px 16px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #F0FDF4 0%, #F8FAFC 100%)',
                border: '1px solid #DCFCE7'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#166534' }}>
                    Planned Timeline Window
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 800, color: '#15803D' }}>
                    {Math.max(1, Math.round((new Date(newMilestone.end) - new Date(newMilestone.start)) / (1000 * 60 * 60 * 24)))} Calendar Days
                  </span>
                </div>
                <div style={{ width: '100%', height: '7px', background: '#E2E8F0', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, #10B981, #2563EB)', borderRadius: '9999px' }}></div>
                </div>
              </div>

              {newMilestone.demandTrigger ? (
                <div style={{ padding: '14px 16px', borderRadius: '14px', background: '#F0FDF4', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#15803D', fontWeight: 600 }}>
                  <ShieldCheck size={18} />
                  <span>Linked Trigger: <b>{newMilestone.demandTrigger}</b></span>
                </div>
              ) : (
                <div style={{ padding: '14px 16px', borderRadius: '14px', background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '12.5px', color: '#64748B', lineHeight: 1.5 }}>
                  Optional: Link a customer demand note trigger to automatically notify client accounts upon 100% completion.
                </div>
              )}
            </div>

            {/* Action Buttons Inside the Card at Bottom */}
            <div style={{ 
              display: 'flex', 
              gap: '14px', 
              paddingTop: '18px', 
              borderTop: '1px solid rgba(226, 232, 240, 0.8)',
              marginTop: 'auto' 
            }}>
              <button 
                type="button" 
                onClick={() => setShowAdd(false)}
                className="glass-pill"
                style={{
                  padding: '13px 24px',
                  borderRadius: '9999px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#475569',
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button 
                type="submit" 
                style={{
                  flex: 1,
                  padding: '13px 24px',
                  borderRadius: '9999px',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                }}
              >
                <Plus size={18} />
                <span>Publish Milestone to Schedule</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Standard Gantt View
  return (
    <div className="module-view-container animate-fade-in">
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Task Scheduling <span className="amp">&</span> Gantt Timeline</h2>
          <p className="module-subtitle">Milestone dependencies, critical path tracking, interactive work completion sliders <span className="amp">&</span> delay alerts</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ width: '220px' }}>
            <FiveItemSelect 
              value={selectedSite}
              onChange={val => setSelectedSite(val)}
              options={[
                { value: 'ALL_SITES', label: `All Active Sites (${projects.length})` },
                ...projects.map(p => ({
                  value: String(p.id),
                  label: p.project_name
                }))
              ]}
              buttonStyle={{
                height: '38px',
                borderRadius: '12px',
                fontSize: '12.5px',
                fontWeight: 600,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF'
              }}
            />
          </div>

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
            className="btn-dubai-gold" 
            onClick={() => setShowAdd(true)}
            style={{
              padding: '10px 20px',
              borderRadius: '12px',
              background: '#0F172A',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              border: 'none',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
            }}
          >
            <Plus size={16} />
            <span>Schedule Milestone</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(220, 252, 231, 0.95), rgba(240, 253, 244, 0.95))',
          border: '1px solid rgba(34, 197, 94, 0.3)',
          borderRadius: '16px',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#15803D',
          fontWeight: 700,
          fontSize: '13px',
          boxShadow: '0 4px 14px rgba(34, 197, 94, 0.12)',
          marginBottom: '18px'
        }}>
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Overall Weighted Progress</span>
            <span className="fin-icon-pill icon-gold" style={{ background: '#FEF3C7', padding: '8px', borderRadius: '10px', color: '#D97706' }}><TrendingUp size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '10px' }}>{weightedProgress}%</div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Completion score against master baseline</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Completed Milestones</span>
            <span className="fin-icon-pill icon-green" style={{ background: '#DCFCE7', padding: '8px', borderRadius: '10px', color: '#15803D' }}><CheckCircle2 size={18} /></span>
          </div>
          <div className="fin-val text-green" style={{ fontSize: '24px', fontWeight: 900, color: '#15803D', marginTop: '10px' }}>{completedCount} Major Phases</div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>100% sign-off certificates recorded</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Active Work Packages</span>
            <span className="fin-icon-pill icon-amber" style={{ background: '#EFF6FF', padding: '8px', borderRadius: '10px', color: '#2563EB' }}><Clock size={18} /></span>
          </div>
          <div className="fin-val text-amber" style={{ fontSize: '24px', fontWeight: 900, color: '#2563EB', marginTop: '10px' }}>{activeCount} On-site Crews</div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>In-progress execution packages</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Critical Priority Path</span>
            <span className="fin-icon-pill icon-rose" style={{ background: '#FEE2E2', padding: '8px', borderRadius: '10px', color: '#EF4444' }}><Flag size={18} /></span>
          </div>
          <div className="fin-val text-rose" style={{ fontSize: '24px', fontWeight: 900, color: criticalCount > 0 ? '#DC2626' : '#15803D', marginTop: '10px' }}>
            {criticalCount} Critical Tasks
          </div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>High-priority execution deadlines</div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All Milestones (${siteTasks.length})` },
            { id: 'IN_PROGRESS', label: `In Progress (${activeCount})` },
            { id: 'COMPLETED', label: `Completed (${completedCount})` },
            { id: 'TODO', label: `Upcoming / Planned (${todoCount})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`glass-pill ${statusFilter === tab.id ? 'active' : ''}`}
              style={{
                padding: '7px 16px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '10px',
                border: statusFilter === tab.id ? '1px solid #0F172A' : '1px solid #CBD5E1',
                background: statusFilter === tab.id ? '#0F172A' : '#FFFFFF',
                color: statusFilter === tab.id ? '#ffffff' : '#64748B',
                boxShadow: statusFilter === tab.id ? '0 4px 14px rgba(15, 23, 42, 0.25)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '12px',
          padding: '8px 14px',
          minWidth: '260px'
        }}>
          <Search size={14} color="#94A3B8" />
          <input 
            type="text"
            placeholder="Search milestones, lead, phase..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '12.5px',
              width: '100%',
              color: '#0F172A'
            }}
          />
        </div>
      </div>

      {/* Interactive Gantt Timeline Card */}
      <div className="dubai-card clear-table-card" style={{ background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0', padding: '20px' }}>
        <div className="table-header-bar" style={{ paddingBottom: '14px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} color="#2563EB" />
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Master Construction Timeline <span className="amp">&</span> Progress Sliders ({selectedSite === 'ALL_SITES' ? 'All Active Sites' : (projects.find(p => String(p.id) === String(selectedSite))?.project_name || 'Selected Site')})
            </h3>
          </div>
          <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
            Showing {filteredTasks.length} milestone{filteredTasks.length !== 1 ? 's' : ''} from MySQL
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
          {filteredTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748B', fontSize: '13px' }}>
              No milestones found for the selected filter. Click <b>"Schedule Milestone"</b> to add one.
            </div>
          ) : (
            filteredTasks.map(t => {
              const isDone = t.status === 'COMPLETED';
              const isCritical = t.priority === 'CRITICAL' || t.priority === 'HIGH';
              const prog = t.progress_percent || 0;

              return (
                <div 
                  key={t.id} 
                  style={{ 
                    padding: '20px 22px', 
                    borderRadius: '16px', 
                    background: '#F8FAFC', 
                    border: isDone ? '1px solid #BBF7D0' : isCritical ? '1px solid #FECACA' : '1px solid #E2E8F0',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '14px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {t.phase || 'General'}
                        </span>
                        <span style={{ fontSize: '10.5px', color: '#94A3B8' }}>•</span>
                        <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                          {t.project_name || 'Active Construction Site'}
                        </span>
                        {t.priority && (
                          <span style={{
                            fontSize: '10.5px',
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: '6px',
                            background: t.priority === 'CRITICAL' ? '#FEF2F2' : t.priority === 'HIGH' ? '#FFFBEB' : '#EFF6FF',
                            color: t.priority === 'CRITICAL' ? '#DC2626' : t.priority === 'HIGH' ? '#D97706' : '#2563EB',
                            border: t.priority === 'CRITICAL' ? '1px solid #FECACA' : t.priority === 'HIGH' ? '1px solid #FDE68A' : '1px solid #BFDBFE'
                          }}>
                            {t.priority} PRIORITY
                          </span>
                        )}
                      </div>
                      <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '4px 0 0 0' }}>
                        {t.task_name}
                      </h4>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                        {t.formatted_start || t.start_date} → {t.formatted_end || t.end_date}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(t)}
                        style={{
                          border: isDone ? '1px solid #A7F3D0' : '1px solid #BFDBFE',
                          background: isDone ? '#ECFDF5' : '#EFF6FF',
                          color: isDone ? '#059669' : '#2563EB',
                          padding: '4px 12px',
                          borderRadius: '9999px',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                        title="Click to toggle status cycle"
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: isDone ? '#059669' : '#2563EB' }} />
                        {t.status || 'TODO'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(t.id, t.task_name)}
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
                        title="Delete milestone"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Progress Slider & Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#FFFFFF', padding: '12px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                    <Sliders size={16} color="#64748B" />
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={prog}
                      onChange={e => handleUpdateProgress(t.id, e.target.value)}
                      style={{
                        flex: 1,
                        accentColor: isDone ? '#10B981' : isCritical ? '#DC2626' : '#2563EB',
                        cursor: 'pointer'
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleUpdateProgress(t.id, Math.max(0, prog - 10))}
                        style={{ padding: '3px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: '11px', fontWeight: 700, cursor: 'pointer', color: '#334155' }}
                      >
                        -10%
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateProgress(t.id, Math.min(100, prog + 10))}
                        style={{ padding: '3px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#F8FAFC', fontSize: '11px', fontWeight: 700, cursor: 'pointer', color: '#334155' }}
                      >
                        +10%
                      </button>
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: 900, color: '#0F172A', minWidth: '45px', textAlign: 'right' }}>
                      {prog}%
                    </span>
                  </div>

                  {/* Footer Meta */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '11.5px', color: '#64748B' }}>
                    <div>
                      Assigned Lead: <b style={{ color: '#0F172A' }}>{t.assigned_to || 'Core Site Team'}</b> • Weight: <b>{t.weightage || 15}%</b>
                    </div>
                    {t.billing_trigger && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: isDone ? '#16A34A' : '#2563EB', fontWeight: 600 }}>
                        <FileText size={13} />
                        <span>{t.billing_trigger}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {deleteTarget && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div className="glass-card" style={{
            width: '100%', maxWidth: '400px', padding: '24px',
            background: '#FFFFFF', borderRadius: '20px',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
            display: 'flex', flexDirection: 'column', gap: '14px'
          }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
              Delete Milestone?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to delete milestone <strong>"{deleteTarget.name}"</strong>?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{
                  padding: '9px 18px', borderRadius: '10px',
                  border: '1px solid #CBD5E1', background: '#F8FAFC',
                  color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                style={{
                  padding: '9px 18px', borderRadius: '10px',
                  border: 'none', background: '#E11D48',
                  color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
