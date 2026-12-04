// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("PrecedenzePalestra");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("PrecedenzePalestra");
import { useState } from "react";
import { Button, Card, Dialog, TextArea, useTable, usePrototype } from "../floware";

function giorno(testo) {__mk();
  const t = testo.trim();
  const parti = t.includes("/") ? t.split("/").reverse() : t.split("-");
  if (parti.length !== 3) return "";
  const a = Number(parti[0]);
  const m = Number(parti[1]);
  const g = Number(parti[2]);
  const d = new Date(a, m - 1, g);
  if (a < 1900 || d.getFullYear() !== a || d.getMonth() !== m - 1 || d.getDate() !== g) return "";
  return String(d.getTime());
}
function minuti(testo) {__mk();
  const p = testo.trim().split(":");
  if (p.length !== 2 || !p[0] || !p[1]) return -1;
  const h = Number(p[0]);
  const m = Number(p[1]);
  return Number.isInteger(h) && Number.isInteger(m) && h >= 0 && h < 24 && m >= 0 && m < 60 ? h * 60 + m : -1;
}
function sovrapposte(a, b) {__mk();
  return a.palestra === b.palestra && a.data === b.data && a.inizio < b.fine && b.inizio < a.fine;
}

export default function PrecedenzePalestra(props) {__mk();
  const richieste = useTable("richieste-palestra");
  const calendario = useTable("calendario-palestra");
  const { notify } = usePrototype();
  const [bozza, setBozza] = useState(null);
  const [testo, setTesto] = useState("");
  if (!richieste || !calendario) return <p>Pagine necessarie non disponibili.</p>;
  const nomi = ["Richiedente", "Attività", "Data", "Ora", "Tipo uso", "Palestra"];
  if ([...nomi, "Stato", "Presentazione"].some(n => (__mk(), richieste.column(n) < 0)) || [...nomi, "Esito verifica"].some(n => (__mk(), calendario.column(n) < 0))) return <p>Mancano colonne necessarie alla verifica.</p>;
  const errori = [];
  const elementi = richieste.rows.map((r, i) => {__mk();
    const leggi = n => (__mk(), richieste.value(r, n));
    const fascia = leggi("Ora").replaceAll("–", "-").replaceAll("—", "-").split("-");
    const inizio = minuti(fascia[0] || "");
    const fine = minuti(fascia[1] || "");
    const data = giorno(leggi("Data"));
    const presentazione = giorno(leggi("Presentazione"));
    const palestra = leggi("Palestra").trim();
    const corrispondenze = calendario.rows.map((c, j) => ((__mk(), { c, j }))).filter(x => (__mk(), nomi.every(n => (__mk(), n === "Data" ? giorno(calendario.value(x.c, n)) === data : calendario.value(x.c, n) === leggi(n)))));
    if (!data || !presentazione || !palestra || fascia.length !== 2 || inizio < 0 || fine <= inizio) errori.push("Dati incompleti o non validi nella richiesta " + (i + 1) + ".");
    if (corrispondenze.length !== 1) errori.push("Serve una sola riga corrispondente nel calendario per la richiesta " + (i + 1) + ".");
    return { i, r, nome: leggi("Richiedente"), palestra, data, presentazione: Number(presentazione), inizio, fine, calendario: corrispondenze.length === 1 ? corrispondenze[0].j : -1 };
  });
  const ordinati = [...elementi].sort((a, b) => (__mk(), a.presentazione - b.presentazione || a.i - b.i));
  const accolte = [];
  const escluse = [];
  for (const e of ordinati) {__mk();
    const precedente = accolte.find(a => (__mk(), sovrapposte(a, e)));
    if (precedente) {
      escluse.push({ e, precedente });
    } else {
      const pari = ordinati.find(a => (__mk(), a.i !== e.i && a.presentazione === e.presentazione && sovrapposte(a, e)));
      if (pari) errori.push("Parità di presentazione tra " + e.nome + " e " + pari.nome + ": occorre una decisione istruttoria.");
      accolte.push(e);
    }
  }
  const applica = () => {__mk();
    if (errori.length) return;
    for (const e of elementi) {__mk();
      const esclusa = escluse.some(x => (__mk(), x.e.i === e.i));
      richieste.setCell(e.i, "Stato", esclusa ? "Non accolta" : "Accolta");
      calendario.setCell(e.calendario, "Esito verifica", esclusa ? "Non assegnata" : "Assegnata");
    }
    notify("Esiti aggiornati nelle richieste e nel calendario. Nessuna email inviata.");
  };
  const prepara = x => {__mk();
    const e = x.e;
    setBozza(e.nome);
    setTesto("Destinatario: " + e.nome + "\nOggetto: Mancato accoglimento della richiesta di utilizzo\n\nLa richiesta per " + e.palestra + " del " + richieste.value(e.r, "Data") + ", fascia " + richieste.value(e.r, "Ora") + ", presentata il " + richieste.value(e.r, "Presentazione") + ", non può essere accolta per sovrapposizione con una richiesta presentata anteriormente, il " + richieste.value(x.precedente.r, "Presentazione") + ".\nL'utilizzo nella fascia richiesta non è pertanto consentito. È possibile proporre una fascia alternativa.\n\nBozza dimostrativa da verificare prima dell'invio.");
  };
  return <Card title="Precedenze per data di presentazione">
    <div className="grid gap-3">
      <p>Anteprima: {accolte.length} richieste accoglibili; {escluse.length} non accoglibili. Le fasce adiacenti non sono considerate sovrapposte. In caso di più conflitti, si assegnano le fasce in ordine di presentazione.</p>
      <p className="text-sm text-(--mk-muted)">Date di presentazione dimostrative: verificarle prima di applicare. Il pulsante ricalcola tutti gli esiti, anche quelli già confermati. Una parità non viene risolta automaticamente.</p>
      {errori.length > 0 && <p className="text-(--mk-danger)">{errori.join(" ")}</p>}
      <Button onClick={applica} disabled={errori.length > 0}>Applica precedenze e aggiorna calendario</Button>
      {!errori.length && escluse.map(x => (__mk(), <div key={x.e.i} className="border-t border-(--mk-divider) pt-2"><p>{x.e.nome}: non accoglibile; precedenza a {x.precedente.nome}.</p><Button variant="secondary" onClick={() => (__mk(), prepara(x))}>Predisponi comunicazione</Button></div>))}
      {bozza !== null && <Dialog title={"Bozza per " + bozza} onClose={() => (__mk(), setBozza(null))} footer={<Button onClick={() => (__mk(), setBozza(null))}>Chiudi</Button>}><p>Proposta basata sul confronto corrente. Applicare gli esiti prima di utilizzare la comunicazione. Nessun invio effettuato; modifiche mantenute solo finché la bozza resta aperta.</p><TextArea label="Comunicazione modificabile" value={testo} onChange={setTesto} rows={12} /></Dialog>}
    </div>
  </Card>;
}
