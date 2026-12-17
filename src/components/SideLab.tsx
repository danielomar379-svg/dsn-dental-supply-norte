import Link from 'next/link';
import type { Flow, Pps } from '@/lib/catalog';
import { Stagger } from './motion';
import { Icon } from './Icon';

const TONE: Record<string, string> = { BL1: '#f6f5f0', A1: '#f0e4c9', A2: '#e9d3a9', A3: '#dfbf88', B1: '#f2e9d2' };

/** One-visit workflow timeline: scan → AI design → print → cure. */
export function FlowTimeline({ flow, compact = false }: { flow: Flow; compact?: boolean }) {
  return (
    <div className={`flow ${compact ? 'compact' : ''}`}>
      <Stagger as="ol" className="flow-steps">
        {flow.steps.map((s, i) => (
          <li key={s.t} className="flow-step">
            <div className="flow-pic"><img src={s.img} alt={`${s.t}: ${s.sub}`} loading="lazy" /></div>
            <div className="flow-line" aria-hidden="true"><span className="num">{String(i + 1).padStart(2, '0')}</span></div>
            <h3>{s.t}</h3>
            <p>{s.href ? <Link className="link" href={s.href}>{s.sub}</Link> : s.sub}</p>
            <b className="flow-time num">{s.time}</b>
          </li>
        ))}
      </Stagger>
      <div className="flow-total">
        <b className="num">{flow.total}</b>
        <p>{flow.note}</p>
      </div>
    </div>
  );
}

/** PPS capsule system explainer. */
export function PpsPanel({ pps }: { pps: Pps }) {
  return (
    <div className="pps">
      <div className="pps-top">
        <div className="pps-pic"><img src={pps.img} alt="Cápsula PPS con coronas impresas" loading="lazy" /></div>
        <div className="pps-copy">
          <p className="pps-sub">{pps.sub}</p>
          <ul className="pps-claims">{pps.claims.map((c) => <li key={c}>{c}</li>)}</ul>
          <ul className="pps-perks">{pps.perks.map((c) => <li key={c}><Icon name="check" size={16} />{c}</li>)}</ul>
          <Stagger as="ol" className="pps-steps">
            {pps.steps.map((s, i) => <li key={s.t}><span className="num">{String(i + 1).padStart(2, '0')}</span><b>{s.t}</b><p>{s.d}</p></li>)}
          </Stagger>
          <p className="pps-uses"><b>{pps.uses}</b> {pps.soon}</p>
        </div>
      </div>
      <div className="pps-band">
        {pps.stats.map(([v, l]) => <div key={l}><b className="num">{v}</b><span>{l}</span></div>)}
        <div className="pps-tones">
          <span>{pps.tones.length} tonos naturales</span>
          <ul>{pps.tones.map((t) => <li key={t}><i style={{ background: `radial-gradient(circle at 35% 30%, #fff 0, ${TONE[t] || '#eee'} 55%, ${TONE[t] || '#ddd'} 100%)` }} /><b>{t}</b></li>)}</ul>
        </div>
      </div>
      <p className="note">{pps.note}</p>
    </div>
  );
}
