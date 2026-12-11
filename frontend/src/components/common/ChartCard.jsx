import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function ChartCard({ hasData = true }) {
  const chartData = hasData ? [
    { month: 'Jan', income: 4.8, expense: 3.2 },
    { month: 'Feb', income: 5.6, expense: 4.0 },
    { month: 'Mar', income: 7.2, expense: 4.8 },
    { month: 'Apr', income: 6.4, expense: 5.1 },
    { month: 'May', income: 8.5, expense: 5.8 },
    { month: 'Jun', income: 7.6, expense: 5.2 },
    { month: 'Jul', income: 9.1, expense: 6.2 },
    { month: 'Aug', income: 8.4, expense: 5.9 },
    { month: 'Sep', income: 9.5, expense: 6.8 },
    { month: 'Oct', income: 8.0, expense: 5.5 },
    { month: 'Nov', income: 9.8, expense: 6.9 },
    { month: 'Dec', income: 8.9, expense: 6.2 },
  ] : [
    { month: 'Jan', income: 0, expense: 0 },
    { month: 'Feb', income: 0, expense: 0 },
    { month: 'Mar', income: 0, expense: 0 },
    { month: 'Apr', income: 0, expense: 0 },
    { month: 'May', income: 0, expense: 0 },
    { month: 'Jun', income: 0, expense: 0 },
    { month: 'Jul', income: 0, expense: 0 },
    { month: 'Aug', income: 0, expense: 0 },
    { month: 'Sep', income: 0, expense: 0 },
    { month: 'Oct', income: 0, expense: 0 },
    { month: 'Nov', income: 0, expense: 0 },
    { month: 'Dec', income: 0, expense: 0 },
  ];

  // Custom Tooltip that clearly shows Client Receipts, Site Expenses, and Net Cashflow
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length >= 2) {
      const rec = Number(payload[0]?.value || 0);
      const exp = Number(payload[1]?.value || 0);
      const net = rec - exp;

      return (
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(16px)',
          borderRadius: '12px',
          border: '1px solid rgba(226, 232, 240, 0.9)',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
          padding: '10px 14px',
          fontSize: '11.5px',
          minWidth: '170px'
        }}>
          <div style={{ fontWeight: 800, color: '#0F172A', marginBottom: '6px', borderBottom: '1px solid rgba(226, 232, 240, 0.8)', paddingBottom: '4px' }}>
            {label} 2026 Cashflow
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2563EB', fontWeight: 700, margin: '3px 0' }}>
            <span>● Client Receipts:</span>
            <span>₹{rec.toFixed(1)} Cr</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0F172A', fontWeight: 700, margin: '3px 0' }}>
            <span>● Site Expenses:</span>
            <span>₹{exp.toFixed(1)} Cr</span>
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px dashed rgba(203, 213, 225, 0.9)',
            fontWeight: 800,
            color: net >= 0 ? '#16A34A' : '#DC2626'
          }}>
            <span>Net Balance:</span>
            <span>{net >= 0 ? `+₹${net.toFixed(1)} Cr` : `-₹${Math.abs(net).toFixed(1)} Cr`}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            Profit <span className="amp">&</span> Loss
          </h3>
          <p style={{ fontSize: '11px', color: '#64748B', fontWeight: 500, margin: '2px 0 0 0' }}>
            Monthly client receipts vs site expenses (all sites)
          </p>
        </div>
        <span className="glass-pill" style={{ padding: '2px 10px', fontSize: '11px', fontWeight: 700, color: '#475569' }}>
          2026
        </span>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '11px', fontWeight: 600, marginBottom: '6px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#0F172A' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }} /> Client Receipts
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748B' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0F172A' }} /> Site Expenses
        </span>
      </div>

      <div style={{ width: '100%', height: '185px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 0, left: -20, bottom: 0 }} barGap={3}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.7)" />
            <XAxis 
              dataKey="month" 
              stroke="#64748B" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false}
              dy={4}
            />
            <YAxis 
              stroke="#64748B" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false}
              ticks={[0, 2, 5, 7, 10]}
              tickFormatter={(v) => `₹${v} Cr`}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }}
              content={<CustomTooltip />}
            />
            <Bar 
              dataKey="income" 
              fill="#3B82F6" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={9}
            />
            <Bar 
              dataKey="expense" 
              fill="#0F172A" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={9}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
