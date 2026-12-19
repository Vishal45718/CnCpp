import type { ReactNode } from 'react';
export interface MemoryCell { address: string; label?: string; value: ReactNode; tone?: 'pointer' | 'reference' | 'warning' | 'error' }
export function MemoryGrid({ cells, className = '' }: { cells: MemoryCell[]; className?: string }) {
  return <div className={`memory-grid ${className}`}>{cells.map((cell) => <div className={`memory-cell tone-${cell.tone ?? 'pointer'}`} key={cell.address}><small>{cell.address}</small>{cell.label && <span>{cell.label}</span>}<strong>{cell.value}</strong></div>)}</div>;
}
