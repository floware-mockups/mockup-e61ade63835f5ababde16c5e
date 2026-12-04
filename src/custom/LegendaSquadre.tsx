// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("LegendaSquadre");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("LegendaSquadre");
import { Card, useTable } from "../floware";

const squadre = [
  { nome: "Lumo Basket", colore: "var(--mk-c-blue)", sfondo: "var(--mk-c-blue-soft)" },
  { nome: "Vela Verticale", colore: "var(--mk-c-purple)", sfondo: "var(--mk-c-purple-soft)" },
  { nome: "Nubi Volley", colore: "var(--mk-c-green)", sfondo: "var(--mk-c-green-soft)" },
  { nome: "Riva Arti Marziali", colore: "var(--mk-c-orange)", sfondo: "var(--mk-c-orange-soft)" }
];

export default function LegendaSquadre(props) {__mk();
  const table = useTable(props.pageId);
  if (!table || table.column("Richiedente") < 0) return null;
  return <Card title="Colori delle squadre">
    <ul className="flex flex-wrap gap-3" aria-label="Legenda squadre">
      {squadre.map(s => (__mk(), <li key={s.nome} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-(--mk-text)" style={{ backgroundColor: s.sfondo, borderColor: s.colore }}>
        <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ backgroundColor: s.colore }} />
        <span>{s.nome}</span>
      </li>))}
    </ul>
    <p className="mt-3 text-sm text-(--mk-muted)">Colori corrispondenti alle righe della tabella. Gli eventi del mensile mantengono per ora il loro aspetto attuale.</p>
  </Card>;
}
