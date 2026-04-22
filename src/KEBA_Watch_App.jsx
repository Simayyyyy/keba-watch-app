import { useState, useEffect } from "react";

// iPhone 13 specs: 390 x 844pt logical resolution
const W = 390;
const H = 844;
const STATUS_H = 47;   // iOS status bar incl. notch safe area
const NOTCH_W = 126;
const NOTCH_H = 30;
const HOME_IND_H = 34; // home indicator safe area
const NAV_H = 49;      // tab bar height (iOS standard)
const CORNER = 47;     // screen corner radius

const GOLD      = "#C9A84C";
const DARK      = "#111111";
const BG        = "#F7F6F3";
const CARD      = "#FFFFFF";
const GRAY      = "#8A8A8E";
const LINE      = "#E8E4DE";
const RED       = "#C0392B";
const GREEN     = "#27AE60";
const BLUE      = "#2471A3";

const SCROLLABLE_H = H - STATUS_H - NAV_H - HOME_IND_H;

// ── helpers ──────────────────────────────────────────────
function T({ children, size = 14, weight = 400, color = DARK, style = {}, upper = false, tracking = 0 }) {
  return (
    <span style={{ fontSize: size, fontWeight: weight, color, letterSpacing: tracking, textTransform: upper ? "uppercase" : "none", fontFamily: "inherit", lineHeight: 1.4, ...style }}>
      {children}
    </span>
  );
}
function P({ children, style = {} }) {
  return <div style={{ margin: 0, ...style }}>{children}</div>;
}
function Card({ children, style = {}, pad = 16 }) {
  return (
    <div style={{ background: CARD, borderRadius: 16, border: `1px solid ${LINE}`, padding: pad, ...style }}>
      {children}
    </div>
  );
}
function Divider() {
  return <div style={{ height: 1, background: LINE, margin: "0" }} />;
}

// ── data ─────────────────────────────────────────────────
const user = { name: "Margaret", age: 74, watchColor: "gold", battery: 82, status: "safe", location: "Home" };

const log = [
  { time: "09:14", label: "Morning walk detected",              icon: "🚶", type: "activity" },
  { time: "08:55", label: "Watch fully charged",                icon: "⚡", type: "charge"   },
  { time: "07:30", label: "Watch put on",                       icon: "⌚", type: "info"     },
  { time: "Yesterday, 22:01", label: "Watch removed for night", icon: "🌙", type: "info"     },
  { time: "Yesterday, 18:45", label: "Activity spike — safe",   icon: "✅", type: "ok"       },
  { time: "Yesterday, 14:22", label: "2-hour charge completed", icon: "⚡", type: "charge"   },
];

const contacts = [
  { name: "Dr. Hoffmann",   role: "General Practitioner", phone: "+43 1 234 5678",   initial: "H", color: BLUE  },
  { name: "Thomas Uslu",    role: "Son",                  phone: "+43 660 987 6543",  initial: "T", color: GREEN },
  { name: "Red Cross Wien", role: "Emergency Services",   phone: "144",               initial: "🚑",color: RED   },
];

// ── subcomponents ─────────────────────────────────────────
function WatchSVG({ size = 88, color = "gold" }) {
  const m = color === "gold" ? "#C9A84C" : "#ADADAD";
  const h = color === "gold" ? "#8B6914" : "#555";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <rect x="36" y="0"  width="28" height="18" rx="4" fill={m} opacity="0.65" />
      <rect x="36" y="82" width="28" height="18" rx="4" fill={m} opacity="0.65" />
      <circle cx="50" cy="50" r="28" fill={m} />
      <circle cx="50" cy="50" r="22" fill="#F4F3EE" />
      <line x1="50" y1="50" x2="50" y2="34" stroke={h} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="50" y1="50" x2="63" y2="43" stroke={h} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="50" cy="50" r="2.2" fill={h} />
    </svg>
  );
}

function BattBadge({ level }) {
  const c = level > 30 ? GOLD : RED;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <div style={{ width: 24, height: 12, border: `1.8px solid ${c}`, borderRadius: 3, padding: "1px 2px", position: "relative", display: "flex", alignItems: "center" }}>
        <div style={{ width: `${level}%`, height: "100%", background: c, borderRadius: 1 }} />
        <div style={{ position: "absolute", right: -4, top: "50%", transform: "translateY(-50%)", width: 2.5, height: 5, background: c, borderRadius: "0 1px 1px 0" }} />
      </div>
      <T size={11} weight={600} color={c}>{level}%</T>
    </div>
  );
}

function SafeBadge({ status }) {
  const ok = status === "safe";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: ok ? "#EAFAF1" : "#FDEDEC", border: `1px solid ${ok ? GREEN : RED}`, borderRadius: 20, padding: "4px 11px" }}>
      <div style={{ width: 7, height: 7, borderRadius: "50%", background: ok ? GREEN : RED }} />
      <T size={12} weight={700} color={ok ? GREEN : RED}>{ok ? "Safe" : "FALL DETECTED"}</T>
    </div>
  );
}

function Toggle({ on, set }) {
  return (
    <div onClick={() => set(!on)} style={{ width: 51, height: 31, borderRadius: 16, background: on ? GOLD : "#E5E5EA", cursor: "pointer", position: "relative", transition: "background .2s", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: 2, left: on ? 22 : 2, width: 27, height: 27, borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: "0 2px 6px rgba(0,0,0,.25)" }} />
    </div>
  );
}

// ── screens ───────────────────────────────────────────────
function HomeScreen({ u, onFall }) {
  return (
    <div style={{ padding: "6px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>

      {/* Hero status card */}
      <div style={{ background: DARK, borderRadius: 22, padding: "20px 20px 16px", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <T size={10} color="#888" upper tracking={1}>Monitoring</T>
            <P style={{ marginTop: 3, marginBottom: 10 }}><T size={22} weight={700} color="#fff">{u.name}</T></P>
            <SafeBadge status={u.status} />
            <P style={{ marginTop: 9 }}><T size={12} color="#999">📍 {u.location} &nbsp;·&nbsp; Just now</T></P>
          </div>
          <WatchSVG size={88} color={u.watchColor} />
        </div>
        <Divider />
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 14 }}>
          {[
            { label: "Watch Battery", value: <BattBadge level={u.battery} /> },
            { label: "Pin Status",    value: <T size={13} weight={600} color={GREEN}>Active</T> },
            { label: "AI Mode",       value: <T size={13} weight={600} color={GOLD}>Predictive</T> },
          ].map(({ label, value }) => (
            <div key={label}>
              <P style={{ marginBottom: 4 }}><T size={10} color="#777" upper tracking={0.5}>{label}</T></P>
              {value}
            </div>
          ))}
        </div>
      </div>

      {/* Stat tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[
          { label: "Steps Today",  value: "1,240", sub: "Moderate activity", icon: "🚶" },
          { label: "Fall Events",  value: "0",     sub: "Last 30 days",      icon: "✅" },
        ].map(card => (
          <Card key={card.label}>
            <T size={22}>{card.icon}</T>
            <P style={{ marginTop: 6 }}><T size={24} weight={700}>{card.value}</T></P>
            <P style={{ marginTop: 2 }}><T size={11} weight={600} color={GRAY} upper tracking={0.3}>{card.label}</T></P>
            <P><T size={11} color={GRAY}>{card.sub}</T></P>
          </Card>
        ))}
      </div>

      {/* Recent activity */}
      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 16px 10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <T size={15} weight={700}>Recent Activity</T>
          <T size={12} color={GOLD} weight={600}>See all</T>
        </div>
        {log.slice(0, 3).map((item, i) => (
          <div key={i}>
            {i > 0 && <Divider />}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px" }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: BG, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>{item.icon}</div>
              <div style={{ flex: 1 }}>
                <T size={13} weight={600}>{item.label}</T>
                <P><T size={11} color={GRAY}>{item.time}</T></P>
              </div>
            </div>
          </div>
        ))}
      </Card>

      {/* Demo button */}
      <button onClick={onFall} style={{ width: "100%", padding: "13px", background: "#FDF0EE", border: `1.5px dashed ${RED}`, borderRadius: 14, color: RED, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
        Simulate Fall Alert (Demo)
      </button>
    </div>
  );
}

function ActivityScreen() {
  const bars = [62, 48, 85, 36, 71, 90, 0];
  return (
    <div style={{ padding: "6px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>

      {/* Week chart */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <T size={15} weight={700}>Weekly Steps</T>
          <T size={12} color={GOLD} weight={600}>April 2026</T>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, alignItems: "flex-end", height: 72 }}>
          {["M","T","W","T","F","S","S"].map((d, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end", gap: 5 }}>
              <div style={{ width: "80%", height: bars[i] === 0 ? 4 : `${bars[i]}%`, background: i === 6 ? LINE : i === 4 ? GOLD : GOLD, borderRadius: 4, opacity: i === 6 ? 0.3 : i === 4 ? 1 : 0.65 }} />
              <T size={10} color={i === 4 ? GOLD : GRAY} weight={i === 4 ? 700 : 400}>{d}</T>
            </div>
          ))}
        </div>
      </Card>

      {/* Log */}
      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 16px 10px" }}>
          <T size={15} weight={700}>Activity Log</T>
        </div>
        {log.map((item, i) => (
          <div key={i}>
            {i > 0 && <Divider />}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                background: item.type === "ok" ? "#EAFAF1" : item.type === "charge" ? "#FEF9E7" : BG,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                {item.icon}
              </div>
              <div style={{ flex: 1 }}>
                <T size={13} weight={600}>{item.label}</T>
                <P><T size={11} color={GRAY}>{item.time}</T></P>
              </div>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function ContactsScreen() {
  return (
    <div style={{ padding: "6px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* SOS */}
      <div style={{ background: RED, borderRadius: 22, padding: "24px 20px", textAlign: "center" }}>
        <T size={11} color="rgba(255,255,255,0.75)" upper tracking={1}>Emergency</T>
        <P style={{ marginTop: 4, marginBottom: 18 }}><T size={20} weight={700} color="#fff">Call for Help</T></P>
        <button style={{ background: "#fff", border: "none", borderRadius: "50%", width: 70, height: 70, fontSize: 28, cursor: "pointer", boxShadow: "0 4px 18px rgba(0,0,0,0.3)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>🆘</button>
        <P style={{ marginTop: 12 }}><T size={12} color="rgba(255,255,255,0.65)">Notifies all contacts simultaneously</T></P>
      </div>

      <T size={13} weight={700} color={GRAY} upper tracking={0.5} style={{ paddingLeft: 4 }}>Emergency Contacts</T>

      {contacts.map((c, i) => (
        <Card key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: "50%", background: `${c.color}18`, border: `1.5px solid ${c.color}40`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: i === 2 ? 22 : 17, fontWeight: 700, color: c.color, flexShrink: 0 }}>
            {c.initial}
          </div>
          <div style={{ flex: 1 }}>
            <T size={15} weight={700}>{c.name}</T>
            <P><T size={12} color={GRAY}>{c.role}</T></P>
            <P><T size={12} color={GRAY}>{c.phone}</T></P>
          </div>
          <button style={{ background: `${GOLD}18`, border: `1.5px solid ${GOLD}50`, borderRadius: 10, padding: "7px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer", color: GOLD, fontFamily: "inherit" }}>Call</button>
        </Card>
      ))}
    </div>
  );
}

function SettingsScreen({ u }) {
  const [ai, setAi]   = useState(true);
  const [faf, setFaf] = useState(true);
  const [notif, setNotif] = useState(true);
  const [watchColor, setWatchColor] = useState(u.watchColor);

  return (
    <div style={{ padding: "6px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Watch card */}
      <div style={{ background: DARK, borderRadius: 22, padding: "20px", display: "flex", alignItems: "center", gap: 18 }}>
        <WatchSVG size={80} color={watchColor} />
        <div>
          <T size={10} color="#777" upper tracking={0.8}>Connected Device</T>
          <P style={{ marginTop: 3 }}><T size={17} weight={700} color="#fff">Margaret's Watch</T></P>
          <P style={{ marginTop: 2 }}><T size={12} color="#aaa">{watchColor === "gold" ? "Gold" : "Silver"} Edition &nbsp;·&nbsp; v2.3.1</T></P>
          <P style={{ marginTop: 8 }}><BattBadge level={u.battery} /></P>
        </div>
      </div>

      <T size={13} weight={700} color={GRAY} upper tracking={0.5} style={{ paddingLeft: 4 }}>Preferences</T>

      {/* Toggles */}
      <Card pad={0} style={{ overflow: "hidden" }}>
        {[
          { label: "AI Predictive Mode",   sub: "Anticipates falls before they happen", val: ai,    set: setAi    },
          { label: "False Alarm Filter",   sub: "AI-assisted motion discrimination",    val: faf,   set: setFaf   },
          { label: "Push Notifications",   sub: "Receive alerts on this iPhone",        val: notif, set: setNotif },
        ].map((row, i) => (
          <div key={i}>
            {i > 0 && <Divider />}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <T size={14} weight={600}>{row.label}</T>
                <P><T size={12} color={GRAY}>{row.sub}</T></P>
              </div>
              <Toggle on={row.val} set={row.set} />
            </div>
          </div>
        ))}
      </Card>

      <T size={13} weight={700} color={GRAY} upper tracking={0.5} style={{ paddingLeft: 4 }}>Watch Finish</T>

      <Card style={{ display: "flex", gap: 20 }}>
        {["gold", "silver"].map(c => (
          <button key={c} onClick={() => setWatchColor(c)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: c === "gold" ? "#C9A84C" : "#ADADAD",
              border: watchColor === c ? `3px solid ${DARK}` : "3px solid transparent",
              boxShadow: watchColor === c ? "0 0 0 2px #fff, 0 0 0 4px " + DARK : "none" }} />
            <T size={12} weight={watchColor === c ? 700 : 400} color={watchColor === c ? DARK : GRAY} style={{ textTransform: "capitalize" }}>{c}</T>
          </button>
        ))}
      </Card>
    </div>
  );
}

function FallAlert({ onDismiss }) {
  const [n, setN] = useState(30);
  useEffect(() => {
    if (n <= 0) return;
    const t = setTimeout(() => setN(x => x - 1), 1000);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.82)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, borderRadius: CORNER }}>
      <div style={{ background: "#fff", borderRadius: 24, padding: 28, width: "100%", textAlign: "center" }}>
        <div style={{ width: 68, height: 68, borderRadius: "50%", background: "#FDEDEC", margin: "0 auto 14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, border: `3px solid ${RED}` }}>⚠️</div>
        <P style={{ marginBottom: 6 }}><T size={22} weight={700} color={RED}>Fall Detected</T></P>
        <P style={{ marginBottom: 3 }}><T size={15} weight={600}>Margaret's KEBA Watch</T></P>
        <P style={{ marginBottom: 18 }}><T size={13} color={GRAY}>📍 Home — Living Room</T></P>
        <div style={{ background: "#FDF0EE", borderRadius: 14, padding: "12px 16px", marginBottom: 18 }}>
          <T size={13} color={RED}>Emergency contacts notified in</T>
          <P style={{ marginTop: 4 }}><T size={36} weight={700} color={RED}>{n}s</T></P>
        </div>
        <button onClick={onDismiss} style={{ width: "100%", padding: 14, background: RED, border: "none", borderRadius: 14, color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", marginBottom: 10, fontFamily: "inherit" }}>
          Call Emergency Services
        </button>
        <button onClick={onDismiss} style={{ width: "100%", padding: 14, background: "#F2F2F7", border: "none", borderRadius: 14, color: DARK, fontWeight: 600, fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}>
          Margaret is OK — Cancel
        </button>
      </div>
    </div>
  );
}

// ── iOS Status Bar ────────────────────────────────────────
function StatusBar() {
  const [time, setTime] = useState(() => {
    const d = new Date();
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`;
  });
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setTime(`${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`);
    }, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ height: STATUS_H, display: "flex", alignItems: "flex-end", paddingBottom: 10, paddingLeft: 20, paddingRight: 20, position: "relative", flexShrink: 0 }}>
      {/* Notch */}
      <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: NOTCH_W, height: NOTCH_H, background: "#000", borderRadius: "0 0 20px 20px", zIndex: 10 }} />
      {/* Time */}
      <span style={{ fontSize: 15, fontWeight: 700, color: DARK, fontFamily: "inherit", flex: 1 }}>{time}</span>
      {/* Icons */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {/* Signal bars */}
        <svg width="17" height="12" viewBox="0 0 17 12">
          {[0,1,2,3].map(i => <rect key={i} x={i*4.5} y={12-(i+1)*3} width="3.5" height={(i+1)*3} rx="1" fill={DARK} />)}
        </svg>
        {/* WiFi */}
        <svg width="16" height="12" viewBox="0 0 16 12">
          <path d="M8 10a1.5 1.5 0 110 3 1.5 1.5 0 010-3z" fill={DARK} />
          <path d="M3.5 7C5 5.2 6.4 4.5 8 4.5s3 .7 4.5 2.5" stroke={DARK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M1 4C3.5 1.2 5.6 0 8 0s4.5 1.2 7 4" stroke={DARK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
        {/* Battery */}
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x="0" y="1" width="21" height="10" rx="2.5" stroke={DARK} strokeWidth="1.5" fill="none" />
          <rect x="1.5" y="2.5" width="15" height="7" rx="1.5" fill={DARK} />
          <path d="M22.5 4.5v3a1.5 1.5 0 000-3z" fill={DARK} />
        </svg>
      </div>
    </div>
  );
}

// ── Bottom Tab Bar ────────────────────────────────────────
const tabs = [
  { key: "home",     icon: "⌚", label: "Home"     },
  { key: "activity", icon: "📊", label: "Activity" },
  { key: "contacts", icon: "📞", label: "Contacts" },
  { key: "settings", icon: "⚙️", label: "Settings" },
];

function TabBar({ active, set }) {
  return (
    <div style={{ height: NAV_H + HOME_IND_H, flexShrink: 0, background: "rgba(249,248,246,0.96)", borderTop: `1px solid ${LINE}`, backdropFilter: "blur(20px)" }}>
      <div style={{ height: NAV_H, display: "flex" }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => set(tab.key)}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, border: "none", background: "none", cursor: "pointer", padding: 0 }}>
            <span style={{ fontSize: 23 }}>{tab.icon}</span>
            <span style={{ fontSize: 10, fontWeight: active === tab.key ? 700 : 400, color: active === tab.key ? GOLD : GRAY, fontFamily: "inherit" }}>{tab.label}</span>
          </button>
        ))}
      </div>
      {/* Home indicator */}
      <div style={{ height: HOME_IND_H, display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 8 }}>
        <div style={{ width: 134, height: 5, background: DARK, borderRadius: 3, opacity: 0.18 }} />
      </div>
    </div>
  );
}

// ── iPhone 13 Shell ───────────────────────────────────────
function iPhoneShell({ children }) {
  const BORDER = 12;
  const BTN_COLOR = "#2A2A2A";
  return (
    <div style={{ position: "relative", width: W + BORDER * 2, height: H + BORDER * 2, background: "#1C1C1E", borderRadius: CORNER + BORDER, boxShadow: "0 30px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,255,255,0.05)", flexShrink: 0 }}>
      {/* Side buttons left — volume */}
      <div style={{ position: "absolute", left: -BORDER - 3, top: 120, width: 3, height: 34, background: BTN_COLOR, borderRadius: "3px 0 0 3px" }} />
      <div style={{ position: "absolute", left: -BORDER - 3, top: 165, width: 3, height: 34, background: BTN_COLOR, borderRadius: "3px 0 0 3px" }} />
      {/* Silent switch left */}
      <div style={{ position: "absolute", left: -BORDER - 3, top: 76, width: 3, height: 28, background: BTN_COLOR, borderRadius: "3px 0 0 3px" }} />
      {/* Power button right */}
      <div style={{ position: "absolute", right: -BORDER - 3, top: 140, width: 3, height: 68, background: BTN_COLOR, borderRadius: "0 3px 3px 0" }} />
      {/* Screen */}
      <div style={{ position: "absolute", inset: BORDER, borderRadius: CORNER, overflow: "hidden", background: BG }}>
        {children}
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────
export default function KEBAWatchApp() {
  const [tab, setTab]       = useState("home");
  const [fallAlert, setFallAlert] = useState(false);
  const [u, setU]           = useState(user);

  const titles = { home: "Dashboard", activity: "Activity", contacts: "Contacts", settings: "Settings" };

  const screenContent = (
    <>
      {fallAlert && <FallAlert onDismiss={() => { setU(x => ({ ...x, status: "safe" })); setFallAlert(false); }} />}

      <StatusBar />

      {/* Nav title */}
      <div style={{ paddingLeft: 20, paddingRight: 20, paddingBottom: 2, flexShrink: 0 }}>
        <T size={28} weight={700}>{titles[tab]}</T>
      </div>

      {/* Scrollable area */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", WebkitOverflowScrolling: "touch" }}>
        {tab === "home"     && <HomeScreen u={u} onFall={() => { setU(x => ({ ...x, status: "fall" })); setFallAlert(true); }} />}
        {tab === "activity" && <ActivityScreen />}
        {tab === "contacts" && <ContactsScreen />}
        {tab === "settings" && <SettingsScreen u={u} />}
      </div>

      <TabBar active={tab} set={setTab} />
    </>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Helvetica Neue', -apple-system, Arial, sans-serif", padding: 40 }}>
      {iPhoneShell({
        children: (
          <div style={{ width: W, height: H, display: "flex", flexDirection: "column", position: "relative", background: BG }}>
            {screenContent}
          </div>
        )
      })}
    </div>
  );
}
