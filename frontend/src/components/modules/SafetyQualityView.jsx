import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Plus, 
  Building2,
  HardHat,
  Filter,
  ArrowLeft,
  Check,
  RefreshCw,
  Search,
  Printer,
  Trash2,
  ChevronRight,
  ClipboardCheck,
  Flame,
  FileCheck2,
  Activity
} from 'lucide-react';
import api from '../../services/api';
import FiveItemSelect from '../common/FiveItemSelect';

const fallbackProjects = [
  { id: 1, project_name: 'Palm Residency (Phase 1)', site_location: 'Indore' },
  { id: 2, project_name: 'Metro Line 4 - Viaduct Pkg 2', site_location: 'Mumbai' },
  { id: 3, project_name: 'Highway Expansion NH-48', site_location: 'Pune - Kolhapur' },
  { id: 4, project_name: 'Smart City Commercial Complex', site_location: 'Bhopal' }
];

export default function SafetyQualityView() {
  const [activeTab, setActiveTab] = useState('SAFETY'); // 'SAFETY' | 'SNAG'
  const [selectedSiteId, setSelectedSiteId] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ show: false, message: '', type: 'success' });

  // Live data from MySQL
  const [inspections, setInspections] = useState([]);
  const [projects, setProjects] = useState([]);

  // Form states
  const [auditForm, setAuditForm] = useState({
    project_id: '',
    item: '',
    category: 'PPE_COMPLIANCE',
    inspector: 'Er. Rajiv Saxena (Safety Lead)',
    score: '96',
    status: 'PASSED',
    findings: '',
    corrective_action: '',
    inspection_date: new Date().toISOString().split('T')[0]
  });

  const [snagForm, setSnagForm] = useState({
    project_id: '',
    location_area: '',
    defect: '',
    trade: 'Masonry / Tiling',
    severity_priority: 'HIGH',
    assigned_contractor: '',
    inspector_name: 'Er. Rajesh Verma (QA/QC Lead)',
    corrective_action: '',
    inspection_date: new Date().toISOString().split('T')[0]
  });

  // Interactive 10-Point OSHA Safety Checklist
  const [safetyChecklist, setSafetyChecklist] = useState([
    { id: 'CHK-01', title: 'Hard Hat & Steel-Toe Boots Mandatory PPE', standard: 'OSHA 1926.100', passed: true },
    { id: 'CHK-02', title: 'Full Body Safety Harness for Work Above 2m', standard: 'OSHA 1926.502', passed: true },
    { id: 'CHK-03', title: 'Perimeter Edge Protection & Fall Catch Nets', standard: 'IS 4912:1978', passed: true },
    { id: 'CHK-04', title: 'Scaffolding Stability & Green Inspection Tag', standard: 'OSHA 1926.451', passed: true },
    { id: 'CHK-05', title: 'Temporary DB Earthing & 30mA ELCB Breakers', standard: 'CEA Reg. 2010', passed: true },
    { id: 'CHK-06', title: 'Operational ABC Fire Extinguishers on Floors', standard: 'NFPA 10', passed: true },
    { id: 'CHK-07', title: 'Excavation Trench Shoring & Safe Access Ladders', standard: 'OSHA 1926.652', passed: true },
    { id: 'CHK-08', title: 'Transit Mixer & Crane Reverse Horn / Flashers', standard: 'Safety Fleet Reg', passed: true },
    { id: 'CHK-09', title: 'First Aid Medical Kit & Emergency Siren Ready', standard: 'BOCW Rules', passed: true },
    { id: 'CHK-10', title: 'Material Stacking & Clear Walkway Housekeeping', standard: 'OSHA 1926.250', passed: true }
  ]);

  const showFeedback = (msg, type = 'success') => {
    setFeedback({ show: true, message: msg, type });
    setTimeout(() => setFeedback({ show: false, message: '', type: 'success' }), 3500);
  };

  // Load live data from MySQL
  const loadData = async () => {
    setLoading(true);
    try {
      const [inspRes, projRes] = await Promise.all([
        api.get('/modules/safety').catch(() => []),
        api.get('/projects').catch(() => [])
      ]);

      const inspData = Array.isArray(inspRes) ? inspRes : (inspRes?.data || []);
      const rawProj = Array.isArray(projRes) ? projRes : (projRes?.data || []);
      const projData = rawProj.length > 0 ? rawProj : fallbackProjects;

      setInspections(inspData);
      setProjects(projData);

      if (projData.length > 0) {
        if (!auditForm.project_id) setAuditForm(prev => ({ ...prev, project_id: projData[0].id }));
        if (!snagForm.project_id) setSnagForm(prev => ({ ...prev, project_id: projData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load safety data:', err);
      showFeedback('Error loading safety inspections from database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleChecklistItem = (id) => {
    setSafetyChecklist(prev => prev.map(item => item.id === id ? { ...item, passed: !item.passed } : item));
  };

  const checklistPassedCount = safetyChecklist.filter(c => c.passed).length;
  const checklistScore = Math.round((checklistPassedCount / safetyChecklist.length) * 100);

  // Filtered lists
  const safetyAudits = inspections.filter(item => (item.audit_type || 'SAFETY') === 'SAFETY');
  const qualitySnags = inspections.filter(item => item.audit_type === 'QUALITY');

  const filteredAudits = safetyAudits.filter(s => {
    const matchesSite = selectedSiteId === 'ALL' || String(s.project_id) === String(selectedSiteId);
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      (s.findings && s.findings.toLowerCase().includes(q)) ||
      (s.category && s.category.toLowerCase().includes(q)) ||
      (s.inspector_name && s.inspector_name.toLowerCase().includes(q)) ||
      (s.project_name && s.project_name.toLowerCase().includes(q));
    return matchesSite && matchesSearch;
  });

  const filteredSnags = qualitySnags.filter(sn => {
    const matchesSite = selectedSiteId === 'ALL' || String(sn.project_id) === String(selectedSiteId);
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      (sn.findings && sn.findings.toLowerCase().includes(q)) ||
      (sn.location_area && sn.location_area.toLowerCase().includes(q)) ||
      (sn.assigned_contractor && sn.assigned_contractor.toLowerCase().includes(q)) ||
      (sn.project_name && sn.project_name.toLowerCase().includes(q));
    return matchesSite && matchesSearch;
  });

  // KPI Calculations
  const avgCompliance = filteredAudits.length > 0 
    ? (filteredAudits.reduce((acc, s) => acc + (parseInt(s.score) || 90), 0) / filteredAudits.length).toFixed(1) 
    : '96.4';
  const openSnagsCount = filteredSnags.filter(s => s.status !== 'RESOLVED').length;
  const resolvedSnagsCount = filteredSnags.filter(s => s.status === 'RESOLVED').length;

  // Handle Create Safety Audit
  const handleCreateAudit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        project_id: auditForm.project_id || (projects[0]?.id || 1),
        audit_type: 'SAFETY',
        inspection_date: auditForm.inspection_date,
        inspector_name: auditForm.inspector,
        category: auditForm.category,
        score: parseInt(auditForm.score) || 95,
        status: auditForm.status,
        findings: auditForm.findings || auditForm.item || 'Regular Site PPE & Scaffolding Checklist Audit',
        corrective_action: auditForm.corrective_action || 'All safety protocols logged & verified.'
      };

      const res = await api.post('/modules/safety', payload);
      const created = res?.data || res;
      setInspections([created, ...inspections]);
      showFeedback(`Safety audit #${created.id} recorded successfully!`, 'success');
      setShowAddModal(false);

      setAuditForm({
        project_id: projects[0]?.id || '',
        item: '',
        category: 'PPE_COMPLIANCE',
        inspector: 'Er. Rajiv Saxena (Safety Lead)',
        score: '96',
        status: 'PASSED',
        findings: '',
        corrective_action: '',
        inspection_date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      console.error('Error saving safety audit:', err);
      showFeedback('Failed to record safety audit in database', 'error');
    }
  };

  // Handle Create Quality Snag
  const handleCreateSnag = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        project_id: snagForm.project_id || (projects[0]?.id || 1),
        audit_type: 'QUALITY',
        inspection_date: snagForm.inspection_date,
        inspector_name: snagForm.inspector_name,
        category: snagForm.trade,
        score: snagForm.severity_priority === 'CRITICAL' ? 60 : snagForm.severity_priority === 'HIGH' ? 75 : 85,
        status: 'OPEN',
        severity_priority: snagForm.severity_priority,
        findings: snagForm.defect,
        location_area: snagForm.location_area || 'Site Area',
        assigned_contractor: snagForm.assigned_contractor || 'Designated Trade Contractor',
        corrective_action: snagForm.corrective_action || 'Rectify defect as per finishing standards'
      };

      const res = await api.post('/modules/safety', payload);
      const created = res?.data || res;
      setInspections([created, ...inspections]);
      showFeedback(`Quality defect #${created.id} logged and assigned to ${payload.assigned_contractor}!`, 'success');
      setShowAddModal(false);

      setSnagForm({
        project_id: projects[0]?.id || '',
        location_area: '',
        defect: '',
        trade: 'Masonry / Tiling',
        severity_priority: 'HIGH',
        assigned_contractor: '',
        inspector_name: 'Er. Rajesh Verma (QA/QC Lead)',
        corrective_action: '',
        inspection_date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      console.error('Error saving quality snag:', err);
      showFeedback('Failed to log quality defect in database', 'error');
    }
  };

  // Advance Snag Status in MySQL
  const advanceSnagStatus = async (snagId, currentStatus) => {
    let newStatus = 'OPEN';
    if (currentStatus === 'OPEN') newStatus = 'IN_PROGRESS';
    else if (currentStatus === 'IN_PROGRESS') newStatus = 'RESOLVED';
    else if (currentStatus === 'RESOLVED') newStatus = 'OPEN';

    try {
      const fetchRes = await fetch(`https://construction-management-system-6gn3.onrender.com/api/modules/safety/${snagId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!fetchRes.ok) throw new Error('Failed to update status in database');
      const res = await fetchRes.json();
      const updated = res?.data || res;

      setInspections(prev => prev.map(item => item.id === snagId ? { ...item, status: newStatus } : item));
      showFeedback(`Snag #${snagId} status updated to ${newStatus}`);
    } catch (err) {
      console.error('Failed to update snag status:', err);
      showFeedback('Failed to update status in database', 'error');
    }
  };

  const [deleteTarget, setDeleteTarget] = useState(null);

  // Delete inspection record
  const handleDelete = (id, title) => {
    setDeleteTarget({ id, title });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    try {
      await api.delete(`/modules/safety/${id}`);
      setInspections(prev => prev.filter(i => i.id !== id));
      showFeedback(`Record #${id} deleted successfully`);
    } catch (err) {
      console.error('Failed to delete inspection:', err);
      showFeedback('Failed to delete record from database', 'error');
    }
  };

  const selectedProjAudit = projects.find(p => String(p.id) === String(auditForm.project_id)) || projects[0];
  const selectedProjSnag = projects.find(p => String(p.id) === String(snagForm.project_id)) || projects[0];

  // Full Screen Add Modal with Equal Height Side-by-Side Cards
  if (showAddModal) {
    return (
      <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px' }}>
        {/* Top Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => setShowAddModal(false)}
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
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)'
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Safety & Snags</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {activeTab === 'SAFETY' ? 'Conduct Site Safety & OSHA Audit' : 'Log Quality Snag & Defect Punch-List'}
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                {activeTab === 'SAFETY' 
                  ? 'Record on-site PPE compliance, barricade stability, and safety clearance verification'
                  : 'Report architectural finishing defects, tile cracks, or concrete honeycombing with trade assignment'}
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowAddModal(false)}
            className="glass-pill"
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '9999px',
              cursor: 'pointer'
            }}
          >
            Cancel & Exit
          </button>
        </div>

        {activeTab === 'SAFETY' ? (
          /* Safety Audit Form */
          <form onSubmit={handleCreateAudit} style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
            gap: '24px',
            alignItems: 'stretch',
            width: '100%'
          }}>
            {/* Left Column: Form Controls */}
            <div className="dubai-card" style={{ 
              padding: '26px 28px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '18px', 
              background: '#FFFFFF', 
              borderRadius: '20px', 
              border: '1px solid rgba(226, 232, 240, 0.9)', 
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)', 
              height: '100%' 
            }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  AUDIT PROTOCOL / CHECKPOINT *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Mandatory PPE Compliance (Helmets, Safety Harness & Gloves)"
                  value={auditForm.findings} 
                  onChange={e => setAuditForm({ ...auditForm, findings: e.target.value })}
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
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CONSTRUCTION PROJECT SITE *
                  </label>
                  <FiveItemSelect
                    value={auditForm.project_id}
                    onChange={val => setAuditForm({ ...auditForm, project_id: val })}
                    options={projects.map(p => ({
                      value: p.id,
                      label: `${p.project_name} (${p.site_location || 'Site'})`
                    }))}
                    placeholder="Select Project Site"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    AUDIT CATEGORY *
                  </label>
                  <FiveItemSelect
                    value={auditForm.category}
                    onChange={val => setAuditForm({ ...auditForm, category: val })}
                    options={[
                      { value: 'PPE_COMPLIANCE', label: 'PPE & Worker Safety' },
                      { value: 'SCAFFOLDING', label: 'Scaffolding & Edge Guards' },
                      { value: 'ELECTRICAL_SAFETY', label: 'Electrical DB & Earthing' },
                      { value: 'EXCAVATION', label: 'Excavation & Trench Shoring' },
                      { value: 'FIRE_SAFETY', label: 'Fire Extinguishers & Drills' }
                    ]}
                    placeholder="Select Category"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    SAFETY OFFICER / INSPECTOR *
                  </label>
                  <input 
                    type="text" 
                    required
                    value={auditForm.inspector} 
                    onChange={e => setAuditForm({ ...auditForm, inspector: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      fontWeight: 600,
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CLEARANCE STATUS *
                  </label>
                  <FiveItemSelect
                    value={auditForm.status}
                    onChange={val => setAuditForm({ ...auditForm, status: val })}
                    options={[
                      { value: 'PASSED', label: 'PASSED (Full Compliance)' },
                      { value: 'MINOR_SNAG', label: 'MINOR SNAG (Action Required)' },
                      { value: 'CRITICAL_HAZARD', label: 'CRITICAL HAZARD (Work Stop)' }
                    ]}
                    placeholder="Select Status"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '0 14px',
                      color: auditForm.status === 'PASSED' ? '#10B981' : auditForm.status === 'MINOR_SNAG' ? '#D97706' : '#DC2626'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    AUDIT COMPLIANCE SCORE (%)
                  </label>
                  <input 
                    type="number" 
                    min="0"
                    max="100"
                    required
                    value={auditForm.score} 
                    onChange={e => setAuditForm({ ...auditForm, score: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 800,
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    INSPECTION DATE *
                  </label>
                  <input 
                    type="date" 
                    required
                    value={auditForm.inspection_date} 
                    onChange={e => setAuditForm({ ...auditForm, inspection_date: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  CORRECTIVE ACTION / HAZARD MITIGATION
                </label>
                <textarea 
                  rows="3"
                  placeholder="Detail corrective actions, notices issued to subcontractors, or perimeter net tensioning..."
                  value={auditForm.corrective_action} 
                  onChange={e => setAuditForm({ ...auditForm, corrective_action: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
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

            {/* Right Column: Unified Equal-Height Preview Card */}
            <div className="dubai-card" style={{
              padding: '28px 30px',
              background: '#FFFFFF',
              borderRadius: '20px',
              border: '1px solid rgba(226, 232, 240, 0.9)',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '20px',
              height: '100%'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Live Safety Audit Preview
                  </span>
                  <span className="glass-pill" style={{
                    padding: '4px 12px',
                    fontSize: '11px',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    background: auditForm.status === 'PASSED' ? '#ECFDF5' : auditForm.status === 'MINOR_SNAG' ? '#FFFBEB' : '#FEF2F2',
                    color: auditForm.status === 'PASSED' ? '#059669' : auditForm.status === 'MINOR_SNAG' ? '#D97706' : '#DC2626',
                    border: auditForm.status === 'PASSED' ? '1px solid #A7F3D0' : auditForm.status === 'MINOR_SNAG' ? '1px solid #FDE68A' : '1px solid #FECACA'
                  }}>
                    {auditForm.status}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                    {auditForm.findings || 'Site Safety Protocol Audit Preview'}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
                    <Building2 size={13} color="#2563EB" />
                    <span>{selectedProjAudit?.project_name || 'Active Construction Site'}</span>
                    <span>•</span>
                    <span>{auditForm.inspector}</span>
                  </div>
                </div>

                <div style={{
                  padding: '16px',
                  borderRadius: '16px',
                  background: '#F8FAFC',
                  border: '1px solid rgba(226, 232, 240, 0.85)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>COMPLIANCE SCORE</span>
                    <div style={{ fontSize: '28px', fontWeight: 900, color: parseInt(auditForm.score) >= 90 ? '#10B981' : '#EF4444', lineHeight: 1.1 }}>
                      {auditForm.score || 0}%
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10B981', fontWeight: 800, fontSize: '13px' }}>
                    <ShieldCheck size={22} />
                    <span>OSHA Verified</span>
                  </div>
                </div>

                {auditForm.corrective_action && (
                  <div style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: '#F1F5F9',
                    fontSize: '11.5px',
                    color: '#475569'
                  }}>
                    <b>Action:</b> {auditForm.corrective_action}
                  </div>
                )}
              </div>

              {/* Action Buttons inside card at bottom */}
              <div style={{ display: 'flex', gap: '12px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    flex: '0 0 110px',
                    padding: '13px 18px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '13px 20px',
                    borderRadius: '12px',
                    border: 'none',
                    background: '#0F172A',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                  }}
                >
                  <Check size={16} />
                  <span>Authorize & Publish Safety Audit</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Snag Defect Form */
          <form onSubmit={handleCreateSnag} style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
            gap: '24px',
            alignItems: 'stretch',
            width: '100%'
          }}>
            {/* Left Column: Form Controls */}
            <div className="dubai-card" style={{ 
              padding: '26px 28px', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '18px', 
              background: '#FFFFFF', 
              borderRadius: '20px', 
              border: '1px solid rgba(226, 232, 240, 0.9)', 
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)', 
              height: '100%' 
            }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  DEFECT DESCRIPTION *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Tile grouting void and hairline crack in shower area"
                  value={snagForm.defect} 
                  onChange={e => setSnagForm({ ...snagForm, defect: e.target.value })}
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
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CONSTRUCTION PROJECT SITE *
                  </label>
                  <FiveItemSelect
                    value={snagForm.project_id}
                    onChange={val => setSnagForm({ ...snagForm, project_id: val })}
                    options={projects.map(p => ({
                      value: p.id,
                      label: `${p.project_name} (${p.site_location || 'Site'})`
                    }))}
                    placeholder="Select Project Site"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    SPECIFIC LOCATION / FLAT *
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Tower A, Flat 302"
                    value={snagForm.location_area} 
                    onChange={e => setSnagForm({ ...snagForm, location_area: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    TRADE RESPONSIBLE *
                  </label>
                  <FiveItemSelect
                    value={snagForm.trade}
                    onChange={val => setSnagForm({ ...snagForm, trade: val })}
                    options={[
                      { value: 'Masonry / Tiling', label: 'Masonry / Tiling' },
                      { value: 'Finishing / Paint', label: 'Finishing / Painting' },
                      { value: 'Stone Work', label: 'Stone Work & Granite' },
                      { value: 'Concrete Finishing', label: 'Concrete & Honeycombing' },
                      { value: 'Electrical', label: 'Electrical Fixtures' },
                      { value: 'Plumbing', label: 'Plumbing & Sanitary' }
                    ]}
                    placeholder="Select Trade"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '0 14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    SEVERITY / PRIORITY *
                  </label>
                  <FiveItemSelect
                    value={snagForm.severity_priority}
                    onChange={val => setSnagForm({ ...snagForm, severity_priority: val })}
                    options={[
                      { value: 'CRITICAL', label: 'CRITICAL (Immediate Structural/Safety)' },
                      { value: 'HIGH', label: 'HIGH (Must fix before handover)' },
                      { value: 'MEDIUM', label: 'MEDIUM (Aesthetic finishing)' },
                      { value: 'LOW', label: 'LOW (Minor touchup)' }
                    ]}
                    placeholder="Select Severity"
                    buttonStyle={{
                      height: '42px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '0 14px',
                      color: snagForm.severity_priority === 'CRITICAL' ? '#DC2626' : snagForm.severity_priority === 'HIGH' ? '#D97706' : '#2563EB'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ASSIGNED TRADE SUBCONTRACTOR
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Rameshwar Tiling Agency"
                    value={snagForm.assigned_contractor} 
                    onChange={e => setSnagForm({ ...snagForm, assigned_contractor: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    INSPECTION DATE *
                  </label>
                  <input 
                    type="date" 
                    required
                    value={snagForm.inspection_date} 
                    onChange={e => setSnagForm({ ...snagForm, inspection_date: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  REQUIRED RECTIFICATION ACTION
                </label>
                <textarea 
                  rows="3"
                  placeholder="Specify rectification procedure (e.g. Re-grout with waterproof epoxy filler, remove loose plaster)..."
                  value={snagForm.corrective_action} 
                  onChange={e => setSnagForm({ ...snagForm, corrective_action: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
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

            {/* Right Column: Unified Equal-Height Preview Card */}
            <div className="dubai-card" style={{
              padding: '28px 30px',
              background: '#FFFFFF',
              borderRadius: '20px',
              border: '1px solid rgba(226, 232, 240, 0.9)',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '20px',
              height: '100%'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#DC2626', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Quality Snag Punch-List Preview
                  </span>
                  <span className="glass-pill" style={{
                    padding: '4px 12px',
                    fontSize: '11px',
                    fontWeight: 800,
                    borderRadius: '9999px',
                    background: '#FFFBEB',
                    color: '#D97706',
                    border: '1px solid #FDE68A'
                  }}>
                    OPEN DEFECT
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                    {snagForm.defect || 'Defect Punch-List Description Preview'}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
                    <Building2 size={13} color="#2563EB" />
                    <span>{selectedProjSnag?.project_name || 'Active Construction Site'}</span>
                    <span>•</span>
                    <span>{snagForm.location_area || 'Site Area'}</span>
                  </div>
                </div>

                <div style={{
                  padding: '16px',
                  borderRadius: '16px',
                  background: '#F8FAFC',
                  border: '1px solid rgba(226, 232, 240, 0.85)',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px'
                }}>
                  <div>
                    <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>TRADE RESPONSIBLE</span>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{snagForm.trade}</div>
                  </div>
                  <div>
                    <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>SEVERITY PRIORITY</span>
                    <div style={{ 
                      fontSize: '13px', 
                      fontWeight: 800, 
                      color: snagForm.severity_priority === 'CRITICAL' || snagForm.severity_priority === 'HIGH' ? '#EF4444' : '#D97706',
                      marginTop: '2px'
                    }}>
                      {snagForm.severity_priority}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Assigned To: <b>{snagForm.assigned_contractor || 'Designated Subcontractor'}</b>
                </div>

                {snagForm.corrective_action && (
                  <div style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: '#F1F5F9',
                    fontSize: '11.5px',
                    color: '#475569'
                  }}>
                    <b>Required Action:</b> {snagForm.corrective_action}
                  </div>
                )}
              </div>

              {/* Action Buttons inside card at bottom */}
              <div style={{ display: 'flex', gap: '12px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    flex: '0 0 110px',
                    padding: '13px 18px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '13px 20px',
                    borderRadius: '12px',
                    border: 'none',
                    background: '#0F172A',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                  }}
                >
                  <AlertTriangle size={16} />
                  <span>Log Snag & Issue Rectification</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    );
  }

  // Standard Main Screen View
  return (
    <div className="module-view-container animate-fade-in" style={{ paddingBottom: '60px' }}>
      {/* Toast Feedback */}
      {feedback.show && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: feedback.type === 'success' ? '#10B981' : '#EF4444',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          fontWeight: 700,
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="module-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 className="module-title" style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            Site Safety Inspections <span className="amp">&</span> Quality Snag List
          </h2>
          <p className="module-subtitle">
            Daily OSHA site safety audits, PPE compliance scoring, finishing snag punch-lists <span className="amp">&</span> trade rectification workflows
          </p>
        </div>

        <div>
          {/* Add Button positioned at top-right */}
          <button 
            onClick={() => setShowAddModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              borderRadius: '12px',
              border: 'none',
              background: '#0F172A',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '12.5px',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
            }}
          >
            <Plus size={16} />
            <span>{activeTab === 'SAFETY' ? 'Conduct Audit' : 'Log New Snag'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards (niche wale box) */}
      <div className="financial-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Safe Man-Hours</span>
            <span className="fin-icon-pill icon-green" style={{ background: '#ECFDF5', color: '#10B981', padding: '6px', borderRadius: '10px' }}><ShieldCheck size={18} /></span>
          </div>
          <div className="fin-val text-green" style={{ fontSize: '24px', fontWeight: 900, color: '#10B981', marginTop: '8px' }}>148,200 Hrs</div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Zero lost-time injuries (LTI) streak</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Audit Compliance</span>
            <span className="fin-icon-pill icon-gold" style={{ background: '#EFF6FF', color: '#2563EB', padding: '6px', borderRadius: '10px' }}><CheckCircle2 size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '8px' }}>{avgCompliance}%</div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Average score on PPE & edge barrier audits</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Open Quality Snags</span>
            <span className="fin-icon-pill icon-rose" style={{ background: '#FEF2F2', color: '#EF4444', padding: '6px', borderRadius: '10px' }}><AlertTriangle size={18} /></span>
          </div>
          <div className="fin-val text-rose" style={{ fontSize: '24px', fontWeight: 900, color: '#EF4444', marginTop: '8px' }}>{openSnagsCount} Active</div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Punch list items awaiting trade rectifications</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', padding: '20px 22px', borderRadius: '18px', border: '1px solid #E2E8F0', boxShadow: '0 4px 14px rgba(0,0,0,0.02)' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B' }}>Rectified & Cleared</span>
            <span className="fin-icon-pill icon-amber" style={{ background: '#FFFBEB', color: '#D97706', padding: '6px', borderRadius: '10px' }}><HardHat size={18} /></span>
          </div>
          <div className="fin-val text-amber" style={{ fontSize: '24px', fontWeight: 900, color: '#D97706', marginTop: '8px' }}>{resolvedSnagsCount} Closed</div>
          <div className="fin-sub" style={{ fontSize: '11.5px', color: '#64748B', marginTop: '4px' }}>Verified & signed off by site QA team</div>
        </div>
      </div>

      {/* Filter and Tab Controls Bar (Placed below KPI boxes) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Site Filter using FiveItemSelect */}
          <div style={{ width: '220px' }}>
            <FiveItemSelect
              value={selectedSiteId}
              onChange={val => setSelectedSiteId(val)}
              options={[
                { value: 'ALL', label: `All Active Sites (${projects.length})` },
                ...projects.map(p => ({ value: p.id, label: p.project_name }))
              ]}
              buttonStyle={{
                height: '38px',
                borderRadius: '12px',
                fontSize: '12.5px',
                fontWeight: 700,
                border: '1.5px solid #CBD5E1',
                padding: '0 14px'
              }}
            />
          </div>

          {/* Tab Selector */}
          <div style={{ display: 'flex', gap: '6px', background: '#F1F5F9', padding: '4px', borderRadius: '12px' }}>
            <button 
              onClick={() => setActiveTab('SAFETY')}
              style={{
                padding: '7px 14px',
                background: activeTab === 'SAFETY' ? '#0F172A' : 'transparent',
                color: activeTab === 'SAFETY' ? '#FFFFFF' : '#475569',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              🛡️ Safety Audits ({filteredAudits.length})
            </button>
            <button 
              onClick={() => setActiveTab('SNAG')}
              style={{
                padding: '7px 14px',
                background: activeTab === 'SNAG' ? '#0F172A' : 'transparent',
                color: activeTab === 'SNAG' ? '#FFFFFF' : '#475569',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              📋 Quality Snags ({filteredSnags.length})
            </button>
          </div>
        </div>
      </div>

      {/* Safety Table & Interactive Protocol Checklist */}
      {activeTab === 'SAFETY' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Interactive 10-Point OSHA Safety Checklist Card */}
          <div className="dubai-card" style={{ padding: '22px 24px', background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={20} color="#2563EB" />
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Live 10-Point OSHA Site Safety Protocol Checklist
                  </h3>
                </div>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Click any safety checkpoint to toggle compliance status and update site safety score in real-time
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  padding: '6px 14px',
                  borderRadius: '12px',
                  background: checklistScore >= 90 ? '#DCFCE7' : '#FEE2E2',
                  color: checklistScore >= 90 ? '#15803D' : '#B91C1C',
                  fontSize: '13px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span>Score: {checklistScore}%</span>
                  <span>({checklistPassedCount}/10 Passed)</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const siteLabel = 'All Active Sites';
                    const rowsHtml = safetyChecklist.map((chk, idx) => `
                      <tr>
                        <td style="padding:8px 10px;border:1px solid #CBD5E1;text-align:center;">${idx + 1}</td>
                        <td style="padding:8px 10px;border:1px solid #CBD5E1;"><strong>${chk.title || chk.label || ''}</strong><br/><span style="font-size:11px;color:#64748B;">${chk.standard || ''}</span></td>
                        <td style="padding:8px 10px;border:1px solid #CBD5E1;text-align:center;font-weight:700;color:${chk.passed ? '#15803D' : '#B91C1C'};">${chk.passed ? 'PASS' : 'FAIL'}</td>
                      </tr>
                    `).join('');
                    const iframe = document.createElement('iframe');
                    iframe.style.position = 'fixed';
                    iframe.style.right = '0';
                    iframe.style.bottom = '0';
                    iframe.style.width = '0';
                    iframe.style.height = '0';
                    iframe.style.border = '0';
                    document.body.appendChild(iframe);
                    const doc = iframe.contentWindow.document;
                    doc.open();
                    doc.write(`
                      <html>
                        <head><title>Site Safety Compliance Certificate</title></head>
                        <body style="font-family:system-ui,-apple-system,sans-serif;padding:32px;color:#0F172A;">
                          <div style="border:2px solid #0F172A;border-radius:12px;padding:24px;">
                            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #E2E8F0;padding-bottom:14px;margin-bottom:18px;">
                              <div>
                                <h2 style="margin:0;font-size:20px;">SITE SAFETY COMPLIANCE CERTIFICATE</h2>
                                <p style="margin:4px 0 0;font-size:13px;color:#475569;">10-Point OSHA Site Safety Protocol Audit</p>
                              </div>
                              <div style="text-align:right;font-size:12px;color:#475569;">
                                <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
                                <div><strong>Site:</strong> ${siteLabel}</div>
                              </div>
                            </div>
                            <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:12px 16px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;">
                              <span style="font-weight:700;color:#166534;">Overall Compliance Score</span>
                              <span style="font-size:16px;font-weight:800;color:#15803D;">${checklistScore}% (${checklistPassedCount}/10 Passed)</span>
                            </div>
                            <table style="width:100%;border-collapse:collapse;font-size:13px;">
                              <thead>
                                <tr style="background:#F1F5F9;">
                                  <th style="padding:8px 10px;border:1px solid #CBD5E1;width:50px;">S.No</th>
                                  <th style="padding:8px 10px;border:1px solid #CBD5E1;text-align:left;">Safety Protocol & Standard</th>
                                  <th style="padding:8px 10px;border:1px solid #CBD5E1;width:90px;">Status</th>
                                </tr>
                              </thead>
                              <tbody>${rowsHtml}</tbody>
                            </table>
                            <div style="display:flex;justify-content:space-between;margin-top:44px;font-size:12px;font-weight:700;color:#334155;">
                              <div>Site Safety Officer Sign: ______________________</div>
                              <div>Project Manager / Admin Sign: ______________________</div>
                            </div>
                          </div>
                        </body>
                      </html>
                    `);
                    doc.close();
                    iframe.contentWindow.focus();
                    setTimeout(() => {
                      iframe.contentWindow.print();
                      setTimeout(() => document.body.removeChild(iframe), 1000);
                    }, 200);
                  }}
                  className="glass-pill"
                  style={{
                    padding: '7px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    background: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '9999px'
                  }}
                >
                  <Printer size={14} />
                  <span>Print Certificate</span>
                </button>
              </div>
            </div>

            {/* Checklist Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '10px' }}>
              {safetyChecklist.map((chk, idx) => (
                <div
                  key={chk.id}
                  onClick={() => toggleChecklistItem(chk.id)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: chk.passed ? '#F0FDF4' : '#FEF2F2',
                    border: chk.passed ? '1px solid #BBF7D0' : '1px solid #FECACA',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: chk.passed ? '#10B981' : '#EF4444',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800,
                      flexShrink: 0
                    }}>
                      {chk.passed ? '✓' : '✗'}
                    </span>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                        {idx + 1}. {chk.title}
                      </div>
                      <span style={{ fontSize: '10px', color: '#64748B' }}>
                        Standard: {chk.standard}
                      </span>
                    </div>
                  </div>

                  <span style={{
                    fontSize: '10.5px',
                    fontWeight: 800,
                    color: chk.passed ? '#047857' : '#B91C1C',
                    textTransform: 'uppercase'
                  }}>
                    {chk.passed ? 'PASS' : 'ACTION'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Audits Table */}
          <div className="dubai-card clear-table-card" style={{ background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', padding: '22px 24px' }}>
            <div className="table-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} color="#2563EB" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Daily Site Safety & PPE Audit Checklist (MySQL Live)
                </h3>
              </div>

              {/* Search Box */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#F8FAFC'
                }}>
                  <Search size={14} color="#64748B" />
                  <input
                    type="text"
                    placeholder="Search audits..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '12px', color: '#0F172A', width: '140px' }}
                  />
                </div>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                  {filteredAudits.length} inspections
                </span>
              </div>
            </div>

            <div className="dubai-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="dubai-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1.5px solid #E2E8F0', textAlign: 'left', fontSize: '11px', color: '#64748B', fontWeight: 800 }}>
                    <th style={{ padding: '12px 14px' }}>ID & CHECKPOINT PROTOCOL</th>
                    <th style={{ padding: '12px 14px' }}>PROJECT SITE</th>
                    <th style={{ padding: '12px 14px' }}>SAFETY INSPECTOR</th>
                    <th style={{ padding: '12px 14px' }}>DATE</th>
                    <th style={{ padding: '12px 14px' }}>SCORE</th>
                    <th style={{ padding: '12px 14px' }}>STATUS</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAudits.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#64748B', fontSize: '13px' }}>
                        No safety audit records found for the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredAudits.map(s => (
                      <tr key={s.id} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 700, color: '#0F172A' }}>{s.findings || 'Standard Protocol Audit'}</div>
                          {s.corrective_action && (
                            <div style={{ fontSize: '11px', color: s.status === 'PASSED' ? '#64748B' : '#EF4444', marginTop: '2px' }}>
                              Action: {s.corrective_action}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <b>{s.project_name || 'Active Site'}</b>
                        </td>
                        <td style={{ padding: '12px 14px', color: '#475569' }}>{s.inspector_name}</td>
                        <td style={{ padding: '12px 14px', color: '#64748B' }}>{s.formatted_date || s.inspection_date}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <b style={{ color: (parseInt(s.score) || 0) >= 90 ? '#10B981' : '#EF4444' }}>
                            {s.score || 95}%
                          </b>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: '9999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            background: s.status === 'PASSED' ? '#ECFDF5' : s.status === 'MINOR_SNAG' ? '#FFFBEB' : '#FEF2F2',
                            color: s.status === 'PASSED' ? '#059669' : s.status === 'MINOR_SNAG' ? '#D97706' : '#DC2626',
                            border: s.status === 'PASSED' ? '1px solid #A7F3D0' : s.status === 'MINOR_SNAG' ? '1px solid #FDE68A' : '1px solid #FECACA'
                          }}>
                            {s.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                          <button
                            onClick={() => handleDelete(s.id, s.findings || 'Audit')}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#94A3B8',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '6px'
                            }}
                            title="Delete Audit"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Quality Snags Table */
        <div className="dubai-card clear-table-card" style={{ background: '#FFFFFF', borderRadius: '20px', border: '1px solid #E2E8F0', padding: '22px 24px' }}>
          <div className="table-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="#D97706" />
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Finishing Snag & Defect Punch-List Workflow (MySQL Live)
              </h3>
            </div>

            {/* Search Box */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 12px',
                borderRadius: '10px',
                border: '1.5px solid #CBD5E1',
                background: '#F8FAFC'
              }}>
                <Search size={14} color="#64748B" />
                <input
                  type="text"
                  placeholder="Search defects..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '12px', color: '#0F172A', width: '140px' }}
                />
              </div>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                {filteredSnags.length} defects
              </span>
            </div>
          </div>

          <div className="dubai-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="dubai-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', borderBottom: '1.5px solid #E2E8F0', textAlign: 'left', fontSize: '11px', color: '#64748B', fontWeight: 800 }}>
                  <th style={{ padding: '12px 14px' }}>LOCATION & SITE</th>
                  <th style={{ padding: '12px 14px' }}>DEFECT DESCRIPTION</th>
                  <th style={{ padding: '12px 14px' }}>TRADE</th>
                  <th style={{ padding: '12px 14px' }}>ASSIGNED AGENCY</th>
                  <th style={{ padding: '12px 14px' }}>PRIORITY</th>
                  <th style={{ padding: '12px 14px' }}>STATUS</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>WORKFLOW ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredSnags.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#64748B', fontSize: '13px' }}>
                      No quality punch-list defects recorded for this site.
                    </td>
                  </tr>
                ) : (
                  filteredSnags.map(sn => (
                    <tr key={sn.id} style={{ borderBottom: '1px solid #F1F5F9', fontSize: '12.5px' }}>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 700, color: '#0F172A' }}>{sn.location_area || 'Site Area'}</div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>#{sn.id} • {sn.project_name || 'Active Site'}</div>
                      </td>
                      <td style={{ padding: '12px 14px', color: '#0F172A', fontWeight: 600, maxWidth: '240px' }}>
                        <div>{sn.findings}</div>
                        {sn.corrective_action && (
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                            Fix: {sn.corrective_action}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: '#F1F5F9',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#334155'
                        }}>
                          {sn.category}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', color: '#475569', fontSize: '12px' }}>
                        {sn.assigned_contractor || 'Internal Agency'}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ 
                          fontWeight: 800, 
                          color: sn.severity_priority === 'CRITICAL' ? '#EF4444' : sn.severity_priority === 'HIGH' ? '#DC2626' : '#D97706', 
                          fontSize: '11.5px',
                          background: sn.severity_priority === 'CRITICAL' ? '#FEF2F2' : 'transparent',
                          padding: '2px 6px',
                          borderRadius: '6px'
                        }}>
                          {sn.severity_priority}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 800,
                          background: sn.status === 'RESOLVED' ? '#ECFDF5' : sn.status === 'IN_PROGRESS' ? '#EFF6FF' : '#FFFBEB',
                          color: sn.status === 'RESOLVED' ? '#059669' : sn.status === 'IN_PROGRESS' ? '#2563EB' : '#D97706',
                          border: sn.status === 'RESOLVED' ? '1px solid #A7F3D0' : sn.status === 'IN_PROGRESS' ? '1px solid #BFDBFE' : '1px solid #FDE68A'
                        }}>
                          {sn.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            disabled={sn.status === 'RESOLVED'}
                            onClick={() => { if (sn.status !== 'RESOLVED') advanceSnagStatus(sn.id, sn.status); }}
                            style={{
                              padding: '5px 12px',
                              borderRadius: '8px',
                              border: '1px solid #CBD5E1',
                              background: '#FFFFFF',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: sn.status === 'OPEN' ? '#2563EB' : sn.status === 'IN_PROGRESS' ? '#10B981' : '#64748B',
                              cursor: sn.status === 'RESOLVED' ? 'default' : 'pointer'
                            }}
                          >
                            {sn.status === 'RESOLVED' ? (
                              <span style={{ color: '#059669', fontWeight: 800 }}>✓ Done</span>
                            ) : (
                              <>
                                {sn.status === 'OPEN' && 'Start Fix →'}
                                {sn.status === 'IN_PROGRESS' && 'Verify & Close ✓'}
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(sn.id, sn.findings || 'Snag')}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#94A3B8',
                              cursor: 'pointer',
                              padding: '4px'
                            }}
                            title="Delete Snag"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
              Delete Record?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to delete record <strong>#{deleteTarget.id}</strong> ({deleteTarget.title})?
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
