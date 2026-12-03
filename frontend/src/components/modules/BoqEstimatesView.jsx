import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  IndianRupee, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle2, 
  AlertTriangle,
  Building2,
  Filter,
  Plus,
  ArrowLeft,
  Search,
  Download,
  Edit2,
  Check,
  X,
  Sparkles,
  Layers,
  FileSpreadsheet,
  Printer,
  Trash2,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import api from '../../services/api';
import FiveItemSelect from '../common/FiveItemSelect';

export default function BoqEstimatesView() {
  const [projects, setProjects] = useState([]);
  const [boqItems, setBoqItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState('ALL_SITES');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  const [editValues, setEditValues] = useState({ actualQty: '', unitRate: '' });

  const [newItem, setNewItem] = useState({
    project_id: '',
    item_code: '',
    description: '',
    category: 'Concrete',
    unit: 'Cu.M',
    estimated_qty: '',
    unit_rate: '',
    actual_qty: ''
  });

  // Load BOQ items and projects live from MySQL
  const loadData = async () => {
    try {
      setLoading(true);
      const [boqRes, projRes] = await Promise.all([
        api.get('/modules/boq'),
        api.get('/projects')
      ]);
      const items = Array.isArray(boqRes) ? boqRes : (boqRes?.data || []);
      const projs = Array.isArray(projRes) ? projRes : (projRes?.data || []);
      
      setBoqItems(items);
      setProjects(projs);
      if (projs.length > 0 && !newItem.project_id) {
        setNewItem(prev => ({ ...prev, project_id: projs[0].id }));
      }
    } catch (err) {
      console.error('Failed to load BOQ estimates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateBOQ = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        project_id: newItem.project_id || (projects[0]?.id || 1),
        item_code: newItem.item_code.trim() || undefined,
        description: newItem.description.trim(),
        category: newItem.category,
        unit: newItem.unit,
        estimated_qty: parseFloat(newItem.estimated_qty) || 0,
        unit_rate: parseFloat(newItem.unit_rate) || 0,
        actual_qty: parseFloat(newItem.actual_qty) || 0
      };

      if (editingItemId) {
        const res = await api.put(`/modules/boq/${editingItemId}`, payload);
        const updatedItem = res?.data || res || { ...payload, id: editingItemId };
        setBoqItems(prev => prev.map(item => (item.id === editingItemId ? { ...item, ...updatedItem } : item)));
        setSuccessMsg(`BOQ Item "${payload.description}" updated in MySQL!`);
        setEditingItemId(null);
      } else {
        const res = await api.post('/modules/boq', payload);
        const createdItem = res?.data || res;
        setBoqItems(prev => [createdItem, ...prev]);
        setSuccessMsg(`BOQ Item "${payload.description}" saved to MySQL!`);
      }
      setTimeout(() => {
        setSuccessMsg('');
        setShowAdd(false);
      }, 1200);

      setNewItem({
        project_id: projects[0]?.id || '',
        item_code: '',
        description: '',
        category: 'Concrete',
        unit: 'Cu.M',
        estimated_qty: '',
        unit_rate: '',
        actual_qty: ''
      });
    } catch (err) {
      console.error('Error creating BOQ item:', err);
      alert('Failed to save BOQ line item to MySQL.');
    }
  };

  const handleStartEdit = (b) => {
    setEditingItemId(b.id);
    setNewItem({
      project_id: b.project_id || projects[0]?.id || '',
      item_code: b.item_code || '',
      description: b.description || '',
      category: b.category || 'Concrete',
      unit: b.unit || 'Cu.M',
      estimated_qty: String(b.estimated_qty || ''),
      unit_rate: String(b.unit_rate || ''),
      actual_qty: String(b.actual_qty || '')
    });
    setShowAdd(true);
  };

  const handleSaveEdit = async (b) => {
    try {
      const payload = {
        item_code: b.item_code,
        description: b.description,
        category: b.category,
        unit: b.unit,
        estimated_qty: parseFloat(b.estimated_qty) || 0,
        actual_qty: parseFloat(editValues.actualQty) || 0,
        unit_rate: parseFloat(editValues.unitRate) || parseFloat(b.unit_rate) || 0
      };

      const res = await api.put(`/modules/boq/${b.id}`, payload);
      const updated = res?.data || res;

      setBoqItems(prev => prev.map(item => item.id === b.id ? { ...item, ...updated } : item));
      setEditingItemId(null);
      setSuccessMsg(`Updated ${b.item_code || 'BOQ item'} in MySQL!`);
      setTimeout(() => setSuccessMsg(''), 2000);
    } catch (err) {
      console.error('Error updating BOQ item:', err);
      alert('Failed to update BOQ item.');
    }
  };

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleDelete = (id, code) => {
    setDeleteTarget({ id, code: code || 'this BOQ item' });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);
    try {
      await api.delete(`/modules/boq/${id}`);
      setBoqItems(prev => prev.filter(item => item.id !== id));
      setSuccessMsg('BOQ Item removed from database.');
      setTimeout(() => setSuccessMsg(''), 2000);
    } catch (err) {
      console.error('Error deleting BOQ item:', err);
    }
  };

  const exportCSV = () => {
    const headers = ['ID,Item Code,Description,Site,Category,Unit,EstQty,ActualQty,UnitRate,EstTotal,ActualTotal,VariancePct,Status'];
    const rows = filteredItems.map(b => {
      const estQty = parseFloat(b.estimated_qty) || 0;
      const actQty = parseFloat(b.actual_qty) || 0;
      const uRate = parseFloat(b.unit_rate) || 0;
      const estTotal = estQty * uRate;
      const actualTotal = actQty * uRate;
      const varPct = estTotal > 0 ? (((actualTotal - estTotal) / estTotal) * 100).toFixed(1) : 0;
      return `"${b.id}","${b.item_code || ''}","${b.description.replace(/"/g, '""')}","${b.project_name || ''}","${b.category}","${b.unit}",${estQty},${actQty},${uRate},${estTotal},${actualTotal},"${varPct}%","${b.status}"`;
    });
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BOQ_Project_Takeoff_Estimate.csv`;
    a.click();
  };

  // Filter items by Site / Project and Category
  const siteItems = selectedProject === 'ALL_SITES' 
    ? boqItems 
    : boqItems.filter(b => String(b.project_id) === String(selectedProject));

  const filteredItems = siteItems.filter(b => {
    const matchesCategory = selectedCategory === 'ALL' || (b.category || '').toLowerCase() === selectedCategory.toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = (b.description || '').toLowerCase().includes(query) || 
                          (b.item_code || '').toLowerCase().includes(query) ||
                          (b.project_name || '').toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Calculate live project totals
  const totalEst = siteItems.reduce((sum, b) => sum + (parseFloat(b.estimated_qty || 0) * parseFloat(b.unit_rate || 0)), 0);
  const totalActual = siteItems.reduce((sum, b) => sum + (parseFloat(b.actual_qty || 0) * parseFloat(b.unit_rate || 0)), 0);
  const varianceAmt = totalActual - totalEst;
  const variancePct = totalEst > 0 ? ((varianceAmt / totalEst) * 100).toFixed(1) : '0.0';

  // New item preview calculations for Modal
  const previewEstTotal = (parseFloat(newItem.estimated_qty) || 0) * (parseFloat(newItem.unit_rate) || 0);
  const previewActTotal = (parseFloat(newItem.actual_qty) || 0) * (parseFloat(newItem.unit_rate) || 0);
  const previewVarAmt = previewActTotal - previewEstTotal;
  const selectedProjObj = projects.find(p => String(p.id) === String(newItem.project_id)) || projects[0];

  // Dedicated Full-Screen Add BOQ Line Item View (Equal-Height Balanced Layout)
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
              onClick={() => { setShowAdd(false); setEditingItemId(null); }}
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
              <span>Back to BOQ Ledger</span>
            </button>

            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {editingItemId ? 'Edit BOQ Line Item' : 'Create New BOQ Line Item'} <span className="amp">&</span> Material Takeoff
              </h1>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                Define engineering estimates, tender quantity baselines, and link spot procurement rates
              </span>
            </div>
          </div>

          <button 
            type="button" 
            onClick={() => { setShowAdd(false); setEditingItemId(null); }}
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
        <form onSubmit={handleCreateBOQ} style={{ 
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
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  ITEM DESCRIPTION / SPECIFICATION *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. M35 Grade RMC Concrete with Waterproofing Admixture"
                  value={newItem.description} 
                  onChange={e => setNewItem({ ...newItem, description: e.target.value })}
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
                <div style={{ pointerEvents: editingItemId ? 'none' : 'auto', opacity: editingItemId ? 0.65 : 1 }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CONSTRUCTION PROJECT SITE *
                  </label>
                  <FiveItemSelect
                    value={newItem.project_id}
                    onChange={val => setNewItem({ ...newItem, project_id: val })}
                    options={projects.map(p => ({
                      value: p.id,
                      label: `${p.project_name} (${p.site_location || 'Active Site'})`
                    }))}
                    placeholder="Select Project Site..."
                  />
                </div>

                <div style={{ pointerEvents: editingItemId ? 'none' : 'auto', opacity: editingItemId ? 0.65 : 1 }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    TRADE CATEGORY *
                  </label>
                  <FiveItemSelect
                    value={newItem.category}
                    onChange={val => setNewItem({ ...newItem, category: val })}
                    options={[
                      { value: 'Concrete', label: 'Concrete & RMC' },
                      { value: 'Steel', label: 'Reinforcement Steel (TMT)' },
                      { value: 'Masonry', label: 'Masonry & AAC Blocks' },
                      { value: 'Finishing', label: 'Plaster & Flooring' },
                      { value: 'Shuttering', label: 'Shuttering & Formwork' },
                      { value: 'MEP', label: 'Electrical & Plumbing' },
                      { value: 'Earthwork', label: 'Earthwork & Excavation' },
                      { value: 'General', label: 'General / Consumables' }
                    ]}
                    placeholder="Select Trade Category..."
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    UNIT OF MEASURE *
                  </label>
                  <FiveItemSelect
                    value={newItem.unit}
                    onChange={val => setNewItem({ ...newItem, unit: val })}
                    options={[
                      { value: 'Cu.M', label: 'Cu.M (m³)' },
                      { value: 'Tons', label: 'Tons (MT)' },
                      { value: 'Sq.M', label: 'Sq.M (m²)' },
                      { value: 'R.Ft', label: 'R.Ft (Feet)' },
                      { value: 'Bags', label: 'Bags (50kg)' },
                      { value: 'Nos', label: 'Nos (Units)' },
                      { value: 'Ltr', label: 'Litres (L)' }
                    ]}
                    placeholder="Select Unit..."
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ESTIMATED QTY *
                  </label>
                  <input 
                    type="number" 
                    step="any"
                    required
                    placeholder="e.g. 1800"
                    value={newItem.estimated_qty} 
                    onChange={e => setNewItem({ ...newItem, estimated_qty: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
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
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    UNIT RATE (₹) *
                  </label>
                  <input 
                    type="number" 
                    step="any"
                    required
                    placeholder="e.g. 5800"
                    value={newItem.unit_rate} 
                    onChange={e => setNewItem({ ...newItem, unit_rate: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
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
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', paddingTop: '10px', borderTop: '1px dashed #CBD5E1' }}>
                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    ACTUAL CONSUMED QTY (TO DATE)
                  </label>
                  <input 
                    type="number" 
                    step="any"
                    placeholder="e.g. 1540 (leave 0 if new)"
                    value={newItem.actual_qty} 
                    onChange={e => setNewItem({ ...newItem, actual_qty: e.target.value })}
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

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                    CUSTOM ITEM CODE (OPTIONAL)
                  </label>
                  <input 
                    type="text" 
                    placeholder="Auto-generated e.g. BOQ-CON-101"
                    value={newItem.item_code} 
                    onChange={e => setNewItem({ ...newItem, item_code: e.target.value.toUpperCase() })}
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
              </div>
            </div>

            <div style={{
              padding: '12px 14px',
              borderRadius: '12px',
              background: '#F1F5F9',
              fontSize: '11.5px',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <ShieldCheck size={16} color="#2563EB" style={{ flexShrink: 0 }} />
              <span>Tender quantity baselines lock your engineering budget and automatically track spot material variances.</span>
            </div>
          </div>

          {/* Right Column: Live Takeoff Card & Unified Equal-Height Card with Buttons Inside */}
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
                  Live BOQ Takeoff Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '11px', fontWeight: 800, color: '#2563EB', background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                  #{newItem.item_code || `BOQ-${(newItem.category || 'GEN').substring(0, 3).toUpperCase()}-AUTO`}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                  {newItem.description || 'Item Description Preview'}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  {selectedProjObj?.project_name || 'Active Project'} • <strong>{newItem.category}</strong> • Measured in <strong>{newItem.unit}</strong>
                </div>
              </div>

              {/* Financial Comparison */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                padding: '16px',
                borderRadius: '16px',
                background: '#F8FAFC',
                border: '1px solid rgba(226, 232, 240, 0.85)'
              }}>
                <div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Baseline Budget</span>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', marginTop: '3px' }}>
                    ₹{previewEstTotal.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                    {newItem.estimated_qty || 0} {newItem.unit} @ ₹{newItem.unit_rate || 0}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '10.5px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Actual Incurred</span>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: previewVarAmt > 0 ? '#DC2626' : '#16A34A', marginTop: '3px' }}>
                    ₹{previewActTotal.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                    {newItem.actual_qty || 0} {newItem.unit} @ ₹{newItem.unit_rate || 0}
                  </div>
                </div>
              </div>

              {/* Variance Status Indicator */}
              <div style={{
                padding: '14px 16px',
                borderRadius: '14px',
                background: previewVarAmt > 0 ? '#FEF2F2' : '#F0FDF4',
                border: previewVarAmt > 0 ? '1px solid #FECACA' : '1px solid #BBF7D0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: previewVarAmt > 0 ? '#B91C1C' : '#15803D' }}>
                  {previewVarAmt > 0 ? '⚠️ Budget Cost Overrun' : '✓ Budget Under Control'}
                </span>
                <span style={{ fontSize: '14px', fontWeight: 900, color: previewVarAmt > 0 ? '#B91C1C' : '#15803D' }}>
                  {previewVarAmt > 0 ? '+' : ''}₹{Math.abs(previewVarAmt).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Action Buttons Inside the Card at Bottom */}
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              paddingTop: '18px', 
              borderTop: '1px solid rgba(226, 232, 240, 0.8)',
              marginTop: 'auto' 
            }}>
              <button 
                type="button" 
                onClick={() => { setShowAdd(false); setEditingItemId(null); }}
                className="glass-pill"
                style={{
                  padding: '12px 24px',
                  borderRadius: '9999px',
                  fontSize: '13px',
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
                  padding: '13px 26px',
                  borderRadius: '9999px',
                  fontSize: '13px',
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
                <Plus size={16} />
                <span>{editingItemId ? 'Update BOQ Takeoff Item' : 'Save & Publish BOQ Takeoff Item'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Standard BOQ Matrix View
  return (
    <div className="module-view-container animate-fade-in">
      <div className="module-header-row" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '20px', 
        flexWrap: 'nowrap', 
        gap: '16px', 
        width: '100%' 
      }}>
        <div style={{ flex: '1 1 auto', minWidth: 0 }}>
          <h2 className="module-title">Bill of Quantities (BOQ) <span className="amp">&</span> Cost Estimates</h2>
          <p className="module-subtitle">Material quantity takeoff <span className="amp">&</span> tender rate estimates compared with actual site consumption and live cost variance</p>
        </div>
        <button 
          className="btn-dubai-gold" 
          onClick={() => {
            const nextNum = (boqItems?.length || 0) + 1;
            setNewItem(prev => ({ ...prev, item_code: `BOQ-${String(nextNum).padStart(3, '0')}` }));
            setShowAdd(true);
          }}
          style={{ 
            flexShrink: 0, 
            whiteSpace: 'nowrap',
            padding: '11px 22px',
            borderRadius: '9999px',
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
          <span>Add BOQ Item</span>
        </button>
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

      {/* Financial KPIs - Live Estimated Budget Calculation */}
      <div className="financial-kpi-grid" style={{ marginBottom: '24px' }}>
        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Estimated Baseline Budget</span>
            <span className="fin-icon-pill icon-gold" style={{ background: '#FEF3C7', padding: '8px', borderRadius: '10px', color: '#D97706' }}><Calculator size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '24px', fontWeight: 900, color: '#0F172A', marginTop: '10px' }}>
            {totalEst >= 10000000 
              ? `₹${(totalEst / 10000000).toFixed(2)} Cr` 
              : `₹${(totalEst / 100000).toFixed(2)} L`}
          </div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Tender quotation & engineering estimate</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Actual Incurred To Date</span>
            <span className="fin-icon-pill icon-amber" style={{ background: '#EFF6FF', padding: '8px', borderRadius: '10px', color: '#2563EB' }}><IndianRupee size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '24px', fontWeight: 900, color: '#2563EB', marginTop: '10px' }}>
            {totalActual >= 10000000 
              ? `₹${(totalActual / 10000000).toFixed(2)} Cr` 
              : `₹${(totalActual / 100000).toFixed(2)} L`}
          </div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Recorded consumption & spot site invoices</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Cost Variance</span>
            <span className="fin-icon-pill icon-rose" style={{ background: varianceAmt > 0 ? '#FEE2E2' : '#DCFCE7', padding: '8px', borderRadius: '10px', color: varianceAmt > 0 ? '#EF4444' : '#15803D' }}><AlertTriangle size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '24px', fontWeight: 900, color: varianceAmt > 0 ? '#EF4444' : '#10B981', marginTop: '10px' }}>
            {varianceAmt > 0 ? '+' : ''}₹{(varianceAmt / 100000).toFixed(2)} L
          </div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>{variancePct}% net deviation from budget</div>
        </div>

        <div className="dubai-card fin-stat-card" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px' }}>
          <div className="fin-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="fin-label" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 700 }}>Estimation Accuracy</span>
            <span className="fin-icon-pill icon-green" style={{ background: '#ECFDF5', padding: '8px', borderRadius: '10px', color: '#059669' }}><CheckCircle2 size={18} /></span>
          </div>
          <div className="fin-val" style={{ fontSize: '24px', fontWeight: 900, color: '#059669', marginTop: '10px' }}>
            {(100 - Math.min(100, Math.abs(parseFloat(variancePct)))).toFixed(1)}%
          </div>
          <div className="fin-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Quantity takeoff precision index</div>
        </div>
      </div>

      {/* Top Action Bar: Sites Selector on Left, Export/Print/Refresh on Right */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div style={{ width: '230px' }}>
          <FiveItemSelect 
            value={selectedProject}
            onChange={val => setSelectedProject(val)}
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button 
            className="glass-pill" 
            onClick={exportCSV}
            style={{ 
              height: '38px',
              padding: '0 14px', 
              fontSize: '12px', 
              fontWeight: 700, 
              color: '#0F172A',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button 
            className="glass-pill" 
            onClick={() => window.print()}
            style={{ 
              height: '38px',
              padding: '0 14px', 
              fontSize: '12px', 
              fontWeight: 700, 
              color: '#0F172A',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Printer size={14} />
            <span>Print BOQ</span>
          </button>

          <button 
            type="button"
            onClick={loadData}
            className="glass-pill"
            style={{
              height: '38px',
              width: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '12px',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              cursor: 'pointer'
            }}
            title="Refresh from MySQL"
          >
            <RefreshCw size={14} color="#64748B" />
          </button>
        </div>
      </div>

      {/* Bottom Bar: Trade Categories on Left, Search Input on Right (underneath Export/Print) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {['ALL', 'Concrete', 'Steel', 'Masonry', 'Finishing', 'Shuttering', 'MEP'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`glass-pill ${selectedCategory === cat ? 'active' : ''}`}
              style={{
                padding: '7px 16px',
                fontSize: '11.5px',
                fontWeight: 700,
                borderRadius: '10px',
                border: selectedCategory === cat ? '1px solid #0F172A' : '1px solid #CBD5E1',
                background: selectedCategory === cat ? '#0F172A' : '#FFFFFF',
                color: selectedCategory === cat ? '#ffffff' : '#64748B',
                boxShadow: selectedCategory === cat ? '0 4px 14px rgba(15, 23, 42, 0.25)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat === 'ALL' ? 'All Trade Categories' : cat}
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
          padding: '0 14px',
          height: '38px',
          minWidth: '260px',
          boxSizing: 'border-box'
        }}>
          <Search size={14} color="#94A3B8" />
          <input 
            type="text"
            placeholder="Search material or code..."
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

      {/* BOQ Items Table Connected to Live MySQL */}
      <div className="dubai-card clear-table-card" style={{ background: '#FFFFFF', borderRadius: '18px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
        <div className="table-header-bar" style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calculator size={18} color="#2563EB" />
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              BOQ Itemized Variance Matrix ({selectedProject === 'ALL_SITES' ? 'All Active Sites' : (projects.find(p => String(p.id) === String(selectedProject))?.project_name || 'Selected Site')})
            </h3>
          </div>
          <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
            Showing {filteredItems.length} line item{filteredItems.length !== 1 ? 's' : ''} from MySQL
          </span>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Item Code & Description</th>
                <th>Project Site</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Est. Qty</th>
                <th>Actual Qty</th>
                <th>Unit Rate</th>
                <th>Estimated Total</th>
                <th>Actual Incurred</th>
                <th style={{ whiteSpace: 'nowrap' }}>Status & Variance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '36px', color: '#64748B', fontSize: '13px' }}>
                    No BOQ line items match the selected filter. Click <b>"+ Add BOQ Item"</b> to create one.
                  </td>
                </tr>
              ) : (
                filteredItems.map(b => {
                  const estQty = parseFloat(b.estimated_qty) || 0;
                  const actQty = parseFloat(b.actual_qty) || 0;
                  const uRate = parseFloat(b.unit_rate) || 0;
                  const estTotal = parseFloat(b.total_estimated) || (estQty * uRate);
                  const isEditing = editingItemId === b.id;
                  
                  const actualQtyToUse = isEditing ? (parseFloat(editValues.actualQty) || 0) : actQty;
                  const unitRateToUse = isEditing ? (parseFloat(editValues.unitRate) || 0) : uRate;
                  const actualTotal = actualQtyToUse * unitRateToUse;
                  
                  const variance = estTotal > 0 ? (((actualTotal - estTotal) / estTotal) * 100).toFixed(1) : '0.0';
                  const isOver = parseFloat(variance) > 0;

                  return (
                    <tr key={b.id}>
                      <td>
                        <div className="table-cell-title" style={{ fontWeight: 700, color: '#0F172A', fontSize: '13px' }}>
                          {b.description}
                        </div>
                        <div className="table-cell-sub" style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          <span style={{ fontWeight: 700, color: '#2563EB' }}>{b.item_code || `#BOQ-${b.id}`}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                          {b.project_name || 'Active Site'}
                        </div>
                      </td>
                      <td>
                        <span className="glass-pill" style={{ fontSize: '11px', fontWeight: 700, color: '#475569', background: '#F1F5F9', border: '1px solid #E2E8F0', padding: '3px 10px' }}>
                          {b.category || 'General'}
                        </span>
                      </td>
                      <td><b>{b.unit}</b></td>
                      <td><b>{estQty.toLocaleString('en-IN')}</b></td>
                      <td>
                        {isEditing ? (
                          <input 
                            type="number" 
                            step="any"
                            value={editValues.actualQty} 
                            onChange={e => setEditValues({ ...editValues, actualQty: e.target.value })}
                            style={{
                              width: '85px',
                              padding: '5px 8px',
                              borderRadius: '8px',
                              border: '1.5px solid #2563EB',
                              fontSize: '12px',
                              fontWeight: 700,
                              outline: 'none'
                            }}
                          />
                        ) : (
                          <b style={{ color: '#0F172A' }}>{actQty.toLocaleString('en-IN')}</b>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <input 
                            type="number" 
                            step="any"
                            value={editValues.unitRate} 
                            onChange={e => setEditValues({ ...editValues, unitRate: e.target.value })}
                            style={{
                              width: '85px',
                              padding: '5px 8px',
                              borderRadius: '8px',
                              border: '1.5px solid #2563EB',
                              fontSize: '12px',
                              fontWeight: 700,
                              outline: 'none'
                            }}
                          />
                        ) : (
                          <span>₹{uRate.toLocaleString('en-IN')}</span>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>₹{Math.round(estTotal).toLocaleString('en-IN')}</td>
                      <td style={{ whiteSpace: 'nowrap' }}><b>₹{Math.round(actualTotal).toLocaleString('en-IN')}</b></td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`status-tag ${isOver ? 'tag-rose' : 'tag-green'}`} style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          whiteSpace: 'nowrap',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          fontSize: '11px',
                          fontWeight: 800,
                          background: isOver ? '#FEF2F2' : '#ECFDF5',
                          color: isOver ? '#DC2626' : '#15803D',
                          border: isOver ? '1px solid #FECACA' : '1px solid #A7F3D0'
                        }}>
                          {Math.abs(Number(variance))}% ({b.status || 'ON_TRACK'})
                        </span>
                      </td>
                      <td>
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button 
                              type="button"
                              onClick={() => handleSaveEdit(b)}
                              style={{
                                padding: '5px 8px',
                                borderRadius: '6px',
                                border: 'none',
                                background: '#10B981',
                                color: '#fff',
                                cursor: 'pointer'
                              }}
                              title="Save Changes to MySQL"
                            >
                              <Check size={14} />
                            </button>
                            <button 
                              type="button"
                              onClick={() => setEditingItemId(null)}
                              style={{
                                padding: '5px 8px',
                                borderRadius: '6px',
                                border: 'none',
                                background: '#EF4444',
                                color: '#fff',
                                cursor: 'pointer'
                              }}
                              title="Cancel"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button 
                              type="button"
                              onClick={() => handleStartEdit(b)}
                              className="glass-pill"
                              style={{
                                padding: '5px 10px',
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#2563EB',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                cursor: 'pointer',
                                background: '#EFF6FF',
                                border: '1px solid #BFDBFE'
                              }}
                              title="Quick update actual consumption"
                            >
                              <Edit2 size={12} />
                              <span>Update</span>
                            </button>

                            <button 
                              type="button"
                              onClick={() => handleDelete(b.id, b.item_code)}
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
                              title="Delete BOQ line item"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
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
              Delete BOQ Item?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to delete <strong>{deleteTarget.code}</strong>?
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
