import React, { useEffect, useState } from 'react';
import { api, DEFAULT_MATERIALS, DEFAULT_PROJECTS } from '../api/client';
import { 
  HiOutlineCube as Boxes, 
  HiOutlineExclamationTriangle as AlertTriangle, 
  HiOutlineCheckCircle as CheckCircle2, 
  HiOutlineCurrencyRupee as IndianRupee, 
  HiPlus as PackagePlus, 
  HiOutlineBuildingOffice2 as Building2, 
  HiPlus as Plus, 
  HiMinus as Minus,
  HiOutlineTrash as Trash2,
  HiOutlineFunnel as Filter,
  HiArrowLeft as ArrowLeft,
  HiOutlineShieldCheck as ShieldCheck,
  HiOutlineTruck as Truck
} from 'react-icons/hi2';
import RupeeIcon from './common/RupeeIcon';
import FiveItemSelect from './common/FiveItemSelect';

export default function MaterialsView() {
  const [materials, setMaterials] = useState(DEFAULT_MATERIALS);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showConsumeModal, setShowConsumeModal] = useState(false);
  const [consumeMaterialId, setConsumeMaterialId] = useState('');
  const [consumeQty, setConsumeQty] = useState('');
  const [consumeNotes, setConsumeNotes] = useState('');
  const [consumeWorkZone, setConsumeWorkZone] = useState('Tower B - 5th Floor Slab');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [actionErrorMsg, setActionErrorMsg] = useState('');
  const [selectedSiteFilter, setSelectedSiteFilter] = useState('');
  const [deleteConfirmMaterial, setDeleteConfirmMaterial] = useState(null);

  const [formData, setFormData] = useState({
    project_id: '1',
    material_name: '',
    category: 'Cement',
    unit: 'Bags',
    current_stock: '',
    min_threshold: '100',
    unit_price: '',
    supplier_name: ''
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.getMaterials(selectedSiteFilter), api.getProjects()])
      .then(([mats, projs]) => {
        setMaterials(mats);
        setProjects(projs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [selectedSiteFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    api.createMaterial({
      ...formData,
      current_stock: parseFloat(formData.current_stock) || 0,
      min_threshold: parseFloat(formData.min_threshold) || 10,
      unit_price: parseFloat(formData.unit_price) || 0
    }).then(() => {
      setShowModal(false);
      loadData();
      setFormData({
        project_id: projects[0]?.id || '1',
        material_name: '',
        category: 'Cement',
        unit: 'Bags',
        current_stock: '',
        min_threshold: '100',
        unit_price: '',
        supplier_name: ''
      });
    });
  };

  const handleDelete = (id, name) => {
    setDeleteConfirmMaterial({ id, name });
  };

  const confirmDeleteMaterial = () => {
    if (!deleteConfirmMaterial) return;
    api.deleteMaterial(deleteConfirmMaterial.id).then(() => {
      setDeleteConfirmMaterial(null);
      loadData();
    });
  };

  const handleConsumeSubmit = (e) => {
    e.preventDefault();
    setActionErrorMsg('');
    const targetMat = materials.find(m => String(m.id) === String(consumeMaterialId)) || materials[0];
    if (!targetMat) return;
    const qty = parseFloat(consumeQty) || 0;
    if (qty <= 0) {
      setActionErrorMsg('Please enter a valid consumption quantity greater than 0.');
      return;
    }
    if (qty > Number(targetMat.current_stock)) {
      setActionErrorMsg(`Insufficient stock! Requested: ${qty} ${targetMat.unit}, Available: ${targetMat.current_stock} ${targetMat.unit}`);
      return;
    }

    api.consumeMaterial(targetMat.id, {
      quantity: qty,
      notes: `${consumeNotes} (Zone: ${consumeWorkZone})`
    }).then(() => {
      setShowConsumeModal(false);
      setConsumeQty('');
      setConsumeNotes('');
      loadData();
      setActionSuccessMsg(`✓ Successfully deducted ${qty} ${targetMat.unit} of ${targetMat.material_name}!`);
      setTimeout(() => setActionSuccessMsg(''), 4500);
    }).catch(err => {
      setActionErrorMsg(err.message || 'Failed to record consumption');
    });
  };

  if (false && loading) {
    return <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>Loading material procurement telemetry...</div>;
  }

  const lowStockItems = materials.filter(m => Number(m.current_stock) <= Number(m.min_threshold));
  const totalInventoryValue = materials.reduce((acc, m) => acc + (Number(m.current_stock) * Number(m.unit_price)), 0);

  const categories = [
    { id: 'Cement', label: 'Cement & Concrete', color: '#3B82F6' },
    { id: 'Steel', label: 'Sariya / Steel Bars', color: '#0F172A' },
    { id: 'Bricks', label: 'Bricks & Flyash Blocks', color: '#D97706' },
    { id: 'Aggregates', label: 'Sand & Crushed Aggregates', color: '#8B5CF6' },
    { id: 'Electrical', label: 'Electrical Conduits & Cables', color: '#06B6D4' },
    { id: 'Plumbing', label: 'Plumbing & Drainage Pipes', color: '#10B981' },
  ];

  const selectedProjObj = projects.find(p => String(p.id) === String(formData.project_id)) || projects[0];

  // =========================================================================
  // 1. FULL-SCREEN / FULL-VIEW PROCURE STOCK PAGE
  // =========================================================================
  if (showModal) {
    const stockQty = Number(formData.current_stock) || 0;
    const priceVal = Number(formData.unit_price) || 0;
    const totalEstVal = stockQty * priceVal;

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
              <span>Back to Inventory</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Procure & Inward Material Stock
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

        {/* 2-Column Full Screen Form & Real-time Live Badge Grid */}
        <form onSubmit={handleSubmit} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch' 
        }}>
          
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Step 1: Material Category */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '8px' }}>
                SELECT MATERIAL CATEGORY
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                {categories.map(c => {
                  const isCatActive = formData.category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: c.id })}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: isCatActive ? '1.5px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.8)',
                        background: isCatActive ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                        color: isCatActive ? '#0F172A' : '#64748B',
                        fontSize: '11.5px',
                        fontWeight: isCatActive ? 800 : 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Material Name & Site */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MATERIAL DESCRIPTION / BRAND
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="UltraTech Super Cement PPC"
                  value={formData.material_name} 
                  onChange={e => setFormData({ ...formData, material_name: e.target.value })}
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

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DELIVERY SITE
                </label>
                <FiveItemSelect
                  value={formData.project_id}
                  onChange={val => setFormData({ ...formData, project_id: val })}
                  options={projects.map(p => ({ value: p.id, label: p.project_name }))}
                  placeholder="Select Delivery Site"
                />
              </div>
            </div>

            {/* Unit & Current Stock */}
            <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MEASUREMENT UNIT
                </label>
                <FiveItemSelect
                  value={formData.unit}
                  onChange={val => setFormData({ ...formData, unit: val })}
                  options={[
                    { value: 'Bags', label: 'Bags' },
                    { value: 'Tons', label: 'Tons' },
                    { value: 'Pieces', label: 'Pieces' },
                    { value: 'Brass', label: 'Brass' },
                    { value: 'Coils', label: 'Coils' },
                    { value: 'Liters', label: 'Liters' }
                  ]}
                  placeholder="Select Unit"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  STOCK QUANTITY DELIVERED
                </label>
                <input 
                  type="number" 
                  required 
                  placeholder="500"
                  value={formData.current_stock} 
                  onChange={e => setFormData({ ...formData, current_stock: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.85)',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Unit Price & Threshold Alert */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  UNIT PRICE (₹ INR)
                </label>
                <input 
                  type="number" 
                  placeholder="390"
                  value={formData.unit_price} 
                  onChange={e => setFormData({ ...formData, unit_price: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.85)',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MIN SAFETY STOCK ALERT
                </label>
                <input 
                  type="number" 
                  required 
                  placeholder="100"
                  value={formData.min_threshold} 
                  onChange={e => setFormData({ ...formData, min_threshold: e.target.value })}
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

            {/* Supplier / Vendor */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                AUTHORIZED SUPPLIER / DISTRIBUTOR
              </label>
              <input 
                type="text" 
                placeholder="UltraTech Central Logistics Depot"
                value={formData.supplier_name} 
                onChange={e => setFormData({ ...formData, supplier_name: e.target.value })}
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

          {/* Right Column: Live Material Asset Card Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%', justifyContent: 'space-between' }}>
            <div className="glass-card" style={{ 
              padding: '24px', 
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.35))',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              flex: 1
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Stock Asset Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 700, color: '#2563EB' }}>
                  {formData.category}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {formData.material_name || 'Material Item Name'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  <Boxes size={13} color="#2563EB" />
                  <span>{stockQty} {formData.unit} in Inventory</span>
                </div>
              </div>

              {/* Total Estimated Valuation */}
              <div>
                <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 600 }}>Estimated Batch Asset Value</span>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{totalEstVal ? totalEstVal.toLocaleString('en-IN') : '0.00'}
                </div>
              </div>

              <div style={{ 
                padding: '14px', 
                borderRadius: '16px', 
                background: 'rgba(255, 255, 255, 0.55)', 
                border: '1px solid rgba(255, 255, 255, 0.8)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Site Allocation:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedProjObj?.project_name || 'Site'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Unit Rate:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{priceVal}/{formData.unit}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Safety Threshold:</span>
                  <span style={{ fontWeight: 700, color: '#D97706' }}>{formData.min_threshold} {formData.unit}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Vendor:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.supplier_name || 'Authorized Depot'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#10B981', fontWeight: 600 }}>
                <ShieldCheck size={14} />
                <span>Inventory logs will be updated into site procurement ledger</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
                <PackagePlus size={16} />
                <span>Confirm Stock Procurement</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowModal(false)}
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
  // 1.B. FULL-SCREEN / FULL-VIEW RECORD STOCK CONSUMPTION PAGE
  // =========================================================================
  if (showConsumeModal) {
    const selectedMat = materials.find(m => String(m.id) === String(consumeMaterialId)) || materials[0] || {};
    const currentStockVal = Number(selectedMat.current_stock) || 0;
    const deductQtyVal = Number(consumeQty) || 0;
    const remainingStockVal = Math.max(0, currentStockVal - deductQtyVal);
    const unitPriceVal = Number(selectedMat.unit_price) || 0;
    const consumedValuation = deductQtyVal * unitPriceVal;
    const willBeLowStock = deductQtyVal > 0 && remainingStockVal <= Number(selectedMat.min_threshold);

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
              onClick={() => { setShowConsumeModal(false); setActionErrorMsg(''); }}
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
              <span>Back to Inventory</span>
            </button>

            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record & Issue Material Consumption
              </h1>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => { setShowConsumeModal(false); setActionErrorMsg(''); }}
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

        {actionErrorMsg && (
          <div style={{ padding: '12px 18px', borderRadius: '12px', background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#DC2626', fontSize: '13px', fontWeight: 700, marginTop: '14px' }}>
            ⚠️ {actionErrorMsg}
          </div>
        )}

        {/* 2-Column Full Screen Form & Real-time Live Badge Grid */}
        <form onSubmit={handleConsumeSubmit} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
          gap: '24px', 
          alignItems: 'start',
          marginTop: '16px'
        }}>
          
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Step 1: Filter Commodity Type Chips */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '8px' }}>
                SELECT MATERIAL CATEGORY
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {categories.map(c => {
                  const isMatch = selectedMat.category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        const matchMat = materials.find(m => m.category === c.id);
                        if (matchMat) setConsumeMaterialId(matchMat.id);
                      }}
                      className="glass-pill"
                      style={{
                        padding: '10px 12px',
                        fontSize: '11px',
                        fontWeight: 700,
                        border: isMatch ? '1.5px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.8)',
                        background: isMatch ? 'rgba(37, 99, 235, 0.12)' : 'rgba(255, 255, 255, 0.6)',
                        color: isMatch ? '#2563EB' : '#475569',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Select Material Commodity */}
            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '8px' }}>
                MATERIAL COMMODITY / INVENTORY SKU *
              </label>
              <FiveItemSelect
                value={consumeMaterialId}
                onChange={val => setConsumeMaterialId(val)}
                options={materials.map(m => ({
                  value: m.id,
                  label: `${m.material_name} — In Stock: ${m.current_stock} ${m.unit} (${m.project_name})`
                }))}
                placeholder="-- Select Material SKU --"
              />
            </div>

            {/* Delivery Site & Work Zone */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  WORK ZONE / LEVEL / WING
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="Tower B - 5th Floor Slab Pouring"
                  value={consumeWorkZone} 
                  onChange={e => setConsumeWorkZone(e.target.value)}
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
                  ASSIGNED SITE
                </label>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(241, 245, 249, 0.85)',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#0F172A',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {selectedMat.project_name || 'Assigned Site'}
                </div>
              </div>
            </div>

            {/* Consumed Quantity & Available Stock */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CONSUMED / ISSUED QUANTITY ({selectedMat.unit || 'Units'}) *
                </label>
                <input 
                  type="number" 
                  step="any"
                  required 
                  min="0.1"
                  placeholder="e.g. 50"
                  value={consumeQty} 
                  onChange={e => setConsumeQty(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.85)',
                    fontSize: '14px',
                    fontWeight: 800,
                    color: '#DC2626',
                    outline: 'none'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CURRENT GODOWN STOCK
                </label>
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(241, 245, 249, 0.85)',
                  fontSize: '14px',
                  fontWeight: 800,
                  color: '#0F172A'
                }}>
                  {currentStockVal} {selectedMat.unit}
                </div>
              </div>
            </div>

            {/* Notes / Purpose */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                REQUISITION SLIP / CONTRACTOR GANG / FIELD NOTES
              </label>
              <textarea 
                rows="3"
                placeholder="Issued to Om Construction gang for continuous casting. Cube moulds cast for 7-day curing test."
                value={consumeNotes} 
                onChange={e => setConsumeNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.85)',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          {/* Right Column: Live Issuance Audit & Balance Slip Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="glass-card" style={{ 
              padding: '24px', 
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.95))',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              border: willBeLowStock ? '1.5px solid rgba(239, 68, 68, 0.45)' : '1px solid rgba(255, 255, 255, 0.8)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Issuance Voucher Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 700, color: '#DC2626', background: '#FEE2E2' }}>
                  STOCK-OUT
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  {selectedMat.material_name || 'Material Item Name'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  <Boxes size={13} color="#2563EB" />
                  <span>{consumeWorkZone || 'Work Zone Area'}</span>
                </div>
              </div>

              {/* Deduction Valuation */}
              <div>
                <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 600 }}>Estimated Cost of Consumed Material</span>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{consumedValuation ? consumedValuation.toLocaleString('en-IN') : '0.00'}
                </div>
              </div>

              {/* Balance Telemetry Matrix */}
              <div style={{ 
                padding: '14px', 
                borderRadius: '16px', 
                background: willBeLowStock ? 'rgba(254, 242, 242, 0.8)' : 'rgba(255, 255, 255, 0.65)', 
                border: `1px solid ${willBeLowStock ? '#FCA5A5' : 'rgba(203, 213, 225, 0.8)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Current Godown Stock:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{currentStockVal} {selectedMat.unit}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Deduction (This Issue):</span>
                  <span style={{ fontWeight: 800, color: '#DC2626' }}>- {deductQtyVal} {selectedMat.unit}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', paddingTop: '6px', borderTop: '1px dashed #CBD5E1' }}>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>Remaining Stock Balance:</span>
                  <span style={{ fontWeight: 800, color: willBeLowStock ? '#DC2626' : '#16A34A', fontSize: '14px' }}>
                    {remainingStockVal} {selectedMat.unit}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Safety Threshold:</span>
                  <span style={{ fontWeight: 700, color: '#D97706' }}>{selectedMat.min_threshold} {selectedMat.unit}</span>
                </div>
              </div>

              {willBeLowStock ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#DC2626', fontWeight: 700, background: '#FEE2E2', padding: '8px 12px', borderRadius: '10px' }}>
                  <AlertTriangle size={15} />
                  <span>Warning: Stock will fall below threshold! Low Stock Alert will trigger.</span>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#10B981', fontWeight: 600 }}>
                  <ShieldCheck size={14} />
                  <span>Stock level will remain within safe operational reserve limits</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                type="submit" 
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: '#DC2626',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(220, 38, 38, 0.3)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Minus size={16} />
                <span>Confirm & Deduct Stock from Godown</span>
              </button>

              <button 
                type="button" 
                onClick={() => { setShowConsumeModal(false); setActionErrorMsg(''); }}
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
  // 2. MAIN MATERIAL PROCUREMENT DASHBOARD VIEW
  // =========================================================================
  return (
    <div className="module-view-container">
      {/* Action Header */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Material <span className="amp">&</span> Procurement Inventory</h2>
          <p className="module-subtitle">Stock levels for Cement, Sariya (Steel), Bricks, Sand, site allocations <span className="amp">&</span> restock alerts</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            type="button"
            className="btn-solid-dark" 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '10px 18px', 
              borderRadius: '9999px', 
              background: '#0F172A', 
              color: '#ffffff', 
              fontWeight: 700, 
              fontSize: '13px', 
              cursor: 'pointer', 
              border: 'none',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.2)'
            }} 
            onClick={() => {
              setConsumeMaterialId(materials[0]?.id || '');
              setActionErrorMsg('');
              setShowConsumeModal(true);
            }}
          >
            <Minus size={15} />
            <span>Record Stock Consumption</span>
          </button>

          <button className="btn-dubai-gold" onClick={() => setShowModal(true)}>
            <Plus size={16} />
            <span>Procure New Stock</span>
          </button>
        </div>
      </div>

      {actionSuccessMsg && (
        <div style={{
          background: 'rgba(34, 197, 94, 0.12)',
          border: '1px solid rgba(34, 197, 94, 0.4)',
          borderRadius: '14px',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#15803D',
          fontWeight: 700,
          fontSize: '13px',
          marginBottom: '16px',
          boxShadow: '0 4px 14px rgba(34, 197, 94, 0.1)'
        }}>
          <CheckCircle2 size={18} />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* 4 Commodity Stat Cards */}
      <div className="financial-kpi-grid">
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Total Inventory Assets</span>
            <span className="fin-icon-pill icon-gold"><Boxes size={18} /></span>
          </div>
          <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <RupeeIcon size={20} color="#0F172A" />
            <span>{(totalInventoryValue / 100000).toFixed(2)} Lakhs</span>
          </div>
          <div className="fin-sub">Estimated on-site material valuation</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Low Stock Action Alerts</span>
            <span className="fin-icon-pill icon-rose"><AlertTriangle size={18} /></span>
          </div>
          <div className="fin-val text-rose">{lowStockItems.length} Urgent Items</div>
          <div className="fin-sub">Commodities below safety reserve limit</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Tracked Materials</span>
            <span className="fin-icon-pill icon-green"><CheckCircle2 size={18} /></span>
          </div>
          <div className="fin-val text-green">{materials.length} Stock SKUs</div>
          <div className="fin-sub">Cement, Steel, Aggregates & Electricals</div>
        </div>

        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top">
            <span className="fin-label">Active Receiving Sites</span>
            <span className="fin-icon-pill icon-amber"><Building2 size={18} /></span>
          </div>
          <div className="fin-val text-amber">{projects.length} Construction Sites</div>
          <div className="fin-sub">Depot delivery points in MP corridor</div>
        </div>
      </div>

      {/* Low Stock Warning Banner if any */}
      {lowStockItems.length > 0 && (
        <div className="stock-alert-banner">
          <AlertTriangle size={18} />
          <div>
            <b>Attention:</b> Critical stock depletion on {lowStockItems.map(m => `${m.material_name} (${m.current_stock} ${m.unit} left)`).join(', ')}. Create re-order immediately.
          </div>
        </div>
      )}

      {/* Materials Inventory Table */}
      <div className="dubai-card clear-table-card">
        <div className="table-header-bar">
          <div className="table-title-group">
            <Boxes size={18} className="gold-text" />
            <h3>Site Material Stock & Allocation Ledger</h3>
          </div>

          {/* Filter by Site */}
          <div className="table-actions-right">
            <Filter size={14} color="#64748B" />
            <FiveItemSelect
              value={selectedSiteFilter}
              onChange={val => setSelectedSiteFilter(val)}
              options={[
                { value: '', label: 'All Sites & Depots' },
                ...projects.map(p => ({ value: String(p.id), label: p.project_name }))
              ]}
              placeholder="All Sites & Depots"
              style={{ width: '220px' }}
              buttonStyle={{
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '11.5px'
              }}
            />
          </div>
        </div>

        <div className="dubai-table-wrap">
          <table className="dubai-table">
            <thead>
              <tr>
                <th>Material <span className="amp">&</span> Category</th>
                <th>Site Location</th>
                <th>Current Stock</th>
                <th>Safety Threshold</th>
                <th>Unit Price</th>
                <th>Valuation</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {materials.map(m => {
                const isLow = Number(m.current_stock) <= Number(m.min_threshold);
                const itemVal = Number(m.current_stock) * Number(m.unit_price);

                return (
                  <tr key={m.id}>
                    <td>
                      <div className="table-cell-title">{m.material_name}</div>
                      <div className="table-cell-sub">{m.category} • Supplier: {m.supplier_name || 'Standard Depot'}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{m.project_name}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ fontWeight: 800, fontSize: '13px' }}>
                        {m.current_stock} {m.unit}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ color: '#64748B' }}>{m.min_threshold} {m.unit}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        <RupeeIcon size={12} color="#475569" />
                        <span>{m.unit_price} / {m.unit}</span>
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 800, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        <RupeeIcon size={13} color="#0F172A" />
                        <span>{itemVal.toLocaleString('en-IN')}</span>
                      </span>
                    </td>
                    <td>
                      <span className={`status-tag ${isLow ? 'tag-rose' : 'tag-green'}`} style={{ whiteSpace: 'nowrap' }}>
                        <span className="status-dot"></span>
                        {isLow ? 'Low Stock Alert' : 'Sufficient'}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          type="button"
                          title="Record Stock Consumption"
                          onClick={() => {
                            setConsumeMaterialId(m.id);
                            setActionErrorMsg('');
                            setShowConsumeModal(true);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '5px 11px',
                            borderRadius: '8px',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#DC2626',
                            background: '#FEE2E2',
                            border: '1px solid #FECACA',
                            cursor: 'pointer'
                          }}
                        >
                          <Minus size={12} />
                          <span>Consume</span>
                        </button>

                        <button 
                          className="btn-delete-row" 
                          title="Delete Material" 
                          onClick={() => handleDelete(m.id, m.material_name)}
                        >
                          <Trash2 size={15} />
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
      {deleteConfirmMaterial && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.72)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1.5px solid rgba(255, 255, 255, 0.85)', borderRadius: '24px', padding: '24px', maxWidth: '420px', width: '100%', boxShadow: '0 24px 50px rgba(15,23,42,0.22)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#FEF2F2', border: '1px solid #FECACA', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Trash2 size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>Delete Material?</h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>This action cannot be undone</p>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '18px', lineHeight: 1.5 }}>Are you sure you want to delete <strong>"{deleteConfirmMaterial.name}"</strong> from inventory?</p>
            <div style={{ borderTop: '1px solid rgba(203, 213, 225, 0.6)', paddingTop: '14px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setDeleteConfirmMaterial(null)} style={{ padding: '8px 18px', borderRadius: '9999px', border: '1px solid rgba(203, 213, 225, 0.8)', background: 'rgba(255,255,255,0.8)', color: '#334155', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              <button type="button" onClick={confirmDeleteMaterial} style={{ padding: '8px 18px', borderRadius: '9999px', background: '#DC2626', color: '#fff', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>Delete Material</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
