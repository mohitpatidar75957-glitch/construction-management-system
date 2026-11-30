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
  const [buyersList, setBuyersList] = useState([]);
  const [selectedBuyer, setSelectedBuyer] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch from dedicated client_portal database API
  useEffect(() => {
    let isMounted = true;
    fetch('http://localhost:5000/api/client-portal/clients')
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

    return () => { isMounted = false; };
  }, [user]);

  const fallbackBuyers = [
    { name: 'Ananya Singhania (Unit 402, Tower A)', rawBuyerName: 'Ananya Singhania', project: 'Skyline Commercial Hub', bookedDate: '15 Feb, 2025', unitType: '3 BHK Executive Corporate Suite (1,850 Sqft)', agreementValue: 12500000, paidAmount: 8500000, dueAmount: 4000000, nextMilestone: 'On Completion of 5th Floor Slab (Due in 25 Days)', currentStage: 'Tower A RCC Casting', overallProgress: 75 },
    { name: 'Dr. Priya Sharma (Unit 1204, Tower B)', rawBuyerName: 'Dr. Priya Sharma', project: 'Grand Horizon Enclave', bookedDate: '10 Aug, 2025', unitType: '4 BHK Luxury Penthouse (2,600 Sqft)', agreementValue: 21000000, paidAmount: 14700000, dueAmount: 6300000, nextMilestone: 'On Brickwork Completion', currentStage: 'Superstructure Complete', overallProgress: 85 },
  ];

  const activeList = buyersList.length > 0 ? buyersList : fallbackBuyers;
  const currentB = activeList.find(b => b.name === selectedBuyer) || activeList[0];

  return (
    <div className="module-view-container animate-fade-in">
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Customer <span className="amp">&</span> Investor Portal (Client View)</h2>
          <p className="module-subtitle">Transparent real-time client tracking of slab progress, stage photos <span className="amp">&</span> milestone demand letters</p>
        </div>
        <div style={{ width: '320px' }}>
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
            onClick={() => alert(`Official Demand Letter PDF generated for ${currentB.name}`)}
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
    </div>
  );
}

