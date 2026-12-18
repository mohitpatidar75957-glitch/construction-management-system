import React, { useEffect, useState } from 'react';
import { api, DEFAULT_ACCOUNTS } from '../api/client';
import { 
  HiOutlineCreditCard as WalletCards, 
  HiOutlineCurrencyRupee as IndianRupee, 
  HiOutlineArrowTrendingUp as TrendingUp, 
  HiOutlineArrowTrendingDown as TrendingDown, 
  HiArrowUpRight as ArrowUpRight, 
  HiPlus as Plus, 
  HiOutlineReceiptPercent as Receipt, 
  HiOutlineBuildingOffice2 as Building2,
  HiOutlineCheckCircle as CheckCircle2,
  HiOutlineClock as Clock,
  HiOutlineFunnel as Filter,
  HiArrowLeft as ArrowLeft,
  HiOutlineCalendarDays as Calendar,
  HiOutlineCreditCard as CreditCard,
  HiOutlineDocumentText as FileText,
  HiOutlineUser as User,
  HiOutlineShieldCheck as ShieldCheck,
  HiSparkles as Sparkles,
  HiOutlinePrinter as Printer,
  HiOutlineDocumentCheck as DocumentCheck,
  HiOutlineBanknotes as Banknotes,
  HiOutlineTrash as Trash2,
  HiOutlineXMark as XMark,
  HiOutlineLockClosed as LockClosed,
  HiOutlineScale as Scale,
  HiOutlineClipboardDocumentList as ClipboardDocumentList
} from 'react-icons/hi2';
import RupeeIcon from './common/RupeeIcon';
import FiveItemSelect from './common/FiveItemSelect';

export default function AccountsView() {
  // Sub-tabs: 'invoices' (Client Billing), 'retention' (Retention & Security Register), 'ledger' (General P&L)
  const [activeSubTab, setActiveSubTab] = useState('invoices');
  const [data, setData] = useState(DEFAULT_ACCOUNTS);
  const [loading, setLoading] = useState(false);
  
  // Modals
  const [showModal, setShowModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoiceForPay, setSelectedInvoiceForPay] = useState(null);

  // Retention Modals & State
  const [showRetentionModal, setShowRetentionModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [selectedRetentionForRelease, setSelectedRetentionForRelease] = useState(null);
  const [retentionFilterType, setRetentionFilterType] = useState('ALL');
  const [retentionFilterStatus, setRetentionFilterStatus] = useState('ALL');

  // Filters
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [invoiceFilterStatus, setInvoiceFilterStatus] = useState('ALL');

  // Invoices & Retention State from MySQL
  const [invoicesData, setInvoicesData] = useState({ invoices: [], stats: {} });
  const [retentionData, setRetentionData] = useState({ deposits: [], stats: {} });

  // General Transaction Form
  const [formData, setFormData] = useState({
    project_id: '1',
    category: 'CUSTOMER_PAYMENT',
    amount: '',
    payment_mode: 'BANK_TRANSFER',
    invoice_no: '',
    vendor_payee: '',
    description: '',
    expense_date: new Date().toISOString().split('T')[0]
  });

  // Client RA & Tax Invoice Form
  const [invoiceForm, setInvoiceForm] = useState({
    project_id: '1',
    bill_type: 'RA_BILL',
    ra_bill_number: 'RA-06',
    client_name: 'Skyline Infra Corp',
    client_gstin: '23AABCS1429P1ZK',
    billing_period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    billing_period_end: new Date().toISOString().split('T')[0],
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    gross_work_done: '2000000',
    retention_percent: '5',
    tds_percent: '2',
    gst_rate: '18',
    work_scope_summary: '',
    description: ''
  });

  // Payment Receipt Form
  const [paymentForm, setPaymentForm] = useState({
    payment_amount: '',
    payment_mode: 'BANK_TRANSFER',
    payment_date: new Date().toISOString().split('T')[0],
    reference_note: ''
  });

  // Custom Delete Modal for Client Invoice
  const [deleteInvoiceTarget, setDeleteInvoiceTarget] = useState(null);
  const [isDeletingInvoice, setIsDeletingInvoice] = useState(false);

  // Retention Creation Form (Group B Point 3)
  const [retentionForm, setRetentionForm] = useState({
    deposit_type: 'CLIENT_RETENTION',
    project_id: '1',
    party_name: 'Skyline Infra Corp',
    party_role: 'CLIENT_DEVELOPER',
    contract_reference: 'TWR-A/CIVIL/2025/C-01',
    deduction_date: new Date().toISOString().split('T')[0],
    retention_rate_pct: '5.0',
    amount_held: '500000',
    dlp_months: '12',
    release_due_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    bank_name: 'State Bank of India',
    bg_instrument_no: '',
    remarks: ''
  });

  // Retention Release Form
  const [releaseForm, setReleaseForm] = useState({
    release_amount: '',
    release_date: new Date().toISOString().split('T')[0],
    payment_mode: 'BANK_TRANSFER',
    reference_note: ''
  });

  // Subcontractor Measurement Book State (Group B Point 5)
  const [measurementsData, setMeasurementsData] = useState({ measurements: [], stats: {} });
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [selectedMeasurementForSettle, setSelectedMeasurementForSettle] = useState(null);
  const [measurementFilterStatus, setMeasurementFilterStatus] = useState('ALL');

  const [measurementForm, setMeasurementForm] = useState({
    project_id: '1',
    subcontractor_name: 'Om Shuttering Works',
    trade_work_type: 'Formwork & Shuttering',
    location_zone: 'Tower A - 5th Floor Slab & Beams',
    measurement_date: new Date().toISOString().split('T')[0],
    number_of_items: '1',
    length_val: '25.0',
    breadth_val: '12.0',
    depth_height_val: '1.0',
    unit_of_measure: 'sq.m',
    unit_rate: '280',
    retention_pct: '5',
    tds_pct: '2',
    certified_by_engineer: 'Er. Rajesh Verma',
    verified_by_pm: 'Er. Mohit Patidar',
    remarks: 'Shuttering line & level verified before steel laying.'
  });

  const [settleForm, setSettleForm] = useState({
    payment_mode: 'BANK_TRANSFER',
    payment_date: new Date().toISOString().split('T')[0],
    reference_note: ''
  });

  // Petty Cash Imprest Register State (Group B Point 7 / Master Plan Point 14)
  const [cashBookData, setCashBookData] = useState({ entries: [], stats: {} });
  const [showCashBookModal, setShowCashBookModal] = useState(false);
  const [cashBookFilterType, setCashBookFilterType] = useState('ALL');
  const [cashBookFilterCategory, setCashBookFilterCategory] = useState('ALL');
  const [cashBookSearch, setCashBookSearch] = useState('');

  const [cashBookForm, setCashBookForm] = useState({
    project_id: '1',
    entry_date: new Date().toISOString().split('T')[0],
    type: 'OUTFLOW',
    amount: '',
    category: 'Site Refreshments & Labour Water',
    recipient_payer: '',
    incharge_name: 'Er. Rajesh Verma',
    voucher_no: '',
    bill_no: '',
    payment_mode: 'CASH',
    notes: '',
    sync_to_expenses: true
  });

  const loadData = () => {
    setLoading(true);
    api.getAccounts()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const loadInvoices = () => {
    api.getClientInvoices()
      .then(setInvoicesData)
      .catch(console.error);
  };

  const loadRetention = () => {
    api.getRetentionDeposits()
      .then(setRetentionData)
      .catch(console.error);
  };

  const loadMeasurements = () => {
    api.getSubcontractorMeasurements()
      .then(setMeasurementsData)
      .catch(console.error);
  };

  const loadCashBook = () => {
    api.getCashBookEntries()
      .then(setCashBookData)
      .catch(console.error);
  };

  useEffect(() => {
    loadData();
    loadInvoices();
    loadRetention();
    loadMeasurements();
    loadCashBook();
  }, []);

  const handleCreateCashBookEntry = (e) => {
    e.preventDefault();
    api.createCashBookEntry(cashBookForm).then(() => {
      setShowCashBookModal(false);
      loadCashBook();
      loadData();
      setCashBookForm({
        project_id: '1',
        entry_date: new Date().toISOString().split('T')[0],
        type: 'OUTFLOW',
        amount: '',
        category: 'Site Refreshments & Labour Water',
        recipient_payer: '',
        incharge_name: 'Er. Rajesh Verma',
        voucher_no: '',
        bill_no: '',
        payment_mode: 'CASH',
        notes: '',
        sync_to_expenses: true
      });
    });
  };

  const handleDeleteCashBookEntry = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this petty cash voucher?')) {
      api.deleteCashBookEntry(id).then(() => {
        loadCashBook();
        loadData();
      });
    }
  };

  const handleCreateMeasurement = (e) => {
    e.preventDefault();
    api.createSubcontractorMeasurement(measurementForm).then(() => {
      setShowMeasurementModal(false);
      loadMeasurements();
      loadData();
      setMeasurementForm({
        project_id: '1',
        subcontractor_name: '',
        trade_work_type: 'Formwork & Shuttering',
        location_zone: '',
        measurement_date: new Date().toISOString().split('T')[0],
        number_of_items: '1',
        length_val: '',
        breadth_val: '',
        depth_height_val: '',
        unit_of_measure: 'sq.m',
        unit_rate: '',
        retention_pct: '5',
        tds_pct: '2',
        certified_by_engineer: 'Er. Rajesh Verma',
        verified_by_pm: 'Er. Mohit Patidar',
        remarks: ''
      });
    });
  };

  const handleSettleMeasurement = (e) => {
    e.preventDefault();
    if (!selectedMeasurementForSettle) return;
    api.settleSubcontractorMeasurement(selectedMeasurementForSettle.id, settleForm).then(() => {
      setShowSettleModal(false);
      setSelectedMeasurementForSettle(null);
      loadMeasurements();
      loadData();
      loadRetention();
    });
  };

  const handleDeleteMeasurement = (id, mbNo) => {
    if (window.confirm(`Are you sure you want to delete measurement slip ${mbNo}?`)) {
      api.deleteSubcontractorMeasurement(id).then(() => {
        loadMeasurements();
      });
    }
  };

  // Update client name and GSTIN automatically when project changes
  const handleInvoiceProjectChange = (projId) => {
    const proj = data?.sitePL?.find(s => String(s.id) === String(projId));
    setInvoiceForm(prev => ({
      ...prev,
      project_id: projId,
      client_name: proj?.client_name || (proj ? proj.project_name : prev.client_name),
      client_gstin: proj?.client_gstin || prev.client_gstin || ''
    }));
  };

  const handleRetentionProjectChange = (projId) => {
    const proj = data?.sitePL?.find(s => String(s.id) === String(projId));
    setRetentionForm(prev => ({
      ...prev,
      project_id: projId,
      party_name: proj?.client_name || (proj ? proj.project_name : prev.party_name)
    }));
  };

  const handleOpenTransactionModal = () => {
    setShowModal(true);
    api.getNextInvoiceNumber().then(res => {
      if (res && res.nextInvoice) {
        setFormData(prev => ({ ...prev, invoice_no: res.nextInvoice }));
      }
    }).catch(err => console.warn('Could not fetch next invoice number:', err));
  };

  const handleSubmitTransaction = (e) => {
    e.preventDefault();
    api.createTransaction({
      ...formData,
      amount: parseFloat(formData.amount) || 0
    }).then(() => {
      setShowModal(false);
      loadData();
      setFormData({
        project_id: '1',
        category: 'CUSTOMER_PAYMENT',
        amount: '',
        payment_mode: 'BANK_TRANSFER',
        invoice_no: '',
        vendor_payee: '',
        description: '',
        expense_date: new Date().toISOString().split('T')[0]
      });
    });
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const desc = (invoiceForm.work_scope_summary || invoiceForm.description || '').trim();
    const payload = {
      ...invoiceForm,
      work_scope_summary: desc,
      description: desc
    };
    api.createClientInvoice(payload).then(() => {
      setShowInvoiceModal(false);
      loadInvoices();
      loadData();
      loadRetention();
      setInvoiceForm({
        project_id: '1',
        bill_type: 'RA_BILL',
        ra_bill_number: 'RA-07',
        client_name: 'Skyline Infra Corp',
        client_gstin: '23AABCS1429P1ZK',
        billing_period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        billing_period_end: new Date().toISOString().split('T')[0],
        invoice_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        gross_work_done: '1500000',
        retention_percent: '5',
        tds_percent: '2',
        gst_rate: '18',
        work_scope_summary: '',
        description: ''
      });
    });
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!selectedInvoiceForPay) return;
    api.recordInvoicePayment(selectedInvoiceForPay.id, paymentForm).then(() => {
      setShowPaymentModal(false);
      setSelectedInvoiceForPay(null);
      loadInvoices();
      loadData();
      setPaymentForm({
        payment_amount: '',
        payment_mode: 'BANK_TRANSFER',
        payment_date: new Date().toISOString().split('T')[0],
        reference_note: ''
      });
    });
  };

  const handleDeleteInvoice = (inv, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setDeleteInvoiceTarget(inv);
  };

  const confirmDeleteInvoice = async () => {
    if (!deleteInvoiceTarget) return;
    setIsDeletingInvoice(true);
    try {
      await api.deleteClientInvoice(deleteInvoiceTarget.id);
      loadInvoices();
      loadData();
      setDeleteInvoiceTarget(null);
    } catch (err) {
      console.error(err);
      alert('Failed to delete invoice.');
    } finally {
      setIsDeletingInvoice(false);
    }
  };

  // Retention handlers
  const handleCreateRetention = (e) => {
    e.preventDefault();
    api.createRetentionDeposit(retentionForm).then(() => {
      setShowRetentionModal(false);
      loadRetention();
      loadData();
      setRetentionForm({
        deposit_type: 'CLIENT_RETENTION',
        project_id: '1',
        party_name: 'Skyline Infra Corp',
        party_role: 'CLIENT_DEVELOPER',
        contract_reference: 'TWR-A/CIVIL/2025/C-01',
        deduction_date: new Date().toISOString().split('T')[0],
        retention_rate_pct: '5.0',
        amount_held: '500000',
        dlp_months: '12',
        release_due_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        bank_name: 'State Bank of India',
        bg_instrument_no: '',
        remarks: ''
      });
    });
  };

  const handleReleaseRetention = (e) => {
    e.preventDefault();
    if (!selectedRetentionForRelease) return;
    api.releaseRetentionDeposit(selectedRetentionForRelease.id, releaseForm).then(() => {
      setShowReleaseModal(false);
      setSelectedRetentionForRelease(null);
      loadRetention();
      loadData();
      setReleaseForm({
        release_amount: '',
        release_date: new Date().toISOString().split('T')[0],
        payment_mode: 'BANK_TRANSFER',
        reference_note: ''
      });
    });
  };

  const handleDeleteRetention = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this retention/security deposit record?')) {
      api.deleteRetentionDeposit(id).then(() => {
        loadRetention();
      });
    }
  };

  if (loading || !data) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
        Loading accounts and payments telemetry...
      </div>
    );
  }

  const { summary, sitePL, transactions } = data;
  const invoicesList = invoicesData.invoices || [];
  const invoiceStats = invoicesData.stats || {};
  const retentionList = retentionData.deposits || [];
  const retentionStats = retentionData.stats || {};

  const categories = [
    { id: 'CUSTOMER_PAYMENT', label: 'Customer Payment (Income)', isIncome: true, icon: ArrowUpRight, color: '#10B981' },
    { id: 'MATERIAL', label: 'Material Purchase (Expense)', isIncome: false, icon: Receipt, color: '#3B82F6' },
    { id: 'CONTRACTOR', label: 'Contractor Billing (Expense)', isIncome: false, icon: Building2, color: '#F59E0B' },
    { id: 'LABOUR', label: 'Labour Wages Payout (Expense)', isIncome: false, icon: User, color: '#8B5CF6' },
    { id: 'EQUIPMENT', label: 'Machinery & Equipment Rental', isIncome: false, icon: WalletCards, color: '#06B6D4' },
    { id: 'MISC', label: 'Miscellaneous Site Expense', isIncome: false, icon: FileText, color: '#64748B' },
  ];

  const selectedCategoryObj = categories.find(c => c.id === formData.category) || categories[0];
  const selectedSiteObj = sitePL.find(s => String(s.id) === String(formData.project_id)) || sitePL[0];

  // Calculated Real-Time Metrics for Invoice Form Preview
  const grossVal = parseFloat(invoiceForm.gross_work_done) || 0;
  const retVal = Math.round((grossVal * (parseFloat(invoiceForm.retention_percent) || 0)) / 100);
  const tdsVal = Math.round((grossVal * (parseFloat(invoiceForm.tds_percent) || 0)) / 100);
  const netTaxableVal = grossVal - retVal - tdsVal;
  const gstRateVal = parseFloat(invoiceForm.gst_rate) || 18;
  const totalGstVal = Math.round((netTaxableVal * gstRateVal) / 100);
  const cgstVal = Math.round(totalGstVal / 2);
  const sgstVal = totalGstVal - cgstVal;
  const grandTotalVal = netTaxableVal + totalGstVal;

  // =========================================================================
  // VIEW MODAL: RECORD SUBCONTRACTOR WORK MEASUREMENT (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showMeasurementModal) {
    const measSiteObj = sitePL.find(s => String(s.id) === String(measurementForm.project_id)) || sitePL[0];
    const n = Number(measurementForm.number_of_items) || 1;
    const l = Number(measurementForm.length_val) || 1;
    const b = Number(measurementForm.breadth_val) || 1;
    const d = Number(measurementForm.depth_height_val) || 1;
    const calcQty = Number((n * l * b * d).toFixed(3));
    const rate = Number(measurementForm.unit_rate) || 0;
    const grossAmt = Math.round(calcQty * rate);
    const retPct = Number(measurementForm.retention_pct) || 0;
    const tdsPct = Number(measurementForm.tds_pct) || 0;
    const retAmt = Math.round(grossAmt * (retPct / 100));
    const tdsAmt = Math.round(grossAmt * (tdsPct / 100));
    const netPayable = grossAmt - retAmt - tdsAmt;

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        {/* Top Navigation Bar */}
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
              onClick={() => setShowMeasurementModal(false)}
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
              <span>Back to Accounts</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record Subcontractor Work Measurement (MB Sheet)
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Field Measurement Book (MB) entry with L × B × D dimensions, agreed contract rates & statutory deductions
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => setShowMeasurementModal(false)}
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
        <form onSubmit={handleCreateMeasurement} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. SUBCONTRACTOR & WORK TRADE CLASSIFICATION
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PROJECT SITE *
                </label>
                <FiveItemSelect
                  value={measurementForm.project_id}
                  onChange={val => setMeasurementForm({ ...measurementForm, project_id: val })}
                  options={sitePL.map(s => ({
                    value: s.id,
                    label: `${s.project_name} (${s.location || 'Site'})`
                  }))}
                  placeholder="Select Construction Site"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  SUBCONTRACTOR / FIRM NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Om Shuttering Works"
                  value={measurementForm.subcontractor_name}
                  onChange={e => setMeasurementForm({ ...measurementForm, subcontractor_name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  WORK / TRADE ITEM *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Formwork & Shuttering (Slab)"
                  value={measurementForm.trade_work_type}
                  onChange={e => setMeasurementForm({ ...measurementForm, trade_work_type: e.target.value })}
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

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  MEASUREMENT DATE *
                </label>
                <input
                  type="date"
                  value={measurementForm.measurement_date}
                  onChange={e => setMeasurementForm({ ...measurementForm, measurement_date: e.target.value })}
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

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                LOCATION / ZONE / STRUCTURAL ELEMENT *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Tower A - 5th Floor Slab & Beams"
                value={measurementForm.location_zone}
                onChange={e => setMeasurementForm({ ...measurementForm, location_zone: e.target.value })}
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

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px', marginTop: '6px' }}>
              2. FIELD DIMENSIONS (L × B × D) & CONTRACT RATE
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>NO. OF ITEMS</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1"
                  value={measurementForm.number_of_items}
                  onChange={e => setMeasurementForm({ ...measurementForm, number_of_items: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center', fontSize: '13px', fontWeight: 700 }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>LENGTH (L)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="m / ft"
                  value={measurementForm.length_val}
                  onChange={e => setMeasurementForm({ ...measurementForm, length_val: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center', fontSize: '13px', fontWeight: 700 }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>BREADTH (B)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="m / ft"
                  value={measurementForm.breadth_val}
                  onChange={e => setMeasurementForm({ ...measurementForm, breadth_val: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center', fontSize: '13px', fontWeight: 700 }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>DEPTH / H</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1.0"
                  value={measurementForm.depth_height_val}
                  onChange={e => setMeasurementForm({ ...measurementForm, depth_height_val: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center', fontSize: '13px', fontWeight: 700 }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  UNIT OF MEASUREMENT
                </label>
                <select
                  value={measurementForm.unit_of_measure}
                  onChange={e => setMeasurementForm({ ...measurementForm, unit_of_measure: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                >
                  <option value="sq.m">sq.m (Square Meters)</option>
                  <option value="cu.m">cu.m (Cubic Meters)</option>
                  <option value="sq.ft">sq.ft (Square Feet)</option>
                  <option value="rmt">rmt (Running Meters)</option>
                  <option value="MT">MT (Metric Tonnes)</option>
                  <option value="nos">nos (Units / Pieces)</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CONTRACT UNIT RATE (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 280"
                  value={measurementForm.unit_rate}
                  onChange={e => setMeasurementForm({ ...measurementForm, unit_rate: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1.5px solid #2563EB',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '13px',
                    fontWeight: 800,
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  RETENTION DEDUCTION (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={measurementForm.retention_pct}
                  onChange={e => setMeasurementForm({ ...measurementForm, retention_pct: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  TDS SEC 194C (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={measurementForm.tds_pct}
                  onChange={e => setMeasurementForm({ ...measurementForm, tds_pct: e.target.value })}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                QUALITY & FIELD OBSERVATIONS REMARKS
              </label>
              <textarea
                rows="2"
                placeholder="Details of physical verification, slump test or plumb checks..."
                value={measurementForm.remarks}
                onChange={e => setMeasurementForm({ ...measurementForm, remarks: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid #CBD5E1', fontSize: '12.5px', color: '#0F172A', resize: 'none' }}
              />
            </div>
          </div>

          {/* Right Column: Live Measurement Sheet & Financial Certificate (EQUAL HEIGHT) */}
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
                  Certified Subcontractor Work Slip
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#2563EB', background: 'rgba(255, 255, 255, 0.9)' }}>
                  MEASUREMENT BOOK
                </span>
              </div>

              {/* Big Net Payable Box */}
              <div style={{ padding: '18px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Net Payable Work Slip Amount</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{netPayable.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '4px' }}>
                  ● Net certified amount ready for running account disbursement
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Measured Quantity:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>
                    {calcQty.toFixed(3)} {measurementForm.unit_of_measure}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Agreed Contract Rate:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{rate.toLocaleString('en-IN')} / {measurementForm.unit_of_measure}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>Gross Work Done Value:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>₹{grossAmt.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#E11D48' }}>Less Retention ({retPct}% Held in Escrow):</span>
                  <span style={{ fontWeight: 700, color: '#E11D48' }}>- ₹{retAmt.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#E11D48' }}>Less TDS Sec 194C ({tdsPct}%):</span>
                  <span style={{ fontWeight: 700, color: '#E11D48' }}>- ₹{tdsAmt.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Subcontractor:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{measurementForm.subcontractor_name || '—'}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px' }}>
                  <span style={{ color: '#64748B' }}>Site Allocation:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{measSiteObj?.project_name || 'Project Site'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Field verification by Er. Rajesh Verma certified on site</span>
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
                <span>Submit & Certify Measurement Book Entry</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowMeasurementModal(false)}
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
  // VIEW MODAL: SETTLE SUBCONTRACTOR WORK SLIP (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showSettleModal && selectedMeasurementForSettle) {
    const netToPay = Number(selectedMeasurementForSettle.net_payable_amount);
    const retDeducted = Math.round(Number(selectedMeasurementForSettle.gross_amount) * (Number(selectedMeasurementForSettle.retention_pct) / 100));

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
              onClick={() => { setShowSettleModal(false); setSelectedMeasurementForSettle(null); }}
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
              <span>Back to Measurements</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Disburse & Settle Subcontractor Work Slip
              </h1>
              <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B' }}>
                {selectedMeasurementForSettle.mb_number} · {selectedMeasurementForSettle.ra_slip_number} — {selectedMeasurementForSettle.subcontractor_name}
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={() => { setShowSettleModal(false); setSelectedMeasurementForSettle(null); }}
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
        <form onSubmit={handleSettleMeasurement} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Settlement Details */}
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '18px', background: 'rgba(255, 255, 255, 0.85)' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. BANK DISBURSEMENT & LEDGER POSTING
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DISBURSEMENT MODE *
                </label>
                <select
                  value={settleForm.payment_mode}
                  onChange={e => setSettleForm({ ...settleForm, payment_mode: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                >
                  <option value="BANK_TRANSFER">Bank Transfer (RTGS / NEFT)</option>
                  <option value="CHEQUE">Corporate Account Cheque</option>
                  <option value="UPI">Corporate UPI Transfer</option>
                  <option value="CASH">Site Imprest Cash</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DISBURSEMENT DATE *
                </label>
                <input
                  type="date"
                  value={settleForm.payment_date}
                  onChange={e => setSettleForm({ ...settleForm, payment_date: e.target.value })}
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

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                BANK UTR / CHEQUE NUMBER / TRANSACTION REF
              </label>
              <input
                type="text"
                placeholder="e.g. UTR-HDFC2026112700812 or Cheque #492812"
                value={settleForm.reference_note}
                onChange={e => setSettleForm({ ...settleForm, reference_note: e.target.value })}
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

            <div style={{
              background: 'rgba(241, 245, 249, 0.75)',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '16px 18px',
              marginTop: 'auto'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16A34A', fontWeight: 700, fontSize: '12.5px' }}>
                <CheckCircle2 size={16} />
                <span>Automatic Double-Entry Synchronization</span>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '11.5px', color: '#64748B', lineHeight: 1.5 }}>
                Subcontractor work slip disbursement will immediately create a debit voucher in <b>Expenses</b> and transfer <b>5% Retention (₹{retDeducted.toLocaleString('en-IN')})</b> into Escrow with 12 months DLP maturity.
              </p>
            </div>
          </div>

          {/* Right Column: Voucher Card (EQUAL HEIGHT) */}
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
                  Settlement Summary
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#16A34A', background: 'rgba(255, 255, 255, 0.9)' }}>
                  FINAL PAYOUT
                </span>
              </div>

              <div style={{ padding: '18px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Total Net Disbursing Amount</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{netToPay.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '4px' }}>
                  ● Certified by Site Billing Engineer & PM
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>MB Slip:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{selectedMeasurementForSettle.mb_number}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>RA Slip No:</span>
                  <span style={{ fontWeight: 800, color: '#2563EB' }}>{selectedMeasurementForSettle.ra_slip_number}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Subcontractor:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedMeasurementForSettle.subcontractor_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Work Item:</span>
                  <span style={{ fontWeight: 600, color: '#475569' }}>{selectedMeasurementForSettle.trade_work_type}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>5% Retention Escrow:</span>
                  <span style={{ fontWeight: 700, color: '#D97706' }}>₹{retDeducted.toLocaleString('en-IN')} (Held)</span>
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
                <CheckCircle2 size={16} />
                <span>Disburse & Settle Work Slip</span>
              </button>

              <button 
                type="button" 
                onClick={() => { setShowSettleModal(false); setSelectedMeasurementForSettle(null); }}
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
  // VIEW MODAL 1: RECORD CLIENT PAYMENT AGAINST INVOICE (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showPaymentModal && selectedInvoiceForPay) {
    const pendingToPay = Math.max(0, Number(selectedInvoiceForPay.total_invoice_amount) - Number(selectedInvoiceForPay.paid_amount));
    const payingNow = parseFloat(paymentForm.payment_amount) || 0;
    const remainingAfterPayment = Math.max(0, pendingToPay - payingNow);

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        {/* Top Header Navigation */}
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
              onClick={() => { setShowPaymentModal(false); setSelectedInvoiceForPay(null); }}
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
              <span>Back to Billing</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record Client Bill Payment Settlement
              </h1>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
                Invoice: <b>{selectedInvoiceForPay.invoice_no}</b> • {selectedInvoiceForPay.client_name} ({selectedInvoiceForPay.project_name || 'Project Site'})
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => { setShowPaymentModal(false); setSelectedInvoiceForPay(null); }}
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
        <form onSubmit={handleRecordPayment} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: 'rgba(255, 255, 255, 0.85)'
          }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. BILLING RECEIPT PARTICULARS
            </div>

            {/* Quick 3-KPI Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              textAlign: 'center'
            }}>
              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Total Invoiced</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
                  ₹{Number(selectedInvoiceForPay.total_invoice_amount).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#F0FDF4', padding: '12px', borderRadius: '12px', border: '1px solid #BBF7D0' }}>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>Already Received</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#16A34A', marginTop: '2px' }}>
                  ₹{Number(selectedInvoiceForPay.paid_amount).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#FFF1F2', padding: '12px', borderRadius: '12px', border: '1px solid #FECDD3' }}>
                <div style={{ fontSize: '11px', color: '#E11D48', fontWeight: 600 }}>Balance Outstanding</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#E11D48', marginTop: '2px' }}>
                  ₹{pendingToPay.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Payment Received Input */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                <span>PAYMENT AMOUNT RECEIVED (₹ INR) *</span>
                <button 
                  type="button"
                  onClick={() => setPaymentForm({ ...paymentForm, payment_amount: String(pendingToPay) })}
                  style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Pay Full Outstanding (₹{pendingToPay.toLocaleString('en-IN')})
                </button>
              </label>
              <div 
                className="compound-input-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1.5px solid rgba(37, 99, 235, 0.4)',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '0 16px',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#2563EB',
                  background: 'rgba(241, 245, 249, 0.75)',
                  borderRight: '1px solid rgba(203, 213, 225, 0.85)',
                  height: '46px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  ₹
                </div>
                <input 
                  type="number"
                  required
                  max={pendingToPay}
                  placeholder={`e.g. ${pendingToPay}`}
                  value={paymentForm.payment_amount}
                  onChange={e => setPaymentForm({ ...paymentForm, payment_amount: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '10px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Mode & Date */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PAYMENT SETTLEMENT MODE
                </label>
                <select
                  value={paymentForm.payment_mode}
                  onChange={e => setPaymentForm({ ...paymentForm, payment_mode: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}
                >
                  <option value="BANK_TRANSFER">Bank Transfer (RTGS / NEFT)</option>
                  <option value="CHEQUE">Corporate Cheque</option>
                  <option value="UPI">UPI Corporate Payment</option>
                  <option value="CASH">Site Cash Settlement</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PAYMENT RECEIPT DATE
                </label>
                <input
                  type="date"
                  value={paymentForm.payment_date}
                  onChange={e => setPaymentForm({ ...paymentForm, payment_date: e.target.value })}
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

            {/* Reference */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                BANK UTR / CHEQUE NUMBER / TRANSACTION NOTE
              </label>
              <input
                type="text"
                placeholder="e.g. UTR-HDFC982189284 / RTGS Credit from Skyline Corp"
                value={paymentForm.reference_note}
                onChange={e => setPaymentForm({ ...paymentForm, reference_note: e.target.value })}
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

          {/* Right Column: Live Payment Impact Preview (Equal Height) */}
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
                  Live Receipt Impact Preview
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#16A34A', background: 'rgba(255, 255, 255, 0.9)' }}>
                  ● INFLOW RECEIPT
                </span>
              </div>

              <div style={{ padding: '16px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Settlement Amount Realized</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#16A34A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{payingNow.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#0F172A', fontWeight: 600, marginTop: '4px' }}>
                  Projected Outstanding Balance: <b>₹{remainingAfterPayment.toLocaleString('en-IN')}</b>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Invoice Reference:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedInvoiceForPay.invoice_no}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Client / Payee:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedInvoiceForPay.client_name}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Site Project:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedInvoiceForPay.project_name || 'Active Site'}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Payment Mode:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{paymentForm.payment_mode}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Automatic sync with accounts cashflow, project spent & customer receipts ledger</span>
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
                <span>Confirm & Post Payment to Ledger</span>
              </button>

              <button 
                type="button" 
                onClick={() => { setShowPaymentModal(false); setSelectedInvoiceForPay(null); }}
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
  // VIEW MODAL 2: RELEASE RETENTION / SECURITY ESCROW FUNDS (FULL-SCREEN 2-COLUMN VIEW)
  // =========================================================================
  if (showReleaseModal && selectedRetentionForRelease) {
    const remainingEscrow = Math.max(0, Number(selectedRetentionForRelease.amount_held) - Number(selectedRetentionForRelease.released_amount));
    const releasingNow = parseFloat(releaseForm.release_amount) || 0;
    const remainingAfterRelease = Math.max(0, remainingEscrow - releasingNow);

    return (
      <div className="module-view-container animate-fade-in" style={{ width: '100%' }}>
        {/* Top Header Navigation */}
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
              onClick={() => { setShowReleaseModal(false); setSelectedRetentionForRelease(null); }}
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
              <span>Back to Register</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Release Retention Money / Security Escrow
              </h1>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
                Code: <b>{selectedRetentionForRelease.deposit_code}</b> • {selectedRetentionForRelease.party_name} ({selectedRetentionForRelease.project_name || 'Project Site'})
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => { setShowReleaseModal(false); setSelectedRetentionForRelease(null); }}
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
        <form onSubmit={handleReleaseRetention} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: 'rgba(255, 255, 255, 0.85)'
          }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. DEFECT LIABILITY CLEARANCE & RELEASE DETAILS
            </div>

            {/* Quick 3-KPI Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              textAlign: 'center'
            }}>
              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Total Escrow Held</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
                  ₹{Number(selectedRetentionForRelease.amount_held).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#F0FDF4', padding: '12px', borderRadius: '12px', border: '1px solid #BBF7D0' }}>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>Already Released</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#16A34A', marginTop: '2px' }}>
                  ₹{Number(selectedRetentionForRelease.released_amount).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#FEF3C7', padding: '12px', borderRadius: '12px', border: '1px solid #FDE68A' }}>
                <div style={{ fontSize: '11px', color: '#D97706', fontWeight: 600 }}>Remaining Escrow</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#D97706', marginTop: '2px' }}>
                  ₹{remainingEscrow.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Release Amount Input */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                <span>ESCROW AMOUNT TO RELEASE (₹ INR) *</span>
                <button 
                  type="button"
                  onClick={() => setReleaseForm({ ...releaseForm, release_amount: String(remainingEscrow) })}
                  style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Release Full 100% (₹{remainingEscrow.toLocaleString('en-IN')})
                </button>
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.95)',
                border: '1.5px solid rgba(217, 119, 6, 0.4)',
                borderRadius: '12px',
                overflow: 'hidden'
              }}>
                <div style={{
                  padding: '0 16px',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#D97706',
                  background: 'rgba(241, 245, 249, 0.75)',
                  borderRight: '1px solid rgba(203, 213, 225, 0.85)',
                  height: '46px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  ₹
                </div>
                <input 
                  type="number"
                  required
                  max={remainingEscrow}
                  placeholder={`e.g. ${remainingEscrow}`}
                  value={releaseForm.release_amount}
                  onChange={e => setReleaseForm({ ...releaseForm, release_amount: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '10px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Mode & Date */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  SETTLEMENT / DISBURSEMENT MODE
                </label>
                <select
                  value={releaseForm.payment_mode}
                  onChange={e => setReleaseForm({ ...releaseForm, payment_mode: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}
                >
                  <option value="BANK_TRANSFER">Bank Transfer (RTGS / NEFT)</option>
                  <option value="CHEQUE">Corporate Cheque</option>
                  <option value="BG_RELEASE">Bank Guarantee Invocation/Release</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  ESCROW RELEASE DATE
                </label>
                <input
                  type="date"
                  value={releaseForm.release_date}
                  onChange={e => setReleaseForm({ ...releaseForm, release_date: e.target.value })}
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

            {/* Remarks */}
            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                DEFECT CLEARANCE & FINAL INSPECTION REMARKS
              </label>
              <textarea
                rows="2"
                placeholder="e.g. DLP 12-month inspection completed with zero structural snags. Quality engineer approved release."
                value={releaseForm.reference_note}
                onChange={e => setReleaseForm({ ...releaseForm, reference_note: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  resize: 'none'
                }}
              />
            </div>
          </div>

          {/* Right Column: Live Escrow Release Preview (Equal Height) */}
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
                  Live Escrow Settlement Certificate
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#D97706', background: 'rgba(255, 255, 255, 0.9)' }}>
                  DLP RELEASE
                </span>
              </div>

              <div style={{ padding: '16px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Funds Being Released Now</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#D97706', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{releasingNow.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#0F172A', fontWeight: 600, marginTop: '4px' }}>
                  Post-Release Active Escrow: <b>₹{remainingAfterRelease.toLocaleString('en-IN')}</b>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Escrow Code:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedRetentionForRelease.deposit_code}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Beneficiary Party:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedRetentionForRelease.party_name}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Classification:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{selectedRetentionForRelease.deposit_type.replace(/_/g, ' ')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>Settlement Mode:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>{releaseForm.payment_mode}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Automatic DLP ledger reconciliation & statutory compliance logging in MySQL</span>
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
                <span>Confirm & Release Escrow Funds</span>
              </button>

              <button 
                type="button" 
                onClick={() => { setShowReleaseModal(false); setSelectedRetentionForRelease(null); }}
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
  // VIEW MODAL: RECORD PETTY CASH VOUCHER / IMPREST FLOAT (FULL SCREEN)
  // =========================================================================
  if (showCashBookModal) {
    const curBalance = cashBookData.stats?.net_balance || 0;
    const formAmt = Number(cashBookForm.amount) || 0;
    const projectedBalance = cashBookForm.type === 'INFLOW' ? (curBalance + formAmt) : (curBalance - formAmt);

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
              onClick={() => setShowCashBookModal(false)}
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
              <span>Back to Register</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {cashBookForm.type === 'INFLOW' ? 'Replenish Site Imprest Float (Inflow)' : 'Record Site Petty Cash Voucher (Outflow)'}
              </h1>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
                Manage daily on-site cash disbursements, cash memo vouchers & imprest float replenishment
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setShowCashBookModal(false)}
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

        {/* 2-Column Equal Height Full Form */}
        <form onSubmit={handleCreateCashBookEntry} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: 'rgba(255, 255, 255, 0.85)'
          }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. VOUCHER TYPE & PROJECT SELECTION
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CONSTRUCTION SITE / PROJECT *
                </label>
                <FiveItemSelect
                  value={cashBookForm.project_id}
                  onChange={val => setCashBookForm({ ...cashBookForm, project_id: val })}
                  options={sitePL.map(p => ({
                    value: p.id,
                    label: `${p.project_name} (${p.location || 'Site'})`
                  }))}
                  placeholder="Select Construction Site"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  TRANSACTION TYPE *
                </label>
                <select
                  value={cashBookForm.type}
                  onChange={e => setCashBookForm({ 
                    ...cashBookForm, 
                    type: e.target.value,
                    category: e.target.value === 'INFLOW' ? 'Head Office Imprest Float' : 'Site Refreshments & Labour Water'
                  })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: cashBookForm.type === 'INFLOW' ? '#ECFDF5' : '#FFF1F2',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: cashBookForm.type === 'INFLOW' ? '#065F46' : '#9F1239'
                  }}
                >
                  <option value="OUTFLOW">Outflow (Petty Cash Expense)</option>
                  <option value="INFLOW">Inflow (Head Office Float Refill)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                <span>VOUCHER AMOUNT (₹ INR) *</span>
                <span style={{ color: cashBookForm.type === 'INFLOW' ? '#059669' : '#DC2626', fontWeight: 700 }}>
                  {cashBookForm.type === 'INFLOW' ? '+ Float Replenishment' : '- Cash Disbursement'}
                </span>
              </label>
              <div 
                className="compound-input-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1.5px solid rgba(15, 23, 42, 0.25)',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '0 16px',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#0F172A',
                  background: 'rgba(241, 245, 249, 0.75)',
                  borderRight: '1px solid rgba(203, 213, 225, 0.85)',
                  height: '46px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  ₹
                </div>
                <input
                  type="number"
                  required
                  placeholder="e.g. 2500"
                  value={cashBookForm.amount}
                  onChange={e => setCashBookForm({ ...cashBookForm, amount: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '10px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  EXPENSE CATEGORY *
                </label>
                {cashBookForm.type === 'INFLOW' ? (
                  <select
                    value={cashBookForm.category}
                    onChange={e => setCashBookForm({ ...cashBookForm, category: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A'
                    }}
                  >
                    <option value="Head Office Imprest Float">Head Office Imprest Float</option>
                    <option value="Director Cash Infusion">Director / Partner Cash Infusion</option>
                    <option value="Scrap Sale / Small Cash Receipt">Scrap Sale / Small Cash Receipt</option>
                  </select>
                ) : (
                  <select
                    value={cashBookForm.category}
                    onChange={e => setCashBookForm({ ...cashBookForm, category: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1px solid rgba(203, 213, 225, 0.8)',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#0F172A'
                    }}
                  >
                    <option value="Site Refreshments & Labour Water">Site Refreshments & Labour Water (Tea/Snacks)</option>
                    <option value="Hardware & Fasteners">Hardware & Fasteners (Nails, Binding Wire, Blades)</option>
                    <option value="Local Tempo Cartage">Local Cartage & Emergency Transport (Tempo/Auto)</option>
                    <option value="Medical & Safety Kit Refill">Medical & First-Aid Kit (Bandages, Dettol, Ointment)</option>
                    <option value="Small Fuel & Diesel Cans">Emergency Fuel / Generator Diesel Can (10-20L)</option>
                    <option value="Urgent Courier & Photostat">Blueprint Xerox, Photostat & Courier</option>
                    <option value="Site Cleaning & Sanitation">Site Office Cleaning & Sanitation Supplies</option>
                    <option value="Emergency Equipment Spares">Emergency Machine Spares / Clamp / Seal</option>
                    <option value="Miscellaneous Overhead">Miscellaneous Site Petty Overhead</option>
                  </select>
                )}
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  ENTRY DATE *
                </label>
                <input
                  type="date"
                  required
                  value={cashBookForm.entry_date}
                  onChange={e => setCashBookForm({ ...cashBookForm, entry_date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  RECIPIENT / PAYEE / SHOP NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder={cashBookForm.type === 'INFLOW' ? 'e.g. Central Accounts RTGS' : 'e.g. Sharma Tea Stall / Laxmi Hardware'}
                  value={cashBookForm.recipient_payer}
                  onChange={e => setCashBookForm({ ...cashBookForm, recipient_payer: e.target.value })}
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

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CASH MEMO / BILL NO
                </label>
                <input
                  type="text"
                  placeholder="e.g. CASH-MEMO-9102"
                  value={cashBookForm.bill_no}
                  onChange={e => setCashBookForm({ ...cashBookForm, bill_no: e.target.value })}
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  SUPERVISING INCHARGE / CUSTODIAN *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Er. Rajesh Verma"
                  value={cashBookForm.incharge_name}
                  onChange={e => setCashBookForm({ ...cashBookForm, incharge_name: e.target.value })}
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

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PAYMENT MODE
                </label>
                <select
                  value={cashBookForm.payment_mode}
                  onChange={e => setCashBookForm({ ...cashBookForm, payment_mode: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                >
                  <option value="CASH">Physical Cash</option>
                  <option value="UPI">UPI / QR Code Scan</option>
                  <option value="BANK_TRANSFER">Bank Transfer / IMPS</option>
                  <option value="CHEQUE">Site Cheque</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                PURPOSE / FIELD OBSERVATION NOTES
              </label>
              <textarea
                rows={2}
                placeholder="Specific reason for this site cash expense..."
                value={cashBookForm.notes}
                onChange={e => setCashBookForm({ ...cashBookForm, notes: e.target.value })}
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

          {/* Right Column: Live Imprest Calculation & Float Preview */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
            background: 'rgba(255, 255, 255, 0.85)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
                2. LIVE SITE IMPREST FLOAT CALCULATION
              </div>

              {/* Float Impact Card */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(248, 250, 252, 0.95), rgba(241, 245, 249, 0.9))',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid rgba(203, 213, 225, 0.7)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Current Cash in Hand:</span>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>₹{curBalance.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>This Voucher ({cashBookForm.type}):</span>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: cashBookForm.type === 'INFLOW' ? '#059669' : '#DC2626' }}>
                    {cashBookForm.type === 'INFLOW' ? `+ ₹${formAmt.toLocaleString('en-IN')}` : `- ₹${formAmt.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px dashed rgba(203, 213, 225, 0.9)',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>Projected Cash in Hand:</span>
                  <span style={{
                    fontSize: '20px',
                    fontWeight: 900,
                    color: projectedBalance < 5000 ? '#DC2626' : '#0F172A'
                  }}>
                    ₹{projectedBalance.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Status Alert */}
              <div style={{
                background: projectedBalance < 5000 ? 'rgba(254, 242, 242, 0.9)' : 'rgba(240, 253, 244, 0.9)',
                border: projectedBalance < 5000 ? '1px solid rgba(254, 202, 202, 0.9)' : '1px solid rgba(187, 247, 208, 0.9)',
                borderRadius: '12px',
                padding: '14px 16px',
                fontSize: '12px',
                color: projectedBalance < 5000 ? '#991B1B' : '#166534',
                lineHeight: 1.5
              }}>
                <strong>{projectedBalance < 5000 ? '⚠️ Low Imprest Float Warning' : '✅ Healthy Site Float Balance'}:</strong>
                <p style={{ margin: '4px 0 0 0' }}>
                  {projectedBalance < 5000 
                    ? 'Site cash-in-hand will drop below ₹5,000 threshold. Request a Head Office float replenishment soon.'
                    : 'Site cash balance is sufficient to cover ongoing daily emergency and miscellaneous expenses.'}
                </p>
              </div>

              {/* Statutory Compliance Checklist */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.7)',
                borderRadius: '12px',
                padding: '14px',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                fontSize: '11.5px',
                color: '#475569',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ fontWeight: 800, color: '#0F172A' }}>Site Audit & Imprest Float Policy:</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={14} color="#059669" />
                  <span>Physical cash memo / receipt copy preserved for weekly internal site audit.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={14} color="#059669" />
                  <span>Automatically synced with Site Overhead Expenses Ledger in MySQL.</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
              <button 
                type="submit" 
                className="btn-dubai-gold"
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: 800,
                  borderRadius: '12px',
                  background: '#0F172A',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <CheckCircle2 size={16} />
                <span>{cashBookForm.type === 'INFLOW' ? 'Record Float Replenishment' : 'Save Petty Cash Voucher'}</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowCashBookModal(false)}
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
  // VIEW MODAL 3: CREATE NEW RETENTION / SECURITY ESCROW RECORD (FULL SCREEN)
  // =========================================================================
  if (showRetentionModal) {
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
              onClick={() => setShowRetentionModal(false)}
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
              <span>Back to Register</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Register Retention Money / Security Escrow
              </h1>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
                Track Defect Liability Period (DLP) deductions, Earnest Money Deposits (EMD) and Bank Guarantees.
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setShowRetentionModal(false)}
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

        {/* 2-Column Equal Height Full Form */}
        <form onSubmit={handleCreateRetention} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Form Controls */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: 'rgba(255, 255, 255, 0.85)'
          }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. RETENTION DEPOSIT CLASSIFICATION
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  DEPOSIT TYPE *
                </label>
                <select
                  value={retentionForm.deposit_type}
                  onChange={e => setRetentionForm({ ...retentionForm, deposit_type: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}
                >
                  <option value="CLIENT_RETENTION">Client Retention (Deducted by Client)</option>
                  <option value="CONTRACTOR_RETENTION">Subcontractor Retention (Held by Us)</option>
                  <option value="EMD_SECURITY_DEPOSIT">Earnest Money Deposit (EMD / Tender)</option>
                  <option value="PERFORMANCE_BG">Performance Bank Guarantee (PBG)</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PARTY ROLE
                </label>
                <select
                  value={retentionForm.party_role}
                  onChange={e => setRetentionForm({ ...retentionForm, party_role: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}
                >
                  <option value="CLIENT_DEVELOPER">Client / Developer</option>
                  <option value="SUBCONTRACTOR">Subcontractor / Gang</option>
                  <option value="GOVT_AUTHORITY">Govt / Municipal Authority</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                CONSTRUCTION PROJECT
              </label>
              <FiveItemSelect
                value={retentionForm.project_id}
                onChange={val => handleRetentionProjectChange(val)}
                options={sitePL.map(s => ({
                  value: s.id,
                  label: s.project_name
                }))}
                placeholder="Select Construction Site"
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                PARTY NAME (CLIENT / VENDOR) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Skyline Infra Corp"
                value={retentionForm.party_name}
                onChange={e => setRetentionForm({ ...retentionForm, party_name: e.target.value })}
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

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px', marginTop: '6px' }}>
              2. FINANCIAL AMOUNT & DEFECT LIABILITY PERIOD (DLP)
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                <span>RETENTION / ESCROW AMOUNT (₹ INR) *</span>
                <span style={{ color: '#2563EB', fontWeight: 600 }}>Held in security</span>
              </label>
              <div 
                className="compound-input-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1.5px solid rgba(37, 99, 235, 0.4)',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '0 16px',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#2563EB',
                  background: 'rgba(241, 245, 249, 0.75)',
                  borderRight: '1px solid rgba(203, 213, 225, 0.85)',
                  height: '46px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  ₹
                </div>
                <input
                  type="number"
                  required
                  placeholder="500000"
                  value={retentionForm.amount_held}
                  onChange={e => setRetentionForm({ ...retentionForm, amount_held: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '10px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                  DEDUCTION DATE
                </label>
                <input
                  type="date"
                  value={retentionForm.deduction_date}
                  onChange={e => setRetentionForm({ ...retentionForm, deduction_date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                  DLP DURATION (MONTHS)
                </label>
                <input
                  type="number"
                  value={retentionForm.dlp_months}
                  onChange={e => {
                    const months = parseInt(e.target.value) || 12;
                    const d = new Date(retentionForm.deduction_date);
                    d.setMonth(d.getMonth() + months);
                    setRetentionForm({
                      ...retentionForm,
                      dlp_months: e.target.value,
                      release_due_date: d.toISOString().split('T')[0]
                    });
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                  RELEASE DUE DATE
                </label>
                <input
                  type="date"
                  value={retentionForm.release_due_date}
                  onChange={e => setRetentionForm({ ...retentionForm, release_due_date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  BANK / ESCROW INSTITUTION
                </label>
                <input
                  type="text"
                  placeholder="e.g. State Bank of India"
                  value={retentionForm.bank_name}
                  onChange={e => setRetentionForm({ ...retentionForm, bank_name: e.target.value })}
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

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  BG / FDR INSTRUMENT NO
                </label>
                <input
                  type="text"
                  placeholder="e.g. BG-SBI-2026-901"
                  value={retentionForm.bg_instrument_no}
                  onChange={e => setRetentionForm({ ...retentionForm, bg_instrument_no: e.target.value })}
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

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                CONTRACT CLAUSE & REMARKS
              </label>
              <textarea
                rows="2"
                placeholder="Reference contract clause for 5% DLP retention, defect notice period and release criteria..."
                value={retentionForm.remarks}
                onChange={e => setRetentionForm({ ...retentionForm, remarks: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  resize: 'none'
                }}
              />
            </div>
          </div>

          {/* Right Column: Live Retention Preview Card (Equal Height) */}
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
                  Live Security Deposit Certificate
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#D97706', background: 'rgba(255, 255, 255, 0.9)' }}>
                  HELD IN ESCROW
                </span>
              </div>

              <div style={{ padding: '16px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Total Value Held in Security Escrow</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{Number(retentionForm.amount_held || 0).toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600, marginTop: '4px' }}>
                  ● Maturing on {retentionForm.release_due_date || 'Due Date'} ({retentionForm.dlp_months} Months DLP)
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Classification:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{retentionForm.deposit_type.replace(/_/g, ' ')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Party Name:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{retentionForm.party_name || '—'}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Bank / Guarantee:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{retentionForm.bank_name || 'Standard Escrow'}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#64748B' }}>DLP Maturity:</span>
                  <span style={{ fontWeight: 800, color: '#16A34A' }}>{retentionForm.release_due_date}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>Automatic DLP defect monitoring & release calendar scheduled</span>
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
                <span>Register Escrow & Save to Register</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowRetentionModal(false)}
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
  // VIEW MODAL 4: CREATE CLIENT RA BILL (FULL-SCREEN 2-COLUMN)
  // =========================================================================
  if (showInvoiceModal) {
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
              onClick={() => setShowInvoiceModal(false)}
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
              <span>Back to Billing</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Generate Client RA Bill & Tax Invoice
              </h1>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
                Contractual Running Account billing with Retention, TDS (Sec 194C) and GST statutory compliance.
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => setShowInvoiceModal(false)}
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

        {/* 2-Column Equal Height Full Form */}
        <form onSubmit={handleCreateInvoice} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          {/* Left Column: Input Form Controls */}
          <div className="glass-card" style={{
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            background: 'rgba(255, 255, 255, 0.85)'
          }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px' }}>
              1. CONTRACT & CLIENT PARTICULARS
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  INVOICE / BILL TYPE
                </label>
                <select
                  value={invoiceForm.bill_type}
                  onChange={e => setInvoiceForm({ ...invoiceForm, bill_type: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#0F172A'
                  }}
                >
                  <option value="RA_BILL">Running Account Bill (RA Bill)</option>
                  <option value="TAX_INVOICE">Standard Commercial Tax Invoice</option>
                  <option value="MOBILIZATION_ADVANCE">Mobilization Advance Invoice</option>
                  <option value="FINAL_BILL">Contract Final Reconciliation Bill</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  RA SLIP / CODE
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RA-05"
                  value={invoiceForm.ra_bill_number}
                  onChange={e => setInvoiceForm({ ...invoiceForm, ra_bill_number: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                CONSTRUCTION PROJECT
              </label>
              <FiveItemSelect
                value={invoiceForm.project_id}
                onChange={val => handleInvoiceProjectChange(val)}
                options={sitePL.map(s => ({
                  value: s.id,
                  label: s.project_name
                }))}
                placeholder="Select Construction Site"
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                CLIENT / DEVELOPER ENTITY
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Skyline Infra Corp"
                value={invoiceForm.client_name}
                onChange={e => setInvoiceForm({ ...invoiceForm, client_name: e.target.value })}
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

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CLIENT GSTIN NO
                </label>
                <input
                  type="text"
                  placeholder="23AAACH7409R1ZZ"
                  value={invoiceForm.client_gstin}
                  onChange={e => setInvoiceForm({ ...invoiceForm, client_gstin: e.target.value })}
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

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  PAYMENT DUE DATE
                </label>
                <input
                  type="date"
                  value={invoiceForm.due_date}
                  onChange={e => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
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

            <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '8px', marginTop: '6px' }}>
              2. MEASUREMENT & STATUTORY DEDUCTIONS
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                <span>CERTIFIED GROSS WORK VALUE (₹ INR) *</span>
                <span style={{ color: '#2563EB', fontWeight: 600 }}>Measurement sheet verified</span>
              </label>
              <div 
                className="compound-input-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1.5px solid rgba(37, 99, 235, 0.4)',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}
              >
                <div style={{
                  padding: '0 16px',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#2563EB',
                  background: 'rgba(241, 245, 249, 0.75)',
                  borderRight: '1px solid rgba(203, 213, 225, 0.85)',
                  height: '46px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  ₹
                </div>
                <input
                  type="number"
                  required
                  placeholder="2500000"
                  value={invoiceForm.gross_work_done}
                  onChange={e => setInvoiceForm({ ...invoiceForm, gross_work_done: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '10px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                  RETENTION DEDUCTION (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={invoiceForm.retention_percent}
                  onChange={e => setInvoiceForm({ ...invoiceForm, retention_percent: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
                <span style={{ fontSize: '10px', color: '#64748B' }}>DLP Security</span>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                  TDS SEC 194C (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={invoiceForm.tds_percent}
                  onChange={e => setInvoiceForm({ ...invoiceForm, tds_percent: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                />
                <span style={{ fontSize: '10px', color: '#64748B' }}>Govt Tax Deduct</span>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11px', fontWeight: 700, color: '#475569' }}>
                  GST TAX RATE (%)
                </label>
                <select
                  value={invoiceForm.gst_rate}
                  onChange={e => setInvoiceForm({ ...invoiceForm, gst_rate: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 8px',
                    borderRadius: '12px',
                    border: '1px solid rgba(203, 213, 225, 0.8)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                >
                  <option value="18">18% (Works Contract)</option>
                  <option value="12">12% (Affordable Housing)</option>
                  <option value="5">5% (Composite Scheme)</option>
                  <option value="0">0% (Nil / Exempted)</option>
                </select>
                <span style={{ fontSize: '10px', color: '#64748B' }}>CGST 9% + SGST 9%</span>
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                <span>WORK SCOPE & MILESTONE DESCRIPTION</span>
                <span style={{ fontSize: '10.5px', color: '#2563EB', fontWeight: 600 }}>Saves to work_scope_summary in DB</span>
              </label>
              <textarea
                rows="2"
                name="work_scope_summary"
                placeholder="e.g. 5th Floor slab casting, shuttering, column reinforcement & plumbing sleeve placement..."
                value={invoiceForm.work_scope_summary || invoiceForm.description || ''}
                onChange={e => {
                  const val = e.target.value;
                  setInvoiceForm(prev => ({
                    ...prev,
                    work_scope_summary: val,
                    description: val
                  }));
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  resize: 'none'
                }}
              />
              <span style={{ fontSize: '10.5px', color: '#64748B', marginTop: '2px', display: 'block' }}>
                💡 Yaha jo description enter karenge wo seedhe database ke <strong>work_scope_summary</strong> me save hoga.
              </span>
            </div>
          </div>

          {/* Right Column: Live Tax Breakdown Card & Action Buttons (Equal Height) */}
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
                  Live Running Account Tax Breakup
                </span>
                <span className="glass-pill" style={{ padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, color: '#2563EB', background: 'rgba(255, 255, 255, 0.9)' }}>
                  {invoiceForm.bill_type}
                </span>
              </div>

              <div style={{ padding: '16px 20px', borderRadius: '18px', background: 'rgba(241, 245, 249, 0.8)', border: '1px solid rgba(203, 213, 225, 0.7)', marginBottom: '18px' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Total Payable by Client (Net of GST)</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{grandTotalVal.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '4px' }}>
                  ● Ready for client submission & GST portal filing
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#64748B' }}>Gross Certified Work:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{grossVal.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#E11D48' }}>Less Retention ({invoiceForm.retention_percent}%):</span>
                  <span style={{ fontWeight: 700, color: '#E11D48' }}>- ₹{retVal.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px dashed rgba(203, 213, 225, 0.8)' }}>
                  <span style={{ color: '#E11D48' }}>Less TDS Sec 194C ({invoiceForm.tds_percent}%):</span>
                  <span style={{ fontWeight: 700, color: '#E11D48' }}>- ₹{tdsVal.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>Net Taxable Billing Value:</span>
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>₹{netTaxableVal.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px' }}>
                  <span style={{ color: '#2563EB' }}>Add CGST ({(gstRateVal / 2).toFixed(1)}%):</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>+ ₹{cgstVal.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px', borderBottom: '1px solid rgba(203, 213, 225, 0.9)' }}>
                  <span style={{ color: '#2563EB' }}>Add SGST ({(gstRateVal / 2).toFixed(1)}%):</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>+ ₹{sgstVal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={16} />
                <span>GST Tax Invoice compliance will automatically update Accounts P&L</span>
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
                <span>Issue & Book RA Bill to Accounts</span>
              </button>

              <button 
                type="button" 
                onClick={() => setShowInvoiceModal(false)}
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
  // VIEW MODAL 5: RECORD GENERAL EXPENSE (FULL VIEW)
  // =========================================================================
  if (showModal) {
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
              <span>Back to Ledger</span>
            </button>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                Record Direct Expense / Payment Entry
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

        <form onSubmit={handleSubmitTransaction} style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
          gap: '24px', 
          alignItems: 'stretch',
          marginTop: '16px'
        }}>
          <div className="glass-card" style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '10px' }}>
                1. SELECT TRANSACTION CATEGORY
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                {categories.map(cat => {
                  const Icon = cat.icon;
                  const isSelected = formData.category === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat.id })}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '14px',
                        border: isSelected ? '1.5px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.8)',
                        background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                        color: isSelected ? '#0F172A' : '#64748B',
                        boxShadow: isSelected ? '0 6px 18px rgba(37, 99, 235, 0.15)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '11.5px',
                        fontWeight: isSelected ? 800 : 600,
                        textAlign: 'left',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: isSelected ? cat.color : 'rgba(15, 23, 42, 0.06)',
                        color: isSelected ? '#ffffff' : cat.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <Icon size={12} />
                      </div>
                      <span style={{ lineHeight: 1.2 }}>{cat.label.split('(')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  CONSTRUCTION SITE
                </label>
                <FiveItemSelect 
                  value={formData.project_id} 
                  onChange={val => setFormData({ ...formData, project_id: val })}
                  options={sitePL.map(s => ({
                    value: s.id,
                    label: `${s.project_name} (${s.location || 'Site'})`
                  }))}
                  placeholder="Select Construction Site"
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  TRANSACTION DATE
                </label>
                <input 
                  type="date"
                  value={formData.expense_date}
                  onChange={e => setFormData({ ...formData, expense_date: e.target.value })}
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
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                <span>AMOUNT (₹ INR)</span>
                <span style={{ color: '#2563EB', fontWeight: 600 }}>Enter numeric value</span>
              </label>
              <div 
                className="compound-input-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid rgba(203, 213, 225, 0.85)',
                  borderRadius: '12px',
                  overflow: 'hidden'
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
                  placeholder="250000"
                  value={formData.amount} 
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    padding: '12px 14px',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0F172A',
                    outline: 'none',
                    minWidth: 0
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 600 }}>Quick:</span>
                {[50000, 100000, 250000, 500000, 1000000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFormData({ ...formData, amount: String(val) })}
                    style={{
                      padding: '2px 8px',
                      borderRadius: '6px',
                      border: '1px solid rgba(203, 213, 225, 0.7)',
                      background: 'rgba(255, 255, 255, 0.7)',
                      fontSize: '10.5px',
                      fontWeight: 600,
                      color: '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    ₹{(val / 100000 >= 1) ? `${val / 100000}L` : `${val / 1000}k`}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '14px' }}>
              <div className="form-group">
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  VENDOR / PAYEE / CLIENT NAME
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="UltraTech Cements or Skyline Client"
                  value={formData.vendor_payee} 
                  onChange={e => setFormData({ ...formData, vendor_payee: e.target.value })}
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
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                  INVOICE / VOUCHER NO
                </label>
                <input 
                  type="text" 
                  readOnly
                  placeholder="Auto-generating..."
                  value={formData.invoice_no} 
                  onChange={e => setFormData({ ...formData, invoice_no: e.target.value })}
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

            <div>
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>
                PAYMENT MODE
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'BANK_TRANSFER', label: 'Bank Transfer (NEFT/RTGS)' },
                  { id: 'UPI', label: 'UPI' },
                  { id: 'CHEQUE', label: 'Cheque' },
                  { id: 'CASH', label: 'Cash' },
                ].map(mode => {
                  const isModeActive = formData.payment_mode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, payment_mode: mode.id })}
                      style={{
                        padding: '7px 14px',
                        borderRadius: '9999px',
                        border: isModeActive ? '1px solid #2563EB' : '1px solid rgba(255, 255, 255, 0.8)',
                        background: isModeActive ? '#2563EB' : 'rgba(255, 255, 255, 0.6)',
                        color: isModeActive ? '#ffffff' : '#475569',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569' }}>
                PURPOSE / REMARKS / WORK DETAILS
              </label>
              <textarea 
                rows="2"
                placeholder="Specific slab casting, steel invoice, milestone installment or weekly wage payout..."
                value={formData.description} 
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  background: 'rgba(255, 255, 255, 0.85)',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  outline: 'none',
                  resize: 'none'
                }}
              />
            </div>
          </div>

          <div className="glass-card" style={{ 
            padding: '26px 28px', 
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.55))',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Live Voucher Preview
                </span>
                <span className="glass-pill" style={{ 
                  padding: '3px 10px', 
                  fontSize: '10.5px', 
                  fontWeight: 800,
                  color: selectedCategoryObj.color,
                  background: 'rgba(255, 255, 255, 0.9)'
                }}>
                  {selectedCategoryObj.isIncome ? '● INFLOW' : '● OUTFLOW'}
                </span>
              </div>

              <div style={{ marginTop: '12px' }}>
                <span style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 600 }}>Total Voucher Value</span>
                <div style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', marginTop: '2px' }}>
                  ₹{formData.amount ? Number(formData.amount).toLocaleString('en-IN') : '0.00'}
                </div>
              </div>

              <div style={{ 
                padding: '14px', 
                borderRadius: '16px', 
                background: 'rgba(255, 255, 255, 0.65)', 
                border: '1px solid rgba(255, 255, 255, 0.8)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginTop: '16px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Site Location:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedSiteObj?.project_name || 'Selected Site'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Party / Vendor:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.vendor_payee || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Invoice / Ref:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.invoice_no || 'AUTO-VOUCHER'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Payment Mode:</span>
                  <span style={{ fontWeight: 700, color: '#2563EB' }}>{formData.payment_mode}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ color: '#64748B' }}>Entry Date:</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{formData.expense_date}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#10B981', fontWeight: 600, marginTop: '16px' }}>
                <ShieldCheck size={14} />
                <span>Encrypted ledger audit trail will be logged upon confirmation</span>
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
                <span>Save & Confirm Transaction</span>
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
  // MAIN VIEW: 3 SUB-TABS (RA Invoices | Retention Register | Site P&L)
  // =========================================================================
  const filteredInvoices = invoiceFilterStatus === 'ALL'
    ? invoicesList
    : invoicesList.filter(inv => inv.payment_status === invoiceFilterStatus);

  const filteredRetention = retentionList.filter(r => {
    const matchType = retentionFilterType === 'ALL' || r.deposit_type === retentionFilterType;
    const matchStatus = retentionFilterStatus === 'ALL' || r.status === retentionFilterStatus;
    return matchType && matchStatus;
  });

  const filteredTransactions = filterCategory === 'ALL'
    ? transactions
    : transactions.filter(t => t.category === filterCategory);

  return (
    <div className="module-view-container animate-fade-in">
      {/* Action Header */}
      <div className="module-header-row">
        <div>
          <h2 className="module-title">Accounts, Invoicing <span className="amp">&</span> Retention Escrow</h2>
          <p className="module-subtitle">Running Account (RA) bills, GST invoices, Defect Liability Period (DLP) retention <span className="amp">&</span> security deposits</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {activeSubTab === 'petty_cash' ? (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                className="btn-dubai-gold" 
                onClick={() => {
                  setCashBookForm(prev => ({ ...prev, type: 'OUTFLOW', category: 'Site Refreshments & Labour Water' }));
                  setShowCashBookModal(true);
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={16} />
                <span>Record Petty Cash Voucher</span>
              </button>
              <button 
                className="glass-pill" 
                onClick={() => {
                  setCashBookForm(prev => ({ ...prev, type: 'INFLOW', category: 'Head Office Imprest Float' }));
                  setShowCashBookModal(true);
                }}
                style={{
                  padding: '10px 18px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#0F172A',
                  background: 'rgba(255, 255, 255, 0.85)',
                  border: '1px solid rgba(255, 255, 255, 0.9)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Banknotes size={16} />
                <span>Replenish Imprest Float</span>
              </button>
            </div>
          ) : activeSubTab === 'subcontractor_mb' ? (
            <button 
              className="btn-dubai-gold" 
              onClick={() => setShowMeasurementModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={16} />
              <span>Record Measurement (MB Entry)</span>
            </button>
          ) : activeSubTab === 'retention' ? (
            <button 
              className="btn-dubai-gold" 
              onClick={() => setShowRetentionModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <LockClosed size={16} />
              <span>Register Retention Escrow</span>
            </button>
          ) : (
            <button 
              className="btn-dubai-gold" 
              onClick={() => setShowInvoiceModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <DocumentCheck size={16} />
              <span>Generate Client RA Bill</span>
            </button>
          )}

          <button 
            className="glass-pill" 
            onClick={handleOpenTransactionModal}
            style={{
              padding: '10px 18px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#0F172A',
              background: 'rgba(255, 255, 255, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Plus size={16} />
            <span>Record Direct Expense</span>
          </button>
        </div>
      </div>

      {/* ======================================================= */}
      {/* 2. 4 FINANCIAL KPI CARDS GRID (PLACED DIRECTLY UNDER HEADER) */}
      {/* ======================================================= */}
      {activeSubTab === 'invoices' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
  <div className="financial-kpi-grid">
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Total RA Invoiced</span>
                  <span className="fin-icon-pill icon-gold"><RupeeIcon size={18} color="#D97706" /></span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#0F172A" />
                  <span>{((invoiceStats.total_billed || 0) / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Total billed across {invoiceStats.total_invoices || 0} RA certificates</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Collected Payments</span>
                  <span className="fin-icon-pill icon-green"><ArrowUpRight size={18} /></span>
                </div>
                <div className="fin-val text-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#16A34A" />
                  <span>{((invoiceStats.total_collected || 0) / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Realized in contractor bank account</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Outstanding Receivables</span>
                  <span className="fin-icon-pill icon-rose"><Clock size={18} /></span>
                </div>
                <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#E11D48" />
                  <span>{((invoiceStats.total_pending || 0) / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Due from developers / govt departments</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Retention Money Held</span>
                  <span className="fin-icon-pill icon-amber"><ShieldCheck size={18} /></span>
                </div>
                <div className="fin-val text-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#D97706" />
                  <span>{((invoiceStats.total_retention_held || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">DLP security deposit under Group B P3</div>
              </div>
            </div>
  

        </div>
      )}

      {activeSubTab === 'subcontractor_mb' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
  {/* 4 Financial Stat Cards for Subcontractor Measurements */}
            <div className="financial-kpi-grid">
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Total MB Measurement Slips</span>
                  <span className="fin-icon-pill icon-gold"><ClipboardDocumentList size={18} color="#D97706" /></span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <span>{measurementsData.stats?.total_sheets || 0} Slips</span>
                </div>
                <div className="fin-sub">Field verified measurement books recorded</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Gross Measured Value</span>
                  <span className="fin-icon-pill icon-green"><IndianRupee size={18} /></span>
                </div>
                <div className="fin-val text-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#16A34A" />
                  <span>{((measurementsData.stats?.total_gross_measured || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Pre-deduction certified physical work value</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Pending Subcontractor Payouts</span>
                  <span className="fin-icon-pill icon-rose"><Clock size={18} /></span>
                </div>
                <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#E11D48" />
                  <span>{((measurementsData.stats?.pending_clearance || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Certified work slips awaiting bank disbursement</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Settled & Expensed Payouts</span>
                  <span className="fin-icon-pill icon-amber"><CheckCircle2 size={18} /></span>
                </div>
                <div className="fin-val text-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#D97706" />
                  <span>{((measurementsData.stats?.total_settled || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Posted into Accounts Expense ledger</div>
              </div>
            </div>
        </div>
      )}

      {activeSubTab === 'retention' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
  {/* 4 Financial Stat Cards for Retention Register */}
            <div className="financial-kpi-grid">
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Total Escrow & Security Held</span>
                  <span className="fin-icon-pill icon-gold"><LockClosed size={18} color="#D97706" /></span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#0F172A" />
                  <span>{((retentionStats.total_amount_held || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Across {retentionStats.total_records || 0} contracts & BG instruments</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Active Pending In Escrow</span>
                  <span className="fin-icon-pill icon-amber"><Clock size={18} /></span>
                </div>
                <div className="fin-val text-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#D97706" />
                  <span>{((retentionStats.total_active_escrow || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Locked until Defect Liability maturity</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Client Retention Due to Us</span>
                  <span className="fin-icon-pill icon-rose"><Receipt size={18} /></span>
                </div>
                <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#E11D48" />
                  <span>{((retentionStats.client_retention_pending || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Receivable upon issuance of completion certificate</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Released Funds (Completed DLP)</span>
                  <span className="fin-icon-pill icon-green"><CheckCircle2 size={18} /></span>
                </div>
                <div className="fin-val text-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#16A34A" />
                  <span>{((retentionStats.total_amount_released || 0) / 100000).toFixed(2)} L</span>
                </div>
                <div className="fin-sub">Successfully returned or recovered</div>
              </div>
            </div>
  

        </div>
      )}

      {activeSubTab === 'petty_cash' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
  {/* KPI Summary Cards */}
            <div className="financial-kpi-grid">
              {/* Card 1: Cash in Hand / Float Balance */}
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Site Cash-in-Hand (Imprest Float)</span>
                  <span className="fin-icon-pill icon-gold">
                    <Banknotes size={18} color="#D97706" />
                  </span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#0F172A" />
                  <span>{(cashBookData.stats?.net_balance || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="fin-sub">
                  {(cashBookData.stats?.net_balance || 0) < 5000 ? (
                    <span style={{ color: '#DC2626', fontWeight: 700 }}>⚠️ Low Imprest Float - Request Refill</span>
                  ) : (
                    <span style={{ color: '#059669', fontWeight: 700 }}>✅ Healthy Working Float on Site</span>
                  )}
                </div>
              </div>
  
              {/* Card 2: Total Float Inflow */}
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">HO Imprest Sanctions Received</span>
                  <span className="fin-icon-pill" style={{ background: 'rgba(5, 150, 105, 0.12)', color: '#059669' }}>
                    <TrendingUp size={18} color="#059669" />
                  </span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#059669' }}>
                  <RupeeIcon size={20} color="#059669" />
                  <span>{(cashBookData.stats?.total_inflow || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="fin-sub">Central accounts bank replenishments</div>
              </div>
  
              {/* Card 3: Total Outflow */}
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Total Site Vouchers Disbursed</span>
                  <span className="fin-icon-pill" style={{ background: 'rgba(220, 38, 38, 0.12)', color: '#DC2626' }}>
                    <TrendingDown size={18} color="#DC2626" />
                  </span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#991B1B' }}>
                  <RupeeIcon size={20} color="#991B1B" />
                  <span>{(cashBookData.stats?.total_outflow || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="fin-sub">{cashBookData.stats?.voucher_count || 0} field vouchers settled</div>
              </div>
  
              {/* Card 4: Today's Spend */}
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Today's Site Cash Expenses</span>
                  <span className="fin-icon-pill icon-blue">
                    <Receipt size={18} color="#2563EB" />
                  </span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#2563EB' }}>
                  <RupeeIcon size={20} color="#2563EB" />
                  <span>{(cashBookData.stats?.today_spend || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="fin-sub">Site refreshments & local hardware</div>
              </div>
            </div>
        </div>
      )}

      {activeSubTab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
  <div className="financial-kpi-grid">
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Total Contract Value</span>
                  <span className="fin-icon-pill icon-gold"><RupeeIcon size={18} color="#D97706" /></span>
                </div>
                <div className="fin-val" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#0F172A" />
                  <span>{(summary.totalContractValue / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Cumulative portfolio commitment</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Customer Receipts Received</span>
                  <span className="fin-icon-pill icon-green"><ArrowUpRight size={18} /></span>
                </div>
                <div className="fin-val text-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#16A34A" />
                  <span>{(summary.totalCustomerReceived / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Milestone payments collected</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Pending Client Receivables</span>
                  <span className="fin-icon-pill icon-rose"><Clock size={18} /></span>
                </div>
                <div className="fin-val text-rose" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#E11D48" />
                  <span>{(summary.pendingCustomerPayments / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Balance payment pending from buyers</div>
              </div>
  
              <div className="dubai-card fin-stat-card">
                <div className="fin-card-top">
                  <span className="fin-label">Total Site Expenses Incurred</span>
                  <span className="fin-icon-pill icon-amber"><Receipt size={18} /></span>
                </div>
                <div className="fin-val text-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <RupeeIcon size={20} color="#D97706" />
                  <span>{(summary.totalActualExpenses / 10000000).toFixed(2)} Cr</span>
                </div>
                <div className="fin-sub">Material, Labour & Contractor payouts</div>
              </div>
            </div>
  

        </div>
      )}

      {/* ======================================================= */}
      {/* 3. MODERN 5-WAY SUB-TAB SWITCHER (PLACED BELOW KPI CARDS) */}
      {/* ======================================================= */}
{/* Modern 5-Way Sub-Tab Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px', marginBottom: '20px', borderBottom: '1px solid rgba(226, 232, 240, 0.7)', paddingBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setActiveSubTab('invoices')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'invoices' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'invoices' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'invoices' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'invoices' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <DocumentCheck size={16} />
          <span>Client Invoicing & RA Bills</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'invoices' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'invoices' ? '#ffffff' : '#0F172A'
          }}>
            {invoicesList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('subcontractor_mb')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'subcontractor_mb' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'subcontractor_mb' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'subcontractor_mb' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'subcontractor_mb' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <ClipboardDocumentList size={16} />
          <span>Subcontractor MB & RA Slips</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'subcontractor_mb' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'subcontractor_mb' ? '#ffffff' : '#0F172A'
          }}>
            {measurementsData.measurements?.length || 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('retention')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'retention' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'retention' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'retention' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'retention' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <LockClosed size={16} />
          <span>Retention & Security Escrow</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'retention' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'retention' ? '#ffffff' : '#0F172A'
          }}>
            {retentionList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('petty_cash')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'petty_cash' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'petty_cash' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'petty_cash' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'petty_cash' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Banknotes size={16} />
          <span>Petty Cash Imprest Register</span>
          <span style={{
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '10.5px',
            background: activeSubTab === 'petty_cash' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.08)',
            color: activeSubTab === 'petty_cash' ? '#ffffff' : '#0F172A'
          }}>
            {cashBookData.entries?.length || 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('ledger')}
          style={{
            padding: '10px 20px',
            borderRadius: '9999px',
            border: activeSubTab === 'ledger' ? '1px solid #0F172A' : '1px solid rgba(255, 255, 255, 0.8)',
            background: activeSubTab === 'ledger' ? '#0F172A' : 'rgba(255, 255, 255, 0.65)',
            color: activeSubTab === 'ledger' ? '#ffffff' : '#475569',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeSubTab === 'ledger' ? '0 4px 14px rgba(15, 23, 42, 0.2)' : 'none',
            transition: 'all 0.15s ease'
          }}
        >
          <Receipt size={16} />
          <span>Site P&L & Transaction Ledger</span>
        </button>
      </div>

      {/* ======================================================= */}
      {/* SUB-TAB 1: CLIENT RA INVOICING & TAX BILLING ENGINE     */}
      {/* ======================================================= */}
      {activeSubTab === 'invoices' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="category-breakdown-row" style={{ marginTop: '0px', marginBottom: '4px' }}>
            <div className="breakdown-pill">
              <span className="pill-dot dot-cyan"></span>
              <span>GST Liability (18%): <b>₹{((invoiceStats.total_gst_liability || 0) / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-purple"></span>
              <span>TDS Deducted (Sec 194C): <b>₹{((invoiceStats.total_tds_deducted || 0) / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-green"></span>
              <span>Active Contracts: <b>{sitePL.length} Sites Invoiced</b></span>
            </div>
          </div>
          <div className="dubai-card clear-table-card">
            <div className="table-header-bar">
              <div className="table-title-group">
                <DocumentCheck size={18} className="gold-text" />
                <h3>Client Running Account (RA) Billing & Tax Invoices Register</h3>
              </div>

              <div className="table-actions-right">
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['ALL', 'UNPAID', 'PARTIALLY_PAID', 'PAID'].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInvoiceFilterStatus(st)}
                      style={{
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 700,
                        border: invoiceFilterStatus === st ? '1px solid #0F172A' : '1px solid rgba(203, 213, 225, 0.7)',
                        background: invoiceFilterStatus === st ? '#0F172A' : 'rgba(255, 255, 255, 0.6)',
                        color: invoiceFilterStatus === st ? '#ffffff' : '#64748B',
                        cursor: 'pointer'
                      }}
                    >
                      {st === 'ALL' ? 'All Invoices' : st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Invoice / RA Bill</th>
                    <th>Site & Client</th>
                    <th>Gross Work</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Retention / TDS</th>
                    <th>Taxable + GST</th>
                    <th>Total Invoiced</th>
                    <th>Paid / Balance</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                        No invoices match current filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map(inv => {
                      const gross = Number(inv.gross_work_done);
                      const ret = Number(inv.retention_amount);
                      const tds = Number(inv.tds_amount);
                      const totalAmt = Number(inv.total_invoice_amount);
                      const paid = Number(inv.paid_amount);
                      const balance = Math.max(0, totalAmt - paid);

                      return (
                        <tr key={inv.id}>
                          <td>
                            <div className="table-cell-title" style={{ fontWeight: 800 }}>{inv.invoice_no}</div>
                            <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#2563EB', background: 'rgba(37, 99, 235, 0.1)', padding: '1px 6px', borderRadius: '4px' }}>
                                {inv.ra_bill_number || inv.bill_type}
                              </span>
                              <span className="table-cell-sub">{new Date(inv.invoice_date).toLocaleDateString('en-IN')}</span>
                            </div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>{inv.client_name}</div>
                            <div className="table-cell-sub">{inv.project_name || 'Project Site'}</div>
                            {inv.work_scope_summary ? (
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px', fontSize: '11px', color: '#475569', marginTop: '3px', padding: '0', maxWidth: '280px', lineHeight: 1.35 }} title={inv.work_scope_summary}>
                                <span style={{ flexShrink: 0 }}>📋</span>
                                <span>{inv.work_scope_summary}</span>
                              </div>
                            ) : null}
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: '#334155' }}>
                              ₹{gross.toLocaleString('en-IN')}
                            </div>
                          </td>

                          <td>
                            <div style={{ fontSize: '11px', color: '#E11D48', fontWeight: 600 }}>
                              - Ret: ₹{ret.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>
                              - TDS: ₹{tds.toLocaleString('en-IN')}
                            </div>
                          </td>

                          <td>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A' }}>
                              ₹{Number(inv.net_taxable_amount).toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#2563EB', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              + GST: ₹{(Number(inv.cgst_amount || 0) + Number(inv.sgst_amount || 0) + Number(inv.igst_amount || 0)).toLocaleString('en-IN')}
                            </div>
                          </td>

                          <td>
                            <span style={{ fontWeight: 800, fontSize: '14px', color: '#0F172A' }}>
                              ₹{totalAmt.toLocaleString('en-IN')}
                            </span>
                          </td>

                          <td>
                            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#16A34A' }}>
                              ₹{paid.toLocaleString('en-IN')}
                            </div>
                            {balance > 0 ? (
                              <div style={{ fontSize: '11px', color: '#E11D48', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                Due: ₹{balance.toLocaleString('en-IN')}
                              </div>
                            ) : (
                              <div style={{ fontSize: '10.5px', color: '#16A34A', fontWeight: 700 }}>
                                Settled
                              </div>
                            )}
                          </td>

                          <td>
                            <span
                              className={`status-tag ${
                                inv.payment_status === 'PAID' ? 'tag-green' :
                                inv.payment_status === 'PARTIALLY_PAID' ? 'tag-amber' : 'tag-rose'
                              }`}
                              style={{ whiteSpace: 'nowrap' }}
                            >
                              <span className="status-dot"></span>
                              {inv.payment_status.replace('_', ' ')}
                            </span>
                          </td>

                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {inv.payment_status !== 'PAID' && (
                                <button
                                  type="button"
                                  onClick={() => { setSelectedInvoiceForPay(inv); setShowPaymentModal(true); }}
                                  style={{
                                    padding: '5px 10px',
                                    borderRadius: '8px',
                                    border: '1px solid #16A34A',
                                    background: '#DCFCE7',
                                    color: '#15803D',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}
                                  title="Record Payment Received"
                                >
                                  <Banknotes size={13} />
                                  <span>Pay</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={(e) => handleDeleteInvoice(inv, e)}
                                style={{
                                  padding: '6px 9px',
                                  borderRadius: '8px',
                                  border: '1px solid #FECACA',
                                  background: '#FEF2F2',
                                  color: '#DC2626',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  boxShadow: '0 1px 3px rgba(220, 38, 38, 0.08)',
                                  transition: 'all 0.15s ease'
                                }}
                                title="Delete Invoice"
                              >
                                <Trash2 size={13} color="#DC2626" />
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

      {/* ======================================================= */}
      {/* SUB-TAB: SUBCONTRACTOR MEASUREMENT BOOK & RA WORK SLIPS */}
      {/* ======================================================= */}
      {activeSubTab === 'subcontractor_mb' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Subcontractor Measurement Book Table Card */}
          <div className="dubai-card clear-table-card">
            <div className="table-header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', width: '100%', marginBottom: '16px' }}>
              <div className="table-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ClipboardDocumentList size={20} className="gold-text" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                    Subcontractor Measurement Book (MB) & Running Account Slips
                  </h3>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>
                    Dimension measurements (L × B × D), item rates, 5% retention escrow hold & 1-click accounting settlement
                  </span>
                </div>
              </div>

              <div className="table-actions-right" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {['ALL', 'CERTIFIED', 'PASSED_FOR_PAYMENT', 'SETTLED'].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMeasurementFilterStatus(st)}
                      style={{
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        fontSize: '11px',
                        fontWeight: 700,
                        border: measurementFilterStatus === st ? '1px solid #0F172A' : '1px solid rgba(203, 213, 225, 0.7)',
                        background: measurementFilterStatus === st ? '#0F172A' : 'rgba(255, 255, 255, 0.6)',
                        color: measurementFilterStatus === st ? '#ffffff' : '#64748B',
                        cursor: 'pointer'
                      }}
                    >
                      {st === 'ALL' ? 'All Slips' : st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>MB Code & RA Slip</th>
                    <th>Subcontractor & Trade</th>
                    <th>Site & Work Zone</th>
                    <th>Dimensions & Measured Qty</th>
                    <th>Agreed Rate & Gross</th>
                    <th>Deductions (Ret / TDS)</th>
                    <th>Net Certified Payable</th>
                    <th>Status & Engineer</th>
                    <th style={{ textAlign: 'center' }}>Settlement Action</th>
                  </tr>
                </thead>
                <tbody>
                  {((measurementsData.measurements || []).filter(m => measurementFilterStatus === 'ALL' || m.billing_status === measurementFilterStatus)).length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                        No subcontractor measurement sheets found for current filter. Click "+ Record Measurement (MB Entry)" above.
                      </td>
                    </tr>
                  ) : (
                    (measurementsData.measurements || [])
                      .filter(m => measurementFilterStatus === 'ALL' || m.billing_status === measurementFilterStatus)
                      .map(m => {
                        const isSettled = m.billing_status === 'SETTLED';
                        const gross = Number(m.gross_amount);
                        const ret = Math.round(gross * (Number(m.retention_pct) / 100));
                        const tds = Math.round(gross * (Number(m.tds_pct) / 100));
                        const net = Number(m.net_payable_amount);
                        const qty = Number(m.measured_quantity);

                        return (
                          <tr key={m.id}>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px', whiteSpace: 'nowrap' }}>{m.mb_number}</div>
                              <div style={{ display: 'flex', gap: '6px', marginTop: '3px', alignItems: 'center', whiteSpace: 'nowrap' }}>
                                <span className="glass-pill" style={{ padding: '1px 6px', fontSize: '10px', fontWeight: 800, color: '#2563EB', whiteSpace: 'nowrap' }}>
                                  {m.ra_slip_number || 'RA-SLIP'}
                                </span>
                                <span style={{ fontSize: '10.5px', color: '#64748B', whiteSpace: 'nowrap' }}>{m.measurement_date}</span>
                              </div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>{m.subcontractor_name}</div>
                              <div style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }}>{m.trade_work_type}</div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '12px' }}>{m.project_name || `Site #${m.project_id}`}</div>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>{m.location_zone}</div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                                {qty.toFixed(2)} {m.unit_of_measure}
                              </div>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                                {Number(m.length_val) > 0 ? `${m.length_val}m × ${m.breadth_val}m × ${m.depth_height_val}m` : 'Direct Measurement'}
                              </div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '13px' }}>
                                ₹{gross.toLocaleString('en-IN')}
                              </div>
                              <div style={{ fontSize: '10.5px', color: '#2563EB' }}>
                                @ ₹{Number(m.unit_rate).toLocaleString('en-IN')} / {m.unit_of_measure}
                              </div>
                            </td>

                            <td>
                              <div style={{ fontSize: '11px', color: '#E11D48', fontWeight: 600 }}>
                                - 5% Ret: ₹{ret.toLocaleString('en-IN')}
                              </div>
                              <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                                - 2% TDS: ₹{tds.toLocaleString('en-IN')}
                              </div>
                            </td>

                            <td>
                              <div style={{ fontWeight: 900, color: '#0F172A', fontSize: '14px' }}>
                                ₹{net.toLocaleString('en-IN')}
                              </div>
                            </td>

                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                {isSettled ? (
                                  <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2px 8px',
                                    whiteSpace: 'nowrap',
                                    borderRadius: '9999px',
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    background: '#DCFCE7',
                                    color: '#16A34A',
                                    width: 'fit-content'
                                  }}>
                                    <CheckCircle2 size={12} />
                                    <span>SETTLED</span>
                                  </span>
                                ) : m.billing_status === 'PASSED_FOR_PAYMENT' ? (
                                  <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2px 8px',
                                    whiteSpace: 'nowrap',
                                    borderRadius: '9999px',
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    background: '#DBEAFE',
                                    color: '#2563EB',
                                    width: 'fit-content'
                                  }}>
                                    <span>PASSED FOR PAYMENT</span>
                                  </span>
                                ) : (
                                  <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2px 8px',
                                    whiteSpace: 'nowrap',
                                    borderRadius: '9999px',
                                    fontSize: '10.5px',
                                    fontWeight: 800,
                                    background: '#FEF3C7',
                                    color: '#D97706',
                                    width: 'fit-content'
                                  }}>
                                    <span>CERTIFIED</span>
                                  </span>
                                )}
                                <span style={{ fontSize: '10.5px', color: '#64748B' }}>
                                  By: {m.certified_by_engineer}
                                </span>
                              </div>
                            </td>

                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                {isSettled ? (
                                  <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    color: '#16A34A'
                                  }}>
                                    <ShieldCheck size={14} />
                                    <span>Expensed to Ledger</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedMeasurementForSettle(m);
                                      setShowSettleModal(true);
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
                                    <RupeeIcon size={12} color="#ffffff" />
                                    <span>Settle Slip</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteMeasurement(m.id, m.mb_number)}
                                  style={{
                                    padding: '5px 8px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(226, 232, 240, 0.9)',
                                    background: 'rgba(255, 255, 255, 0.7)',
                                    color: '#94A3B8',
                                    cursor: 'pointer'
                                  }}
                                  title="Delete Measurement Slip"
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

      {/* ======================================================= */}
      {/* SUB-TAB 2: RETENTION & SECURITY DEPOSITS REGISTER       */}
      {/* ======================================================= */}
      {activeSubTab === 'retention' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Retention Breakdown Pills */}
          <div className="category-breakdown-row" style={{ marginTop: '0px', marginBottom: '4px' }}>
            <div className="breakdown-pill">
              <span className="pill-dot dot-cyan"></span>
              <span>Client Retention: <b>₹{((retentionStats.client_retention_pending || 0) / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-purple"></span>
              <span>Subcontractor Retention: <b>₹{((retentionStats.contractor_retention_held || 0) / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-amber"></span>
              <span>EMD & Performance BG: <b>₹{((retentionStats.emd_bg_held || 0) / 100000).toFixed(2)} L</b></span>
            </div>
          </div>
          {/* Retention Data Table */}
          <div className="dubai-card clear-table-card">
            <div className="table-header-bar">
              <div className="table-title-group">
                <LockClosed size={18} className="gold-text" />
                <h3>Retention Money & Security Deposits Register (Defect Liability Tracking)</h3>
              </div>

              {/* Filters */}
              <div className="table-actions-right">
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['ALL', 'CLIENT_RETENTION', 'CONTRACTOR_RETENTION', 'EMD_SECURITY_DEPOSIT'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setRetentionFilterType(t)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        border: retentionFilterType === t ? '1px solid #0F172A' : '1px solid rgba(203, 213, 225, 0.7)',
                        background: retentionFilterType === t ? '#0F172A' : 'rgba(255, 255, 255, 0.6)',
                        color: retentionFilterType === t ? '#ffffff' : '#64748B',
                        cursor: 'pointer'
                      }}
                    >
                      {t === 'ALL' ? 'All Escrow Types' : t.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Escrow Code</th>
                    <th>Type & Category</th>
                    <th>Site & Beneficiary</th>
                    <th>Total Held</th>
                    <th>Released / Active</th>
                    <th>Maturity Due Date</th>
                    <th>Bank / Instrument</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRetention.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#94A3B8' }}>
                        No retention or security deposit records found.
                      </td>
                    </tr>
                  ) : (
                    filteredRetention.map(ret => {
                      const held = Number(ret.amount_held);
                      const released = Number(ret.released_amount);
                      const activeEscrow = Math.max(0, held - released);
                      const isDueSoon = new Date(ret.release_due_date) <= new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);

                      return (
                        <tr key={ret.id}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div className="table-cell-title" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{ret.deposit_code}</div>
                            <div className="table-cell-sub">Date: {new Date(ret.deduction_date).toLocaleDateString('en-IN')}</div>
                          </td>

                          <td>
                            <span style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: ret.deposit_type.startsWith('CLIENT') ? '#2563EB' : '#D97706',
                              background: ret.deposit_type.startsWith('CLIENT') ? 'rgba(37, 99, 235, 0.1)' : 'rgba(217, 119, 6, 0.1)',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              whiteSpace: 'nowrap',
                              display: 'inline-block'
                            }}>
                              {ret.deposit_type.replace(/_/g, ' ')}
                            </span>
                            <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '3px' }}>
                              Rate: {ret.retention_rate_pct}% ({ret.dlp_months} Mo DLP)
                            </div>
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>{ret.party_name}</div>
                            <div className="table-cell-sub">{ret.project_name || 'Project Site'}</div>
                          </td>

                          <td>
                            <span style={{ fontWeight: 800, fontSize: '13.5px', color: '#0F172A' }}>
                              ₹{held.toLocaleString('en-IN')}
                            </span>
                          </td>

                          <td>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A' }}>
                              Rel: ₹{released.toLocaleString('en-IN')}
                            </div>
                            {activeEscrow > 0 && (
                              <div style={{ fontSize: '11px', color: '#D97706', fontWeight: 700 }}>
                                Active: ₹{activeEscrow.toLocaleString('en-IN')}
                              </div>
                            )}
                          </td>

                          <td>
                            <div style={{ fontWeight: 700, color: isDueSoon && ret.status !== 'FULLY_RELEASED' ? '#E11D48' : '#334155' }}>
                              {new Date(ret.release_due_date).toLocaleDateString('en-IN')}
                            </div>
                            {isDueSoon && ret.status !== 'FULLY_RELEASED' && (
                              <span style={{ fontSize: '10px', color: '#E11D48', fontWeight: 700 }}>
                                ● Maturing Soon
                              </span>
                            )}
                          </td>

                          <td>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>{ret.bank_name || 'Direct Ledger'}</div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>{ret.bg_instrument_no || 'Escrow Account'}</div>
                          </td>

                          <td>
                            <span className={`status-tag ${
                              ret.status === 'FULLY_RELEASED' ? 'tag-green' :
                              ret.status === 'PARTIALLY_RELEASED' ? 'tag-amber' : 'tag-cyan'
                            }`} style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}>
                              <span className="status-dot"></span>
                              {ret.status.replace(/_/g, ' ')}
                            </span>
                          </td>

                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {ret.status !== 'FULLY_RELEASED' && (
                                <button
                                  type="button"
                                  onClick={() => { setSelectedRetentionForRelease(ret); setShowReleaseModal(true); }}
                                  style={{
                                    padding: '5px 10px',
                                    borderRadius: '8px',
                                    border: '1px solid #D97706',
                                    background: '#FEF3C7',
                                    color: '#B45309',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}
                                  title="Release Escrow Funds"
                                >
                                  <LockClosed size={12} />
                                  <span>Release</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={(e) => handleDeleteRetention(ret.id, e)}
                                style={{
                                  padding: '5px 8px',
                                  borderRadius: '8px',
                                  border: '1px solid rgba(226, 232, 240, 0.9)',
                                  background: 'rgba(255, 255, 255, 0.7)',
                                  color: '#94A3B8',
                                  cursor: 'pointer'
                                }}
                                title="Delete Record"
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

      {/* ======================================================= */}
      {/* SUB-TAB 4: PETTY CASH IMPREST REGISTER & SITE VOUCHERS   */}
      {/* ======================================================= */}
      {activeSubTab === 'petty_cash' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Table Container with Filters */}
          <div className="glass-card" style={{ padding: '24px' }}>
            {/* Filter Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  padding: '8px 14px',
                  borderRadius: '12px',
                  border: '1px solid rgba(203, 213, 225, 0.8)',
                  width: '280px'
                }}>
                  <Filter size={15} color="#64748B" />
                  <input
                    type="text"
                    placeholder="Search payee, memo no, voucher..."
                    value={cashBookSearch}
                    onChange={e => setCashBookSearch(e.target.value)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: '12.5px',
                      color: '#0F172A',
                      width: '100%'
                    }}
                  />
                </div>

                {/* Type Filter Pills */}
                <div style={{ display: 'flex', gap: '4px', background: 'rgba(241, 245, 249, 0.8)', padding: '4px', borderRadius: '12px' }}>
                  {['ALL', 'OUTFLOW', 'INFLOW'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCashBookFilterType(t)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        background: cashBookFilterType === t ? '#0F172A' : 'transparent',
                        color: cashBookFilterType === t ? '#ffffff' : '#64748B',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {t === 'ALL' ? 'All Transactions' : t === 'OUTFLOW' ? 'Vouchers (Outflow)' : 'Float Refills (Inflow)'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setCashBookForm(prev => ({ ...prev, type: 'OUTFLOW', category: 'Site Refreshments & Labour Water' }));
                    setShowCashBookModal(true);
                  }}
                  className="btn-dubai-gold"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    fontSize: '12px'
                  }}
                >
                  <Plus size={15} />
                  <span>Record Voucher</span>
                </button>
              </div>
            </div>

            {/* Cash Book Vouchers Table */}
            <div style={{ overflowX: 'auto' }}>
              <table className="dubai-table" style={{ width: '100%', fontSize: '12.5px' }}>
                <thead>
                  <tr>
                    <th>VOUCHER / DATE</th>
                    <th>TYPE</th>
                    <th>SITE / PROJECT</th>
                    <th>CATEGORY & PURPOSE</th>
                    <th>PAYEE & CASH MEMO</th>
                    <th>CUSTODIAN INCHARGE</th>
                    <th>PAYMENT MODE</th>
                    <th style={{ textAlign: 'right' }}>AMOUNT</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'center' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {cashBookData.entries
                    ?.filter(e => {
                      if (cashBookFilterType !== 'ALL' && e.type !== cashBookFilterType) return false;
                      if (!cashBookSearch) return true;
                      const q = cashBookSearch.toLowerCase();
                      return (
                        e.voucher_no?.toLowerCase().includes(q) ||
                        e.recipient_payer?.toLowerCase().includes(q) ||
                        e.bill_no?.toLowerCase().includes(q) ||
                        e.category?.toLowerCase().includes(q) ||
                        e.incharge_name?.toLowerCase().includes(q) ||
                        e.notes?.toLowerCase().includes(q)
                      );
                    })
                    .map(entry => {
                      const isOutflow = entry.type === 'OUTFLOW';
                      return (
                        <tr key={entry.id} className="table-row-hover">
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                              <Receipt size={14} color="#64748B" />
                              <span>{entry.voucher_no || `VOUCH-${entry.id}`}</span>
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                              {entry.entry_date ? new Date(entry.entry_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                            </div>
                          </td>
                          <td>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              fontSize: '10px',
                              fontWeight: 800,
                              whiteSpace: 'nowrap',
                              background: isOutflow ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.12)',
                              color: isOutflow ? '#DC2626' : '#059669',
                              border: isOutflow ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid rgba(16, 185, 129, 0.25)'
                            }}>
                              {isOutflow ? '↓ Outflow' : '↑ Float Inflow'}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600, color: '#0F172A' }}>
                              {entry.project_name || 'General Site Float'}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>{entry.category}</div>
                            {entry.notes && (
                              <div style={{ fontSize: '11px', color: '#64748B', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {entry.notes}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>{entry.recipient_payer}</div>
                            {entry.bill_no && (
                              <div style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                Memo: {entry.bill_no}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                              {entry.incharge_name || 'Site Incharge'}
                            </div>
                          </td>
                          <td>
                            <span style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              background: 'rgba(241, 245, 249, 0.9)',
                              color: '#475569',
                              border: '1px solid rgba(203, 213, 225, 0.8)'
                            }}>
                              {entry.payment_mode || 'CASH'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{
                              fontSize: '14px',
                              fontWeight: 900,
                              whiteSpace: 'nowrap',
                              color: isOutflow ? '#0F172A' : '#059669'
                            }}>
                              {isOutflow ? `- ₹` : `+ ₹`}{Number(entry.amount || 0).toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 8px',
                              borderRadius: '9999px',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              background: 'rgba(16, 185, 129, 0.1)',
                              color: '#059669',
                              border: '1px solid rgba(16, 185, 129, 0.2)'
                            }}>
                              <CheckCircle2 size={12} />
                              <span>{entry.status || 'VERIFIED'}</span>
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCashBookEntry(entry.id, e)}
                              title="Delete Voucher"
                              style={{
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                color: '#94A3B8',
                                padding: '6px',
                                borderRadius: '6px',
                                transition: 'color 0.15s ease'
                              }}
                              onMouseEnter={e => e.currentTarget.style.color = '#DC2626'}
                              onMouseLeave={e => e.currentTarget.style.color = '#94A3B8'}
                            >
                              <Trash2 size={16} />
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
      {/* SUB-TAB 3: SITE P&L & GENERAL TRANSACTION LEDGER        */}
      {/* ======================================================= */}
      {activeSubTab === 'ledger' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="category-breakdown-row" style={{ marginTop: '0px', marginBottom: '4px' }}>
            <div className="breakdown-pill">
              <span className="pill-dot dot-cyan"></span>
              <span>Materials: <b>₹{(summary.breakdown.material / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-amber"></span>
              <span>Contractors: <b>₹{(summary.breakdown.contractor / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-purple"></span>
              <span>Labour Wages: <b>₹{(summary.breakdown.labour / 100000).toFixed(2)} L</b></span>
            </div>
            <div className="breakdown-pill">
              <span className="pill-dot dot-blue"></span>
              <span>Equipment & Fuel: <b>₹{(summary.breakdown.equipment / 100000).toFixed(2)} L</b></span>
            </div>
          </div>
          <div className="dubai-card clear-table-card">
            <div className="table-header-bar">
              <div className="table-title-group">
                <Building2 size={18} className="gold-text" />
                <h3>Site-wise Profit <span className="amp">&</span> Loss (P<span className="amp">&</span>L) Analysis</h3>
              </div>
              <span className="glass-pill" style={{ padding: '3px 12px', fontSize: '11px', fontWeight: 700 }}>
                {sitePL.length} Sites Tracked
              </span>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Site <span className="amp">&</span> Location</th>
                    <th>Contract Value</th>
                    <th>Received</th>
                    <th>Expenses</th>
                    <th>Est. Site Profit</th>
                    <th>Margin %</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sitePL.map(s => {
                    const profit = Number(s.estimated_profit !== undefined ? s.estimated_profit : (s.budget - s.spent));
                    const margin = Number(s.profit_margin_pct !== undefined ? s.profit_margin_pct : (s.budget > 0 ? Math.round((profit / s.budget) * 100) : 0));
                    const isProfitable = profit >= 0;

                    return (
                      <tr key={s.id}>
                        <td>
                          <div className="table-cell-title">{s.project_name}</div>
                          <div className="table-cell-sub">{s.location}</div>
                        </td>
                        <td>₹{(Number(s.budget) / 10000000).toFixed(2)} Cr</td>
                        <td className="text-green">₹{(Number(s.customer_received) / 10000000).toFixed(2)} Cr</td>
                        <td className="text-amber">₹{(Number(s.spent) / 10000000).toFixed(2)} Cr</td>
                        <td style={{ fontWeight: 800, color: isProfitable ? '#10B981' : '#EF4444' }}>
                          ₹{(profit / 10000000).toFixed(2)} Cr
                        </td>
                        <td>
                          <span className={`status-tag ${margin >= 20 ? 'tag-green' : 'tag-amber'}`}>
                            {margin}%
                          </span>
                        </td>
                        <td>
                          <span className={`status-tag ${isProfitable ? 'tag-green' : 'tag-rose'}`}>
                            <span className="status-dot"></span>
                            {isProfitable ? 'Profitable' : 'Loss Risk'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dubai-card clear-table-card">
            <div className="table-header-bar">
              <div className="table-title-group">
                <Receipt size={18} className="gold-text" />
                <h3>Verified Transaction Ledger <span className="amp">&</span> Vouchers</h3>
              </div>

              <div className="table-actions-right">
                <Filter size={14} color="#64748B" />
                <select 
                  className="select-filter-dubai"
                  value={filterCategory} 
                  onChange={e => setFilterCategory(e.target.value)}
                >
                  <option value="ALL">All Categories</option>
                  <option value="CUSTOMER_PAYMENT">Customer Payments (Income)</option>
                  <option value="MATERIAL">Material Purchase</option>
                  <option value="CONTRACTOR">Contractor Billing</option>
                  <option value="LABOUR">Labour Wages</option>
                  <option value="EQUIPMENT">Equipment & Fuel</option>
                </select>
              </div>
            </div>

            <div className="dubai-table-wrap">
              <table className="dubai-table">
                <thead>
                  <tr>
                    <th>Voucher / Date</th>
                    <th>Category</th>
                    <th>Site</th>
                    <th>Payee / Vendor</th>
                    <th>Mode</th>
                    <th>Amount</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(tx => {
                    const isIncome = tx.category === 'CUSTOMER_PAYMENT';

                    return (
                      <tr key={tx.id}>
                        <td>
                          <div className="table-cell-title">{tx.invoice_no || `TX-${tx.id}`}</div>
                          <div className="table-cell-sub">{new Date(tx.expense_date).toLocaleDateString('en-IN')}</div>
                        </td>
                        <td>
                          <span className={`status-tag ${isIncome ? 'tag-green' : 'tag-cyan'}`}>
                            <span className="status-dot"></span>
                            {tx.category}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{tx.project_name}</div>
                        </td>
                        <td>
                          <div style={{ color: '#334155', fontWeight: 600 }}>{tx.vendor_payee || 'Direct Site Payee'}</div>
                        </td>
                        <td>
                          <span className="mode-pill">{tx.payment_mode}</span>
                        </td>
                        <td>
                          <span style={{ 
                            fontWeight: 800, 
                            color: isIncome ? '#10B981' : '#0F172A',
                            fontSize: '13.5px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}>
                            {isIncome ? '+' : '-'} <RupeeIcon size={12} color={isIncome ? '#10B981' : '#0F172A'} />
                            <span>{Number(tx.amount).toLocaleString('en-IN')}</span>
                          </span>
                        </td>
                        <td style={{ color: '#64748B', maxWidth: '240px' }}>
                          {tx.description || 'Verified site billing entry'}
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

      {/* Custom Theme Glass Confirmation Popup Modal for Client Invoices */}
      {deleteInvoiceTarget && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 99999,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="glass-card animate-fade-in" style={{
            width: '100%',
            maxWidth: '450px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.97), rgba(248, 250, 252, 0.98))',
            borderRadius: '24px',
            border: '1.5px solid rgba(255, 255, 255, 0.95)',
            boxShadow: '0 25px 60px rgba(15, 23, 42, 0.25)',
            padding: '28px 28px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                background: '#FEE2E2',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(220, 38, 38, 0.15)'
              }}>
                <Trash2 size={22} color="#DC2626" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>
                  Delete Client Invoice?
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  This action cannot be undone
                </span>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '13.5px', color: '#475569', lineHeight: 1.55 }}>
              Are you sure you want to permanently delete invoice <strong style={{ color: '#0F172A' }}>"{deleteInvoiceTarget.invoice_number || deleteInvoiceTarget.invoice_no || `ID #${deleteInvoiceTarget.id}`}"</strong> for {deleteInvoiceTarget.client_name || 'this client'} from MySQL billing ledger?
            </p>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '8px',
              paddingTop: '16px',
              borderTop: '1px solid rgba(226, 232, 240, 0.85)'
            }}>
              <button
                type="button"
                onClick={() => setDeleteInvoiceTarget(null)}
                disabled={isDeletingInvoice}
                className="glass-pill"
                style={{
                  padding: '9px 18px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: '#64748B',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteInvoice}
                disabled={isDeletingInvoice}
                style={{
                  padding: '10px 22px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
                  color: '#ffffff',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: isDeletingInvoice ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)',
                  opacity: isDeletingInvoice ? 0.7 : 1
                }}
              >
                {isDeletingInvoice ? 'Deleting...' : 'Delete Invoice'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
