import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://vmqwtuyscrinpobhkrmr.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtcXd0dXlzY3JpbnBvYmhrcm1yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NTExMjQsImV4cCI6MjA5NjUyNzEyNH0.Widnazqx5YCyuKjG0pFv-IWGVV3FCfg3SB3L33j6Ex4"
);

const COLORS = {
  bg: "#0f0f0f",
  surface: "#1a1a1a",
  border: "#2a2a2a",
  text: "#f0f0f0",
  muted: "#888",
  buy: "#4a9eff",
  sell: "#ff4a4a",
  move: "#4aff9e",
  gold: "#c9a84c",
  sky: "#A1E3F9",
  pink: "#f4a7b9",
};

const styles = {
  app: { minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Inter', -apple-system, sans-serif" },
  nav: { display: "flex", gap: 8, padding: "16px 24px", borderBottom: `1px solid ${COLORS.border}`, background: COLORS.surface, flexWrap: "wrap" },
  navBtn: (active) => ({ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, background: active ? COLORS.gold : "transparent", color: active ? "#000" : COLORS.muted, transition: "all 0.15s" }),
  page: { padding: 24, maxWidth: 1100, margin: "0 auto" },
  card: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, marginBottom: 16 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 20 },
  statCard: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 16 },
  label: { fontSize: 11, color: COLORS.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" },
  value: { fontSize: 22, fontWeight: 600, color: COLORS.text },
  progress: { height: 5, background: "#2a2a2a", borderRadius: 99, overflow: "hidden", marginTop: 8 },
  progressFill: (pct) => ({ height: "100%", width: `${Math.min(pct, 100)}%`, background: COLORS.buy, borderRadius: 99, transition: "width 0.5s" }),
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { textAlign: "left", padding: "10px 12px", borderBottom: `1px solid ${COLORS.border}`, color: COLORS.muted, fontSize: 11, fontWeight: 500, textTransform: "uppercase" },
  td: { padding: "10px 12px", borderBottom: `1px solid ${COLORS.border}`, color: COLORS.text },
  btn: (color) => ({ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, background: color || COLORS.gold, color: color ? "#fff" : "#000" }),
  input: { padding: "8px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#111", color: COLORS.text, fontSize: 13, width: "100%" },
  tag: (type) => ({ display: "inline-block", padding: "2px 10px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: type === "매수" ? "#1a3a5c" : type === "매도" ? "#3a1a1a" : "#1a2a1a", color: type === "매수" ? COLORS.buy : type === "매도" ? COLORS.sell : COLORS.move }),
  modal: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modalBox: { background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: 28, width: "90%", maxWidth: 480 },
  h2: { fontSize: 18, fontWeight: 600, marginBottom: 20, color: COLORS.text },
  h3: { fontSize: 14, fontWeight: 600, marginBottom: 12, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.05em" },
  row: { display: "flex", gap: 12, marginBottom: 12, alignItems: "center" },
  diaryBg: { background: "#A1E3F9", minHeight: "100vh", color: "#0a2a4a" },
};

// ── DASHBOARD ──────────────────────────────────────────────
function Dashboard({ setPage }) {
  const [goals, setGoals] = useState([]);
  const [walletBTC, setWalletBTC] = useState(0);
  const [walletETH, setWalletETH] = useState(0);
  const [walletXRP, setWalletXRP] = useState(0);
  const [chinaCNY, setChinaCNY] = useState(0);
  const [usUSD, setUsUSD] = useState(0);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    supabase.from("coin_goals").select("*").then(({ data }) => data && setGoals(data));
    supabase.from("coin_transactions").select("*").eq("type", "이동").then(({ data }) => {
      if (!data) return;
      setWalletBTC(data.filter(r => r.coin === "BTC").reduce((s, r) => s + Number(r.coin_quantity), 0));
      setWalletETH(data.filter(r => r.coin === "ETH").reduce((s, r) => s + Number(r.coin_quantity), 0));
      setWalletXRP(data.filter(r => r.coin === "XRP").reduce((s, r) => s + Number(r.coin_quantity), 0));
    });
    supabase.from("china_etf").select("amount").then(({ data }) => data && setChinaCNY(data.reduce((s, r) => s + Number(r.amount), 0)));
    supabase.from("us_stocks").select("*").eq("category", "ETF").then(({ data }) => {
      if (!data) return;
      const total = data.reduce((s, r) => s + Number(r.buy_price) * Number(r.quantity), 0);
      setUsUSD(total);
    });
    supabase.from("coin_transactions").select("*").order("created_at", { ascending: false }).limit(5).then(({ data }) => data && setRecent(data));
  }, []);

  const getGoal = (coin) => goals.find(g => g.coin === coin)?.goal_quantity || 0;
  const getPct = (wallet, goal) => goal > 0 ? (wallet / goal) * 100 : 0;

  const sections = [
    { key: "china", emoji: "🇨🇳", title: "중국 ETF", desc: "10종목 · 월별 적립 · CNY 누적" },
    { key: "coin", emoji: "₿", title: "코인", desc: "BTC · ETH · XRP · 지갑 적립" },
    { key: "us", emoji: "🇺🇸", title: "미국주식", desc: "ETF 5종 · 개별주식 5종" },
    { key: "diary", emoji: "👑", title: "투자 성장 일기", desc: "연도별 · 철학 · 깨달음" },
  ];

  return (
    <div style={styles.page}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>Zoa's Investment</div>
        <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>성공투자</h1>
        <div style={{ fontSize: 13, color: COLORS.muted }}>적립식 목표 투자 · 블랙 & 화이트 미니멀</div>
      </div>

      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>목표 진행률 & 누적</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 10 }}>
        {[["BTC", walletBTC, "₿"], ["ETH", walletETH, "Ξ"], ["XRP", walletXRP, "XRP"]].map(([coin, wallet, symbol]) => (
          <div key={coin} style={styles.statCard}>
            <div style={styles.label}>{coin} 지갑 적립</div>
            <div style={styles.value}>{wallet.toFixed(4)} <span style={{ fontSize: 12, color: COLORS.muted }}>/ {getGoal(coin)} {symbol}</span></div>
            <div style={styles.progress}><div style={styles.progressFill(getPct(wallet, getGoal(coin)))} /></div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4, textAlign: "right" }}>{getPct(wallet, getGoal(coin)).toFixed(1)}%</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 28 }}>
        <div style={styles.statCard}>
          <div style={styles.label}>중국 ETF 누적</div>
          <div style={styles.value}>¥{chinaCNY.toLocaleString()} <span style={{ fontSize: 12, color: COLORS.muted }}>CNY</span></div>
          <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 8 }}>누적 매수금액</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.label}>미국 ETF 누적</div>
          <div style={styles.value}>${usUSD.toLocaleString()} <span style={{ fontSize: 12, color: COLORS.muted }}>USD</span></div>
          <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 8 }}>누적 매수금액</div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>투자 섹션</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28 }}>
        {sections.map(s => (
          <div key={s.key} onClick={() => setPage(s.key)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, cursor: "pointer" }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: s.key === "diary" ? "#1a1500" : "#111", border: s.key === "diary" ? `1px solid ${COLORS.pink}` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{s.title}</div>
              <div style={{ fontSize: 12, color: COLORS.muted }}>{s.desc}</div>
            </div>
            <div style={{ color: COLORS.muted, fontSize: 16 }}>›</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>최근 거래</div>
      <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
        <table style={styles.table}>
          <thead><tr><th style={styles.th}>날짜</th><th style={styles.th}>코인</th><th style={styles.th}>CNY</th><th style={styles.th}>수량</th><th style={styles.th}>구분</th></tr></thead>
          <tbody>
            {recent.length === 0 ? <tr><td colSpan={5} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>거래 내역이 없습니다</td></tr> :
              recent.map(r => <tr key={r.id}><td style={styles.td}>{r.date}</td><td style={styles.td}>{r.coin}</td><td style={styles.td}>¥{Number(r.cny_amount).toLocaleString()}</td><td style={styles.td}>{Number(r.coin_quantity).toFixed(5)}</td><td style={styles.td}><span style={styles.tag(r.type)}>{r.type}</span></td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── CHINA ETF ──────────────────────────────────────────────
function ChinaETF() {
  const [records, setRecords] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ year_month: "", stock_name: "", quantity: "", price: "", amount: "" });

  const load = () => supabase.from("china_etf").select("*").order("created_at", { ascending: false }).then(({ data }) => data && setRecords(data));
  useEffect(() => { load(); }, []);

  const totalCNY = records.reduce((s, r) => s + Number(r.amount), 0);

  const stocks = {};
  records.forEach(r => {
    if (!stocks[r.stock_name]) stocks[r.stock_name] = { qty: 0, amount: 0 };
    stocks[r.stock_name].qty += Number(r.quantity);
    stocks[r.stock_name].amount += Number(r.amount);
  });

  const save = async () => {
    await supabase.from("china_etf").insert([{ ...form, quantity: Number(form.quantity), price: Number(form.price), amount: Number(form.amount), type: "매수" }]);
    setShowForm(false); setForm({ year_month: "", stock_name: "", quantity: "", price: "", amount: "" }); load();
  };

  return (
    <div style={styles.page}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>← 대시보드</div>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>🇨🇳 중국 ETF</h1>
        <div style={{ fontSize: 13, color: COLORS.muted }}>10종목 · 월별 적립 · CNY 누적금액</div>
      </div>

      <div style={styles.grid3}>
        <div style={styles.statCard}><div style={styles.label}>총 누적 투자금</div><div style={styles.value}>¥{totalCNY.toLocaleString()}</div><div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>CNY</div></div>
        <div style={styles.statCard}><div style={styles.label}>투자 종목 수</div><div style={styles.value}>{Object.keys(stocks).length} <span style={{ fontSize: 13, color: COLORS.muted }}>/ 10</span></div></div>
        <div style={styles.statCard}><div style={styles.label}>총 거래 건수</div><div style={styles.value}>{records.length}건</div></div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={styles.h3}>종목별 누적 현황</div>
      </div>
      <div style={{ ...styles.card, padding: 0, overflow: "hidden", marginBottom: 20 }}>
        <table style={styles.table}>
          <thead><tr><th style={styles.th}>종목명</th><th style={styles.th}>누적 수량</th><th style={styles.th}>누적 금액 (CNY)</th><th style={styles.th}>평균단가</th></tr></thead>
          <tbody>
            {Object.keys(stocks).length === 0 ? <tr><td colSpan={4} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>종목을 추가해주세요</td></tr> :
              Object.entries(stocks).map(([name, s]) => <tr key={name}><td style={styles.td}>{name}</td><td style={styles.td}>{s.qty.toLocaleString()}</td><td style={styles.td}>¥{s.amount.toLocaleString()}</td><td style={styles.td}>¥{s.qty > 0 ? (s.amount / s.qty).toFixed(4) : "-"}</td></tr>)}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={styles.h3}>월별 적립 기록</div>
        <button style={styles.btn()} onClick={() => setShowForm(true)}>+ 추가</button>
      </div>
      <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
        <table style={styles.table}>
          <thead><tr><th style={styles.th}>연월</th><th style={styles.th}>종목명</th><th style={styles.th}>수량</th><th style={styles.th}>단가</th><th style={styles.th}>금액 (CNY)</th><th style={styles.th}>구분</th></tr></thead>
          <tbody>
            {records.length === 0 ? <tr><td colSpan={6} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>기록을 추가해주세요</td></tr> :
              records.map(r => <tr key={r.id}><td style={styles.td}>{r.year_month}</td><td style={styles.td}>{r.stock_name}</td><td style={styles.td}>{Number(r.quantity).toLocaleString()}</td><td style={styles.td}>¥{Number(r.price).toFixed(4)}</td><td style={styles.td}>¥{Number(r.amount).toLocaleString()}</td><td style={styles.td}><span style={styles.tag("매수")}>매수</span></td></tr>)}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalBox}>
            <div style={styles.h2}>매수 기록 추가</div>
            {[["year_month", "연월 (예: 2026.06)"], ["stock_name", "종목명"], ["quantity", "수량"], ["price", "단가 (CNY)"], ["amount", "금액 (CNY)"]].map(([k, ph]) => (
              <div key={k} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{ph}</div>
                <input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={styles.btn(COLORS.buy)} onClick={save}>저장</button>
              <button style={styles.btn("#333")} onClick={() => setShowForm(false)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── COIN PAGE ──────────────────────────────────────────────
function CoinPage({ setPage }) {
  const [goals, setGoals] = useState([]);
  const [wallets, setWallets] = useState({ BTC: 0, ETH: 0, XRP: 0 });
  const [recent, setRecent] = useState([]);
  const [editGoal, setEditGoal] = useState(null);
  const [goalVal, setGoalVal] = useState("");

  const load = () => {
    supabase.from("coin_goals").select("*").then(({ data }) => data && setGoals(data));
    supabase.from("coin_transactions").select("*").eq("type", "이동").then(({ data }) => {
      if (!data) return;
      const w = { BTC: 0, ETH: 0, XRP: 0 };
      data.forEach(r => { if (w[r.coin] !== undefined) w[r.coin] += Number(r.coin_quantity); });
      setWallets(w);
    });
    supabase.from("coin_transactions").select("*").order("created_at", { ascending: false }).limit(8).then(({ data }) => data && setRecent(data));
  };
  useEffect(() => { load(); }, []);

  const getGoal = (coin) => goals.find(g => g.coin === coin)?.goal_quantity || 0;
  const getPct = (coin) => { const g = getGoal(coin); return g > 0 ? (wallets[coin] / g) * 100 : 0; };

  const saveGoal = async () => {
    await supabase.from("coin_goals").update({ goal_quantity: Number(goalVal) }).eq("coin", editGoal);
    setEditGoal(null); load();
  };

  const coins = [
    { key: "BTC", page: "btc", emoji: "₿", color: "#f7931a" },
    { key: "ETH", page: "eth", emoji: "Ξ", color: "#627eea" },
    { key: "XRP", page: "xrp", emoji: "◈", color: "#4aff9e" },
  ];

  return (
    <div style={styles.page}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>← 대시보드</div>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>₿ 코인</h1>
        <div style={{ fontSize: 13, color: COLORS.muted }}>BTC · ETH · XRP · 지갑 적립 진행률</div>
      </div>

      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", marginBottom: 12 }}>적립 진행률</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 24 }}>
        {coins.map(c => (
          <div key={c.key} style={styles.statCard}>
            <div style={styles.label}>{c.key} 지갑 적립</div>
            <div style={styles.value}>{wallets[c.key].toFixed(4)} <span style={{ fontSize: 11, color: COLORS.muted }}>/ {getGoal(c.key)}</span></div>
            <div style={styles.progress}><div style={styles.progressFill(getPct(c.key))} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <span style={{ fontSize: 11, color: COLORS.muted }}>{getPct(c.key).toFixed(1)}%</span>
              <button onClick={() => { setEditGoal(c.key); setGoalVal(getGoal(c.key)); }} style={{ fontSize: 11, color: COLORS.buy, background: "none", border: "none", cursor: "pointer" }}>✏️ 목표 수정</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", marginBottom: 12 }}>코인별 상세 페이지</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
        {coins.map(c => (
          <div key={c.key} onClick={() => setPage(c.page)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, cursor: "pointer" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: c.color }}>{c.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{c.key === "BTC" ? "Bitcoin · BTC" : c.key === "ETH" ? "Ethereum · ETH" : "Ripple · XRP"}</div>
              <div style={{ fontSize: 12, color: COLORS.muted }}>지갑 {wallets[c.key].toFixed(4)} · 목표 {getGoal(c.key)}</div>
            </div>
            <div style={{ color: COLORS.muted }}>›</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: COLORS.muted, textTransform: "uppercase", marginBottom: 12 }}>최근 코인 거래</div>
      <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
        <table style={styles.table}>
          <thead><tr><th style={styles.th}>날짜</th><th style={styles.th}>코인</th><th style={styles.th}>CNY</th><th style={styles.th}>USDT단가</th><th style={styles.th}>코인단가</th><th style={styles.th}>수량</th><th style={styles.th}>구분</th></tr></thead>
          <tbody>
            {recent.length === 0 ? <tr><td colSpan={7} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>거래 내역이 없습니다</td></tr> :
              recent.map(r => <tr key={r.id}><td style={styles.td}>{r.date}</td><td style={styles.td}>{r.coin}</td><td style={styles.td}>¥{Number(r.cny_amount).toLocaleString()}</td><td style={styles.td}>¥{Number(r.usdt_rate)}</td><td style={styles.td}>${Number(r.coin_price).toLocaleString()}</td><td style={styles.td}>{Number(r.coin_quantity).toFixed(5)}</td><td style={styles.td}><span style={styles.tag(r.type)}>{r.type}</span></td></tr>)}
          </tbody>
        </table>
      </div>

      {editGoal && (
        <div style={styles.modal}>
          <div style={styles.modalBox}>
            <div style={styles.h2}>{editGoal} 목표 수량 수정</div>
            <input style={{ ...styles.input, marginBottom: 16 }} value={goalVal} onChange={e => setGoalVal(e.target.value)} placeholder="목표 수량" />
            <div style={{ display: "flex", gap: 8 }}>
              <button style={styles.btn(COLORS.buy)} onClick={saveGoal}>저장</button>
              <button style={styles.btn("#333")} onClick={() => setEditGoal(null)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── COIN DETAIL (BTC/ETH/XRP) ──────────────────────────────
function CoinDetail({ coin, emoji, color }) {
  const [records, setRecords] = useState([]);
  const [goal, setGoal] = useState(0);
  const [tab, setTab] = useState("매수");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: "", cny_amount: "", usdt_rate: "", coin_price: "", coin_quantity: "", wallet_address: "" });

  const load = () => {
    supabase.from("coin_transactions").select("*").eq("coin", coin).order("created_at", { ascending: false }).then(({ data }) => data && setRecords(data));
    supabase.from("coin_goals").select("*").eq("coin", coin).single().then(({ data }) => data && setGoal(data.goal_quantity));
  };
  useEffect(() => { load(); }, [coin]);

  const walletTotal = records.filter(r => r.type === "이동").reduce((s, r) => s + Number(r.coin_quantity), 0);
  const binanceTotal = records.filter(r => r.type === "매수").reduce((s, r) => s + Number(r.coin_quantity), 0) - records.filter(r => r.type === "매도").reduce((s, r) => s + Number(r.coin_quantity), 0) - walletTotal;
  const totalCNY = records.filter(r => r.type === "매수").reduce((s, r) => s + Number(r.cny_amount), 0);
  const pct = goal > 0 ? (walletTotal / goal) * 100 : 0;

  const filtered = records.filter(r => r.type === tab);

  const save = async () => {
    const usdt_qty = Number(form.usdt_rate) > 0 ? Number(form.cny_amount) / Number(form.usdt_rate) : 0;
    await supabase.from("coin_transactions").insert([{ coin, ...form, cny_amount: Number(form.cny_amount), usdt_rate: Number(form.usdt_rate), coin_price: Number(form.coin_price), coin_quantity: Number(form.coin_quantity), usdt_quantity: usdt_qty, type: tab }]);
    setShowForm(false); setForm({ date: "", cny_amount: "", usdt_rate: "", coin_price: "", coin_quantity: "", wallet_address: "" }); load();
  };

  return (
    <div style={styles.page}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>← 코인</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color }}>{emoji}</div>
          <h1 style={{ fontSize: 22, fontWeight: 600 }}>{coin === "BTC" ? "Bitcoin · BTC" : coin === "ETH" ? "Ethereum · ETH" : "Ripple · XRP"}</h1>
        </div>
      </div>

      <div style={{ ...styles.card, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div><div style={styles.label}>개인지갑 누적</div><div style={{ fontSize: 28, fontWeight: 600 }}>{walletTotal.toFixed(4)} <span style={{ fontSize: 14, color: COLORS.muted }}>{coin}</span></div></div>
          <div style={{ textAlign: "right" }}><div style={styles.label}>목표</div><div style={{ fontSize: 20, color: COLORS.muted }}>{goal} {coin}</div></div>
        </div>
        <div style={styles.progress}><div style={styles.progressFill(pct)} /></div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 12, color: COLORS.muted }}>{pct.toFixed(1)}% 달성</span>
          <span style={{ fontSize: 12, color: COLORS.muted }}>잔여 {Math.max(0, goal - walletTotal).toFixed(4)} {coin}</span>
        </div>
      </div>

      <div style={styles.grid3}>
        <div style={styles.statCard}><div style={styles.label}>🔐 개인지갑</div><div style={styles.value}>{walletTotal.toFixed(4)}</div><div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>적립용</div></div>
        <div style={styles.statCard}><div style={styles.label}>📊 바이낸스</div><div style={styles.value}>{Math.max(0, binanceTotal).toFixed(4)}</div><div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>트레이딩용</div></div>
        <div style={styles.statCard}><div style={styles.label}>💰 총 투자금</div><div style={styles.value}>¥{totalCNY.toLocaleString()}</div><div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>CNY 누적</div></div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["매수", "이동", "매도"].map(t => <button key={t} style={{ ...styles.btn(tab === t ? (t === "매수" ? COLORS.buy : t === "매도" ? COLORS.sell : COLORS.move) : "#222"), color: tab === t ? "#fff" : COLORS.muted }} onClick={() => setTab(t)}>{t === "매수" ? "📥 매수" : t === "이동" ? "🔐 지갑이동" : "📤 매도"}</button>)}
        <button style={{ ...styles.btn(COLORS.gold), marginLeft: "auto" }} onClick={() => setShowForm(true)}>+ 추가</button>
      </div>

      {tab === "매수" && (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead><tr><th style={styles.th}>날짜</th><th style={styles.th}>CNY ✏️</th><th style={styles.th}>USDT단가 ✏️</th><th style={styles.th}>{coin}단가 ✏️</th><th style={{ ...styles.th, color: COLORS.gold }}>USDT수량 🟡</th><th style={{ ...styles.th, color: COLORS.gold }}>{coin}수량 🟡</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={6} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>매수 기록이 없습니다</td></tr> :
                filtered.map(r => {
                  const usdt = Number(r.usdt_rate) > 0 ? (Number(r.cny_amount) / Number(r.usdt_rate)).toFixed(2) : "-";
                  return <tr key={r.id}><td style={styles.td}>{r.date}</td><td style={styles.td}>¥{Number(r.cny_amount).toLocaleString()}</td><td style={styles.td}>¥{r.usdt_rate}</td><td style={styles.td}>${Number(r.coin_price).toLocaleString()}</td><td style={{ ...styles.td, color: COLORS.gold }}>{usdt}</td><td style={{ ...styles.td, color: COLORS.gold }}>{Number(r.coin_quantity).toFixed(6)}</td></tr>;
                })}
            </tbody>
          </table>
        </div>
      )}
      {tab === "이동" && (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead><tr><th style={styles.th}>날짜</th><th style={styles.th}>{coin} 수량</th><th style={styles.th}>지불 CNY</th><th style={styles.th}>지갑주소</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={4} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>이동 기록이 없습니다</td></tr> :
                filtered.map(r => <tr key={r.id}><td style={styles.td}>{r.date}</td><td style={styles.td}>{Number(r.coin_quantity).toFixed(6)}</td><td style={styles.td}>¥{Number(r.cny_amount).toLocaleString()}</td><td style={styles.td}>{r.wallet_address || "-"}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
      {tab === "매도" && (
        <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
          <table style={styles.table}>
            <thead><tr><th style={styles.th}>날짜</th><th style={styles.th}>{coin} 수량</th><th style={styles.th}>매도가 (USDT)</th><th style={styles.th}>수익 (USDT)</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? <tr><td colSpan={4} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>매도 기록이 없습니다</td></tr> :
                filtered.map(r => <tr key={r.id}><td style={styles.td}>{r.date}</td><td style={styles.td}>{Number(r.coin_quantity).toFixed(6)}</td><td style={styles.td}>${Number(r.coin_price).toLocaleString()}</td><td style={styles.td}>{r.usdt_rate}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalBox}>
            <div style={styles.h2}>{tab === "매수" ? "매수" : tab === "이동" ? "지갑 이동" : "매도"} 기록 추가</div>
            {tab === "매수" && <>
              {[["date", "날짜 (예: 2026.06.01)"], ["cny_amount", "CNY 금액"], ["usdt_rate", "USDT 단가 (1USDT=¥X)"], ["coin_price", `${coin} 단가 (USD)`], ["coin_quantity", `${coin} 수량`]].map(([k, ph]) => (
                <div key={k} style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{ph}</div><input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} /></div>
              ))}
              {form.usdt_rate && form.cny_amount && <div style={{ fontSize: 12, color: COLORS.gold, marginBottom: 12 }}>USDT 수량 자동계산: {(Number(form.cny_amount) / Number(form.usdt_rate)).toFixed(2)} USDT</div>}
            </>}
            {tab === "이동" && <>
              {[["date", "날짜"], ["coin_quantity", `${coin} 수량`], ["cny_amount", "지불 CNY"], ["wallet_address", "지갑주소 (일부)"]].map(([k, ph]) => (
                <div key={k} style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{ph}</div><input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} /></div>
              ))}
            </>}
            {tab === "매도" && <>
              {[["date", "날짜"], ["coin_quantity", `${coin} 수량`], ["coin_price", "매도가 (USDT)"], ["usdt_rate", "수익 (USDT)"]].map(([k, ph]) => (
                <div key={k} style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{ph}</div><input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} /></div>
              ))}
            </>}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={styles.btn(tab === "매수" ? COLORS.buy : tab === "매도" ? COLORS.sell : COLORS.move)} onClick={save}>저장</button>
              <button style={styles.btn("#333")} onClick={() => setShowForm(false)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── US STOCKS ──────────────────────────────────────────────
function USStocks() {
  const [etfs, setEtfs] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formCat, setFormCat] = useState("ETF");
  const [form, setForm] = useState({ stock_name: "", buy_date: "", buy_price: "", quantity: "", sell_price: "", sell_quantity: "" });

  const load = () => {
    supabase.from("us_stocks").select("*").eq("category", "ETF").order("created_at").then(({ data }) => data && setEtfs(data));
    supabase.from("us_stocks").select("*").eq("category", "주식").order("created_at").then(({ data }) => data && setStocks(data));
  };
  useEffect(() => { load(); }, []);

  const etfTotal = etfs.reduce((s, r) => s + Number(r.buy_price) * Number(r.quantity), 0);
  const etfProfit = etfs.reduce((s, r) => { const cur = Number(r.sell_price) || Number(r.buy_price); return s + (cur - Number(r.buy_price)) * Number(r.quantity); }, 0);

  const save = async () => {
    await supabase.from("us_stocks").insert([{ ...form, category: formCat, buy_price: Number(form.buy_price), quantity: Number(form.quantity), sell_price: Number(form.sell_price) || 0, sell_quantity: Number(form.sell_quantity) || 0 }]);
    setShowForm(false); setForm({ stock_name: "", buy_date: "", buy_price: "", quantity: "", sell_price: "", sell_quantity: "" }); load();
  };

  return (
    <div style={styles.page}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>← 대시보드</div>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>🇺🇸 미국주식</h1>
        <div style={{ fontSize: 13, color: COLORS.muted }}>ETF 적립 + 개별주식 트레이딩 · 수익률 자동계산</div>
      </div>

      <div style={styles.grid3}>
        <div style={styles.statCard}><div style={styles.label}>ETF 누적 매수금</div><div style={styles.value}>${etfTotal.toLocaleString()}</div></div>
        <div style={styles.statCard}><div style={styles.label}>ETF 평가수익</div><div style={{ ...styles.value, color: etfProfit >= 0 ? COLORS.buy : COLORS.sell }}>{etfProfit >= 0 ? "+" : ""}${etfProfit.toFixed(0)}</div></div>
        <div style={styles.statCard}><div style={styles.label}>개별주식 보유 종목</div><div style={styles.value}>{stocks.length}종목</div></div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={styles.h3}>📈 ETF 적립 (5종목)</div>
        <button style={styles.btn()} onClick={() => { setFormCat("ETF"); setShowForm(true); }}>+ ETF 추가</button>
      </div>
      <div style={{ ...styles.card, padding: 0, overflow: "hidden", marginBottom: 20 }}>
        <table style={styles.table}>
          <thead><tr><th style={styles.th}>종목</th><th style={styles.th}>수량 ✏️</th><th style={styles.th}>평균단가 ✏️</th><th style={styles.th}>현재가 ✏️</th><th style={{ ...styles.th, color: COLORS.gold }}>누적매수금 🟡</th><th style={{ ...styles.th, color: COLORS.gold }}>평가수익 🟡</th><th style={{ ...styles.th, color: COLORS.gold }}>수익률 🟡</th></tr></thead>
          <tbody>
            {etfs.length === 0 ? <tr><td colSpan={7} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>ETF를 추가해주세요</td></tr> :
              etfs.map(r => {
                const total = Number(r.buy_price) * Number(r.quantity);
                const cur = Number(r.sell_price) || Number(r.buy_price);
                const profit = (cur - Number(r.buy_price)) * Number(r.quantity);
                const pct = Number(r.buy_price) > 0 ? ((cur - Number(r.buy_price)) / Number(r.buy_price) * 100).toFixed(2) : 0;
                return <tr key={r.id}><td style={styles.td}><strong>{r.stock_name}</strong></td><td style={styles.td}>{r.quantity}</td><td style={styles.td}>${Number(r.buy_price).toFixed(2)}</td><td style={styles.td}>${cur.toFixed(2)}</td><td style={{ ...styles.td, color: COLORS.gold }}>${total.toFixed(0)}</td><td style={{ ...styles.td, color: profit >= 0 ? COLORS.buy : COLORS.sell }}>{profit >= 0 ? "+" : ""}${profit.toFixed(0)}</td><td style={{ ...styles.td, color: profit >= 0 ? COLORS.buy : COLORS.sell }}>{pct}%</td></tr>;
              })}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={styles.h3}>📊 개별주식 트레이딩 (5종목)</div>
        <button style={styles.btn()} onClick={() => { setFormCat("주식"); setShowForm(true); }}>+ 주식 추가</button>
      </div>
      <div style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
        <table style={styles.table}>
          <thead><tr><th style={styles.th}>종목</th><th style={styles.th}>매수일</th><th style={styles.th}>매수가</th><th style={styles.th}>수량</th><th style={styles.th}>매도가</th><th style={styles.th}>매도수량</th><th style={{ ...styles.th, color: COLORS.gold }}>남은수량 🟡</th><th style={{ ...styles.th, color: COLORS.gold }}>수익 🟡</th><th style={{ ...styles.th, color: COLORS.gold }}>수익률 🟡</th><th style={styles.th}>구분</th></tr></thead>
          <tbody>
            {stocks.length === 0 ? <tr><td colSpan={10} style={{ ...styles.td, textAlign: "center", color: COLORS.muted }}>주식을 추가해주세요</td></tr> :
              stocks.map(r => {
                const remain = Number(r.quantity) - (Number(r.sell_quantity) || 0);
                const profit = Number(r.sell_price) > 0 ? (Number(r.sell_price) - Number(r.buy_price)) * (Number(r.sell_quantity) || 0) : 0;
                const pct = Number(r.sell_price) > 0 && Number(r.buy_price) > 0 ? ((Number(r.sell_price) - Number(r.buy_price)) / Number(r.buy_price) * 100).toFixed(2) : "-";
                return <tr key={r.id}><td style={styles.td}><strong>{r.stock_name}</strong></td><td style={styles.td}>{r.buy_date}</td><td style={styles.td}>${Number(r.buy_price).toFixed(2)}</td><td style={styles.td}>{r.quantity}</td><td style={styles.td}>{Number(r.sell_price) > 0 ? `$${Number(r.sell_price).toFixed(2)}` : "-"}</td><td style={styles.td}>{Number(r.sell_quantity) || "-"}</td><td style={{ ...styles.td, color: COLORS.gold }}>{remain}</td><td style={{ ...styles.td, color: profit >= 0 ? COLORS.buy : COLORS.sell }}>{profit !== 0 ? (profit >= 0 ? "+" : "") + "$" + profit.toFixed(0) : "-"}</td><td style={{ ...styles.td, color: COLORS.buy }}>{pct !== "-" ? pct + "%" : remain > 0 ? "보유중" : "-"}</td><td style={styles.td}><span style={styles.tag(Number(r.sell_quantity) > 0 ? "매도" : "매수")}>{Number(r.sell_quantity) > 0 ? "매도" : "매수"}</span></td></tr>;
              })}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalBox}>
            <div style={styles.h2}>{formCat} 추가</div>
            {formCat === "ETF" ? (
              [["stock_name", "종목명 (예: VOO)"], ["quantity", "수량"], ["buy_price", "평균단가 ($)"], ["sell_price", "현재가 ($) (선택)"]].map(([k, ph]) => (
                <div key={k} style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{ph}</div><input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} /></div>
              ))
            ) : (
              [["stock_name", "종목명 (예: WM)"], ["buy_date", "매수일"], ["buy_price", "매수가 ($)"], ["quantity", "매수수량"], ["sell_price", "매도가 ($) (선택)"], ["sell_quantity", "매도수량 (선택)"]].map(([k, ph]) => (
                <div key={k} style={{ marginBottom: 12 }}><div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 4 }}>{ph}</div><input style={styles.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} /></div>
              ))
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={styles.btn(COLORS.buy)} onClick={save}>저장</button>
              <button style={styles.btn("#333")} onClick={() => setShowForm(false)}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── DIARY ──────────────────────────────────────────────────
function Diary() {
  const [year, setYear] = useState(2026);
  const [entries, setEntries] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ summary: "", insight: "", reflection: "", next_goal: "" });

  const load = () => supabase.from("investment_diary").select("*").eq("year", year).order("month").then(({ data }) => data && setEntries(data));
  useEffect(() => { load(); }, [year]);

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const getEntry = (m) => entries.find(e => e.month === m);

  const save = async () => {
    const existing = getEntry(selected);
    if (existing) {
      await supabase.from("investment_diary").update({ ...form, status: "작성 완료" }).eq("id", existing.id);
    } else {
      await supabase.from("investment_diary").insert([{ year, month: selected, ...form, status: "작성 완료" }]);
    }
    setShowForm(false); load();
  };

  const diaryStyle = {
    minHeight: "100vh",
    background: "#A1E3F9",
    color: "#0a2a4a",
  };

  return (
    <div style={diaryStyle}>
      <div style={{ ...styles.page, paddingTop: 32 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: "#4a7a9b", marginBottom: 4 }}>← 대시보드</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#fff", border: `1.5px solid ${COLORS.pink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>👑</div>
            <h1 style={{ fontSize: 22, fontWeight: 600, color: "#0a2a4a" }}>투자 성장 일기</h1>
          </div>
          <div style={{ fontSize: 13, color: "#3a6058" }}>느낀 점 · 깨달음 · 투자 목표 · 투자 철학</div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {[2026, 2027, 2028].map(y => (
            <button key={y} onClick={() => setYear(y)} style={{ padding: "6px 18px", borderRadius: 99, border: `0.5px solid #8ecfe8`, fontSize: 13, cursor: "pointer", background: year === y ? "#1a3a5a" : "transparent", color: year === y ? "#A1E3F9" : "#1a4a6a", fontWeight: year === y ? 600 : 400 }}>{y}</button>
          ))}
        </div>

        <div style={{ background: "#c8edf8", border: "0.5px solid #8ecfe8", borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: COLORS.pink, fontWeight: 600, marginBottom: 12 }}>📌 나의 투자 철학</div>
          <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: "0.5px solid #8ecfe8" }}>
            <div style={{ fontSize: 12, color: "#e07090", fontWeight: 500, marginBottom: 4 }}>투자 원칙</div>
            <div style={{ fontSize: 13, color: "#0a2a4a", lineHeight: 1.6 }}>여기에 나만의 투자 원칙을 적어보세요.</div>
          </div>
          <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: "0.5px solid #8ecfe8" }}>
            <div style={{ fontSize: 12, color: "#e07090", fontWeight: 500, marginBottom: 4 }}>장기 목표</div>
            <div style={{ fontSize: 13, color: "#0a2a4a", lineHeight: 1.6 }}>10년 후 나는 어떤 투자자가 되어 있을까요?</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "#e07090", fontWeight: 500, marginBottom: 4 }}>나에게 투자란</div>
            <div style={{ fontSize: 13, color: "#0a2a4a", lineHeight: 1.6 }}>자유와 평화를 향한 여정.</div>
          </div>
        </div>

        <div style={{ fontSize: 11, color: "#4a7a9b", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>{year}년 · 월별 기록</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 24 }}>
          {months.map(m => {
            const entry = getEntry(m);
            return (
              <div key={m} onClick={() => { setSelected(m); setForm({ summary: entry?.summary || "", insight: entry?.insight || "", reflection: entry?.reflection || "", next_goal: entry?.next_goal || "" }); setShowForm(true); }}
                style={{ background: "#c8edf8", border: `0.5px solid ${entry ? COLORS.pink : "#8ecfe8"}`, borderRadius: 8, padding: "12px 14px", cursor: "pointer" }}>
                <div style={{ fontSize: 11, color: "#e07090", fontWeight: 500, marginBottom: 4 }}>{String(m).padStart(2, "0")}월</div>
                <div style={{ fontSize: 12, color: "#0a2a4a" }}>{entry?.summary || "미작성"}</div>
                <div style={{ fontSize: 11, color: "#4a7a9b", marginTop: 3 }}>{entry ? "기록 있음 ✓" : "—"}</div>
              </div>
            );
          })}
        </div>

        {showForm && selected && (
          <div style={styles.modal}>
            <div style={{ ...styles.modalBox, background: "#d4f0f8", border: "0.5px solid #8ecfe8" }}>
              <div style={{ ...styles.h2, color: "#0a2a4a" }}>{year}년 {selected}월 기록</div>
              {[["summary", "💡 한줄 요약"], ["insight", "💡 이달의 깨달음"], ["reflection", "😤 실수 & 반성"], ["next_goal", "🎯 다음 달 목표"]].map(([k, ph]) => (
                <div key={k} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, color: "#e07090", fontWeight: 500, marginBottom: 4 }}>{ph}</div>
                  <textarea style={{ ...styles.input, minHeight: 60, resize: "vertical", background: "#c8edf8", color: "#0a2a4a", border: "0.5px solid #8ecfe8" }} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={ph} />
                </div>
              ))}
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ ...styles.btn(), background: "#1a3a5a", color: "#A1E3F9" }} onClick={save}>저장</button>
                <button style={{ ...styles.btn("#aaa"), color: "#0a2a4a" }} onClick={() => setShowForm(false)}>취소</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── APP ────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");

  const navItems = [
    { key: "dashboard", label: "대시보드" },
    { key: "china", label: "🇨🇳 중국 ETF" },
    { key: "coin", label: "₿ 코인" },
    { key: "us", label: "🇺🇸 미국주식" },
    { key: "diary", label: "👑 투자일기" },
  ];

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard setPage={setPage} />;
      case "china": return <ChinaETF />;
      case "coin": return <CoinPage setPage={setPage} />;
      case "btc": return <CoinDetail coin="BTC" emoji="₿" color="#f7931a" />;
      case "eth": return <CoinDetail coin="ETH" emoji="Ξ" color="#627eea" />;
      case "xrp": return <CoinDetail coin="XRP" emoji="◈" color="#4aff9e" />;
      case "us": return <USStocks />;
      case "diary": return <Diary />;
      default: return <Dashboard setPage={setPage} />;
    }
  };

  return (
    <div style={styles.app}>
      <nav style={styles.nav}>
        {navItems.map(n => <button key={n.key} style={styles.navBtn(page === n.key || (n.key === "coin" && ["btc","eth","xrp"].includes(page)))} onClick={() => setPage(n.key)}>{n.label}</button>)}
      </nav>
      {renderPage()}
    </div>
  );
}
