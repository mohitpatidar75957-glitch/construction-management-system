import React, { useState, useEffect } from 'react';
import {
  HiOutlineDocumentText,
  HiOutlinePlus,
  HiOutlinePrinter,
  HiOutlineEye,
  HiOutlineTrash,
  HiOutlinePencilSquare,
  HiOutlineCheckCircle,
  HiOutlineXMark
} from 'react-icons/hi2';

const DEFAULT_QUOTATIONS = [];

const SCOPE_OF_WORK = [
  'Setting Out work (Site Layout) — (साईट लेआउट)',
  'Excavation for Foundation — (नीव की खुदाई)',
  'Back filling and Compaction — (मुर्रम का भराव एवं कुटाई)',
  'Construction of RCC Foundation, Columns, Plinth Beam, Roof Beam and Slab (Reinforcing steel, Placing concrete, Vibrating, Curing)',
  'Brickwork — (जुडाई का कार्य)',
  'Electrical conduiting & Modular box fixing — (बिजली के पाईप व मॉड्युलर बॉक्स फिक्सिंग)',
  'Plastering (Internal & External) — (प्लॉस्टर का कार्य)',
  'Putty and paint work',
  'Door / Window fixing',
  'Flooring work',
  'Quality control check by client engineer shall be binding on builder',
  'Mode of measurements are as per prevailing market standards (छत नपती का तरीका मौजुदा बाजार तरीके के अनुसार रहेगा)'
];

const PAYMENT_STAGES = [
  { sno: 1, pct: '15%', stage: 'Advance Before Starting of Construction' },
  { sno: 2, pct: '15%', stage: 'On Completion of Plinth Level & Start of brick work' },
  { sno: 3, pct: '20%', stage: 'On Casting of 1st Slab & Start of brick work' },
  { sno: 4, pct: '15%', stage: 'On Casting of 2nd Slab & Start of brick work' },
  { sno: 5, pct: '10%', stage: 'On Start of Plaster Work' },
  { sno: 6, pct: '10%', stage: 'On Start of Flooring Work' },
  { sno: 7, pct: '5%', stage: 'On Start of Painting Work' },
  { sno: 8, pct: '5%', stage: 'On Start of Electric Work' },
  { sno: 9, pct: '5%', stage: 'On Possession (handover)' }
];

const PACKAGE_SPECS = [
  { sno: 1, element: 'Design & Drawings', activity: '2D floor plan, 3D Elevation, GFC, Structural & Soil report', brand: 'Consultant Architect / NABL Labs', rate: '35/- Sq.ft (Included)' },
  { sno: 2, element: 'Sub Structure', activity: 'Excavation upto 8 ft, Backfilling, Anti-termite (IS 6313)', brand: 'Premise / Equivalent', rate: 'Included in package' },
  { sno: 3, element: 'Structural Work', activity: 'Plinth 2 ft, Floor height 11 ft, Steel 3 kg/sqft, M20 Concrete, Red Brick Masonry', brand: 'Shivangi / Amba Shakti / Moira • Wonder / Mycem / JK Super', rate: 'Steel 70/kg • Cement 320/Bag' },
  { sno: 4, element: 'Plaster', activity: 'Internal (2 coat) & External plaster (2 coat with waterproofing)', brand: 'River sand (balu) / M-sand', rate: 'As per market rate' },
  { sno: 5, element: 'Waterproofing', activity: 'Washroom Brickbat coba & Terrace Dr. Fixit Fastflex (2 Coat)', brand: 'Dr. Fixit / IT Flooring', rate: 'Included in package' },
  { sno: 6, element: 'Flooring & Tiles', activity: 'Vitrified Tiles, Kitchen Dado, Anti-Skid Balcony/Toilet, Granite Staircase', brand: 'Kajaria / Somany / Johnson', rate: 'Tiles 45-50/sqft • Granite 110-140/sqft' },
  { sno: 7, element: 'Electrical & Plumbing', activity: 'FRLS Wires, Modular Switches, UPVC/CPVC & SWR Pipes', brand: 'Polycab / Anchor / Legrand • Finolex / Kisan', rate: 'Included in package' },
  { sno: 8, element: 'Doors & Windows', activity: 'Veneer Main Door, Mica Internal Doors, WPC Washroom, 3-track Aluminium Windows', brand: 'Godrej / SS Hardware • Domal Section', rate: 'Main 15k • Int 9k • Win 350/sqft' },
  { sno: 9, element: 'Painting & POP', activity: '2 coat Putty + Primer + 2 coat Silk Paint, Plain Gypsum POP (25%)', brand: 'Asian / Berger / Dulux', rate: 'POP upto 70/- sqft' },
  { sno: 10, element: 'CP Fittings & Water Tank', activity: 'Wall mounted EWC, Diverter, 6000L UG Tank + 1000L OH Tank', brand: 'Jaquar / Plumber / Parryware', rate: 'Master Toilet upto 25,000/-' }
];

const ASSUMPTIONS = [
  'Water & electricity will be client scope',
  'Excavation up to 8\' depth including dewatering (additional cost above 8\' or hard rock)',
  '1 washroom considered for every 500 sq.ft area',
  'All work will be concealed, Electric points will be as per drawing',
  'All material prices are only indicative and subject to market changes',
  'Wall thickness: Internal = 4", External = 8", Parapet wall (3\' ht) in 4" red bricks',
  'Floor to floor height will be 11\'-0" & Headroom clear height 9 feet',
  'Only 1 kitchen & 1 waist-slab staircase considered for this quotation'
];

const EXCLUSIONS = [
  'Special Elevation Features (Deviations from standard Architectural Elevation)',
  'Setback development area outside plinth / Built-up area',
  'Surrounding Boundary wall, Main Gate outside built up area',
  'Septic tank, soak pit & Bore well / Rain water harvesting',
  'Isolated Foundation above 6\' depth & Circular/Helical staircase & Lift',
  'External and Internal Electrical & lighting Fixtures, Solar System & DG Back up',
  'Video Door Phone, Geyser, Inverter, Home Automation, Camera, Wi-Fi Line',
  'Interior Designs, Landscaping works, Furniture work, Vanity, Terrace Gazebo'
];

const API_QUOTES = 'https://construction-management-system-6gn3.onrender.com/api/quotations';

export default function QuotationsView() {
  const [quotations, setQuotations] = useState(DEFAULT_QUOTATIONS);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);
  const [deleteConfirmQuote, setDeleteConfirmQuote] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);

  useEffect(() => {
    fetch(API_QUOTES)
      .then(r => r.json())
      .then(rows => {
        if (Array.isArray(rows) && rows.length > 0) {
          setQuotations(rows.map(r => ({
            id: r.quote_code || `QT-${r.id}`,
            dbId: r.id,
            clientName: r.client_name,
            clientPhone: r.client_phone || '',
            location: r.location || 'INDORE',
            date: r.quote_date || '',
            packageName: r.package_name || 'Premium Package (Civil Work)',
            ratePerSqft: Number(r.rate_per_sqft) || 1600,
            builtUpArea: Number(r.built_up_area) || 1500,
            gstPercent: Number(r.gst_percent) || 18,
            timeline: r.timeline || '8-10 MONTHS',
            status: r.status || 'SENT',
            studioName: 'DOT THREE DESIGN STUDIO',
            studioTagline: 'ARCHITECTURE | INTERIOR | LANDSCAPE | FURNITURE',
            phone: '9806050877, 7509933333',
            email: 'dotthreedesignstudio@gmail.com',
            website: 'www.dotthreedesignstudio.com'
          })));
        }
      })
      .catch(() => {});
  }, []);
  const [showPackageMenu, setShowPackageMenu] = useState(false);
  const [form, setForm] = useState({
    clientName: '',
    clientPhone: '',
    location: 'INDORE',
    ratePerSqft: 1600,
    builtUpArea: 1500,
    timeline: '8-10 MONTHS',
    packageName: 'Premium Package (Civil Work)'
  });

  const handleEditClick = (q) => {
    setEditingQuote(q);
    setForm({
      clientName: q.clientName,
      clientPhone: q.clientPhone || '',
      location: q.location,
      ratePerSqft: q.ratePerSqft,
      builtUpArea: q.builtUpArea,
      timeline: q.timeline,
      packageName: q.packageName
    });
    setShowNewModal(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.clientName.trim()) return;
    if (editingQuote) {
      if (editingQuote.dbId) {
        try {
          await fetch(`${API_QUOTES}/${editingQuote.dbId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              client_name: form.clientName.trim(),
              client_phone: form.clientPhone.trim(),
              location: form.location.trim() || 'INDORE',
              package_name: form.packageName,
              rate_per_sqft: Number(form.ratePerSqft) || 1600,
              built_up_area: Number(form.builtUpArea) || 1500,
              timeline: form.timeline || '8-10 MONTHS',
              status: editingQuote.status || 'SENT'
            })
          });
        } catch {}
      }
      setQuotations(quotations.map(q => q.id === editingQuote.id ? {
        ...q,
        clientName: form.clientName.trim(),
        clientPhone: form.clientPhone.trim(),
        location: form.location.trim() || 'INDORE',
        ratePerSqft: Number(form.ratePerSqft) || 1600,
        builtUpArea: Number(form.builtUpArea) || 1500,
        timeline: form.timeline || '8-10 MONTHS',
        packageName: form.packageName
      } : q));
      setEditingQuote(null);
      setShowNewModal(false);
      setForm({ clientName: '', clientPhone: '', location: 'INDORE', ratePerSqft: 1600, builtUpArea: 1500, timeline: '8-10 MONTHS', packageName: 'Premium Package (Civil Work)' });
      return;
    }
    const quoteCode = `QT-2026-00${quotations.length + 1}`;
    const today = new Date().toISOString().split('T')[0];
    let dbId = null;
    try {
      const res = await fetch(API_QUOTES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote_code: quoteCode,
          client_name: form.clientName.trim(),
          client_phone: form.clientPhone.trim(),
          location: form.location.trim() || 'INDORE',
          quote_date: today,
          package_name: form.packageName,
          rate_per_sqft: Number(form.ratePerSqft) || 1600,
          built_up_area: Number(form.builtUpArea) || 1500,
          gst_percent: 18,
          timeline: form.timeline || '8-10 MONTHS',
          status: 'SENT'
        })
      });
      if (res.ok) {
        const saved = await res.json();
        dbId = saved.id;
      }
    } catch {}
    const newQ = {
      id: quoteCode,
      dbId,
      clientName: form.clientName.trim(),
      clientPhone: form.clientPhone.trim(),
      location: form.location.trim() || 'INDORE',
      date: today,
      packageName: form.packageName,
      ratePerSqft: Number(form.ratePerSqft) || 1600,
      builtUpArea: Number(form.builtUpArea) || 1500,
      gstPercent: 18,
      timeline: form.timeline || '8-10 MONTHS',
      status: 'SENT',
      studioName: 'DOT THREE DESIGN STUDIO',
      studioTagline: 'ARCHITECTURE | INTERIOR | LANDSCAPE | FURNITURE',
      phone: '9806050877, 7509933333',
      email: 'dotthreedesignstudio@gmail.com',
      website: 'www.dotthreedesignstudio.com'
    };
    setQuotations([newQ, ...quotations]);
    setSelectedQuote(newQ);
    setShowNewModal(false);
    setForm({ clientName: '', location: 'INDORE', ratePerSqft: 1600, builtUpArea: 1500, timeline: '8-10 MONTHS', packageName: 'Premium Package (Civil Work)' });
  };

  const confirmDelete = async () => {
    if (!deleteConfirmQuote) return;
    if (deleteConfirmQuote.dbId) {
      try {
        await fetch(`${API_QUOTES}/${deleteConfirmQuote.dbId}`, { method: 'DELETE' });
      } catch {}
    }
    setQuotations(quotations.filter(q => q.id !== deleteConfirmQuote.id));
    if (selectedQuote?.id === deleteConfirmQuote.id) setSelectedQuote(null);
    setDeleteConfirmQuote(null);
  };

  const totalValue = (q) => q.ratePerSqft * q.builtUpArea;

  return (
    <div className="module-view-container space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Client Quotations & BOQ Proposals
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Generate, preview, and print complete civil work quotations with Annexure A, Package Specs, Exclusions & Payment Stages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          style={{ padding: '10px 20px' }}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white text-sm font-bold shadow-md hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <HiOutlinePlus size={18} />
          New Quotation
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Quotations</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{quotations.length}</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs font-bold text-slate-500 uppercase">Standard Rate</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">₹ 1,600 / sq.ft</div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs font-bold text-slate-500 uppercase">Sent / Active</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {quotations.filter(q => q.status === 'SENT' || q.status === 'APPROVED').length}
          </div>
        </div>
        <div className="glass-card p-4">
          <div className="text-xs font-bold text-slate-500 uppercase">Total Quoted Value</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹ {(quotations.reduce((acc, q) => acc + totalValue(q), 0) / 100000).toFixed(2)} L
          </div>
        </div>
      </div>

      {/* Quotations List */}
      <div className="glass-card p-4 md:p-5 overflow-x-auto">
        <h2 className="text-base font-extrabold text-slate-900 mb-3">Saved Quotations</h2>
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
              <th className="py-2.5 px-3">Quote ID</th>
              <th className="py-2.5 px-3">Client & Location</th>
              <th className="py-2.5 px-3">Rate / Sq.ft</th>
              <th className="py-2.5 px-3">Area (Sq.ft)</th>
              <th className="py-2.5 px-3">Est. Value</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {quotations.map((q) => (
              <tr key={q.id} className="hover:bg-white/60 transition-colors">
                <td className="py-3 px-3 font-bold text-blue-600">{q.id}</td>
                <td className="py-3 px-3">
                  <div className="font-bold text-slate-900">{q.clientName}</div>
                  <div className="text-xs text-slate-500">{q.location}{q.clientPhone ? ` • ${q.clientPhone}` : ''} • {q.date}</div>
                </td>
                <td className="py-3 px-3 font-semibold">₹ {q.ratePerSqft.toLocaleString('en-IN')}</td>
                <td className="py-3 px-3">{q.builtUpArea.toLocaleString('en-IN')} sq.ft</td>
                <td className="py-3 px-3 font-bold text-slate-900">
                  ₹ {(totalValue(q) / 100000).toFixed(2)} Lakhs
                </td>
                <td className="py-3 px-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                    <HiOutlineCheckCircle size={14} />
                    {q.status}
                  </span>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedQuote(q)}
                      style={{ padding: '6px 12px' }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                    >
                      <HiOutlineEye size={14} /> Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const total = totalValue(q);
                        const msg = `Hello ${q.clientName},%0A%0APlease find your construction quotation (*${q.id}*):%0A• Package: ${q.packageName}%0A• Area: ${q.builtUpArea} sq.ft @ ₹${q.ratePerSqft}/sq.ft%0A• Total: ₹${total.toLocaleString('en-IN')} (+ ${q.gstPercent}% GST)%0A• Timeline: ${q.timeline}%0A%0ARegards,%0A${q.studioName}`;
                        const digits = (q.clientPhone || '').replace(/\D/g, '');
                        const waUrl = digits.length >= 10 ? `https://wa.me/${digits.length === 10 ? '91' + digits : digits}?text=${msg}` : `https://wa.me/?text=${msg}`;
                        window.open(waUrl, '_blank');
                      }}
                      style={{ padding: '6px 10px' }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                      title="Share on WhatsApp"
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditClick(q)}
                      style={{ padding: '6px 10px' }}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-100 cursor-pointer"
                      title="Edit Quotation"
                    >
                      <HiOutlinePencilSquare size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmQuote(q)}
                      style={{ padding: '6px 10px' }}
                      className="inline-flex items-center rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 cursor-pointer"
                      title="Delete Quotation"
                    >
                      <HiOutlineTrash size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Full Quotation Document Preview Modal */}
      {selectedQuote && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90dvh] flex flex-col overflow-hidden">
            <div style={{ padding: '14px 20px' }} className="flex items-center justify-between border-b border-slate-200 bg-slate-50">
              <div>
                <h3 className="font-extrabold text-slate-900">{selectedQuote.id} — {selectedQuote.clientName}</h3>
                <p className="text-xs text-slate-500">{selectedQuote.studioName}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  style={{ padding: '7px 14px' }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <HiOutlinePrinter size={15} /> Print / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedQuote(null)}
                  className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  <HiOutlineXMark size={20} />
                </button>
              </div>
            </div>

            <div style={{ padding: '20px 24px' }} className="overflow-y-auto space-y-5 text-sm text-slate-800 leading-relaxed">
              {/* Page 1: Letterhead & Cover Letter */}
              <div style={{ padding: '20px', pageBreakAfter: 'always' }} className="border border-slate-300 rounded-xl space-y-3 bg-white">
                <div className="h-2 w-full bg-gradient-to-r from-slate-900 via-slate-800 to-amber-600 rounded-t-lg -mt-1 mb-3"></div>
                <div className="border-b-2 border-amber-600 pb-3 flex flex-wrap justify-between gap-2">
                  <div>
                    <div className="text-lg font-black text-slate-900">{selectedQuote.studioName}</div>
                    <div className="text-[11px] font-semibold text-slate-500">{selectedQuote.studioTagline}</div>
                  </div>
                  <div className="text-xs text-right text-slate-600">
                    <div>Date: {selectedQuote.date}</div>
                    <div>{selectedQuote.phone}</div>
                  </div>
                </div>
                <div className="font-bold">To, {selectedQuote.clientName}</div>
                <div className="text-xs text-slate-600">{selectedQuote.location}{selectedQuote.clientPhone ? ` • Ph: ${selectedQuote.clientPhone}` : ''}</div>
                <p className="font-semibold">Sub: We are pleased to offer you, our consultancy for the following project.</p>
                <p>
                  <strong>PART - A:</strong> Civil work costing @ <strong>Rs {selectedQuote.ratePerSqft} per sq.ft only</strong> ({selectedQuote.builtUpArea} sq.ft = ₹ {(totalValue(selectedQuote) / 100000).toFixed(2)} Lakhs + {selectedQuote.gstPercent}% GST).
                  Time required for completion: <strong>"{selectedQuote.timeline}"</strong>.
                </p>
              </div>

              {/* Page 3-5: Package Specifications (Purple Table) */}
              <div style={{ padding: '16px', pageBreakAfter: 'always' }} className="border border-slate-300 rounded-xl space-y-2 bg-white overflow-x-auto">
                <h4 className="font-black text-slate-900">Fully Customizable Packages — Specifications ({selectedQuote.packageName})</h4>
                <table className="w-full text-xs border border-slate-400">
                  <thead className="bg-slate-200 font-bold">
                    <tr>
                      <th className="p-2 border border-slate-400">S.No</th>
                      <th className="p-2 border border-slate-400">Element</th>
                      <th className="p-2 border border-slate-400">Activities</th>
                      <th className="p-2 border border-slate-400">Brand (if applicable)</th>
                      <th className="p-2 border border-slate-400">Rates (incl. tax)</th>
                    </tr>
                  </thead>
                  <tbody className="bg-purple-100/70">
                    {PACKAGE_SPECS.map((sp) => (
                      <tr key={sp.sno}>
                        <td className="p-2 border border-slate-400 text-center font-bold">{sp.sno}</td>
                        <td className="p-2 border border-slate-400 font-bold">{sp.element}</td>
                        <td className="p-2 border border-slate-400">{sp.activity}</td>
                        <td className="p-2 border border-slate-400">{sp.brand}</td>
                        <td className="p-2 border border-slate-400 font-semibold">{sp.rate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Page 2: Annexure A */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-2">
                <h4 className="font-black text-slate-900 underline">ANNEXURE A — SCOPE OF WORK (कार्य का दायरा)</h4>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  {SCOPE_OF_WORK.map((item, idx) => <li key={idx}>{item}</li>)}
                </ul>
                <p className="text-xs font-bold text-amber-800 bg-amber-50 p-2 rounded-lg mt-2">
                  NOTE: Electricity, Water supply, Space for raw material storage & labour hutments will be in client's scope.
                </p>
              </div>

              {/* Page 6 & 7: Exclusions & Assumptions (Yellow Header Tables) */}
              <div style={{ padding: '16px', pageBreakAfter: 'always' }} className="border border-slate-300 rounded-xl space-y-3 bg-white">
                <table className="w-full text-xs border border-slate-400">
                  <thead style={{ background: '#FFFF00' }} className="font-black text-slate-900">
                    <tr>
                      <th className="p-2 border border-slate-400 w-14">S.No</th>
                      <th className="p-2 border border-slate-400">Exclusion List</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXCLUSIONS.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-1.5 border border-slate-400 text-center font-semibold">{idx + 1}</td>
                        <td className="p-1.5 border border-slate-400">{item}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <table className="w-full text-xs border border-slate-400">
                  <thead style={{ background: '#FFFF00' }} className="font-black text-slate-900">
                    <tr>
                      <th className="p-2 border border-slate-400 w-14">S.No</th>
                      <th className="p-2 border border-slate-400">Assumptions & Conditions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ASSUMPTIONS.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-1.5 border border-slate-400 text-center font-semibold">{idx + 1}</td>
                        <td className="p-1.5 border border-slate-400">{item}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Page 8: Payment Terms */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-2">
                <h4 className="font-black text-slate-900">Payment Terms & Conditions (100%)</h4>
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-2 border border-slate-200">S.No</th>
                      <th className="p-2 border border-slate-200">%</th>
                      <th className="p-2 border border-slate-200">Amount (₹)</th>
                      <th className="p-2 border border-slate-200">Stage of Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PAYMENT_STAGES.map((st) => {
                      const pctNum = parseFloat(st.pct) / 100;
                      const stageAmt = Math.round(totalValue(selectedQuote) * pctNum);
                      return (
                        <tr key={st.sno}>
                          <td className="p-2 border border-slate-200 text-center">{st.sno}</td>
                          <td className="p-2 border border-slate-200 font-bold text-center">{st.pct}</td>
                          <td className="p-2 border border-slate-200 font-bold text-right">₹ {stageAmt.toLocaleString('en-IN')}</td>
                          <td className="p-2 border border-slate-200">{st.stage}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-100 font-black text-slate-900">
                    <tr>
                      <td className="p-2 border border-slate-200 text-center">Total</td>
                      <td className="p-2 border border-slate-200 text-center">100%</td>
                      <td className="p-2 border border-slate-200 text-right">₹ {totalValue(selectedQuote).toLocaleString('en-IN')}</td>
                      <td className="p-2 border border-slate-200">Total Project Cost (Excl. GST)</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              {/* Page 9: General Terms & Signatures */}
              <div style={{ padding: '16px' }} className="border border-slate-200 rounded-xl space-y-4">
                <h4 className="font-black text-slate-900">General Terms & Conditions</h4>
                <p className="text-xs text-slate-600">
                  <strong>NOTE: MAKE TO BE APPROVED BY CLIENT / PMC BEFORE EXECUTING THE WORK.</strong> Further, in case if all of the above approved makes of a particular item is not available in the market due to certain reason, equivalent make to be approved by Client/Engineer/PMC before use.
                </p>
                <div className="grid grid-cols-2 gap-6 pt-6 text-xs font-bold text-slate-700" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '24px' }}>
                  <div>
                    <div style={{ marginBottom: '36px' }}>Client Sign:</div>
                    <div style={{ borderBottom: '1px solid #94A3B8', width: '180px' }}></div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: '36px' }}>Architect's Sign ({selectedQuote.studioName}):</div>
                    <div style={{ borderBottom: '1px solid #94A3B8', width: '180px', marginLeft: 'auto' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Quotation Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreate} style={{ padding: '24px', background: 'rgba(255, 255, 255, 0.72)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1.5px solid rgba(255, 255, 255, 0.85)', borderRadius: '24px' }} className="shadow-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-lg">Create New Quotation</h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="p-1 text-slate-500 cursor-pointer">
                <HiOutlineXMark size={20} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Client Name *</label>
                <input
                  type="text"
                  required
                  value={form.clientName}
                  onChange={e => setForm({ ...form, clientName: e.target.value })}
                  placeholder="Enter client name"
                  style={{ padding: '10px 12px' }}
                  className="w-full rounded-xl border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Client Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={form.clientPhone}
                    onChange={e => setForm({ ...form, clientPhone: e.target.value })}
                    placeholder="Enter phone number"
                    style={{ padding: '10px 12px' }}
                    className="w-full rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Site Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                    style={{ padding: '10px 12px' }}
                    className="w-full rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div style={{ position: 'relative' }}>
                <label className="block text-xs font-bold text-slate-600 mb-1">Package Type</label>
                <button
                  type="button"
                  onClick={() => setShowPackageMenu(v => !v)}
                  style={{ padding: '10px 12px', background: 'transparent', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                  className="w-full rounded-xl border border-slate-300 text-slate-900 cursor-pointer"
                >
                  <span>{form.packageName}</span>
                  <span style={{ fontSize: '10px', opacity: 0.7 }}>▼</span>
                </button>
                {showPackageMenu && (
                  <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: '4px', zIndex: 50, background: 'rgba(241, 245, 249, 0.96)', backdropFilter: 'blur(16px)', border: '1px solid #CBD5E1', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 10px 25px rgba(15,23,42,0.12)' }}>
                    {['Standard Package (Civil Work)', 'Premium Package (Civil Work)', 'Luxury Turnkey Package'].map(pkg => (
                      <div
                        key={pkg}
                        onClick={() => { setForm({ ...form, packageName: pkg }); setShowPackageMenu(false); }}
                        style={{ padding: '9px 12px', cursor: 'pointer', fontSize: '13px', fontWeight: form.packageName === pkg ? 700 : 500, background: form.packageName === pkg ? 'rgba(37, 99, 235, 0.12)' : 'transparent', color: form.packageName === pkg ? '#1D4ED8' : '#1E293B' }}
                      >
                        {pkg}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Rate (₹ / sq.ft)</label>
                  <input
                    type="number"
                    value={form.ratePerSqft}
                    onChange={e => setForm({ ...form, ratePerSqft: e.target.value })}
                    style={{ padding: '10px 12px' }}
                    className="w-full rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Built-up Area (sq.ft)</label>
                  <input
                    type="number"
                    value={form.builtUpArea}
                    onChange={e => setForm({ ...form, builtUpArea: e.target.value })}
                    style={{ padding: '10px 12px' }}
                    className="w-full rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Completion Timeline</label>
                <input
                  type="text"
                  value={form.timeline}
                  onChange={e => setForm({ ...form, timeline: e.target.value })}
                  style={{ padding: '10px 12px' }}
                  className="w-full rounded-xl border border-slate-300"
                />
              </div>
              <div style={{ marginTop: '12px', padding: '10px 12px', background: 'rgba(37, 99, 235, 0.08)', borderRadius: '12px', border: '1px solid rgba(37, 99, 235, 0.2)' }} className="text-xs font-bold text-blue-900 flex items-center justify-between">
                <span>Estimated Total:</span>
                <span>₹ {((Number(form.ratePerSqft) || 0) * (Number(form.builtUpArea) || 0)).toLocaleString('en-IN')} (+ 18% GST)</span>
              </div>
            </div>
            <div style={{ marginTop: '14px' }} className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowNewModal(false)} style={{ padding: '9px 18px' }} className="rounded-xl border border-slate-300 text-sm font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" style={{ padding: '9px 18px' }} className="rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer">
                Create Quotation
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Custom Delete Confirmation Modal (Matching Accounts Theme) */}
      {deleteConfirmQuote && (
        <div className="fixed inset-0 z-[130] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div style={{ padding: '24px', background: 'rgba(255, 255, 255, 0.72)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1.5px solid rgba(255, 255, 255, 0.85)', borderRadius: '24px' }} className="shadow-2xl w-full max-w-md space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-red-50 border border-red-100 text-red-500 flex items-center justify-center shrink-0">
                <HiOutlineTrash size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Delete Quotation?</h3>
                <p className="text-xs text-slate-500">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete quotation <strong>"{deleteConfirmQuote.id}"</strong> for <strong>{deleteConfirmQuote.clientName}</strong>?
            </p>
            <div className="border-t border-slate-200/80 pt-4 flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleteConfirmQuote(null)} style={{ padding: '8px 18px' }} className="rounded-full border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={confirmDelete} style={{ padding: '8px 18px' }} className="rounded-full bg-red-600 text-white text-xs font-bold hover:bg-red-700 shadow-sm cursor-pointer">
                Delete Quotation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
