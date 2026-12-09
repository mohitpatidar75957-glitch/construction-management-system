import React, { useState, useEffect } from 'react';
import FiveItemSelect from '../common/FiveItemSelect';
import { useAuth } from '../../context/AuthContext';
import { 
  Globe, 
  Building2, 
  CheckCircle2, 
  IndianRupee, 
  Calendar, 
  Camera, 
  Eye, 
  FileText,
  UserCheck
} from 'lucide-react';

export default function CustomerPortalView() {
  const { user } = useAuth();
  const canManage = user?.role === 'SUPER_ADMIN' || user?.role === 'PROJECT_MANAGER';
  const [buyersList, setBuyersList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedBuyer, setSelectedBuyer] = useState('');
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '',
    project: 'Skyline Commercial Hub',
    unitType: '',
    agreementValue: '',
    paidAmount: '',
    overallProgress: '50',
    currentStage: 'RCC Casting',
    nextMilestone: 'On Completion of Next Slab',
    bookingDate: new Date().toLocaleDateString('en-IN')
  });

  // Fetch from dedicated client_portal database API
  useEffect(() => {
    let isMounted = true;
    fetch('https://construction-management-system-6gn3.onrender.com/api/projects')
      .then(res => res.json())
      .then(data => { if (isMounted && Array.isArray(data)) setProjects(data); })
      .catch(() => {});
    fetch('https://construction-management-system-6gn3.onrender.com/api/client-portal/clients')
      .then(res => res.json())
      .then(data => {
        if (!isMounted) return;
        if (Array.isArray(data) && data.length > 0) {
          const formatted = data.map(u => ({
            id: u.id,
            name: `${u.name} (${u.unitNumber}${u.buildingTower ? `, ${u.buildingTower}` : ''})`,
            rawBuyerName: u.name,
            project: u.projectName,
            bookedDate: u.bookingDate ? new Date(u.bookingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '15 Feb, 2025',
            unitType: u.unitType || '3 BHK Executive Suite',
            agreementValue: Number(u.agreementValue) || 12500000,
            paidAmount: Number(u.paidAmount) || 8500000,
            dueAmount: Number(u.dueAmount) || 4000000,
            nextMilestone: u.nextMilestone || 'On Completion of 5th Floor Slab',
            currentStage: u.currentStage || 'Tower A RCC Casting',
            overallProgress: Number(u.overallProgress) || 75,
            demandLetters: u.demandLetters || [],
            sitePhotos: u.sitePhotos || []
          }));
          setBuyersList(formatted);

          // If current logged in user is a CLIENT, auto-select their matched unit
          if (user && user.role === 'CLIENT') {
            const matched = formatted.find(f => f.rawBuyerName.toLowerCase().includes(user.name.toLowerCase()) || user.name.toLowerCase().includes(f.rawBuyerName.toLowerCase()));
            if (matched) {
              setSelectedBuyer(matched.name);
            } else {
              setSelectedBuyer(formatted[0].name);
            }
          } else {
            setSelectedBuyer(formatted[0].name);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.warn('Failed to load client units from DB, using fallback:', err);
        setLoading(false);
      });

    if (showAddModal && canManage) {
    const agVal = Number(newClient.agreementValue || 0);
    const pdVal = Number(newClient.paidAmount || 0);
    const dueVal = Math.max(0, agVal - pdVal);
    return (
      <div className="module-view-container animate-fade-in">
        <div className="module-header-row" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button type="button" className="glass-pill" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>
              ← Back to Customer Portal
            </button>
            <div>
              <h2 className="module-title" style={{ margin: 0 }}>Add Client <span className="amp">&</span> Unit Allocation</h2>
              <div style={{ fontSize: '12px', color: '#64748B' }}>Register buyer unit, agreement value, payment received & construction stage</div>
            </div>
          </div>
          <button type="button" className="glass-pill" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>
            Cancel & Exit
          </button>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const payload = {
              name: newClient.name,
              project_name: newClient.project,
              unit_type: newClient.unitType || '3 BHK Unit',
              agreement_value: agVal,
              paid_amount: pdVal,
              due_amount: dueVal,
              overall_progress: Number(newClient.overallProgress || 0),
              current_stage: newClient.currentStage,
              next_milestone: newClient.nextMilestone,
              booking_date: newClient.bookingDate,
              user_role: user?.role
            };
            try {
              const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/client-portal/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
              });
              const created = res.ok ? await res.json() : {};
              const formattedNew = {
                id: created.id || `C-${Date.now()}`,
                name: payload.name,
                project: payload.project_name,
                unitType: payload.unit_type,
                agreementValue: payload.agreement_value,
                paidAmount: payload.paid_amount,
                dueAmount: payload.due_amount,
                overallProgress: payload.overall_progress,
                currentStage: payload.current_stage,
                nextMilestone: payload.next_milestone,
                bookingDate: payload.booking_date
              };
              setBuyersList(prev => [formattedNew, ...prev]);
              setSelectedBuyer(formattedNew.name);
              setShowAddModal(false);
              setToastMsg(`Added client "${payload.name}" successfully!`);
              setTimeout(() => setToastMsg(''), 3500);
            } catch (err) {
              console.error(err);
            }
          }}
          style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 0.75fr)', gap: '24px', alignItems: 'stretch' }}
        >
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', justifyContent: 'space-between' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>CLIENT / BUYER NAME *</label>
                <FiveItemSelect
                  value={newClient.name}
                  onChange={val => setNewClient({ ...newClient, name: val })}
                  options={Array.from(new Set(
                    projects.map(p => p.client_name).filter(Boolean)
                  )).map(n => ({ value: n, label: n }))}
                  placeholder="Select Client / Buyer..."
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>PROJECT SITE *</label>
                <FiveItemSelect
                  value={newClient.project}
                  onChange={val => setNewClient({ ...newClient, project: val })}
                  options={projects.map(p => ({ value: p.project_name, label: p.project_name }))}
                  placeholder="Select Project..."
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>UNIT TYPE</label>
                <input placeholder="e.g. 3 BHK Suite" value={newClient.unitType} onChange={e => setNewClient({ ...newClient, unitType: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>AGREEMENT VALUE (₹) *</label>
                <input type="number" required placeholder="e.g. 12500000" value={newClient.agreementValue} onChange={e => setNewClient({ ...newClient, agreementValue: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>PAYMENT RECEIVED (₹) *</label>
                <input type="number" required placeholder="e.g. 8500000" value={newClient.paidAmount} onChange={e => setNewClient({ ...newClient, paidAmount: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '0.6fr 1.2fr 1.2fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>PROGRESS %</label>
                <input type="number" min="0" max="100" value={newClient.overallProgress} onChange={e => setNewClient({ ...newClient, overallProgress: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>CURRENT STAGE</label>
                <input value={newClient.currentStage} onChange={e => setNewClient({ ...newClient, currentStage: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>NEXT PAYMENT STAGE</label>
                <input value={newClient.nextMilestone} onChange={e => setNewClient({ ...newClient, nextMilestone: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', justifyContent: 'space-between' }}>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>LIVE CLIENT UNIT PREVIEW</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A' }}>{newClient.name || 'Buyer Name'}</div>
            <div style={{ fontSize: '12.5px', color: '#64748B' }}>{newClient.project} • {newClient.unitType || '3 BHK Unit'}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 700 }}>AGREEMENT VALUE</div><div style={{ fontSize: '15px', fontWeight: 800 }}>₹{(agVal / 100000).toFixed(2)} L</div></div>
              <div><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 700 }}>PAYMENT RECEIVED</div><div style={{ fontSize: '15px', fontWeight: 800, color: '#059669' }}>₹{(pdVal / 100000).toFixed(2)} L</div></div>
              <div style={{ gridColumn: 'span 2' }}><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 700 }}>PENDING DEMAND BALANCE</div><div style={{ fontSize: '18px', fontWeight: 900, color: '#DC2626' }}>₹{(dueVal / 100000).toFixed(2)} Lakhs</div></div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '11px 18px', borderRadius: '12px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" style={{ flex: 1, padding: '11px 18px', borderRadius: '12px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}>Save Client Unit</button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return () => { isMounted = false; };
  }, [user]);

  const fallbackBuyers = [
    { name: 'Ananya Singhania (Unit 402, Tower A)', rawBuyerName: 'Ananya Singhania', project: 'Skyline Commercial Hub', bookedDate: '15 Feb, 2025', unitType: '3 BHK Executive Corporate Suite (1,850 Sqft)', agreementValue: 12500000, paidAmount: 8500000, dueAmount: 4000000, nextMilestone: 'On Completion of 5th Floor Slab (Due in 25 Days)', currentStage: 'Tower A RCC Casting', overallProgress: 75 },
    { name: 'Dr. Priya Sharma (Unit 1204, Tower B)', rawBuyerName: 'Dr. Priya Sharma', project: 'Grand Horizon Enclave', bookedDate: '10 Aug, 2025', unitType: '4 BHK Luxury Penthouse (2,600 Sqft)', agreementValue: 21000000, paidAmount: 14700000, dueAmount: 6300000, nextMilestone: 'On Brickwork Completion', currentStage: 'Superstructure Complete', overallProgress: 85 },
  ];

  const activeList = buyersList.length > 0 ? buyersList : fallbackBuyers;
  const currentB = activeList.find(b => b.name === selectedBuyer) || activeList[0];

  if (showAddModal && canManage) {
    const agVal = Number(newClient.agreementValue || 0);
    const pdVal = Number(newClient.paidAmount || 0);
    const dueVal = Math.max(0, agVal - pdVal);
    return (
      <div className="module-view-container animate-fade-in">
        <div className="module-header-row" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button type="button" className="glass-pill" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>
              ← Back to Customer Portal
            </button>
            <div>
              <h2 className="module-title" style={{ margin: 0 }}>Add Client <span className="amp">&</span> Unit Allocation</h2>
              <div style={{ fontSize: '12px', color: '#64748B' }}>Register buyer unit, agreement value, payment received & construction stage</div>
            </div>
          </div>
          <button type="button" className="glass-pill" onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}>
            Cancel & Exit
          </button>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const payload = {
              name: newClient.name,
              project_name: newClient.project,
              unit_type: newClient.unitType || '3 BHK Unit',
              agreement_value: agVal,
              paid_amount: pdVal,
              due_amount: dueVal,
              overall_progress: Number(newClient.overallProgress || 0),
              current_stage: newClient.currentStage,
              next_milestone: newClient.nextMilestone,
              booking_date: newClient.bookingDate,
              user_role: user?.role
            };
            try {
              const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/client-portal/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
              });
              const created = res.ok ? await res.json() : {};
              const formattedNew = {
                id: created.id || `C-${Date.now()}`,
                name: payload.name,
                project: payload.project_name,
                unitType: payload.unit_type,
                agreementValue: payload.agreement_value,
                paidAmount: payload.paid_amount,
                dueAmount: payload.due_amount,
                overallProgress: payload.overall_progress,
                currentStage: payload.current_stage,
                nextMilestone: payload.next_milestone,
                bookingDate: payload.booking_date
              };
              setBuyersList(prev => [formattedNew, ...prev]);
              setSelectedBuyer(formattedNew.name);
              setShowAddModal(false);
              setToastMsg(`Added client "${payload.name}" successfully!`);
              setTimeout(() => setToastMsg(''), 3500);
            } catch (err) {
              console.error(err);
            }
          }}
          style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 0.75fr)', gap: '24px', alignItems: 'stretch' }}
        >
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', justifyContent: 'space-between' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>CLIENT / BUYER NAME *</label>
                <FiveItemSelect
                  value={newClient.name}
                  onChange={val => setNewClient({ ...newClient, name: val })}
                  options={Array.from(new Set(
                    projects.map(p => p.client_name).filter(Boolean)
                  )).map(n => ({ value: n, label: n }))}
                  placeholder="Select Client / Buyer..."
                />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>PROJECT SITE *</label>
                <FiveItemSelect
                  value={newClient.project}
                  onChange={val => setNewClient({ ...newClient, project: val })}
                  options={projects.map(p => ({ value: p.project_name, label: p.project_name }))}
                  placeholder="Select Project..."
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>UNIT TYPE</label>
                <input placeholder="e.g. 3 BHK Suite" value={newClient.unitType} onChange={e => setNewClient({ ...newClient, unitType: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>AGREEMENT VALUE (₹) *</label>
                <input type="number" required placeholder="e.g. 12500000" value={newClient.agreementValue} onChange={e => setNewClient({ ...newClient, agreementValue: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>PAYMENT RECEIVED (₹) *</label>
                <input type="number" required placeholder="e.g. 8500000" value={newClient.paidAmount} onChange={e => setNewClient({ ...newClient, paidAmount: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '0.6fr 1.2fr 1.2fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>PROGRESS %</label>
                <input type="number" min="0" max="100" value={newClient.overallProgress} onChange={e => setNewClient({ ...newClient, overallProgress: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>CURRENT STAGE</label>
                <input value={newClient.currentStage} onChange={e => setNewClient({ ...newClient, currentStage: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>NEXT PAYMENT STAGE</label>
                <input value={newClient.nextMilestone} onChange={e => setNewClient({ ...newClient, nextMilestone: e.target.value })} style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', height: '100%', justifyContent: 'space-between' }}>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>LIVE CLIENT UNIT PREVIEW</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#0F172A' }}>{newClient.name || 'Buyer Name'}</div>
            <div style={{ fontSize: '12.5px', color: '#64748B' }}>{newClient.project} • {newClient.unitType || '3 BHK Unit'}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#F8FAFC', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              <div><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 700 }}>AGREEMENT VALUE</div><div style={{ fontSize: '15px', fontWeight: 800 }}>₹{(agVal / 100000).toFixed(2)} L</div></div>
              <div><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 700 }}>PAYMENT RECEIVED</div><div style={{ fontSize: '15px', fontWeight: 800, color: '#059669' }}>₹{(pdVal / 100000).toFixed(2)} L</div></div>
              <div style={{ gridColumn: 'span 2' }}><div style={{ fontSize: '10px', color: '#64748B', fontWeight: 700 }}>PENDING DEMAND BALANCE</div><div style={{ fontSize: '18px', fontWeight: 900, color: '#DC2626' }}>₹{(dueVal / 100000).toFixed(2)} Lakhs</div></div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '11px 18px', borderRadius: '12px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" style={{ flex: 1, padding: '11px 18px', borderRadius: '12px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: '13px', fontWeight: 800, cursor: 'pointer' }}>Save Client Unit</button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="module-view-container animate-fade-in">
      {toastMsg && (
        <div style={{
          position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 9999, background: '#0F172A', color: '#FFFFFF',
          padding: '12px 20px', borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
          fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap'
        }}>
          {toastMsg}
        </div>
      )}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Customer <span className="amp">&</span> Investor Portal (Client View)</h2>
          <p className="module-subtitle">Transparent real-time client tracking of slab progress, stage photos <span className="amp">&</span> milestone demand letters</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', maxWidth: '100%' }}>
          <div style={{ flex: '1 1 240px', minWidth: '200px', maxWidth: '300px' }}>
            <FiveItemSelect 
              value={selectedBuyer || currentB?.name}
              onChange={val => setSelectedBuyer(val)}
              options={activeList.map(b => ({
                value: b.name,
                label: b.name
              }))}
              placeholder="Select Buyer..."
              buttonStyle={{
                height: '42px',
                borderRadius: '12px',
                border: '1.5px solid #CBD5E1',
                fontSize: '12.5px',
                fontWeight: 700,
                padding: '0 14px',
                background: '#ffffff'
              }}
            />
          </div>
          {canManage && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-dubai-gold"
              style={{ height: '42px', padding: '0 18px', whiteSpace: 'nowrap' }}
            >
              + Add Client / Unit
            </button>
          )}
        </div>
      </div>

      <div className="financial-kpi-grid">
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Agreement Value</span><span className="fin-icon-pill icon-gold"><IndianRupee size={18} /></span></div>
          <div className="fin-val">₹{(currentB.agreementValue / 100000).toFixed(2)} Lakhs</div>
          <div className="fin-sub">Allotted unit registered contract value</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Payment Received</span><span className="fin-icon-pill icon-green"><CheckCircle2 size={18} /></span></div>
          <div className="fin-val text-green">₹{(currentB.paidAmount / 100000).toFixed(2)} Lakhs</div>
          <div className="fin-sub">Cleared milestone installments collected</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Pending Demand Balance</span><span className="fin-icon-pill icon-rose"><IndianRupee size={18} /></span></div>
          <div className="fin-val text-rose">₹{(currentB.dueAmount / 100000).toFixed(2)} Lakhs</div>
          <div className="fin-sub">Upcoming milestone call payment</div>
        </div>
        <div className="dubai-card fin-stat-card">
          <div className="fin-card-top"><span className="fin-label">Construction Progress</span><span className="fin-icon-pill icon-cyan"><Building2 size={18} /></span></div>
          <div className="fin-val text-cyan">{currentB.overallProgress}%</div>
          <div className="fin-sub">Current active stage: {currentB.currentStage}</div>
        </div>
      </div>

      {/* Buyer Transparency Card */}
      <div className="dubai-card" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#2563EB', textTransform: 'uppercase' }}>
              Client Overview: {currentB.name.split('(')[0]}
            </span>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '2px 0 0 0' }}>
              {currentB.project} • {currentB.unitType}
            </h3>
          </div>
          <button 
            onClick={() => {
              const w = window.open('', '_blank', 'width=850,height=950');
              if (w) {
                w.document.write(`
                  <!DOCTYPE html>
                  <html>
                  <head>
                    <title>Demand Letter - ${currentB.name}</title>
                    <style>
                      body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #0F172A; line-height: 1.6; }
                      .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0F172A; padding-bottom: 16px; margin-bottom: 24px; }
                      .company { font-size: 20px; font-weight: 800; color: #0F172A; }
                      .sub { font-size: 12px; color: #64748B; }
                      .title { text-align: center; font-size: 18px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin: 20px 0; text-decoration: underline; }
                      table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                      th, td { border: 1px solid #CBD5E1; padding: 10px 14px; text-align: left; font-size: 13px; }
                      th { background: #F1F5F9; font-weight: 700; color: #334155; }
                      .highlight { font-weight: 800; color: #DC2626; font-size: 15px; }
                      .footer { margin-top: 50px; display: flex; justify-content: space-between; font-size: 13px; }
                      @media print { body { padding: 20px; } }
                    </style>
                  </head>
                  <body>
                    <div class="header">
                      <div>
                        <div class="company">SitePilot Infratech Pvt Ltd</div>
                        <div class="sub">101, Corporate Hub, Vijay Nagar, Indore, MP • GSTIN: 23AAACH7409R1ZZ</div>
                      </div>
                      <div style="text-align:right">
                        <div><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</div>
                        <div class="sub">Ref: DL-${Date.now().toString().slice(-6)}</div>
                      </div>
                    </div>
                    <div class="title">Official Payment Demand Letter</div>
                    <p>To,<br/><strong>${currentB.name}</strong><br/>Project: ${currentB.project} • ${currentB.unitType}</p>
                    <p>Dear Sir/Madam,<br/>We are pleased to inform you that construction at <strong>${currentB.project}</strong> has reached <strong>${currentB.overallProgress ?? currentB.progress ?? 75}%</strong> completion (<em>${currentB.currentStage || currentB.stage || 'In Progress'}</em>). As per your agreed payment schedule, the current account summary is below:</p>
                    <table>
                      <tr><th>Agreement Value</th><td>₹${(Number(currentB.agreementValue || 0) / 100000).toFixed(2)} Lakhs</td></tr>
                      <tr><th>Payment Received</th><td>₹${(Number(currentB.paidAmount || 0) / 100000).toFixed(2)} Lakhs</td></tr>
                      <tr><th>Pending Demand Balance</th><td class="highlight">₹${(Number(currentB.dueAmount || 0) / 100000).toFixed(2)} Lakhs</td></tr>
                      <tr><th>Next Payment Stage</th><td>${currentB.nextMilestone || currentB.nextDue || 'On Next Milestone'}</td></tr>
                      <tr><th>Booking Registration</th><td>${currentB.bookingDate || currentB.booking_date || '—'}</td></tr>
                    </table>
                    <p>Kindly arrange the pending installment at your earliest convenience. Please quote your unit number in all bank transfers.</p>
                    <div class="footer">
                      <div>Thanking You,<br/><br/><strong>Accounts & Billing Department</strong><br/>SitePilot Infratech Pvt Ltd</div>
                      <div style="text-align:right">Authorized Signatory<br/><br/>_______________________</div>
                    </div>
                    <script>window.onload = () => { window.print(); };</script>
                  </body>
                  </html>
                `);
                w.document.close();
              }
              setToastMsg(`Official Demand Letter PDF generated for ${currentB.name}`);
              setTimeout(() => setToastMsg(''), 3500);
            }}
            className="btn-dubai-gold"
          >
            <FileText size={15} />
            <span>Generate Demand Letter PDF</span>
          </button>
        </div>

        {/* Progress bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
            <span style={{ color: '#64748B' }}>Site Construction Completion</span>
            <span style={{ fontWeight: 800, color: '#0F172A' }}>{currentB.overallProgress}%</span>
          </div>
          <div className="dubai-progress-track">
            <div className="dubai-progress-bar bar-gold" style={{ width: `${currentB.overallProgress}%` }}></div>
          </div>
        </div>

        <div style={{ 
          padding: '16px', 
          borderRadius: '16px', 
          background: 'rgba(255, 255, 255, 0.6)', 
          border: '1px solid rgba(255, 255, 255, 0.85)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px'
        }}>
          <div>
            <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 600 }}>NEXT PAYMENT STAGE</span>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{currentB.nextMilestone}</div>
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 600 }}>CURRENT PHYSICAL STAGE</span>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#2563EB', marginTop: '2px' }}>{currentB.currentStage}</div>
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 600 }}>BOOKING REGISTRATION</span>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginTop: '2px' }}>{currentB.bookedDate}</div>
          </div>
        </div>
      </div>

      {showAddModal && canManage && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const agVal = Number(newClient.agreementValue || 0);
              const pdVal = Number(newClient.paidAmount || 0);
              const payload = {
                name: newClient.name,
                project_name: newClient.project,
                unit_type: newClient.unitType || '3 BHK Unit',
                agreement_value: agVal,
                paid_amount: pdVal,
                due_amount: Math.max(0, agVal - pdVal),
                overall_progress: Number(newClient.overallProgress || 0),
                current_stage: newClient.currentStage,
                next_milestone: newClient.nextMilestone,
                booking_date: newClient.bookingDate,
                user_role: user?.role
              };
              try {
                const res = await fetch('https://construction-management-system-6gn3.onrender.com/api/client-portal/clients', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload)
                });
                const created = res.ok ? await res.json() : {};
                const formattedNew = {
                  id: created.id || `C-${Date.now()}`,
                  name: payload.name,
                  project: payload.project_name,
                  unitType: payload.unit_type,
                  agreementValue: payload.agreement_value,
                  paidAmount: payload.paid_amount,
                  dueAmount: payload.due_amount,
                  overallProgress: payload.overall_progress,
                  currentStage: payload.current_stage,
                  nextMilestone: payload.next_milestone,
                  bookingDate: payload.booking_date
                };
                setBuyersList(prev => [formattedNew, ...prev]);
                setSelectedBuyer(formattedNew.id);
                setShowAddModal(false);
                setToastMsg(`Added client "${payload.name}" successfully!`);
                setTimeout(() => setToastMsg(''), 3500);
              } catch (err) {
                console.error(err);
              }
            }}
            className="glass-card"
            style={{
              width: '100%', maxWidth: '520px', padding: '26px',
              background: '#FFFFFF', borderRadius: '20px',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
              display: 'flex', flexDirection: 'column', gap: '14px'
            }}
          >
            <div style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>
              Add Client / Unit
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input required placeholder="Client Name *" value={newClient.name} onChange={e => setNewClient({ ...newClient, name: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              <input required placeholder="Project Name *" value={newClient.project} onChange={e => setNewClient({ ...newClient, project: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              <input placeholder="Unit Type (e.g. 3 BHK)" value={newClient.unitType} onChange={e => setNewClient({ ...newClient, unitType: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              <input type="number" required placeholder="Agreement Value (₹) *" value={newClient.agreementValue} onChange={e => setNewClient({ ...newClient, agreementValue: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              <input type="number" required placeholder="Payment Received (₹) *" value={newClient.paidAmount} onChange={e => setNewClient({ ...newClient, paidAmount: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
              <input type="number" placeholder="Progress %" value={newClient.overallProgress} onChange={e => setNewClient({ ...newClient, overallProgress: e.target.value })} style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ padding: '9px 18px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#475569', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button type="submit" style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', background: '#0F172A', color: '#FFFFFF', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>Save Client</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

