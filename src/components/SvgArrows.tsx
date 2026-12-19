import type { SVGProps } from 'react';
export interface Arrow { id: string; from: { x: number; y: number }; to: { x: number; y: number }; tone?: string }
export function SvgArrows({ arrows, ...props }: SVGProps<SVGSVGElement> & { arrows: Arrow[] }) {
  return <svg aria-hidden="true" className="svg-arrows" {...props}><defs>{arrows.map(a => <marker id={`arrow-${a.id}`} key={a.id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor" /></marker>)}</defs>{arrows.map(a => <path key={a.id} d={`M${a.from.x},${a.from.y} C${a.from.x},${(a.from.y+a.to.y)/2} ${a.to.x},${(a.from.y+a.to.y)/2} ${a.to.x},${a.to.y}`} className={a.tone ?? ''} markerEnd={`url(#arrow-${a.id})`} />)}</svg>;
}
