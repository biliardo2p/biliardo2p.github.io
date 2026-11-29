/* Tabellone Live · vista-elenco.js — Elenco delle gare
   I file js/ si caricano in ordine da index.html e condividono le stesse variabili (script classici, non moduli:
   così la regia funziona anche aperta dal disco). L'ordine conta. */
/* ================= vista elenco gare ================= */
/* pulsante "Partite in corso" nella home pubblica: gare in diretta, anche quelle solo con il link (mai le prove); porta al link fisso ?live */
function liveBtnHTML(idx){
  const L = Object.values(idx||{}).filter(g=>g && statoOf(g)==="live" && visOf(g)!=="prova");
  if(!L.length) return "";
  const t = L.length===1 ? [L[0].titolo, L[0].sottotitolo].filter(Boolean).join(" · ") : L.map(g=>g.titolo).filter(Boolean).join(" · ");
  return `<a class="golive" href="?live"><span class="live"><i></i>LIVE</span><span class="gl-t"><b>${L.length===1 ? "Partita in corso" : L.length + " partite in corso"}</b><span>${esc(t)}</span></span><span class="gl-go">Guarda la diretta ›</span></a>`;
}
/* elenco delle gare (29/11/2026): una gara per riga, dalla più recente (data e ora di inizio), divise per mese.
   Le gare LIVE sono evidenziate; lo stato (LIVE / In programma / Finale) è sempre a destra. In regia, ⧉ e 🗑 a fine riga. */
const MESI = ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];
const dShort = (d, o) => { try{ return new Date(d+"T12:00:00").toLocaleDateString("it-IT", o); }catch(e){ return ""; } };
function listHTML(idx, forRegia){
  const items = Object.entries(idx||{}).map(([id,m])=>Object.assign({id}, m)).filter(g=>forRegia || visOf(g)==="pub")   /* gare "solo con il link" e di prova: solo in regia */
    .sort((a,b)=> startKey(b).localeCompare(startKey(a)) || (b.aggiornato||0)-(a.aggiornato||0));
  const row = g => {
    const so = statoOf(g), lv = so==="live";
    const vis = visOf(g)==="prova" ? `<span class="chip prova">PROVA</span>` : visOf(g)==="link" ? `<span class="chip prova lnk">SOLO LINK</span>` : "";
    const st = lv ? `<span class="gst live"><i></i>LIVE</span>` : so==="finita" ? `<span class="gst fin">Finale</span>` : `<span class="gst prog">In programma</span>`;
    const p = arr(g.punti), lunga = okData(g.fine) && g.fine>(g.data||"");
    const res = g.tipo==="torneo" ? (g.vincitore ? `<span class="w">🏆 ${esc(g.vincitore)}</span>` : +g.totale ? `<span class="n">${+g.fatti||0}/${+g.totale||0} incontri</span>` : "")
      : (sd => `<span class="${sd[0][0]}">${esc(sd[0][1])}</span><b>${so==="programmata" && !(+p[0] || +p[1]) ? "–" : sd[0][2] + "–" + sd[1][2]}</b><span class="${sd[1][0]}">${esc(sd[1][1])}</span>`)
        (g.trasferta ? [["a", g.ospite, +p[1]||0], ["h", g.casa, +p[0]||0]] : [["h", g.casa, +p[0]||0], ["a", g.ospite, +p[1]||0]]);
    const quando = [so==="programmata" ? fmtOra(g.ora).replace("ore ", "") : "", lunga ? "→ " + dShort(g.fine, {day:"numeric", month:"short"}) : ""].filter(Boolean).join(" ");
    const href = forRegia ? `?regia&gara=${g.id}` : `?gara=${g.id}`;
    return `<div class="grow${lv ? " on" : ""}${so==="finita" ? " done" : ""}"><a class="glink" href="${href}">
      <span class="gd"><b>${esc(dShort(g.data, {day:"numeric"}))}</b><span>${esc(dShort(g.data, {weekday:"short"}).replace(".", ""))}</span></span>
      <span class="gm"><span class="gl1"><span class="gt">${esc(g.titolo)}${g.sottotitolo ? `<span class="gs"> · ${esc(g.sottotitolo)}</span>` : ""}</span><span class="gx">${vis}${st}</span></span>
        <span class="gr">${res}${quando ? `<span class="gq">${esc(quando)}</span>` : ""}</span></span></a>${forRegia ? delBtnHTML(g) : ""}</div>`;
  };
  let mese = "", out = "";
  items.forEach(g=>{ const m = (g.data||"").slice(0, 7);
    if(m!==mese){ mese = m; out += `<div class="gmese">${m ? esc(MESI[+m.slice(5, 7) - 1] + " " + m.slice(0, 4)) : "Senza data"}</div>`; }
    out += row(g); });
  return items.length ? `<div class="glist">${out}</div>` : `<p class="empty">Nessuna gara ancora pubblicata. Le dirette compariranno qui.</p>`;
}
