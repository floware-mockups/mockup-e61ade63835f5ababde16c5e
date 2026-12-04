// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("DocumentiRichiesta");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("DocumentiRichiesta");
import { useState } from "react";
import { Button, Dialog, TextArea, useTable, usePrototype } from "../floware";

function dataChiave(testo) {__mk();
  const t = (testo || "").trim();
  return t.includes("/") ? t.split("/").reverse().join("-") : t;
}
function intervallo(testo) {__mk();
  const p = (testo || "").replaceAll("–", "-").replaceAll("—", "-").split("-");
  if (p.length !== 2) return null;
  const t = p.map((v, i) => {__mk();
    const x = v.trim().split(":");
    if (x.length !== 2 || x.some(s => (__mk(), s.length !== 2 || !s.split("").every(c => (__mk(), "0123456789".includes(c)))))) return -1;
    const h = Number(x[0]);
    const m = Number(x[1]);
    if (i === 1 && h === 24 && m === 0) return 1440;
    return h < 24 && m < 60 ? h * 60 + m : -1;
  });
  return t[0] >= 0 && t[1] > t[0] ? t : null;
}

export default function DocumentiRichiesta(props) {__mk();
  const richieste = useTable(props.pageId);
  const calendario = useTable("calendario-palestra");
  const convenzioni = useTable("convenzioni");
  const { notify } = usePrototype();
  const [titolo, setTitolo] = useState("");
  const [testo, setTesto] = useState("");
  if (!richieste) return <span>{props.value}</span>;
  const riga = richieste.rows[props.rowIndex];
  if (!riga) return <span>{props.value}</span>;
  const leggi = n => (__mk(), richieste.column(n) >= 0 ? richieste.value(riga, n) : "");
  const nome = leggi("Richiedente");
  const data = leggi("Data");
  const fascia = leggi("Ora");
  const palestra = leggi("Palestra");
  const stato = leggi("Stato");
  const tempo = intervallo(fascia);
  const pronto = richieste.column("Ora") >= 0 && richieste.column("Tariffa da pagare") >= 0;
  const calcola = () => {__mk();
    if (!pronto) return;
    if (!tempo) {
      richieste.setCell(props.rowIndex, "Tariffa da pagare", "—");
      notify("Orario non valido: usa una fascia nello stesso giorno, come 17:00–19:00. È ammessa la fine alle 24:00.");
      return;
    }
    const durata = tempo[1] - tempo[0];
    const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
    const importo = euro.format(Math.round(durata * 10 / 60 * 100) / 100);
    richieste.setCell(props.rowIndex, "Tariffa da pagare", importo);
    notify("Tariffa aggiornata per " + nome + ": " + importo + " (10 €/ora, frazioni proporzionali).");
  };
  const necessari = ["Richiedente", "Attività", "Data", "Ora", "Tipo uso", "Palestra"];
  const calendarioPronto = calendario && necessari.concat(["Esito verifica"]).every(n => (__mk(), calendario.column(n) >= 0));
  const altre = calendarioPronto ? calendario.rows.filter(r => {__mk();
    const v = n => (__mk(), calendario.value(r, n));
    const stessa = necessari.every(n => (__mk(), n === "Data" ? dataChiave(v(n)) === dataChiave(leggi(n)) : v(n) === leggi(n)));
    return !stessa && v("Esito verifica").toLowerCase() !== "non assegnata" && dataChiave(v("Data")) === dataChiave(data) && v("Palestra").trim() === palestra.trim();
  }) : [];
  const incompleti = !tempo || !data || !palestra || !calendarioPronto || altre.some(r => (__mk(), !intervallo(calendario.value(r, "Ora"))));
  const conflitti = tempo ? altre.filter(r => {__mk();
    const t = intervallo(calendario.value(r, "Ora"));
    return t && tempo[0] < t[1] && t[0] < tempo[1];
  }) : [];
  const dettagli = conflitti.map(r => (__mk(), "- " + calendario.value(r, "Richiedente") + ": " + calendario.value(r, "Ora") + " (" + calendario.value(r, "Esito verifica") + ").")).join("\n");
  const apri = tipo => {__mk();
    const contesto = nome + " — " + leggi("Attività") + "\nImpianto: " + palestra + "\nData: " + data + "\nFascia: " + fascia + "\nTipo uso: " + leggi("Tipo uso") + "\nStato: " + stato;
    const avviso = "\n\nBozza dimostrativa da verificare. Nessun invio effettuato.";
    setTitolo(tipo === "convenzione" ? "Bozza di convenzione" : "Comunicazione per " + nome);
    if (tipo === "convenzione") {
      const collegata = convenzioni && ["Richiedente", "Attività", "Data", "Periodo"].every(n => (__mk(), convenzioni.column(n) >= 0)) ? convenzioni.rows.find(r => (__mk(), convenzioni.value(r, "Richiedente") === nome && convenzioni.value(r, "Attività") === leggi("Attività") && dataChiave(convenzioni.value(r, "Data")) === dataChiave(data))) : null;
      const periodo = collegata ? convenzioni.value(collegata, "Periodo") : "Da definire";
      setTesto("BOZZA DI CONVENZIONE\nTra il Comune e la squadra " + nome + ".\n\n" + contesto + "\nPeriodo indicativo: " + periodo + ". La fascia riguarda la sola data richiesta, senza autorizzare ricorrenze.\nImpegni: rispetto di orari, regolamento, sicurezza e riconsegna degli spazi. Tariffe e condizioni definitive da concordare con l'ufficio.\nLa bozza non costituisce autorizzazione né convenzione sottoscritta.\n" + dettagli + (incompleti ? "\nVerifica calendario incompleta." : "") + avviso);
    } else {
      let corpo = "Richiesta in istruttoria: nessun accoglimento comunicato.";
      if (conflitti.length || stato === "Sovrapposizione") corpo = "Sovrapposizione delle fasce richieste.\n" + (dettagli || "Fasce concorrenti da verificare con l'ufficio.") + "\nSi invita a concordare una fascia alternativa. Questo avviso non modifica esiti o precedenze.";
      else if (incompleti) corpo = "Verifica disponibilità incompleta: controllare dati e calendario prima di comunicare l'accoglimento.";
      else if (["Accolta", "Confermata", "Accettata"].includes(stato)) corpo = "Si comunica l'accoglimento della richiesta come da stato registrato, subordinato a convenzione e regolamento.";
      else if (stato === "Non accolta") corpo = "Richiesta non accolta. Motivazione da completare con l'ufficio; nessuna fascia concorrente rilevata nel confronto corrente.";
      setTesto("Destinatario: " + nome + "\n\n" + corpo + "\n\n" + contesto + avviso);
    }
  };
  return <div className="grid gap-2"><div className="flex flex-wrap items-center gap-2"><span>{props.value}</span><Button variant="secondary" onClick={calcola} disabled={!pronto}>Calcola tariffa</Button></div>{!pronto && <p className="text-sm text-(--mk-muted)">Servono Ora e Tariffa da pagare.</p>}<div className="flex flex-wrap gap-2"><Button variant="link" onClick={() => (__mk(), apri("convenzione"))}>Bozza convenzione</Button><Button variant="link" onClick={() => (__mk(), apri("comunicazione"))}>Comunicazione</Button></div>{titolo && <Dialog title={titolo} onClose={() => (__mk(), setTitolo(""))} footer={<Button onClick={() => (__mk(), setTitolo(""))}>Chiudi</Button>}><p className="text-sm text-(--mk-muted)">Bozza modificabile: riaprendo viene ricreata dai dati correnti.</p><TextArea label="Testo da consultare e copiare" value={testo} onChange={setTesto} rows={18} /></Dialog>}</div>;
}
