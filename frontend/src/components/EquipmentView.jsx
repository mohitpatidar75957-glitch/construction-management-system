import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { 
  HiOutlineTruck as Truck, 
  HiPlus as Plus, 
  HiOutlineTrash as Trash2, 
  HiOutlineFire as Fuel, 
  HiOutlineWrenchScrewdriver as Wrench, 
  HiOutlineCheckCircle as CheckCircle2, 
  HiOutlineExclamationCircle as AlertCircle, 
  HiOutlineBuildingOffice2 as Building2, 
  HiOutlineCurrencyRupee as IndianRupee,
  HiArrowLeft as ArrowLeft,
  HiOutlineShieldCheck as ShieldCheck,
  HiOutlineUser as User,
  HiOutlineClock as Clock,
  HiOutlineClipboardDocumentList as ClipboardDocumentList
} from 'react-icons/hi2';
import RupeeIcon from './common/RupeeIcon';
import FiveItemSelect from './common/FiveItemSelect';

export default function EquipmentView() {
  const [activeSubTab, setActiveSubTab] = useState('fleet'); // 'fleet', 'diesel', 'breakdown'
  const [equipment, setEquipment] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Diesel & Breakdown Data from MySQL
  const [dieselData, setDieselData] = useState({ logs: [], stats: {} });
  const [breakdownData, setBreakdownData] = useState({ breakdowns: [], stats: {} });

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [showDieselModal, setShowDieselModal] = useState(false);
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedBreakdownForResolve, setSelectedBreakdownForResolve] = useState(null);

  // Filter state
  const [breakdownFilterStatus, setBreakdownFilterStatus] = useState('ALL');

  const defaultFleet = [
    { id: 1, equipment_name: 'JCB 3DX Super Backhoe Loader', model_no: 'JCB-3DX-2024', ownership: 'RENTED', daily_rental_cost: 4500, fuel_litres_per_day: 35, status: 'OPERATIONAL', operator_name: 'Raju Dhakad', project_name: 'Skyline Commercial Hub', last_service_date: '05 Nov, 2026' },
    { id: 2, equipment_name: 'Schwing Stetter Concrete Transit Mixer (6 Cum)', model_no: 'AM6SH-N', ownership: 'OWNED', daily_rental_cost: 0, fuel_litres_per_day: 45, status: 'OPERATIONAL', operator_name: 'Devendra Yadav', project_name: 'Skyline Commercial Hub', last_service_date: '02 Nov, 2026' },
    { id: 3, equipment_name: 'Potain Top-Slewing Tower Crane (50m Jib)', model_no: 'MCT-85', ownership: 'RENTED', daily_rental_cost: 12000, fuel_litres_per_day: 0, status: 'OPERATIONAL', operator_name: 'Er. Manoj Verma', project_name: 'Palm Residency', last_service_date: '10 Oct, 2026' },
    { id: 4, equipment_name: 'Sany Hydraulic Rotary Piling Rig', model_no: 'SR-215', ownership: 'RENTED', daily_rental_cost: 28000, fuel_litres_per_day: 65, status: 'MAINTENANCE', operator_name: 'Kailash Sharma', project_name: 'Grand Horizon Enclave', last_service_date: '11 Nov, 2026' },
    { id: 5, equipment_name: 'Tata LPK 1618 Tipper Dumper (10 Wheeler)', model_no: 'Tata-1618', ownership: 'OWNED', daily_rental_cost: 0, fuel_litres_per_day: 40, status: 'OPERATIONAL', operator_name: 'Vikram Singh', project_name: 'Mahakal Metro Package', last_service_date: '01 Nov, 2026' },
  ];

  const [formData, setFormData] = useState({
    project_id: '1',
    equipment_name: '',
    model_no: '',
    ownership: 'RENTED',
    daily_rental_cost: '',
    hourly_rental_cost: '',
    rental_days: '',
    rental_hours: '',
    payment_mode: 'BANK_TRANSFER',
    fuel_litres_per_day: '35',
    status: 'OPERATIONAL',
    operator_name: '',
    last_service_date: new Date().toISOString().split('T')[0]
  });

  const [dieselForm, setDieselForm] = useState({
    equipment_id: '1',
    project_id: '1',
    issue_date: new Date().toISOString().split('T')[0],
    fuel_quantity_litres: '50',
    fuel_rate_per_litre: '92.50',
    hour_meter_reading: '1480.0',
    previous_hour_meter: '1435.0',
    dispenser_incharge: 'Er. Manoj Verma',
    tanker_vendor: 'Indian Oil Bowzer #4',
    remarks: 'Routine fuel issue for active foundation excavation'
  });

  const [breakdownForm, setBreakdownForm] = useState({
    equipment_id: '1',
    project_id: '1',
    breakdown_date: new Date().toISOString().split('T')[0],
    breakdown_time: '11:00 AM',
    issue_category: 'Hydraulic System Failure',
    severity_level: 'CRITICAL_STOPPAGE',
    downtime_hours: '6.5',
    mechanic_incharge: 'Er. Rajesh Saini',
    spares_replaced: '',
    repair_cost: '3500',
    root_cause_remarks: 'Hydraulic high-pressure hose leakage during continuous digging'
  });

  const [resolveForm, setResolveForm] = useState({
    repair_cost: '3500',
    spares_replaced: 'Hydraulic high-pressure hose replacement',
    downtime_hours: '6.5',
    resolved_date: new Date().toISOString().split('T')[0],
    mechanic_remarks: 'Tested on full hydraulic load. Machine certified ready for active service.'
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.getEquipment().catch(() => []),
      api.getProjects().catch(() => []),
      api.getDieselLogs().catch(() => ({ logs: [], stats: {} })),
      api.getBreakdownLogs().catch(() => ({ breakdowns: [], stats: {} }))
    ])
      .then(([eqRes, projRes, dslRes, bdRes]) => {
        if (eqRes && eqRes.length > 0) setEquipment(eqRes);
        else setEquipment(defaultFleet);
        if (projRes && projRes.length > 0) setProjects(projRes);
        if (dslRes) setDieselData(dslRes);
        if (bdRes) setBreakdownData(bdRes);
      })
      .finally(() => setLoading(false));
  };

  const loadDiesel = () => {
    api.getDieselLogs().then(res => { if (res) setDieselData(res); }).catch(console.error);
  };

  const loadBreakdown = () => {
    api.getBreakdownLogs().then(res => { if (res) setBreakdownData(res); }).catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newEq = {
      id: equipment.length + 1,
      equipment_name: formData.equipment_name,
      model_no: formData.model_no || 'Standard',
      ownership: formData.ownership,
      daily_rental_cost: parseFloat(formData.daily_rental_cost) || 0,
      hourly_rental_cost: parseFloat(formData.hourly_rental_cost) || 0,
      rental_days: parseInt(formData.rental_days, 10) || 0,
      rental_hours: parseFloat(formData.rental_hours) || 0,
      payment_mode: formData.payment_mode || 'BANK_TRANSFER',
      fuel_litres_per_day: parseFloat(formData.fuel_litres_per_day) || 30,
      status: formData.status,
      operator_name: formData.operator_name || 'Assigned Operator',
      project_name: projects.find(p => String(p.id) === String(formData.project_id))?.project_name || 'Skyline Commercial Hub',
      last_service_date: formData.last_service_date
    };

    api.createEquipment(formData).then(() => {
      loadData();
    }).catch(console.error);

    setEquipment([newEq, ...equipment]);
    setShowModal(false);
    setFormData({
      project_id: '1',
      equipment_name: '',
      model_no: '',
      ownership: 'RENTED',
      daily_rental_cost: '',
    hourly_rental_cost: '',
    rental_days: '',
    rental_hours: '',
    payment_mode: 'BANK_TRANSFER',
      fuel_litres_per_day: '35',
      status: 'OPERATIONAL',
      operator_name: '',
      last_service_date: new Date().toISOString().split('T')[0]
    });
  };

  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const handleDelete = (id) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (!deleteConfirmId) return;
    const targetId = deleteConfirmId;
    setDeleteConfirmId(null);
    setEquipment(prev => prev.filter(e => e.id !== targetId));
    (api.deleteEquipment ? api.deleteEquipment(targetId) : fetch(`https://construction-management-system-6gn3.onrender.com/api/equipment/${targetId}`, { method: 'DELETE' })).catch(console.error);
  };

  const handleCreateDiesel = (e) => {
    e.preventDefault();
    api.createDieselLog(dieselForm).then(() => {
      setShowDieselModal(false);
      loadDiesel();
      loadData();
      setDieselForm({
        equipment_id: equipment[0]?.id || '1',
        project_id: projects[0]?.id || '1',
        issue_date: new Date().toISOString().split('T')[0],
        fuel_quantity_litres: '50',
        fuel_rate_per_litre: '92.50',
        hour_meter_reading: '',
        previous_hour_meter: '',
        dispenser_incharge: 'Er. Manoj Verma',
        tanker_vendor: 'Indian Oil Bowzer #4',
        remarks: ''
      });
    });
  };

  const handleDeleteDiesel = (id, slipNo) => {
    if (window.confirm(`Delete diesel fuel slip ${slipNo}?`)) {
      api.deleteDieselLog(id).then(() => loadDiesel());
    }
  };

  const handleCreateBreakdown = (e) => {
    e.preventDefault();
    api.createBreakdownLog(breakdownForm).then(() => {
      setShowBreakdownModal(false);
      loadBreakdown();
      loadData();
      setBreakdownForm({
        equipment_id: equipment[0]?.id || '1',
        project_id: projects[0]?.id || '1',
        breakdown_date: new Date().toISOString().split('T')[0],
        breakdown_time: '11:00 AM',
        issue_category: 'Hydraulic System Failure',
        severity_level: 'CRITICAL_STOPPAGE',
        downtime_hours: '4.0',
        mechanic_incharge: 'Er. Rajesh Saini',
        spares_replaced: '',
        repair_cost: '0',
        root_cause_remarks: ''
      });
    });
  };

  const handleResolveBreakdown = (e) => {
    e.preventDefault();
    if (!selectedBreakdownForResolve) return;
    api.resolveBreakdownLog(selectedBreakdownForResolve.id, resolveForm).then(() => {
      setShowResolveModal(false);
      setSelectedBreakdownForResolve(null);
      loadBreakdown();
      loadData();
    });
  };

  const handleDeleteBreakdown = (id, ticketNo) => {
    if (window.confirm(`Delete breakdown maintenance ticket ${ticketNo}?`)) {
      api.deleteBreakdownLog(id).then(() => loadBreakdown());
    }
  };

  const totalFuelDaily = equipment.reduce((sum, e) => sum + Number(e.fuel_litres_per_day || 0), 0);
  const totalRentalDaily = equipment.reduce((sum, e) => sum + Number(e.daily_rental_cost || 0), 0);
  const operationalCount = equipment.filter(e => e.status === 'OPERATIONAL').length;

  // =========================================================================
  // VIEW MODAL 1: RECORD DIESEL ISSUE & HOUR METER SLIP (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showDieselModal) {
    const selectedEq = equipment.find(e => String(e.id) === String(dieselForm.equipment_id)) || equipment[0];
    const litres = Number(dieselForm.fuel_quantity_litres) || 0;
    const rate = Number(dieselForm.fuel_rate_per_litre) || 92.50;
    const cost = Math.round(litres * rate);
    const currMeter = Number(dieselForm.hour_meter_reading) || 0;
    const prevMeter = Number(dieselForm.previous_hour_meter) || 0;
    const runHrs = Math.max(0, currMeter - prevMeter);
    const economy = runHrs > 0 ? (litres / runHrs).toFixed(2) : '0.00';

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
              onClick={() => setShowDieselModal(false)}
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
              <span>Back to Equipment</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record Diesel Issue & Machine Hour Meter Slip
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                On-site fuel dispensing log with hour meter efficiency (L/hr) & direct accounting expense synchronization
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowDieselModal(false)}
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
        <form onSubmit={handleCreateDiesel} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. MACHINERY SELECTION & FUEL DISPENSING
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  TARGET PLANT / MACHINERY *
                </label>
                <FiveItemSelect
                  value={dieselForm.equipment_id}
                  onChange={val => setDieselForm({ ...dieselForm, equipment_id: val })}
                  options={equipment.map(eq => ({
                    value: eq.id,
                    label: `${eq.equipment_name} (${eq.model_no || 'Plant'})`
                  }))}
                  placeholder="-- Select Machinery --"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DISPENSE DATE *
                </label>
                <input
                  type="date"
                  value={dieselForm.issue_date}
                  onChange={e => setDieselForm({ ...dieselForm, issue_date: e.target.value })}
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
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#D97706' }}>
                  DIESEL QUANTITY (LITRES) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  required
                  placeholder="50"
                  value={dieselForm.fuel_quantity_litres}
                  onChange={e => setDieselForm({ ...dieselForm, fuel_quantity_litres: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #D97706',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '14px',
                    fontWeight: 800,
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  FUEL RATE (₹ / LITRE) *
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={dieselForm.fuel_rate_per_litre}
                  onChange={e => setDieselForm({ ...dieselForm, fuel_rate_per_litre: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px', marginTop: '6px' }}>
              2. HOUR METER & CONSUMPTION TELEMETRY
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#2563EB' }}>
                  CURRENT HOUR METER READING (HRS) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  placeholder="1480.0"
                  value={dieselForm.hour_meter_reading}
                  onChange={e => setDieselForm({ ...dieselForm, hour_meter_reading: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #2563EB',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '14px',
                    fontWeight: 800,
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PREVIOUS METER READING (HRS)
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="1435.0"
                  value={dieselForm.previous_hour_meter}
                  onChange={e => setDieselForm({ ...dieselForm, previous_hour_meter: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DISPENSER IN-CHARGE *
                </label>
                <input
                  type="text"
                  value={dieselForm.dispenser_incharge}
                  onChange={e => setDieselForm({ ...dieselForm, dispenser_incharge: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  BOWZER / TANKER SUPPLIER
                </label>
                <input
                  type="text"
                  value={dieselForm.tanker_vendor}
                  onChange={e => setDieselForm({ ...dieselForm, tanker_vendor: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                REMARKS / OPERATIONAL ASSIGNMENT
              </label>
              <textarea
                rows="2"
                placeholder="Details of site shift, soil excavation or batching pump run..."
                value={dieselForm.remarks}
                onChange={e => setDieselForm({ ...dieselForm, remarks: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A', resize: 'none' }}
              />
            </div>
          </div>

          {/* Right Column: Live Fuel Slip & Telemetry (EQUAL HEIGHT) */}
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
                  Live Diesel Issue Telemetry
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#D97706', background: 'rgba(255, 255, 255, 0.9)' }}>
                  FUEL ISSUE
                </span>
              </div>

              {/* Big Fuel Cost Box */}
              <div style={{ padding: '18px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Total Fuel Cost</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{cost.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '4px' }}>
                  ● {litres} Litres @ ₹{rate}/L (Auto-debited to Accounts)
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Plant Machine:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{selectedEq?.equipment_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Hours Operated:</span>
                  <span style={{ fontWeight: 800, color: '#2563EB' }}>{runHrs.toFixed(1)} Operating Hours</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Calculated Fuel Economy:</span>
                  <span style={{ fontWeight: 800, color: '#D97706' }}>{economy} Litres / Operating Hour</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Dispenser Incharge:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{dieselForm.dispenser_incharge}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Tanker Supplier:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{dieselForm.tanker_vendor}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Hour meter verification logged to MySQL equipment telematics</span>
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
                <span>Save & Issue Diesel Fuel Slip</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowDieselModal(false)}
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
  // VIEW MODAL 2: REPORT MACHINERY BREAKDOWN (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showBreakdownModal) {
    const selectedEq = equipment.find(e => String(e.id) === String(breakdownForm.equipment_id)) || equipment[0];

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
              onClick={() => setShowBreakdownModal(false)}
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
              <span>Back to Equipment</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Report Machinery Breakdown & Site Stoppage
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Instant downtime logging, mechanic ticket assignment & automatic machine status shift to MAINTENANCE
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowBreakdownModal(false)}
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
        <form onSubmit={handleCreateBreakdown} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. AFFECTED PLANT MACHINE & NATURE OF FAILURE
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  FAILED MACHINERY *
                </label>
                <FiveItemSelect
                  value={breakdownForm.equipment_id}
                  onChange={val => setBreakdownForm({ ...breakdownForm, equipment_id: val })}
                  options={equipment.map(eq => ({
                    value: eq.id,
                    label: `${eq.equipment_name} (${eq.model_no || 'Plant'})`
                  }))}
                  placeholder="-- Select Machinery --"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  BREAKDOWN DATE *
                </label>
                <input
                  type="date"
                  value={breakdownForm.breakdown_date}
                  onChange={e => setBreakdownForm({ ...breakdownForm, breakdown_date: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#DC2626' }}>
                  ISSUE / FAILURE CATEGORY *
                </label>
                <FiveItemSelect
                  value={breakdownForm.issue_category}
                  onChange={val => setBreakdownForm({ ...breakdownForm, issue_category: val })}
                  options={[
                    'Hydraulic System Failure',
                    'Engine Overheating / Coolant Leak',
                    'Transmission & Gearbox',
                    'Electrical / Sensor Fault',
                    'Wire Rope & Winch Mechanism',
                    'Braking & Steering Fault',
                    'Routine Scheduled Overhaul'
                  ]}
                  placeholder="Select Failure Category"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  SEVERITY LEVEL *
                </label>
                <FiveItemSelect
                  value={breakdownForm.severity_level}
                  onChange={val => setBreakdownForm({ ...breakdownForm, severity_level: val })}
                  options={[
                    { value: 'CRITICAL_STOPPAGE', label: 'Critical Stoppage (Site Work Halted)' },
                    { value: 'MAJOR_FAULT', label: 'Major Fault (Emergency Repair)' },
                    { value: 'MINOR_ADJUSTMENT', label: 'Minor Adjustment (Partially Usable)' }
                  ]}
                  placeholder="Select Severity"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  ASSIGNED MECHANIC / SERVICE TEAM *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Er. Rajesh Saini (Hydraulics Specialist)"
                  value={breakdownForm.mechanic_incharge}
                  onChange={e => setBreakdownForm({ ...breakdownForm, mechanic_incharge: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  ESTIMATED DOWNTIME (HOURS)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={breakdownForm.downtime_hours}
                  onChange={e => setBreakdownForm({ ...breakdownForm, downtime_hours: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                ROOT CAUSE & BREAKDOWN OBSERVATION DETAILS
              </label>
              <textarea
                rows="2"
                placeholder="Observed root cause, abnormal engine sounds, pressure drops or burst hoses..."
                value={breakdownForm.root_cause_remarks}
                onChange={e => setBreakdownForm({ ...breakdownForm, root_cause_remarks: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A', resize: 'none' }}
              />
            </div>
          </div>

          {/* Right Column: Ticket Preview (EQUAL HEIGHT) */}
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
                  Breakdown Stoppage Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#DC2626', background: '#FEE2E2' }}>
                  UNDER REPAIR
                </span>
              </div>

              <div style={{ padding: '18px 20px', borderRadius: '18px', background: 'rgba(254, 226, 226, 0.6)', border: '1px solid rgba(239, 68, 68, 0.3)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#991B1B', fontWeight: 700 }}>Machine Status Action</span>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#DC2626', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  Shift to MAINTENANCE
                </div>
                <div style={{ fontSize: '11px', color: '#B91C1C', fontWeight: 600, marginTop: '4px' }}>
                  ● Machine will be flagged as Inactive across Daily Site Activity & Project Schedules
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Equipment:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{selectedEq?.equipment_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Issue Category:</span>
                  <span style={{ fontWeight: 700, color: '#DC2626' }}>{breakdownForm.issue_category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Severity:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{breakdownForm.severity_level}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Assigned Mechanic:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{breakdownForm.mechanic_incharge}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#D97706', fontWeight: 600, marginTop: '16px' }}>
                <AlertCircle size={16} />
                <span>Site supervisor and mechanical team notified automatically</span>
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
                <Wrench size={16} />
                <span>Submit Breakdown & Shift to Maintenance</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowBreakdownModal(false)}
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
  // VIEW MODAL 3: RESOLVE BREAKDOWN & RESTORE MACHINE (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showResolveModal && selectedBreakdownForResolve) {
    const cost = Number(resolveForm.repair_cost) || 0;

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
              onClick={() => { setShowResolveModal(false); setSelectedBreakdownForResolve(null); }}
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
              <span>Back to Tickets</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Resolve Breakdown & Restore Machine to OPERATIONAL
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Ticket: {selectedBreakdownForResolve.ticket_no} — {selectedBreakdownForResolve.equipment_name}
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => { setShowResolveModal(false); setSelectedBreakdownForResolve(null); }}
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
        <form onSubmit={handleResolveBreakdown} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. REPAIR DETAILS & SPARE PARTS REPLACED
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  RESOLUTION DATE *
                </label>
                <input
                  type="date"
                  value={resolveForm.resolved_date}
                  onChange={e => setResolveForm({ ...resolveForm, resolved_date: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  TOTAL REPAIR & SPARES COST (₹)
                </label>
                <input
                  type="number"
                  placeholder="3500"
                  value={resolveForm.repair_cost}
                  onChange={e => setResolveForm({ ...resolveForm, repair_cost: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1.5px solid #16A34A', fontSize: '14px', fontWeight: 800, color: '#0F172A' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                SPARE PARTS REPLACED
              </label>
              <input
                type="text"
                placeholder="e.g. Hydraulic valve seals, high-pressure hose 1.5m, O-ring kit"
                value={resolveForm.spares_replaced}
                onChange={e => setResolveForm({ ...resolveForm, spares_replaced: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                ACTUAL DOWNTIME DURATION (HOURS)
              </label>
              <input
                type="number"
                step="0.5"
                placeholder="6.5"
                value={resolveForm.downtime_hours}
                onChange={e => setResolveForm({ ...resolveForm, downtime_hours: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                MECHANIC CERTIFICATION & TRIAL TEST REMARKS
              </label>
              <textarea
                rows="2"
                value={resolveForm.mechanic_remarks}
                onChange={e => setResolveForm({ ...resolveForm, mechanic_remarks: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A', resize: 'none' }}
              />
            </div>
          </div>

          {/* Right Column: Restoration Certificate (EQUAL HEIGHT) */}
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
                  Restoration Certificate
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#16A34A', background: '#DCFCE7' }}>
                  READY FOR RESTORATION
                </span>
              </div>

              <div style={{ padding: '18px 20px', borderRadius: '18px', background: 'rgba(220, 252, 231, 0.7)', border: '1px solid rgba(22, 163, 74, 0.3)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#166534', fontWeight: 700 }}>Machine Fleet Restoration</span>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#16A34A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  Restore to OPERATIONAL
                </div>
                <div style={{ fontSize: '11px', color: '#15803D', fontWeight: 600, marginTop: '4px' }}>
                  ● Plant unit will instantly become available for site dispatch & daily progress logs
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Ticket:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{selectedBreakdownForResolve.ticket_no}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Machinery:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedBreakdownForResolve.equipment_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Repair Cost:</span>
                  <span style={{ fontWeight: 800, color: '#16A34A' }}>₹{cost.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Mechanic:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedBreakdownForResolve.mechanic_incharge}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Repair cost auto-posted into Accounts Expense ledger</span>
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
                <span>Certify Repair & Restore Machine</span>
              </button>

              <button 
                type="button" 
                onClick={() => { setShowResolveModal(false); setSelectedBreakdownForResolve(null); }}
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
  // VIEW MODAL 4: DEPLOY NEW MACHINERY
  // =========================================================================
  if (showModal) {
    const rentCost = Number(formData.daily_rental_cost) || 0;
    const fuelLtrs = Number(formData.fuel_litres_per_day) || 0;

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
              <span>Back to Machinery</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Deploy Heavy Plant & Machinery Fleet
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

        {/* 2-Column Full Screen Form */}
        <form onSubmit={handleSubmit} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. MACHINERY CLASSIFICATION & ALLOCATION
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MACHINERY NAME / TYPE *
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. JCB 3DX Backhoe Loader or Tata Dumper"
                  value={formData.equipment_name} 
                  onChange={e => setFormData({ ...formData, equipment_name: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MODEL / REGISTRATION NO
                </label>
                <input 
                  type="text" 
                  placeholder="MP-09-GF-4821"
                  value={formData.model_no} 
                  onChange={e => setFormData({ ...formData, model_no: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#2563EB', fontWeight: 700 }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  FLEET OWNERSHIP
                </label>
                <FiveItemSelect 
                  value={formData.ownership} 
                  onChange={val => setFormData({ ...formData, ownership: val })}
                  options={[
                    { value: 'RENTED', label: 'Rented / Leased Plant' },
                    { value: 'OWNED', label: 'Company Asset (Owned)' }
                  ]}
                  placeholder="Select Ownership"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  ALLOCATED CONSTRUCTION SITE
                </label>
                <FiveItemSelect 
                  value={formData.project_id} 
                  onChange={val => setFormData({ ...formData, project_id: val })}
                  options={projects.map(p => ({
                    value: p.id,
                    label: p.project_name
                  }))}
                  placeholder="Select Site"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DAILY RENTAL RATE (₹/DAY)
                </label>
                <input 
                  type="number" 
                  placeholder="e.g. 4500 (0 if Owned)"
                  value={formData.daily_rental_cost} 
                  onChange={e => setFormData({ ...formData, daily_rental_cost: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  HOURLY RENTAL RATE (₹/HR)
                </label>
                <input 
                  type="number" 
                  placeholder="e.g. 800 (Optional)"
                  value={formData.hourly_rental_cost} 
                  onChange={e => setFormData({ ...formData, hourly_rental_cost: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DURATION (DAYS)
                </label>
                <input 
                  type="number" 
                  placeholder="e.g. 10"
                  value={formData.rental_days} 
                  onChange={e => setFormData({ ...formData, rental_days: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DURATION (HOURS)
                </label>
                <input 
                  type="number" 
                  placeholder="e.g. 8"
                  value={formData.rental_hours} 
                  onChange={e => setFormData({ ...formData, rental_hours: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  FUEL BURN (L/DAY)
                </label>
                <input 
                  type="number" 
                  value={formData.fuel_litres_per_day} 
                  onChange={e => setFormData({ ...formData, fuel_litres_per_day: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  ASSIGNED OPERATOR / DRIVER
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Raju Dhakad (Heavy License)"
                  value={formData.operator_name} 
                  onChange={e => setFormData({ ...formData, operator_name: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  STATUS
                </label>
                <FiveItemSelect 
                  value={formData.status} 
                  onChange={val => setFormData({ ...formData, status: val })}
                  options={[
                    { value: 'OPERATIONAL', label: 'Operational & Active' },
                    { value: 'MAINTENANCE', label: 'Under Maintenance' },
                    { value: 'IDLE', label: 'Standby / Idle' }
                  ]}
                  placeholder="Select Status"
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                PAYMENT MODE
              </label>
              <FiveItemSelect
                value={formData.payment_mode}
                onChange={val => setFormData({ ...formData, payment_mode: val })}
                options={[
                  { value: 'BANK_TRANSFER', label: 'Bank Transfer (NEFT / RTGS)' },
                  { value: 'CASH', label: 'Cash' },
                  { value: 'UPI', label: 'UPI / GPay / PhonePe' },
                  { value: 'CHEQUE', label: 'Cheque' }
                ]}
                placeholder="Select Payment Mode"
              />
            </div>
          </div>

          {/* Right Column (EQUAL HEIGHT) */}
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
                  Fleet Unit Badge Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#2563EB', background: 'rgba(255, 255, 255, 0.9)' }}>
                  {formData.ownership}
                </span>
              </div>

              <div style={{ padding: '18px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Plant Equipment</span>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  {formData.equipment_name || 'Machinery Unit'}
                </div>
                <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600, marginTop: '4px' }}>
                  ● Model: {formData.model_no || 'Standard'}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Rental Rate:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>
                    {rentCost > 0
                      ? `₹${rentCost.toLocaleString('en-IN')}/day`
                      : Number(formData.hourly_rental_cost) > 0
                        ? `₹${Number(formData.hourly_rental_cost).toLocaleString('en-IN')}/hr`
                        : formData.ownership === 'OWNED'
                          ? 'Company Asset'
                          : '₹0'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Total Rental Cost:</span>
                  <span style={{ fontWeight: 900, color: '#2563EB' }}>
                    {(() => {
                      const dRate = Number(formData.daily_rental_cost) || 0;
                      const hRate = Number(formData.hourly_rental_cost) || 0;
                      const d = Number(formData.rental_days) || 0;
                      const h = Number(formData.rental_hours) || 0;
                      const total = (d > 0 || h > 0) ? (dRate * d + hRate * h) : (dRate > 0 ? dRate : hRate);
                      return `₹${total.toLocaleString('en-IN')}`;
                    })()}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Fuel Estimate:</span>
                  <span style={{ fontWeight: 700, color: '#D97706' }}>{fuelLtrs} Litres/day</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Assigned Driver:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.operator_name || 'Site Incharge'}</span>
                </div>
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
                <Plus size={16} />
                <span>Deploy Machinery & Register Unit</span>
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
  // MAIN VIEW: 3 SUB-TABS (Active Fleet | Diesel & Hour Meter | Breakdown Logs)
  // =========================================================================
  return (
    <div className="module-view-container animate-fade-in">
      {/* Action Header */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">
            {activeSubTab === 'fleet' && 'Machinery, Plant & Heavy Equipment Tracking'}
            {activeSubTab === 'diesel' && 'Diesel Fuel Issue, Dispensing & Hour Meter Logs'}
            {activeSubTab === 'breakdown' && 'Machinery Breakdown, Stoppage & Maintenance Tickets'}
          </h2>
          <p className="module-subtitle">
            {activeSubTab === 'fleet' && 'JCB backhoes, concrete pumps, tower cranes, dumpers, daily diesel consumption & operator muster'}
            {activeSubTab === 'diesel' && 'Machine-wise fuel issue slips, hour meter telematics, fuel consumption efficiency (L/hr) & direct expense posting'}
            {activeSubTab === 'breakdown' && 'Critical stoppage tickets, root cause observations, downtime tracking, spare parts & mechanical restoration'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab === 'fleet' && (
            <button className="btn-dubai-gold" onClick={() => setShowModal(true)}>
              <Plus size={16} />
              <span>Deploy Plant / Machinery</span>
            </button>
          )}

          {activeSubTab === 'diesel' && (
            <button className="btn-dubai-gold" onClick={() => setShowDieselModal(true)}>
              <Plus size={16} />
              <span>Record Diesel Issue Slip</span>
            </button>
          )}

          {activeSubTab === 'breakdown' && (
            <button className="btn-dubai-gold" onClick={() => setShowBreakdownModal(true)}>
              <Plus size={16} />
              <span>Report Machinery Breakdown</span>
            </button>
          )}
        </div>
      </div>

      {/* Modern 3-Way Sub-Tab Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px', borderBottom: '1px solid rgba(226, 232, 240, 0.7)', paddingBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setActiveSubTab('fleet')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'fleet' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'fleet' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'fleet' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'fleet' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Truck size={16} />
          <span>Active Plant Fleet</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'fleet' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'fleet' ? '#ffffff' : '#0F172A'
          }}>
            {equipment.length} Units
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('diesel')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'diesel' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'diesel' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'diesel' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'diesel' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Fuel size={16} />
          <span>Diesel Issue & Hour Meter Tracker</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'diesel' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'diesel' ? '#ffffff' : '#0F172A'
          }}>
            {dieselData.logs?.length || 0} Slips
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('breakdown')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'breakdown' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'breakdown' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'breakdown' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'breakdown' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Wrench size={16} />
          <span>Machinery Breakdown & Maintenance</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'breakdown' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'breakdown' ? '#ffffff' : '#0F172A'
          }}>
            {breakdownData.breakdowns?.length || 0} Tickets
          </span>
        </button>
      </div>

      {/* ======================================================= */}
      {/* SUB-TAB 1: ACTIVE PLANT & MACHINERY FLEET                */}
      {/* ======================================================= */}
      {activeSubTab === 'fleet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 4 Machinery KPI Cards */}
          <div className="financial-kpi-grid">
            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Active Heavy Fleet</span>
                <span className="fin-icon-pill icon-gold"><Truck size={18} /></span>
              </div>
              <div className="fin-val">{equipment.length} Plant Units</div>
              <div className="fin-sub">JCB, Mixers, Tower Cranes & Dumpers</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Daily Diesel Consumption</span>
                <span className="fin-icon-pill icon-amber"><Fuel size={18} /></span>
              </div>
              <div className="fin-val text-amber">{totalFuelDaily} Litres/day</div>
              <div className="fin-sub">Approx ₹{(totalFuelDaily * 92.5).toLocaleString('en-IN')}/day fuel burn</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Daily Rental Commitment</span>
                <span className="fin-icon-pill icon-rose"><IndianRupee size={18} /></span>
              </div>
              <div className="fin-val text-rose">₹{totalRentalDaily.toLocaleString('en-IN')}/day</div>
              <div className="fin-sub">Leased cranes, piling rig & backhoe rates</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Fleet Operational Readiness</span>
                <span className="fin-icon-pill icon-green"><CheckCircle2 size={18} /></span>
              </div>
              <div className="fin-val text-green">{Math.round((operationalCount / (equipment.length || 1)) * 100)}% Operational</div>
              <div className="fin-sub">{operationalCount} Active • {equipment.length - operationalCount} In Service</div>
            </div>
          </div>

          {/* Fleet Table */}
          <div className="dubai-card clear-table-card">
            <div className="table-header-bar">
              <div className="table-title-group">
                <Truck size={18} className="gold-text" />
                <h3>Plant Fleet Deployment & Fuel Telemetry</h3>
              </div>
              <span className="glass-pill" style={{ padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>
                {equipment.length} Units Tracked
              </span>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Equipment & Model</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Ownership</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Daily Diesel</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Rental Rate</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Operator Incharge</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Assigned Site</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                    <th style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {equipment.map(eq => {
                    const isOp = eq.status === 'OPERATIONAL';

                    return (
                      <tr key={eq.id}>
                        <td>
                          <div className="table-cell-title">{eq.equipment_name}</div>
                          <div className="table-cell-sub">Model: {eq.model_no || 'Standard'}</div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className="trade-pill" style={{ whiteSpace: 'nowrap' }}>{eq.ownership}</span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ 
                            display: 'inline-flex', 
                            alignItems: 'center', 
                            gap: '6px', 
                            fontWeight: 700, 
                            color: '#D97706',
                            whiteSpace: 'nowrap'
                          }}>
                            <Fuel size={14} style={{ flexShrink: 0 }} />
                            <span>{eq.fuel_litres_per_day} L/day</span>
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                            {Number(eq.daily_rental_cost) > 0
                              ? `₹${Number(eq.daily_rental_cost).toLocaleString('en-IN')}/day`
                              : Number(eq.hourly_rental_cost) > 0
                                ? `₹${Number(eq.hourly_rental_cost).toLocaleString('en-IN')}/hr`
                                : eq.ownership === 'OWNED'
                                  ? 'Company Asset'
                                  : '₹0/day'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ color: '#0F172A', fontWeight: 600, whiteSpace: 'nowrap' }}>{eq.operator_name || 'Assigned Driver'}</span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <b style={{ whiteSpace: 'nowrap' }}>{eq.project_name || 'Skyline Hub'}</b>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className={`status-tag ${isOp ? 'tag-green' : 'tag-amber'}`} style={{ whiteSpace: 'nowrap' }}>
                            <span className="status-dot"></span>
                            {eq.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button 
                            className="btn-delete-row" 
                            title="Delete Equipment" 
                            onClick={() => handleDelete(eq.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* SUB-TAB 2: DIESEL FUEL ISSUE & HOUR METER TRACKER        */}
      {/* ======================================================= */}
      {activeSubTab === 'diesel' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 4 KPI Cards for Diesel Fuel Telematics */}
          <div className="financial-kpi-grid">
            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Total Diesel Issued</span>
                <span className="fin-icon-pill icon-amber"><Fuel size={18} color="#D97706" /></span>
              </div>
              <div className="fin-val text-amber">{dieselData.stats?.total_diesel_litres || 0} Litres</div>
              <div className="fin-sub">Dispensed across {dieselData.stats?.total_slips || 0} machine issue slips</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Total Diesel Fuel Cost</span>
                <span className="fin-icon-pill icon-rose"><IndianRupee size={18} /></span>
              </div>
              <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <RupeeIcon size={20} color="#E11D48" />
                <span>{(dieselData.stats?.total_fuel_cost || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="fin-sub">Synchronized to Accounts Expense Ledger</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Machine Hours Operated</span>
                <span className="fin-icon-pill icon-green"><Clock size={18} /></span>
              </div>
              <div className="fin-val text-green">{dieselData.stats?.total_hours_operated || 0} Hours</div>
              <div className="fin-sub">Cumulative hour meter run logged</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Average Fleet Fuel Burn</span>
                <span className="fin-icon-pill icon-gold"><ShieldCheck size={18} /></span>
              </div>
              <div className="fin-val" style={{ color: '#0F172A' }}>
                {dieselData.stats?.avg_economy_ltr_per_hr || 0} L/hr
              </div>
              <div className="fin-sub">Litres of diesel consumed per operating hour</div>
            </div>
          </div>

          {/* Diesel Fuel Logs Table */}
          <div className="dubai-card clear-table-card">
            <div className="table-header-group">
              <div className="table-title-group">
                <Fuel size={20} className="gold-text" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    Machine-Wise Diesel Issue Slips & Hour Meter Log
                  </h3>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    Daily fuel distribution, hour meter progression, L/hr economy audit & supplier bowzer tracking
                  </span>
                </div>
              </div>

              <span className="glass-pill" style={{ padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>
                {dieselData.logs?.length || 0} Slips Recorded
              </span>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Slip No & Date</th>
                    <th>Plant Machinery</th>
                    <th>Site Allocation</th>
                    <th>Fuel Quantity (L)</th>
                    <th>Rate & Total Cost</th>
                    <th>Hour Meter (Prev → Curr)</th>
                    <th>Hours Run & Economy</th>
                    <th>Dispenser & Bowzer</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(!dieselData.logs || dieselData.logs.length === 0) ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                        No diesel issue slips recorded yet. Click "+ Record Diesel Issue Slip" above.
                      </td>
                    </tr>
                  ) : (
                    dieselData.logs.map(log => {
                      const cost = Number(log.total_fuel_cost);
                      const ltrs = Number(log.fuel_quantity_litres);
                      const rate = Number(log.fuel_rate_per_litre);
                      const hrs = Number(log.hours_operated);
                      const econ = Number(log.fuel_economy);

                      return (
                        <tr key={log.id}>
                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{log.slip_no}</div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{log.issue_date}</div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{log.equipment_name}</div>
                            <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600 }}>Driver: {log.operator_name || 'Assigned'}</div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '12px' }}>{log.project_name || `Site #${log.project_id}`}</div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>Site Dispatch</div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 800, color: '#D97706', fontSize: '13.5px' }}>
                              {ltrs} L
                            </div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '13.5px' }}>
                              ₹{cost.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                              @ ₹{rate}/L
                            </div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '12.5px' }}>
                              {log.hour_meter_reading} hrs
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                              Prev: {log.previous_hour_meter} hrs
                            </div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 800, color: '#2563EB', fontSize: '12.5px' }}>
                              {hrs} hrs run
                            </div>
                            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#16A34A' }}>
                              {econ > 0 ? `${econ} L/hr` : '—'}
                            </div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '12px' }}>{log.dispenser_incharge}</div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>{log.tanker_vendor}</div>
                          </td>

                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => handleDeleteDiesel(log.id, log.slip_no)}
                              style={{
                                padding: '5px 8px',
                                borderRadius: '8px',
                                border: '1px solid rgba(226, 232, 240, 0.9)',
                                background: 'rgba(255, 255, 255, 0.7)',
                                color: '#94A3B8',
                                cursor: 'pointer'
                              }}
                              title="Delete Fuel Slip"
                            >
                              <Trash2 size={13} />
                            </button>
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

      {/* ======================================================= */}
      {/* SUB-TAB 3: MACHINERY BREAKDOWN & MAINTENANCE LOG         */}
      {/* ======================================================= */}
      {activeSubTab === 'breakdown' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 4 KPI Cards for Breakdown Tickets */}
          <div className="financial-kpi-grid">
            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Active Under Repair</span>
                <span className="fin-icon-pill icon-rose"><Wrench size={18} color="#DC2626" /></span>
              </div>
              <div className="fin-val text-rose">{breakdownData.stats?.active_under_repair || 0} Plant Units</div>
              <div className="fin-sub">Currently halted on site awaiting repair</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Repaired & Operational</span>
                <span className="fin-icon-pill icon-green"><CheckCircle2 size={18} /></span>
              </div>
              <div className="fin-val text-green">{breakdownData.stats?.resolved_operational || 0} Restored</div>
              <div className="fin-sub">Successfully repaired and certified</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Total Stoppage Downtime</span>
                <span className="fin-icon-pill icon-amber"><Clock size={18} /></span>
              </div>
              <div className="fin-val text-amber">{breakdownData.stats?.total_downtime_hours || 0} Hours</div>
              <div className="fin-sub">Machine productivity hours lost</div>
            </div>

            <div className="dubai-card fin-stat-card">
              <div className="fin-card-top">
                <span className="fin-label">Repairs & Spares Cost</span>
                <span className="fin-icon-pill icon-gold"><IndianRupee size={18} /></span>
              </div>
              <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <RupeeIcon size={20} color="#0F172A" />
                <span>{(breakdownData.stats?.total_repair_cost || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="fin-sub">Spares kits & mechanical labor expense</div>
            </div>
          </div>

          {/* Breakdown Tickets Filter Pills */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            {['ALL', 'UNDER_REPAIR', 'RESOLVED_OPERATIONAL'].map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setBreakdownFilterStatus(st)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  border: breakdownFilterStatus === st ? '1px solid #0F172A' : '1px solid rgba(203, 213, 225, 0.7)',
                  background: breakdownFilterStatus === st ? '#0F172A' : 'rgba(255, 255, 255, 0.75)',
                  color: breakdownFilterStatus === st ? '#ffffff' : '#64748B',
                  cursor: 'pointer'
                }}
              >
                {st === 'ALL' ? 'All Tickets' : st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          {/* Breakdown Tickets Table */}
          <div className="dubai-card clear-table-card">
            <div className="table-header-group">
              <div className="table-title-group">
                <Wrench size={20} className="gold-text" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    Machinery Breakdown Tickets & Downtime Tracking Ledger
                  </h3>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    Emergency stoppage logs, severity levels, mechanic assignments, spares replacements & 1-click machine restoration
                  </span>
                </div>
              </div>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Ticket & Date</th>
                    <th>Plant Machine</th>
                    <th>Failure Category & Cause</th>
                    <th>Severity Level</th>
                    <th>Downtime</th>
                    <th>Mechanic & Spares</th>
                    <th>Repair Cost</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Restoration Action</th>
                  </tr>
                </thead>
                <tbody>
                  {((breakdownData.breakdowns || []).filter(b => breakdownFilterStatus === 'ALL' || b.repair_status === breakdownFilterStatus)).length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                        No breakdown tickets match current filter. Click "+ Report Machinery Breakdown" above.
                      </td>
                    </tr>
                  ) : (
                    (breakdownData.breakdowns || [])
                      .filter(b => breakdownFilterStatus === 'ALL' || b.repair_status === breakdownFilterStatus)
                      .map(b => {
                        const isResolved = b.repair_status === 'RESOLVED_OPERATIONAL';
                        const isCritical = b.severity_level === 'CRITICAL_STOPPAGE';
                        const cost = Number(b.repair_cost);
                        const hrs = Number(b.downtime_hours);

                        return (
                          <tr key={b.id}>
                            <td>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{b.ticket_no}</div>
                              <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                                {b.breakdown_date} · {b.breakdown_time}
                              </div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{b.equipment_name}</div>
                              <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600 }}>Driver: {b.operator_name || 'Assigned'}</div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 700, color: isCritical ? '#DC2626' : '#0F172A', fontSize: '12.5px' }}>
                                {b.issue_category}
                              </div>
                              <div style={{ fontSize: '10.5px', color: '#64748B', maxWidth: '240px', whiteSpace: 'normal' }}>
                                {b.root_cause_remarks || 'Inspection in progress'}
                              </div>
                            </td>

                            <td>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '2px 8px',
                                borderRadius: '9999px',
                                fontSize: '10px',
                                fontWeight: 800,
                                background: isCritical ? '#FEE2E2' : '#FEF3C7',
                                color: isCritical ? '#DC2626' : '#D97706'
                              }}>
                                {b.severity_level}
                              </span>
                            </td>

                            <td>
                              <span style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                                {hrs} hrs
                              </span>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>Downtime</div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '12px' }}>{b.mechanic_incharge}</div>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>{b.spares_replaced || 'No spares replaced'}</div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                                ₹{cost.toLocaleString('en-IN')}
                              </div>
                            </td>

                            <td>
                              {isResolved ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '3px 10px',
                                  borderRadius: '9999px',
                                  fontSize: '10.5px',
                                  fontWeight: 800,
                                  background: '#DCFCE7',
                                  color: '#16A34A'
                                }}>
                                  <CheckCircle2 size={12} />
                                  <span>OPERATIONAL</span>
                                </span>
                              ) : (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '3px 10px',
                                  borderRadius: '9999px',
                                  fontSize: '10.5px',
                                  fontWeight: 800,
                                  background: '#FEE2E2',
                                  color: '#DC2626'
                                }}>
                                  <Wrench size={12} />
                                  <span>UNDER REPAIR</span>
                                </span>
                              )}
                            </td>

                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                {!isResolved ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedBreakdownForResolve(b);
                                      setResolveForm({
                                        repair_cost: String(b.repair_cost || 3000),
                                        spares_replaced: b.spares_replaced || 'Seal kit, hydraulic hose replaced',
                                        downtime_hours: String(b.downtime_hours || 4.0),
                                        resolved_date: new Date().toISOString().split('T')[0],
                                        mechanic_remarks: 'Hydraulic pressure tested & certified operational'
                                      });
                                      setShowResolveModal(true);
                                    }}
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
                                      gap: '4px',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    <CheckCircle2 size={12} />
                                    <span>Restore Machine</span>
                                  </button>
                                ) : (
                                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                    <ShieldCheck size={14} />
                                    <span>Restored</span>
                                  </span>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteBreakdown(b.id, b.ticket_no)}
                                  style={{
                                    padding: '5px 8px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(226, 232, 240, 0.9)',
                                    background: 'rgba(255, 255, 255, 0.7)',
                                    color: '#94A3B8',
                                    cursor: 'pointer'
                                  }}
                                  title="Delete Ticket"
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
        </div>
      )}

      {deleteConfirmId !== null && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div className="glass-card" style={{
            width: '100%', maxWidth: '380px', padding: '24px',
            background: '#FFFFFF', borderRadius: '20px',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
            display: 'flex', flexDirection: 'column', gap: '16px'
          }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
              Delete Machinery Record?
            </div>
            <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Are you sure you want to remove this machinery record from the fleet?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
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
