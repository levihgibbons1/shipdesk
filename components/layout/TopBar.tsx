'use client'

import { ChevronDown } from 'lucide-react'

export default function TopBar(): React.ReactElement {
  return (
    <header
      style={{
        height: '52px',
        backgroundColor: '#0f1117',
        borderBottom: '1px solid #1f2937',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        flexShrink: 0,
      }}
    >
      {/* Project switcher — populated in Phase E */}
      <button
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#e2e8f0',
          fontSize: '13.5px',
          fontWeight: 500,
          padding: '5px 8px',
          borderRadius: '6px',
          transition: 'background-color 0.15s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#1a1f2e'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent'
        }}
      >
        All Projects
        <ChevronDown size={13} style={{ color: '#6b7280' }} />
      </button>
    </header>
  )
}
