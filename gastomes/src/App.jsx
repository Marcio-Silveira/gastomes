import { useState, useMemo } from "react";

const CATEGORIAS_ENTRADA = ["Salário", "Freelance", "Investimentos", "Aluguel recebido", "Outros"];
const CATEGORIAS_SAIDA = ["Moradia", "Alimentação", "Transporte", "Saúde", "Lazer", "Educação", "Roupas", "Assinaturas", "Outros"];

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

const hoje = new Date();

const formatBRL = (v) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

const formatValor = (v, temDados) => temDados ? formatBRL(v) : "—";

const uid = () => Math.random().toString(36).slice(2);

export default function App() {
  const [transacoes, setTransacoes] = useState([]);

  const [mesSel, setMesSel] = useState(hoje.getMonth());
  const [anoSel, setAnoSel] = useState(hoje.getFullYear());
  const [modal, setModal] = useState(null); // null | "entrada" | "saida"
  const [filtro, setFiltro] = useState("todos"); // todos | entrada | saida
  const [form, setForm] = useState({ descricao: "", valor: "", categoria: "" });
  const [deletandoId, setDeletandoId] = useState(null);

  const transacoesMes = useMemo(() =>
    transacoes.filter(t => t.mes === mesSel && t.ano === anoSel),
    [transacoes, mesSel, anoSel]
  );

  const totalEntradas = useMemo(() =>
    transacoesMes.filter(t => t.tipo === "entrada").reduce((s, t) => s + t.valor, 0),
    [transacoesMes]
  );
  const totalSaidas = useMemo(() =>
    transacoesMes.filter(t => t.tipo === "saida").reduce((s, t) => s + t.valor, 0),
    [transacoesMes]
  );
  const saldo = totalEntradas - totalSaidas;

  const lista = useMemo(() =>
    filtro === "todos" ? transacoesMes : transacoesMes.filter(t => t.tipo === filtro),
    [transacoesMes, filtro]
  );

  const abrirModal = (tipo) => {
    setForm({ descricao: "", valor: "", categoria: tipo === "entrada" ? CATEGORIAS_ENTRADA[0] : CATEGORIAS_SAIDA[0] });
    setModal(tipo);
  };

  const salvar = () => {
    if (!form.descricao || !form.valor || isNaN(parseFloat(form.valor))) return;
    setTransacoes(prev => [...prev, {
      id: uid(),
      tipo: modal,
      descricao: form.descricao,
      valor: parseFloat(form.valor),
      categoria: form.categoria,
      mes: mesSel,
      ano: anoSel,
    }]);
    setModal(null);
  };

  const remover = (id) => {
    setTransacoes(prev => prev.filter(t => t.id !== id));
    setDeletandoId(null);
  };

  const anos = Array.from({ length: 5 }, (_, i) => hoje.getFullYear() - 2 + i);

  const porCategoria = useMemo(() => {
    const saidas = transacoesMes.filter(t => t.tipo === "saida");
    const map = {};
    saidas.forEach(t => { map[t.categoria] = (map[t.categoria] || 0) + t.valor; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transacoesMes]);

  const pctSaldo = totalEntradas > 0 ? Math.max(0, Math.min(100, (saldo / totalEntradas) * 100)) : 0;
  const temDados = transacoesMes.length > 0;

  return (
    <div style={s.root}>
      <style>{css}</style>

      {/* HEADER */}
      <header style={s.header}>
        <div style={s.logoRow}>
          <span style={s.logoIcon}>₿</span>
          <div>
            <div style={s.logoTitle}>GastoMês</div>
            <div style={s.logoSub}>seus gastos mês a mês</div>
          </div>
        </div>
        <div style={s.mesSelect}>
          <select style={s.sel} value={mesSel} onChange={e => setMesSel(+e.target.value)}>
            {MESES.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
          <select style={s.sel} value={anoSel} onChange={e => setAnoSel(+e.target.value)}>
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </header>

      <main style={s.main}>
        {/* CARDS */}
        <div style={s.cards}>
          <div style={{ ...s.card, ...s.cardEntrada }}>
            <div style={s.cardLabel}>Entradas</div>
            <div style={s.cardValor}>{formatValor(totalEntradas, temDados)}</div>
            <div style={s.cardIcon}>↑</div>
          </div>
          <div style={{ ...s.card, ...s.cardSaida }}>
            <div style={s.cardLabel}>Saídas</div>
            <div style={s.cardValor}>{formatValor(totalSaidas, temDados)}</div>
            <div style={s.cardIcon}>↓</div>
          </div>
          <div style={{ ...s.card, ...s.cardSaldo, ...(saldo < 0 ? s.cardSaldoNeg : {}) }}>
            <div style={s.cardLabel}>Saldo</div>
            <div style={s.cardValor}>{formatValor(saldo, temDados)}</div>
            <div style={s.cardIcon}>{saldo >= 0 ? "✓" : "!"}</div>
          </div>
        </div>

        {/* BARRA SALDO */}
        {totalEntradas > 0 && (
          <div style={s.barraWrap}>
            <div style={s.barraLabel}>
              <span>Saídas {totalEntradas > 0 ? Math.round((totalSaidas / totalEntradas) * 100) : 0}%</span>
              <span>Sobra {Math.round(pctSaldo)}%</span>
            </div>
            <div style={s.barra}>
              <div style={{ ...s.barraFill, width: `${Math.min(100, (totalSaidas / totalEntradas) * 100)}%` }} />
            </div>
          </div>
        )}

        <div style={s.grid}>
          {/* LISTA */}
          <section style={s.section}>
            <div style={s.sectionHead}>
              <div style={s.sectionTitle}>Transações</div>
              <div style={s.filtros}>
                {["todos","entrada","saida"].map(f => (
                  <button key={f} style={{ ...s.filtroBtn, ...(filtro === f ? s.filtroBtnAtivo : {}) }}
                    onClick={() => setFiltro(f)}>
                    {f === "todos" ? "Todos" : f === "entrada" ? "Entradas" : "Saídas"}
                  </button>
                ))}
              </div>
            </div>

            <div style={s.listWrap}>
              {lista.length === 0 ? (
                <div style={s.vazio}>Nenhuma transação neste período</div>
              ) : (
                lista.slice().reverse().map(t => (
                  <div key={t.id} style={{ ...s.item, ...(t.tipo === "entrada" ? s.itemEntrada : s.itemSaida) }}
                    className="item-row">
                    <div style={s.itemIcon}>{t.tipo === "entrada" ? "↑" : "↓"}</div>
                    <div style={s.itemInfo}>
                      <div style={s.itemDesc}>{t.descricao}</div>
                      <div style={s.itemCat}>{t.categoria}</div>
                    </div>
                    <div style={s.itemValor}>
                      <span style={{ color: t.tipo === "entrada" ? "#4ade80" : "#f87171" }}>
                        {t.tipo === "entrada" ? "+" : "-"}{formatBRL(t.valor)}
                      </span>
                    </div>
                    {deletandoId === t.id ? (
                      <div style={s.delConfirm}>
                        <button style={s.delSim} onClick={() => remover(t.id)}>✓</button>
                        <button style={s.delNao} onClick={() => setDeletandoId(null)}>✕</button>
                      </div>
                    ) : (
                      <button style={s.delBtn} onClick={() => setDeletandoId(t.id)} title="Remover">×</button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div style={s.botoes}>
              <button style={{ ...s.btn, ...s.btnEntrada }} onClick={() => abrirModal("entrada")}>
                + Entrada
              </button>
              <button style={{ ...s.btn, ...s.btnSaida }} onClick={() => abrirModal("saida")}>
                + Saída
              </button>
            </div>
          </section>

          {/* CATEGORIAS */}
          {porCategoria.length > 0 && (
            <section style={s.section}>
              <div style={s.sectionTitle} className="mb-4">Saídas por Categoria</div>
              <div style={s.catList}>
                {porCategoria.map(([cat, val]) => {
                  const pct = totalSaidas > 0 ? (val / totalSaidas) * 100 : 0;
                  return (
                    <div key={cat} style={s.catItem}>
                      <div style={s.catRow}>
                        <span style={s.catNome}>{cat}</span>
                        <span style={s.catVal}>{formatBRL(val)}</span>
                      </div>
                      <div style={s.catBarra}>
                        <div style={{ ...s.catBarraFill, width: `${pct}%` }} />
                      </div>
                      <div style={s.catPct}>{Math.round(pct)}% das saídas</div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* MODAL */}
      {modal && (
        <div style={s.overlay} onClick={() => setModal(null)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <div style={s.modalTitle}>
              {modal === "entrada" ? "Nova Entrada" : "Nova Saída"}
            </div>

            <label style={s.label}>Descrição</label>
            <input style={s.input} placeholder="Ex: Salário, Mercado..."
              value={form.descricao}
              onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
            />

            <label style={s.label}>Valor (R$)</label>
            <input style={s.input} type="number" placeholder="0,00" min="0"
              value={form.valor}
              onChange={e => setForm(f => ({ ...f, valor: e.target.value }))}
            />

            <label style={s.label}>Categoria</label>
            <select style={s.input} value={form.categoria}
              onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}>
              {(modal === "entrada" ? CATEGORIAS_ENTRADA : CATEGORIAS_SAIDA).map(c =>
                <option key={c} value={c}>{c}</option>
              )}
            </select>

            <div style={s.modalBtns}>
              <button style={{ ...s.btn, flex: 1, background: "#2a2a3a", color: "#aaa" }}
                onClick={() => setModal(null)}>Cancelar</button>
              <button style={{ ...s.btn, flex: 1, ...(modal === "entrada" ? s.btnEntrada : s.btnSaida) }}
                onClick={salvar}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  root: { minHeight: "100vh", background: "#0f0f1a", color: "#e8e8f0", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", display: "flex", flexDirection: "column" },
  header: { padding: "1.25rem 1.5rem", background: "#13131f", borderBottom: "1px solid #1e1e30", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" },
  logoRow: { display: "flex", alignItems: "center", gap: "0.75rem" },
  logoIcon: { fontSize: "1.8rem", background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  logoTitle: { fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.02em", color: "#f0f0ff" },
  logoSub: { fontSize: "0.7rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.08em" },
  mesSelect: { display: "flex", gap: "0.5rem" },
  sel: { background: "#1e1e30", border: "1px solid #2e2e45", color: "#e0e0f0", borderRadius: "8px", padding: "0.45rem 0.75rem", fontSize: "0.85rem", cursor: "pointer", outline: "none" },
  main: { padding: "1.5rem", maxWidth: "900px", margin: "0 auto", width: "100%", flex: 1 },
  cards: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "1.25rem" },
  card: { borderRadius: "14px", padding: "1.25rem 1rem", position: "relative", overflow: "hidden", border: "1px solid transparent" },
  cardEntrada: { background: "linear-gradient(135deg,#052e16,#0f2a1a)", borderColor: "#166534" },
  cardSaida: { background: "linear-gradient(135deg,#2d0707,#1c0a0a)", borderColor: "#7f1d1d" },
  cardSaldo: { background: "linear-gradient(135deg,#1a1040,#0d0a2a)", borderColor: "#4338ca" },
  cardSaldoNeg: { background: "linear-gradient(135deg,#2d0707,#1c0a0a)", borderColor: "#7f1d1d" },
  cardLabel: { fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#888", marginBottom: "0.5rem" },
  cardValor: { fontSize: "1.3rem", fontWeight: 700, color: "#f0f0ff", lineHeight: 1 },
  cardIcon: { position: "absolute", top: "0.75rem", right: "1rem", fontSize: "1.4rem", opacity: 0.15, fontWeight: 900 },
  barraWrap: { marginBottom: "1.5rem" },
  barraLabel: { display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#666", marginBottom: "0.4rem" },
  barra: { height: "6px", background: "#1e1e30", borderRadius: "99px", overflow: "hidden" },
  barraFill: { height: "100%", background: "linear-gradient(90deg,#f87171,#fb923c)", borderRadius: "99px", transition: "width 0.5s ease" },
  grid: { display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.25rem", alignItems: "start" },
  section: { background: "#13131f", borderRadius: "16px", padding: "1.25rem", border: "1px solid #1e1e30" },
  sectionHead: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" },
  sectionTitle: { fontWeight: 700, fontSize: "0.9rem", color: "#c0c0d8", textTransform: "uppercase", letterSpacing: "0.06em" },
  filtros: { display: "flex", gap: "0.35rem" },
  filtroBtn: { background: "transparent", border: "1px solid #2a2a3a", color: "#666", borderRadius: "99px", padding: "0.25rem 0.75rem", fontSize: "0.75rem", cursor: "pointer", transition: "all 0.2s" },
  filtroBtnAtivo: { background: "#a78bfa22", borderColor: "#a78bfa", color: "#a78bfa" },
  listWrap: { minHeight: "200px", maxHeight: "380px", overflowY: "auto", marginBottom: "1rem" },
  vazio: { display: "flex", alignItems: "center", justifyContent: "center", height: "180px", color: "#444", fontSize: "0.85rem" },
  item: { display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 0.5rem", borderBottom: "1px solid #1a1a28", borderRadius: "8px", marginBottom: "2px" },
  itemEntrada: { borderLeft: "3px solid #4ade80" },
  itemSaida: { borderLeft: "3px solid #f87171" },
  itemIcon: { fontSize: "1rem", width: "28px", height: "28px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1e1e30", flexShrink: 0 },
  itemInfo: { flex: 1, minWidth: 0 },
  itemDesc: { fontSize: "0.875rem", fontWeight: 600, color: "#e0e0f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  itemCat: { fontSize: "0.7rem", color: "#555", marginTop: "1px" },
  itemValor: { fontSize: "0.9rem", fontWeight: 700, whiteSpace: "nowrap" },
  delBtn: { background: "none", border: "none", color: "#444", fontSize: "1.2rem", cursor: "pointer", padding: "0 0.25rem", lineHeight: 1, flexShrink: 0 },
  delConfirm: { display: "flex", gap: "0.25rem", flexShrink: 0 },
  delSim: { background: "#4ade8022", border: "1px solid #4ade80", color: "#4ade80", borderRadius: "6px", padding: "2px 8px", cursor: "pointer", fontSize: "0.75rem" },
  delNao: { background: "#f8717122", border: "1px solid #f87171", color: "#f87171", borderRadius: "6px", padding: "2px 8px", cursor: "pointer", fontSize: "0.75rem" },
  botoes: { display: "flex", gap: "0.75rem" },
  btn: { flex: 1, padding: "0.7rem 1rem", borderRadius: "10px", border: "none", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", transition: "opacity 0.2s, transform 0.1s", letterSpacing: "0.02em" },
  btnEntrada: { background: "linear-gradient(135deg,#16a34a,#15803d)", color: "#fff" },
  btnSaida: { background: "linear-gradient(135deg,#dc2626,#b91c1c)", color: "#fff" },
  catList: { display: "flex", flexDirection: "column", gap: "1rem" },
  catItem: {},
  catRow: { display: "flex", justifyContent: "space-between", marginBottom: "0.35rem" },
  catNome: { fontSize: "0.82rem", color: "#c0c0d8" },
  catVal: { fontSize: "0.82rem", fontWeight: 700, color: "#f0f0ff" },
  catBarra: { height: "5px", background: "#1e1e30", borderRadius: "99px", overflow: "hidden", marginBottom: "0.25rem" },
  catBarraFill: { height: "100%", background: "linear-gradient(90deg,#a78bfa,#60a5fa)", borderRadius: "99px", transition: "width 0.5s ease" },
  catPct: { fontSize: "0.68rem", color: "#444" },
  overlay: { position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, backdropFilter: "blur(4px)" },
  modal: { background: "#18182a", borderRadius: "18px", padding: "2rem", width: "min(420px, 92vw)", border: "1px solid #2e2e45" },
  modalTitle: { fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.5rem", color: "#f0f0ff" },
  label: { display: "block", fontSize: "0.75rem", color: "#666", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.4rem" },
  input: { width: "100%", background: "#0f0f1a", border: "1px solid #2e2e45", color: "#e0e0f0", borderRadius: "10px", padding: "0.7rem 0.85rem", fontSize: "0.9rem", marginBottom: "1rem", boxSizing: "border-box", outline: "none" },
  modalBtns: { display: "flex", gap: "0.75rem", marginTop: "0.5rem" },
};

const css = `
  * { box-sizing: border-box; }
  body { margin: 0; }
  select option { background: #1e1e30; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #2e2e45; border-radius: 99px; }
  .item-row:hover { background: #1a1a2a; }
  button:active { transform: scale(0.97); }
  @media (max-width: 640px) {
    div[style*="grid-template-columns: 1fr 340px"] { grid-template-columns: 1fr !important; }
    div[style*="grid-template-columns: repeat(3"] { grid-template-columns: 1fr 1fr !important; }
  }
`;
