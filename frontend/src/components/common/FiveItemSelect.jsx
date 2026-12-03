import React, { useState, useRef, useEffect } from 'react';
import { HiChevronDown as ChevronDown, HiCheck as Check } from 'react-icons/hi2';

export default function FiveItemSelect({
  value,
  onChange,
  options = [],
  placeholder = '-- Select --',
  style = {},
  buttonStyle = {},
  disabled = false,
  icon = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Normalize options to { value, label }
  const normalizedOptions = options.map(opt => {
    if (typeof opt === 'string') {
      return { value: opt, label: opt };
    }
    return {
      value: opt.value !== undefined ? opt.value : opt.id,
      label: opt.label || opt.name || String(opt.value)
    };
  });

  const selectedOption = normalizedOptions.find(
    o => String(o.value) === String(value) || String(o.label) === String(value)
  );

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', minWidth: 0, zIndex: isOpen ? 99999 : 'auto', ...style }}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '10px 14px',
          borderRadius: '10px',
          border: isOpen ? '1px solid #2563EB' : '1px solid rgba(203, 213, 225, 0.85)',
          background: '#ffffff',
          fontSize: '13px',
          fontWeight: 600,
          color: selectedOption ? '#0F172A' : '#94A3B8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          textAlign: 'left',
          boxShadow: isOpen ? '0 0 0 3px rgba(37, 99, 235, 0.12)' : 'none',
          transition: 'all 0.15s ease',
          boxSizing: 'border-box',
          ...buttonStyle
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', paddingRight: '8px', minWidth: 0, flex: 1 }}>
          {icon}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          size={16}
          style={{
            color: '#64748B',
            flexShrink: 0,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease'
          }}
        />
      </button>

      {/* Downward Dropdown Menu (Exactly 5 items visible, then scrolls) */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            maxHeight: '166px', // Fits 4 items (~41px each), then smooth scroll
            overflowY: 'auto',
            background: '#ffffff',
            border: '1px solid rgba(203, 213, 225, 0.95)',
            borderRadius: '10px',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)',
            zIndex: 99999,
            padding: '4px 0'
          }}
        >
          {normalizedOptions.map((opt, idx) => {
            const isSelected = selectedOption && String(selectedOption.value) === String(opt.value);
            return (
              <div
                key={opt.value || idx}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  padding: '9px 14px',
                  fontSize: '12.5px',
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? '#2563EB' : '#0F172A',
                  background: isSelected ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 0.1s ease',
                  borderBottom: idx !== normalizedOptions.length - 1 ? '1px solid rgba(241, 245, 249, 0.7)' : 'none'
                }}
                onMouseEnter={e => {
                  if (!isSelected) e.currentTarget.style.background = '#F8FAFC';
                }}
                onMouseLeave={e => {
                  if (!isSelected) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {opt.label}
                </span>
                {isSelected && (
                  <Check size={14} style={{ color: '#2563EB', flexShrink: 0, marginLeft: '6px' }} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
