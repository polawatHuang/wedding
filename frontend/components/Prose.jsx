import { blocks, inline } from '../lib/markup.js';

const Text = ({ s }) => inline(s).map((x, i) => (typeof x === 'string' ? x : x.b ? <strong key={i}>{x.b}</strong> : <a key={i} href={x.to} {...(/^https?:/i.test(x.to) && { target: '_blank', rel: 'noopener' })}>{x.a}</a>));
const Lines = ({ items }) => items.map((s, i) => <span key={i}>{i > 0 && <br />}<Text s={s} /></span>);
/** เนื้อหาบทความ ใช้ทั้งหน้าจริงและตัวอย่างในหน้า /admin จึงเห็นตรงกันเสมอ */
export default function Prose({ text, pic }) {
  return (<div className="prose">{blocks(text).map((b, i) => {
    if (b.kind === 'h2') return <h2 key={i} id={b.id}><Text s={b.text} /></h2>; if (b.kind === 'h3') return <h3 key={i}><Text s={b.text} /></h3>;
    if (b.kind === 'img') return <figure key={i}><img src={pic(b.src)} alt={b.alt} loading="lazy" />{b.alt && <figcaption>{b.alt}</figcaption>}</figure>;
    if (b.kind === 'quote') return <blockquote key={i}><p><Lines items={b.items} /></p></blockquote>; if (b.kind === 'p') return <p key={i}><Lines items={b.items} /></p>;
    const L = b.kind; return <L key={i}>{b.items.map((s, k) => <li key={k}><Text s={s} /></li>)}</L>;
  })}</div>);
}
