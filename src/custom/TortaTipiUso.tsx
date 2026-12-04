// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("TortaTipiUso");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("TortaTipiUso");
import { Card, useTable } from "../floware";

const colori = ["var(--mk-c-blue)", "var(--mk-c-orange)", "var(--mk-c-green)", "var(--mk-c-purple)", "var(--mk-c-red)", "var(--mk-c-yellow)", "var(--mk-c-gray)"];

export default function TortaTipiUso(props) {__mk();
  const table = useTable(props.pageId);
  const richieste = props.pageId === "richieste-palestra";
  const calendario = props.pageId === "calendario-palestra";
  if (!table || (!richieste && !calendario)) return null;
  const colonna = richieste ? "Stato" : "Tipo uso";
  const titolo = richieste ? "Distribuzione per stato" : "Distribuzione degli utilizzi";
  const indice = table.column(colonna);
  if (indice < 0) return <Card title={titolo}><p>La colonna {colonna} non è disponibile.</p></Card>;
  const conteggi = new Map();
  for (const riga of table.rows) {__mk();
    const categoria = (riga[indice] || "").trim() || "Non specificato";
    conteggi.set(categoria, (conteggi.get(categoria) || 0) + 1);
  }
  const totale = table.rows.length;
  let cumulato = 0;
  const settori = [...conteggi.entries()].map(([categoria, numero], i) => {__mk();
    const inizio = totale ? cumulato / totale * Math.PI * 2 : 0;
    cumulato += numero;
    const fine = totale ? cumulato / totale * Math.PI * 2 : 0;
    const x1 = 100 + 88 * Math.sin(inizio);
    const y1 = 100 - 88 * Math.cos(inizio);
    const x2 = 100 + 88 * Math.sin(fine);
    const y2 = 100 - 88 * Math.cos(fine);
    const grande = numero > totale / 2 ? 1 : 0;
    const coloreIndice = i % colori.length;
    return { categoria, numero, colore: colori[coloreIndice], percentuale: totale ? Math.round(numero / totale * 100) : 0, percorso: "M 100 100 L " + x1 + " " + y1 + " A 88 88 0 " + grande + " 1 " + x2 + " " + y2 + " Z" };
  });
  return <Card title={titolo}>
    <p className="text-sm text-(--mk-muted)">{richieste ? "Richieste raggruppate per Stato. Il grafico si aggiorna con le modifiche alla tabella. Totale: " : "Righe del calendario raggruppate per Tipo uso, indipendentemente dall'esito della verifica. Totale: "}{totale}.</p>
    {totale === 0 ? <p>{richieste ? "Nessuna richiesta presente." : "Nessun utilizzo presente."}</p> : <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 200 200" width="240" height="240" style={{ maxWidth: "100%" }} role="img" aria-label={richieste ? "Diagramma a torta delle richieste per stato; conteggi nella legenda" : "Diagramma a torta degli utilizzi per categoria; conteggi nella legenda"}>
        <title>{richieste ? "Distribuzione per Stato" : "Distribuzione per Tipo uso"}</title>
        {settori.map(s => (__mk(), settori.length === 1 ? <circle key={s.categoria} cx="100" cy="100" r="88" fill={s.colore}><title>{s.categoria}: {s.numero}</title></circle> : <path key={s.categoria} d={s.percorso} fill={s.colore} stroke="var(--mk-surface)" strokeWidth="1"><title>{s.categoria}: {s.numero}</title></path>))}
      </svg>
      <ul className="grid gap-3" aria-label={richieste ? "Legenda degli stati" : "Legenda degli utilizzi"}>
        {settori.map(s => (__mk(), <li key={s.categoria} className="flex items-center gap-2"><span aria-hidden="true" className="inline-block h-4 w-4 rounded-sm" style={{ backgroundColor: s.colore }} /><span>{s.categoria}: <strong>{s.numero}</strong> ({s.percentuale}%)</span></li>))}
      </ul>
    </div>}
  </Card>;
}
