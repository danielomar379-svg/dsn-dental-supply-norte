'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { useApp } from './AppState';
import { SearchDialog } from './SearchDialog';

type MegaCat = { slug: string; n: string; name: string; count: string; img: string };

export function Header({ cats }: { cats: MegaCat[] }) {
  const { cart, compare } = useApp();
  const path = usePathname();
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const qty = cart.reduce((s, l) => s + l.qty, 0);

  useEffect(() => { setMega(false); setMobile(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMega(false); setMobile(false); }
      const t = e.target as HTMLElement;
      if ((e.key === '/' && !/input|textarea|select/i.test(t.tagName)) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (!mega) return;
    const close = (e: MouseEvent) => { if (megaRef.current && !megaRef.current.contains(e.target as Node) && !(e.target as HTMLElement).closest('[data-mega-btn]')) setMega(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [mega]);

  const cur = (href: string) => (path === href || path.startsWith(href + '/') ? 'page' : undefined);

  return (
    <header className="hdr">
      <a className="skip" href="#main">Saltar al contenido</a>
      <div className="wrap hdr-in">
        <Link href="/" className="brand" aria-label="DSN Dental Supply Norte, inicio">
          <img src="/images/brand/dsn-mark.png" alt="" width={31} height={38} />
          <span><b>DSN</b><small>Dental Supply Norte</small></span>
        </Link>
        <nav className="nav" aria-label="Principal">
          <button data-mega-btn aria-expanded={mega} aria-controls="mega" onClick={() => setMega((m) => !m)}>Productos</button>
          <Link href="/comparar" aria-current={cur('/comparar')}>Comparar{compare.length ? ` (${compare.length})` : ''}</Link>
          <Link href="/descargas" aria-current={cur('/descargas')}>Descargas</Link>
          <Link href="/tecnologia" aria-current={cur('/tecnologia')}>Tecnología</Link>
          <Link href="/soporte" aria-current={cur('/soporte')}>Soporte</Link>
          <Link href="/nosotros" aria-current={cur('/nosotros')}>Nosotros</Link>
        </nav>
        <div className="hdr-tools">
          <button className="btn btn-ghost btn-icon" onClick={() => setSearch(true)} aria-label="Buscar en el catálogo (atajo: /)"><Icon name="search" /></button>
          <Link href="/cotizacion" className="btn btn-sm cart-btn" aria-label={`Mi cotización, ${qty} artículos`}>
            <Icon name="cart" /><span className="hide-sm">Mi cotización</span>
            {qty ? <span className="cart-count">{qty}</span> : null}
          </Link>
          <button className="btn btn-ghost btn-icon menu-btn" aria-label="Abrir menú" aria-expanded={mobile} onClick={() => setMobile((m) => !m)}><Icon name={mobile ? 'close' : 'menu'} /></button>
        </div>
      </div>

      {(mega || mobile) && (
        <div className="mega" id="mega" ref={megaRef}>
          <div className="wrap mega-grid">
            {cats.map((c) => (
              <Link key={c.slug} href={`/productos/${c.slug}`} className="mega-cat">
                <span className="thumb"><img src={c.img} alt="" width={64} height={64} loading="lazy" /></span>
                <span><b>{c.name}</b><span>{c.count}</span></span>
              </Link>
            ))}
            <div className="mega-side">
              <h3>Accesos rápidos</h3>
              <Link href="/productos">Todo el catálogo <Icon name="arrow" size={16} /></Link>
              <Link href="/productos/endodoncia-restauracion/puntas-ultrasonicas">Puntas ultrasónicas (74) <Icon name="arrow" size={16} /></Link>
              <Link href="/productos/endodoncia-restauracion/e-style-e-flex#limas">Limas E-FLEX por medida (136) <Icon name="arrow" size={16} /></Link>
              <Link href="/productos?tipo=consumible">Consumibles <Icon name="arrow" size={16} /></Link>
              <Link href="/productos?tipo=accesorio">Accesorios <Icon name="arrow" size={16} /></Link>
              {mobile && <>
                <Link href="/comparar">Comparar <Icon name="arrow" size={16} /></Link>
                <Link href="/descargas">Descargas <Icon name="arrow" size={16} /></Link>
                <Link href="/tecnologia">Tecnología <Icon name="arrow" size={16} /></Link>
                <Link href="/soporte">Soporte <Icon name="arrow" size={16} /></Link>
                <Link href="/nosotros">Nosotros <Icon name="arrow" size={16} /></Link>
                <Link href="/contacto">Contacto <Icon name="arrow" size={16} /></Link>
              </>}
            </div>
          </div>
        </div>
      )}
      {search && <SearchDialog onClose={() => setSearch(false)} />}
    </header>
  );
}
