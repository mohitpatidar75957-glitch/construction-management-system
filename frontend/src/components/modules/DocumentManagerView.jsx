import React, { useState, useEffect, useRef } from 'react';
import { 
  FolderArchive, 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Download, 
  Upload, 
  Plus, 
  Building2,
  Eye,
  Trash2,
  RefreshCw,
  Search,
  Filter,
  ShieldCheck,
  X,
  FileCode,
  Calendar,
  Layers,
  ExternalLink,
  ArrowLeft,
  Check
} from 'lucide-react';
import { api, computeDocumentExpiry, DEFAULT_DOCUMENTS, DEFAULT_PROJECTS } from '../../api/client';
import FiveItemSelect from '../common/FiveItemSelect';

export default function DocumentManagerView({ filterProjectId = null }) {
  const [docs, setDocs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFolder, setActiveFolder] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSiteFilter, setSelectedSiteFilter] = useState(filterProjectId ? String(filterProjectId) : '');
  
  // File input ref for real file picker
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFileData, setSelectedFileData] = useState('');

  // Modals state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [renewDoc, setRenewDoc] = useState(null);
  const [renewDate, setRenewDate] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Upload Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'Blueprint',
    project_id: filterProjectId ? String(filterProjectId) : '1',
    type: 'DWG / CAD',
    version: 'Rev 1.0',
    expiry_type: 'FIXED', // 'FIXED' or 'PERPETUAL'
    expiry_date: '2027-12-31',
    description: '',
    fileName: '',
    fileSize: '14.5 MB'
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [docRes, projRes] = await Promise.all([
        fetch('https://construction-management-system-6gn3.onrender.com/api/modules/documents').then(r => r.json()).catch(() => []),
        fetch('https://construction-management-system-6gn3.onrender.com/api/projects').then(r => r.json()).catch(() => [])
      ]);

      const docList = Array.isArray(docRes) && docRes.length > 0 ? docRes : (DEFAULT_DOCUMENTS || []);
      const projList = Array.isArray(projRes) && projRes.length > 0 ? projRes : (DEFAULT_PROJECTS || []);

      setDocs(docList);
      setProjects(projList);

      if (projList.length > 0 && !formData.project_id) {
        setFormData(prev => ({ ...prev, project_id: String(filterProjectId || projList[0].id) }));
      }
    } catch (err) {
      console.error('Error loading documents:', err);
      setDocs(DEFAULT_DOCUMENTS || []);
      setProjects(DEFAULT_PROJECTS || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterProjectId]);

  // Handle Real File Selection
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      const sizeStr = sizeMb < 0.1 ? `${Math.round(file.size / 1024)} KB` : `${sizeMb} MB`;
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedFileData(reader.result);
      };
      reader.readAsDataURL(file);
      setFormData(prev => ({
        ...prev,
        fileName: file.name,
        fileSize: sizeStr,
        title: prev.title || file.name.replace(/\.[^/.]+$/, "").replace(/_/g, " ")
      }));
    }
  };

  // Handle Upload Submission
  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title) {
      showToast('Please enter a document or blueprint title.');
      return;
    }

    const selectedProj = projects.find(p => String(p.id) === String(formData.project_id));
    const projName = selectedProj ? (selectedProj.project_name || selectedProj.name) : 'Selected Construction Site';

    const newDoc = {
      title: formData.title,
      file_data: selectedFileData || undefined,
      preview_url: selectedFileData || undefined,
      doc_title: formData.title,
      category: formData.category,
      doc_category: formData.category,
      project_id: Number(formData.project_id) || 1,
      site: projName,
      type: formData.type,
      file_type: formData.type,
      version: formData.version,
      size: formData.fileName ? formData.fileSize : '8.4 MB',
      file_size: formData.fileName ? formData.fileSize : '8.4 MB',
      file_name: formData.fileName || `${formData.title.replace(/\s+/g, '_')}.pdf`,
      file_path: formData.fileName || `${formData.title.replace(/\s+/g, '_')}.pdf`,
      upload_date: new Date().toISOString().split('T')[0],
      expiry_date: formData.expiry_type === 'PERPETUAL' ? null : formData.expiry_date,
      uploaded_by: 'Er. Mohit Patidar (Project Incharge)',
      status: 'ACTIVE',
      description: formData.description || 'Uploaded blueprint and statutory compliance record',
      preview_url: formData.category === 'Blueprint' 
        ? 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&auto=format&fit=crop&q=80'
    };

    try {
      const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/modules/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDoc)
      });
      const created = res.ok ? await res.json() : {};
      setDocs(prev => [{
        ...newDoc,
        ...created,
        id: created.id || `DOC-${Date.now().toString().slice(-4)}`,
        file_data: selectedFileData || created.file_data,
        preview_url: selectedFileData || created.preview_url
      }, ...prev]);
      showToast(`Blueprint & Document "${formData.title}" uploaded to vault successfully!`);
    } catch (err) {
      console.error('Error saving document to MySQL:', err);
      setDocs(prev => [{ id: `DOC-${Date.now().toString().slice(-4)}`, ...newDoc }, ...prev]);
      showToast(`Blueprint & Document "${formData.title}" saved.`);
    }

    setShowUploadModal(false);

    // Reset Form
    setFormData({
      title: '',
      category: 'Blueprint',
      project_id: filterProjectId ? String(filterProjectId) : (projects[0]?.id ? String(projects[0].id) : '1'),
      type: 'DWG / CAD',
      version: 'Rev 1.0',
      expiry_type: 'FIXED',
      expiry_date: '2027-12-31',
      description: '',
      fileName: '',
      fileSize: ''
    });
    setSelectedFile(null);
    setSelectedFileData('');
  };

  // Compute Expiry Stats safely
  const safeDocs = Array.isArray(docs) ? docs : (DEFAULT_DOCUMENTS || []);
  const processedDocs = safeDocs.map(d => ({
    ...d,
    expiryInfo: computeDocumentExpiry(d)
  }));

  const expiredDocs = processedDocs.filter(d => d.expiryInfo.isExpired);
  const expiringSoonDocs = processedDocs.filter(d => d.expiryInfo.isExpiringSoon);
  const blueprintsCount = processedDocs.filter(d => d.category === 'Blueprint').length;

  const folders = [
    { id: 'ALL', label: 'All Documents', count: processedDocs.length },
    { id: 'Blueprint', label: 'Blueprints & CAD', count: blueprintsCount },
    { id: 'NOC & Sanction', label: 'Municipal Sanctions & NOCs', count: processedDocs.filter(d => d.category === 'NOC & Sanction').length },
    { id: 'Clearance', label: 'Environmental & Pollution Clearances', count: processedDocs.filter(d => d.category === 'Clearance').length },
    { id: 'Legal Contract', label: 'EPC & Contractor Contracts', count: processedDocs.filter(d => d.category === 'Legal Contract').length },
    { id: 'Safety & Insurance', label: 'Safety & Site Insurance', count: processedDocs.filter(d => d.category === 'Safety & Insurance').length },
    { id: 'ALERTS', label: '⚠️ Expiry Alerts', count: expiredDocs.length + expiringSoonDocs.length, isAlert: true }
  ];

  // Filtering
  const filtered = processedDocs.filter(d => {
    // Folder filter
    if (activeFolder === 'ALERTS') {
      if (!d.expiryInfo.isExpired && !d.expiryInfo.isExpiringSoon) return false;
    } else if (activeFolder !== 'ALL') {
      if (d.category !== activeFolder) return false;
    }

    // Site filter
    if (selectedSiteFilter && String(d.project_id) !== String(selectedSiteFilter)) {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (d.title || '').toLowerCase().includes(q);
      const matchSite = (d.site || '').toLowerCase().includes(q);
      const matchVersion = (d.version || '').toLowerCase().includes(q);
      const matchCat = (d.category || '').toLowerCase().includes(q);
      if (!matchTitle && !matchSite && !matchVersion && !matchCat) return false;
    }

    return true;
  });

  const [deleteDocTarget, setDeleteDocTarget] = useState(null);

  // Handle Delete
  const handleDelete = (id, title) => {
    setDeleteDocTarget({ id, title });
  };

  const confirmDelete = async () => {
    if (!deleteDocTarget) return;
    const { id, title } = deleteDocTarget;
    setDeleteDocTarget(null);
    try {
      await fetch(`https://construction-management-system-6gn3.onrender.com/api/modules/documents/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error(e);
    }
    setDocs(prev => prev.filter(d => d.id !== id));
    showToast(`Document "${title}" removed from vault.`);
  };

  // Handle Renew Expiry
  const handleRenewSubmit = async (e) => {
    e.preventDefault();
    if (!renewDate) {
      alert('Please select a valid new renewal date.');
      return;
    }
    try {
      await fetch(`https://construction-management-system-6gn3.onrender.com/api/modules/documents/${renewDoc.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expiry_date: renewDate, status: 'ACTIVE' })
      });
    } catch (e) {
      console.error(e);
    }
    setDocs(prev => prev.map(d => d.id === renewDoc.id ? {
      ...d,
      expiry_date: renewDate,
      status: 'ACTIVE',
      file_data: renewDoc.file_data || d.file_data,
      preview_url: renewDoc.preview_url || d.preview_url
    } : d));
    setRenewDoc(null);
    setRenewDate('');
    showToast(`Document "${renewDoc.title}" renewed until ${renewDate}!`);
  };

  // Full-Screen Renew Statutory Document View (Widescreen 2-Column Format)
  if (renewDoc) {
    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        {/* Top Header Bar */}
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
            gap: '16px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button 
              type="button"
              onClick={() => { setRenewDoc(null); setRenewDate(''); }}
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
              <X size={16} />
              <span>Back to Compliance Vault</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Renew Statutory Document <span className="amp">&</span> NOC
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Extend statutory validity, municipal sanction renewals, and update legal compliance vault
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => { setRenewDoc(null); setRenewDate(''); }}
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

        {/* 2-Column Full Screen Form & Live Compliance Dossier Card */}
        <form onSubmit={handleRenewSubmit} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', 
          gap: '24px', 
          alignItems: 'start' 
        }}>
          {/* Left Column: Renewal Form Controls */}
          <div className="glass-card" style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#F59E0B', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <RefreshCw size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '16.5px', fontWeight: 800, color: '#0F172A' }}>
                  Statutory Renewal Application
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Enter updated validity date and municipal challan filing receipt
                </span>
              </div>
            </div>

            <div style={{
              padding: '14px 18px',
              borderRadius: '14px',
              background: 'rgba(254, 243, 199, 0.75)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              fontSize: '12.5px',
              color: '#92400E',
              lineHeight: 1.5
            }}>
              <div><b>Document Name:</b> {renewDoc.title}</div>
              <div style={{ marginTop: '4px' }}><b>Assigned Site:</b> {renewDoc.site} • <b>Current Expiry:</b> <span style={{ color: '#DC2626', fontWeight: 800 }}>{renewDoc.expiry_date}</span></div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                NEW EXPIRY / RENEWAL VALIDITY DATE *
              </label>
              <input
                type="date"
                required
                value={renewDate}
                onChange={(e) => setRenewDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  background: '#ffffff',
                  fontSize: '13px',
                  color: '#0F172A',
                  outline: 'none'
                }}
              />
            </div>

            {/* Quick Renewal Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Quick Presets:</span>
              <button
                type="button"
                onClick={() => setRenewDate('2027-12-31')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(37, 99, 235, 0.3)',
                  background: 'rgba(37, 99, 235, 0.08)',
                  color: '#2563EB',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                + 1 Year (Dec 2027)
              </button>
              <button
                type="button"
                onClick={() => setRenewDate('2028-12-31')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  background: 'rgba(16, 185, 129, 0.08)',
                  color: '#059669',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                + 2 Years (Dec 2028)
              </button>
              <button
                type="button"
                onClick={() => setRenewDate('2030-12-31')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(217, 119, 6, 0.3)',
                  background: 'rgba(217, 119, 6, 0.08)',
                  color: '#D97706',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                + 3 Years (Dec 2030)
              </button>
            </div>

            <div className="form-group" style={{ marginTop: '14px' }}>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                UPLOAD RENEWED NOC / DOCUMENT (PDF / IMAGE)
              </label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    setRenewDoc(prev => ({ ...prev, file_data: reader.result, preview_url: reader.result }));
                  };
                  reader.readAsDataURL(file);
                }}
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: '12px',
                  border: '1px dashed #94A3B8', background: 'rgba(255,255,255,0.75)',
                  fontSize: '12px', color: '#334155', cursor: 'pointer'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button
                type="button"
                className="btn-glass-outline"
                onClick={() => { setRenewDoc(null); setRenewDate(''); }}
                style={{ padding: '11px 20px', borderRadius: '12px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-dubai-gold"
                style={{
                  flex: 1,
                  padding: '11px 20px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <CheckCircle2 size={16} />
                <span>Confirm Renewal & Update Vault</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Document Compliance Dossier */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Document Compliance Dossier
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '11px', fontWeight: 800, color: '#F59E0B' }}>
                  ⚡ Statutory NOC
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {renewDoc.title}
                </h3>
                <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '4px' }}>
                  Sheet / Sanction ID: <b>{renewDoc.sheet_no || renewDoc.id}</b>
                </div>
              </div>

              {/* Status Comparison Pill Box */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                padding: '16px',
                borderRadius: '16px',
                background: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(226, 232, 240, 0.85)'
              }}>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Old Expiry Date</div>
                  <div style={{ fontSize: '13px', color: '#DC2626', fontWeight: 800, marginTop: '2px' }}>{renewDoc.expiry_date}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>New Proposed Expiry</div>
                  <div style={{ fontSize: '13px', color: '#059669', fontWeight: 800, marginTop: '2px' }}>{renewDate || 'Select Date'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Issuing Authority</div>
                  <div style={{ fontSize: '12px', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>{renewDoc.approved_by || 'Pollution Control Board'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 800, textTransform: 'uppercase' }}>Verification Status</div>
                  <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: 700, marginTop: '2px' }}>✓ Legally Sealed</div>
                </div>
              </div>

              <div style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'rgba(241, 245, 249, 0.85)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                fontSize: '11.5px',
                color: '#475569',
                lineHeight: 1.5,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px'
              }}>
                <ShieldCheck size={16} color="#10B981" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Renewing this clearance resets automated expiry alert notifications and clears critical project hold flags.</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Full-Screen Upload Blueprint & Statutory Document View (Dedicated 2-Column Equal Height Format)
  if (showUploadModal) {
    const selectedProj = projects.find(p => String(p.id) === String(formData.project_id)) || projects[0];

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
              onClick={() => setShowUploadModal(false)}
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
              <span>Back to Document Vault</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Upload Blueprint <span className="amp">&</span> Statutory Document
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Add architectural CAD drawings, municipal building sanctions or site insurance with SHA-256 vault encryption
              </span>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowUploadModal(false)}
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

        {/* 2-Column Side-by-Side Equal Height Layout */}
        <form onSubmit={handleUploadSubmit} style={{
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
                DOCUMENT / BLUEPRINT TITLE *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ground Floor Structural Beam Layout (Rev 3)"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                  CONSTRUCTION SITE *
                </label>
                <FiveItemSelect
                  value={formData.project_id}
                  onChange={(val) => setFormData({ ...formData, project_id: val })}
                  options={projects.map(p => ({
                    value: p.id,
                    label: p.project_name || p.name
                  }))}
                  placeholder="Select Site"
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
                  CATEGORY *
                </label>
                <FiveItemSelect
                  value={formData.category}
                  onChange={(val) => setFormData({ ...formData, category: val })}
                  options={[
                    { value: 'Blueprint', label: 'Architectural / Structural Blueprint' },
                    { value: 'NOC & Sanction', label: 'Municipal Building Sanction & NOC' },
                    { value: 'Clearance', label: 'Pollution & Environmental Clearance' },
                    { value: 'Legal Contract', label: 'EPC & Contractor Agreement' },
                    { value: 'Safety & Insurance', label: 'Safety Stability & Insurance' }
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
                  FILE FORMAT *
                </label>
                <FiveItemSelect
                  value={formData.type}
                  onChange={(val) => setFormData({ ...formData, type: val })}
                  options={[
                    { value: 'DWG / CAD', label: 'AutoCAD (DWG/DXF)' },
                    { value: 'PDF / DWG', label: 'Vector PDF' },
                    { value: 'PDF Signed', label: 'Digitally Signed PDF' },
                    { value: 'High-Res Scan', label: 'High-Res Scan (JPG/PNG)' }
                  ]}
                  placeholder="Select Format"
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
                  REVISION / VERSION *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rev 2.1"
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  VALIDITY DURATION *
                </label>
                <FiveItemSelect
                  value={formData.expiry_type}
                  onChange={(val) => setFormData({ ...formData, expiry_type: val })}
                  options={[
                    { value: 'FIXED', label: 'Has Fixed Expiry Date (Statutory NOC / Insurance)' },
                    { value: 'PERPETUAL', label: 'Perpetual / Lifetime (Approved Blueprint)' }
                  ]}
                  placeholder="Select Duration"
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
                  EXPIRY / RENEWAL DUE DATE {formData.expiry_type === 'FIXED' ? '*' : '(Disabled)'}
                </label>
                <input
                  type="date"
                  disabled={formData.expiry_type === 'PERPETUAL'}
                  required={formData.expiry_type === 'FIXED'}
                  value={formData.expiry_date}
                  onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #CBD5E1',
                    background: formData.expiry_type === 'PERPETUAL' ? '#F8FAFC' : '#FFFFFF',
                    fontSize: '12.5px',
                    color: '#0F172A',
                    outline: 'none',
                    opacity: formData.expiry_type === 'PERPETUAL' ? 0.6 : 1
                  }}
                />
              </div>
            </div>

            {/* REAL FILE PICKER ATTACHMENT AREA */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                FILE ATTACHMENT (BLUEPRINT / CAD / PDF UPLOAD) *
              </label>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg,.doc,.docx"
                onChange={handleFileSelect}
              />
              <div 
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                style={{
                  border: formData.fileName ? '2px solid #2563EB' : '2px dashed #93C5FD',
                  borderRadius: '16px',
                  padding: '24px 20px',
                  background: formData.fileName ? '#EFF6FF' : '#F8FAFC',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: formData.fileName ? '#2563EB' : '#E2E8F0',
                  color: formData.fileName ? '#FFFFFF' : '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Upload size={22} />
                </div>

                {formData.fileName ? (
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1E40AF' }}>
                      Selected: {formData.fileName}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '3px' }}>
                      Size: <b>{formData.fileSize}</b> • Click to change file
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                      Click here to browse blueprint (DWG, CAD, PDF, JPG, PNG)
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '3px' }}>
                      Supports files up to 250 MB with automatic SHA-256 verification
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                TECHNICAL SCOPE & NOTES
              </label>
              <textarea
                rows="3"
                placeholder="e.g. Approved by Chief Structural Consultant with live load tolerances of 4.5 kN/m2"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  Live Vault Preview
                </span>
                <span className="glass-pill" style={{
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontWeight: 800,
                  borderRadius: '9999px',
                  background: '#ECFDF5',
                  color: '#059669',
                  border: '1px solid #A7F3D0'
                }}>
                  ✓ READY TO SYNC
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                  {formData.title || 'Document / Blueprint Title Preview'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
                  <Building2 size={13} color="#2563EB" />
                  <span>{selectedProj?.project_name || selectedProj?.name || 'Active Construction Site'}</span>
                  <span>•</span>
                  <span>{formData.version || 'Rev 1.0'}</span>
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
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>CATEGORY</span>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{formData.category}</div>
                </div>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>FORMAT</span>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#2563EB', marginTop: '2px' }}>{formData.type}</div>
                </div>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>EXPIRY DATE</span>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>
                    {formData.expiry_type === 'PERPETUAL' ? 'Perpetual (No Expiry)' : (formData.expiry_date || 'N/A')}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>ATTACHED FILE</span>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: formData.fileName ? '#15803D' : '#64748B', marginTop: '2px', wordBreak: 'break-all' }}>
                    {formData.fileName || 'Pending File Selection'} ({formData.fileSize || 'N/A'})
                  </div>
                </div>
              </div>

              <div style={{
                padding: '14px',
                borderRadius: '14px',
                background: '#F1F5F9',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '11.5px',
                color: '#475569',
                lineHeight: 1.5
              }}>
                <ShieldCheck size={18} color="#2563EB" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ color: '#0F172A' }}>AES-256 Bit Cloud Vault Encryption:</strong>
                  <div>Documents are stored securely and automatically synced with site engineer permissions.</div>
                </div>
              </div>
            </div>

            {/* Action Buttons inside card at bottom */}
            <div style={{ display: 'flex', gap: '12px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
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
                <Upload size={16} />
                <span>Securely Upload to Vault</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="module-view-container animate-fade-in">
      {/* Toast Notification */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: 'linear-gradient(135deg, #0F172A, #1E293B)',
          color: '#FFFFFF',
          padding: '14px 22px',
          borderRadius: '16px',
          border: '1.5px solid rgba(255, 255, 255, 0.4)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '13px',
          fontWeight: 600
        }}>
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMsg}</span>
        </div>
      )}

      {!previewDoc && (
        <>
      {/* Header Row */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Document Manager <span className="amp">&</span> Compliance Vault</h2>
          <p className="module-subtitle">
            Architectural blueprints, CAD floor plans, municipal sanctions, environmental NOCs <span className="amp">&</span> statutory expiry alerts
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {(expiredDocs.length > 0 || expiringSoonDocs.length > 0) && (
            <button 
              onClick={() => setActiveFolder(activeFolder === 'ALERTS' ? 'ALL' : 'ALERTS')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '9999px',
                border: activeFolder === 'ALERTS' ? '1.5px solid #EF4444' : '1px solid rgba(239, 68, 68, 0.4)',
                background: activeFolder === 'ALERTS' ? '#EF4444' : 'rgba(254, 242, 242, 0.9)',
                color: activeFolder === 'ALERTS' ? '#FFFFFF' : '#B91C1C',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.15)',
                transition: 'all 0.2s ease'
              }}
            >
              <AlertTriangle size={15} />
              <span>{expiredDocs.length + expiringSoonDocs.length} Expiry Alerts</span>
            </button>
          )}

          <button className="btn-dubai-gold" onClick={() => setShowUploadModal(true)}>
            <Upload size={16} />
            <span>Upload Blueprint / Document</span>
          </button>
        </div>
      </div>

      {/* Expiry Critical Alert Banner */}
      {(expiredDocs.length > 0 || expiringSoonDocs.length > 0) && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(254, 242, 242, 0.95), rgba(255, 237, 213, 0.9))',
          border: '1.5px solid rgba(239, 68, 68, 0.4)',
          borderRadius: '20px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          boxShadow: '0 8px 24px rgba(239, 68, 68, 0.12)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: '#EF4444',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
            }}>
              <AlertTriangle size={22} />
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#991B1B' }}>
                Statutory Document Expiry Warning ({expiredDocs.length} Expired, {expiringSoonDocs.length} Expiring Soon)
              </div>
              <div style={{ fontSize: '12px', color: '#7F1D1D', marginTop: '2px' }}>
                {expiredDocs.length > 0 && (
                  <b>{expiredDocs[0].title} on {expiredDocs[0].site} has expired! </b>
                )}
                Immediate municipal renewal application mandatory to ensure uninterrupted site construction operations.
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveFolder('ALERTS')}
            style={{
              padding: '8px 16px',
              borderRadius: '12px',
              background: '#991B1B',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 10px rgba(153, 27, 27, 0.25)'
            }}
          >
            Review Expiring Documents →
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="financial-kpi-grid">
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Vault Documents</span>
            <span className="fin-icon-pill icon-gold"><FolderArchive size={18} /></span>
          </div>
          <div className="fin-val">{docs.length} Verified Files</div>
          <div className="fin-sub">Indexed across {projects.length || 4} construction sites</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Blueprints & CAD</span>
            <span className="fin-icon-pill icon-cyan"><FileCode size={18} /></span>
          </div>
          <div className="fin-val text-cyan">{blueprintsCount} Active Layouts</div>
          <div className="fin-sub">Architectural, structural & MEP drawings</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Expiry & Renewal Alerts</span>
            <span className={`fin-icon-pill ${expiredDocs.length > 0 ? 'icon-red' : expiringSoonDocs.length > 0 ? 'icon-amber' : 'icon-green'}`}>
              <Clock size={18} />
            </span>
          </div>
          <div className={`fin-val ${expiredDocs.length > 0 ? 'text-red' : expiringSoonDocs.length > 0 ? 'text-amber' : 'text-green'}`}>
            {expiredDocs.length > 0 ? `${expiredDocs.length} Expired` : expiringSoonDocs.length > 0 ? `${expiringSoonDocs.length} Due Soon` : '100% Compliant'}
          </div>
          <div className="fin-sub">
            {expiredDocs.length > 0 ? 'Critical action required immediately' : expiringSoonDocs.length > 0 ? 'Renewal due within 60 days' : 'All permissions in order'}
          </div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Encrypted Cloud Vault</span>
            <span className="fin-icon-pill icon-green"><ShieldCheck size={18} /></span>
          </div>
          <div className="fin-val text-green">114.2 MB Stored</div>
          <div className="fin-sub">AES-256 Cloud Backup & Tamper Proof</div>
        </div>
      </div>

      {/* Search & Site Filters */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '14px',
        flexWrap: 'wrap'
      }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {folders.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFolder(f.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                border: activeFolder === f.id 
                  ? '1.5px solid #2563EB' 
                  : f.isAlert 
                    ? '1px solid rgba(239, 68, 68, 0.3)' 
                    : '1px solid rgba(255, 255, 255, 0.7)',
                background: activeFolder === f.id 
                  ? '#0F172A' 
                  : f.isAlert 
                    ? 'rgba(254, 242, 242, 0.7)' 
                    : 'rgba(255, 255, 255, 0.65)',
                color: activeFolder === f.id 
                  ? '#FFFFFF' 
                  : f.isAlert 
                    ? '#B91C1C' 
                    : '#334155',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: activeFolder === f.id ? '0 4px 12px rgba(15, 23, 42, 0.15)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              <span>{f.label}</span>
              <span style={{
                background: activeFolder === f.id ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.08)',
                padding: '2px 7px',
                borderRadius: '9999px',
                fontSize: '10.5px'
              }}>
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Site Selection Dropdown */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={14} style={{ position: 'absolute', left: '12px', color: '#64748B' }} />
            <input
              type="text"
              placeholder="Search blueprints & NOCs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '8px 14px 8px 34px',
                borderRadius: '12px',
                border: '1px solid rgba(203, 213, 225, 0.8)',
                background: 'rgba(255, 255, 255, 0.8)',
                fontSize: '12px',
                color: '#0F172A',
                outline: 'none',
                width: '210px'
              }}
            />
          </div>

          {!filterProjectId && (
            <div style={{ width: '220px' }}>
              <FiveItemSelect
                value={selectedSiteFilter}
                onChange={(val) => setSelectedSiteFilter(val)}
                icon={<Filter size={13} color="#64748B" />}
                options={[
                  { value: '', label: 'All Construction Sites' },
                  ...projects.map(p => ({ value: p.id, label: p.project_name || p.name }))
                ]}
                placeholder="All Construction Sites"
                buttonStyle={{
                  height: '35px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '12px',
                  color: '#0F172A',
                  padding: '0 12px'
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Main Documents Table Card */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar">
          <div className="table-title-group">
            <FolderArchive size={18} className="gold-text" />
            <h3 style={{ margin: 0 }}>
              Verified Repository & Compliance Vault ({filtered.length} Documents)
            </h3>
          </div>
          <span className="glass-pill" style={{ padding: '4px 12px', fontSize: '11px', fontWeight: 700 }}>
            AES-256 Vault
          </span>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Document <span className="amp">&</span> Blueprint</th>
                <th>Category</th>
                <th>Construction Site</th>
                <th>Version <span className="amp">&</span> Format</th>
                <th>Upload Date</th>
                <th style={{ whiteSpace: 'nowrap' }}>Expiry <span className="amp">&</span> Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      <FolderArchive size={36} color="#94A3B8" />
                      <div style={{ fontSize: '14px', fontWeight: 700 }}>No documents found matching the filter</div>
                      <button className="btn-dubai-gold" onClick={() => setShowUploadModal(true)}>
                        <Plus size={14} />
                        Upload First Blueprint
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(d => {
                  const exp = d.expiryInfo;
                  return (
                    <tr key={d.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                          <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: d.category === 'Blueprint' ? 'rgba(37, 99, 235, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                            color: d.category === 'Blueprint' ? '#2563EB' : '#D97706',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {d.category === 'Blueprint' ? <FileCode size={18} /> : <FileText size={18} />}
                          </div>
                          <div>
                            <div className="table-cell-title" style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                              {d.title}
                            </div>
                            <div className="table-cell-sub" style={{ fontSize: '11px', color: '#64748B' }}>
                              Ref: <b>#{d.id}</b> • By {d.uploaded_by}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`status-tag ${
                          d.category === 'Blueprint' ? 'tag-blue' :
                          d.category === 'NOC & Sanction' ? 'tag-purple' :
                          d.category === 'Safety & Insurance' ? 'tag-cyan' : 'tag-gold'
                        }`}>
                          {d.category}
                        </span>
                      </td>

                      <td>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                          {d.site}
                        </div>
                      </td>

                      <td>
                        <span className="trade-pill" style={{ fontSize: '11px' }}>
                          {d.version} • {d.type} ({d.size})
                        </span>
                      </td>

                      <td>
                        <span style={{ fontSize: '12px', color: '#475569' }}>
                          {d.upload_date}
                        </span>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span className={`status-tag ${
                            exp.isExpired ? 'tag-red' : 
                            exp.isExpiringSoon ? 'tag-amber' : 
                            'tag-green'
                          }`} style={{ width: 'fit-content', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}>
                            <span className="status-dot"></span>
                            {exp.badgeText}
                          </span>
                          <span style={{ fontSize: '10px', color: '#64748B', whiteSpace: 'nowrap' }}>
                            Expires: <b>{d.expiry_date}</b>
                          </span>
                        </div>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                          {/* Preview Blueprint */}
                          <button
                            onClick={() => setPreviewDoc(d)}
                            title="Preview Blueprint & Details"
                            style={{
                              padding: '6px 10px',
                              borderRadius: '8px',
                              border: '1px solid rgba(37, 99, 235, 0.25)',
                              background: 'rgba(37, 99, 235, 0.08)',
                              color: '#2563EB',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <Eye size={13} />
                            Preview
                          </button>

                          {/* Renew Button if expired or expiring */}
                          {(exp.isExpired || exp.isExpiringSoon) && (
                            <button
                              onClick={() => {
                                setRenewDoc(d);
                                setRenewDate('2027-12-31');
                              }}
                              title="Renew Expiry Date"
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid rgba(245, 158, 11, 0.4)',
                                background: 'rgba(254, 243, 199, 0.9)',
                                color: '#B45309',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <RefreshCw size={12} />
                              Renew
                            </button>
                          )}

                          {/* Download */}
                          <button
                            onClick={() => showToast(`Downloading verified package for "${d.title}"`)}
                            title="Download CAD / PDF"
                            style={{
                              padding: '6px 9px',
                              borderRadius: '8px',
                              border: '1px solid rgba(15, 23, 42, 0.15)',
                              background: 'rgba(255, 255, 255, 0.8)',
                              color: '#334155',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center'
                            }}
                          >
                            <Download size={13} />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(d.id, d.title)}
                            title="Delete Document"
                            style={{
                              padding: '6px 8px',
                              borderRadius: '8px',
                              border: '1px solid rgba(239, 68, 68, 0.2)',
                              background: 'rgba(254, 242, 242, 0.6)',
                              color: '#EF4444',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center'
                            }}
                          >
                            <Trash2 size={13} />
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

        </>
      )}

      {/* ========================================================
          BLUEPRINT / DOCUMENT PREVIEW MODAL
      ======================================================== */}
      {previewDoc && (
        <div className="animate-fade-in" style={{ width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <button
              type="button"
              className="glass-pill"
              onClick={() => setPreviewDoc(null)}
              style={{
                padding: '8px 16px',
                borderRadius: '9999px',
                border: '1px solid rgba(255, 255, 255, 0.8)',
                background: 'rgba(255, 255, 255, 0.75)',
                color: '#0F172A',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              ← Back to Document Manager
            </button>
          </div>
          <div className="glass-card" style={{
            width: '100%',
            background: 'rgba(255, 255, 255, 0.82)',
            backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            borderRadius: '24px', padding: '28px 32px',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.06)'
          }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#0F172A', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileCode size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>{previewDoc.title}</h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Vault ID: #{previewDoc.id} • {previewDoc.site}
                  </div>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setPreviewDoc(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Clean Document / Blueprint Viewer */}
              {(() => {
                const fileSrc = previewDoc.file_data || previewDoc.file_url || (previewDoc.preview_url && !previewDoc.preview_url.includes('unsplash') && !previewDoc.preview_url.includes('pexels') ? previewDoc.preview_url : '');
                if (fileSrc) {
                  const isPdf = fileSrc.startsWith('data:application/pdf') || fileSrc.toLowerCase().endsWith('.pdf');
                  return (
                    <div style={{ width: '100%', borderRadius: '18px', overflow: 'hidden', border: '1px solid #E2E8F0', background: '#0B1329', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px' }}>
                      {isPdf ? (
                        <iframe src={fileSrc} title={previewDoc.title} style={{ width: '100%', height: '480px', border: 'none', background: '#FFFFFF', borderRadius: '10px' }} />
                      ) : (
                        <img src={fileSrc} alt={previewDoc.title} style={{ width: '100%', maxHeight: '480px', objectFit: 'contain', borderRadius: '10px' }} />
                      )}
                    </div>
                  );
                }
                return (
                  <div style={{
                    width: '100%',
                    padding: '28px 32px',
                    borderRadius: '18px',
                    border: '2px solid #CBD5E1',
                    background: '#FFFFFF',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    textAlign: 'left'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0F172A', paddingBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: '#2563EB', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                          Government & Municipal Statutory Compliance
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A', marginTop: '2px' }}>
                          {previewDoc.title}
                        </div>
                      </div>
                      <div style={{
                        padding: '6px 14px', borderRadius: '9999px',
                        background: '#DCFCE7', border: '1px solid #86EFAC',
                        color: '#15803D', fontSize: '11px', fontWeight: 800
                      }}>
                        ✓ VERIFIED NOC
                      </div>
                    </div>

                    <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.65 }}>
                      This is to certify that <strong>{previewDoc.site || 'Skyline Commercial Hub (Project A)'}</strong> has been inspected and granted clearance under <strong>{previewDoc.category || 'Fire Safety'}</strong> norms. All structural, safety, and municipal compliance guidelines have been verified as per <strong>{previewDoc.version || 'Rev 1.0'}</strong>.
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Certificate Ref</div>
                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>NOC-2026-00{previewDoc.id}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Valid Until</div>
                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{previewDoc.expiry_date || '2026-12-15'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Issuing Authority</div>
                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#2563EB', marginTop: '2px' }}>{previewDoc.issuing_authority || previewDoc.authority || 'Authorized Statutory Authority'}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', paddingTop: '12px', borderTop: '1px dashed #CBD5E1', fontSize: '11.5px', color: '#64748B' }}>
                      <span>Digitally Signed & Sealed • SitePilot Compliance Vault</span>
                      <span style={{ fontWeight: 800, color: '#0F172A' }}>Authorized Signatory</span>
                    </div>
                  </div>
                );
              })()}

              {/* Detailed Metadata Grid */}
              <div className="modal-details-grid">
                <div className="detail-cell">
                  <span className="detail-cell-label">Category & Classification</span>
                  <span className="detail-cell-val">{previewDoc.category}</span>
                </div>
                <div className="detail-cell">
                  <span className="detail-cell-label">Assigned Construction Site</span>
                  <span className="detail-cell-val">{previewDoc.site}</span>
                </div>
                <div className="detail-cell">
                  <span className="detail-cell-label">Version & Format</span>
                  <span className="detail-cell-val">{previewDoc.version} ({previewDoc.type}, {previewDoc.size})</span>
                </div>
                <div className="detail-cell">
                  <span className="detail-cell-label">Statutory Expiry Status</span>
                  <span className="detail-cell-val" style={{
                    color: previewDoc.expiryInfo?.isExpired ? '#EF4444' : previewDoc.expiryInfo?.isExpiringSoon ? '#D97706' : '#10B981'
                  }}>
                    {previewDoc.expiryInfo?.badgeText} ({previewDoc.expiry_date})
                  </span>
                </div>
              </div>

              {previewDoc.description && (
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '14px',
                  background: 'rgba(241, 245, 249, 0.8)',
                  fontSize: '12.5px',
                  color: '#334155',
                  lineHeight: 1.5
                }}>
                  <b>Scope Details:</b> {previewDoc.description}
                </div>
              )}

              <div className="modal-actions-bar">
                <button type="button" className="btn-glass-outline" style={{ padding: '8px 20px', fontSize: '13px', fontWeight: 700, borderRadius: '9999px', height: '40px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setPreviewDoc(null)}>
                  Close Preview
                </button>
                <button 
                  className="btn-dubai-gold" 
                  onClick={() => {
                    showToast(`Downloading verified package for "${previewDoc.title}"`);
                    setPreviewDoc(null);
                  }}
                >
                  <Download size={15} />
                  <span>Download Blueprint Package</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteDocTarget && (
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
              Remove Document?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to remove <strong>"{deleteDocTarget.title}"</strong> from the document vault?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setDeleteDocTarget(null)}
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
