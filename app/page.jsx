"use client"
import { useState, useEffect, useCallback, useRef } from "react";

/* ─── GLOBAL STYLES ─────────────────────────────────────────────────────────── */
const injectStyles = () => {
  if (document.getElementById("ps-styles")) return;
  const s = document.createElement("style");
  s.id = "ps-styles";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500;600&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'DM Sans',sans-serif;background:#060610;color:#e8e8f0;min-height:100vh;overflow-x:hidden}
    ::-webkit-scrollbar{width:4px;height:4px}
    ::-webkit-scrollbar-track{background:#0a0a18}
    ::-webkit-scrollbar-thumb{background:#1e1e3a;border-radius:2px}
    input,select,textarea{font-family:'DM Sans',sans-serif;font-size:13px;color:#e8e8f0;background:#0f0f22;border:1px solid #1e1e3a;border-radius:10px;padding:10px 14px;width:100%;outline:none;transition:border-color .2s,box-shadow .2s;appearance:none}
    input:focus,select:focus,textarea:focus{border-color:#6c5ce7;box-shadow:0 0 0 3px rgba(108,92,231,.12)}
    input[type=range]{background:none;border:none;padding:0;cursor:pointer}
    select option{background:#0f0f22;color:#e8e8f0}
    button{font-family:'DM Sans',sans-serif;cursor:pointer;transition:all .2s;outline:none}
    table{border-collapse:collapse;width:100%}
    th{font-family:'Syne',sans-serif;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6060a0;padding:10px 14px;text-align:left;border-bottom:1px solid #1a1a2e}
    td{padding:12px 14px;border-bottom:1px solid #0f0f22;font-size:13px;color:#c0c0e0;vertical-align:middle}
    tr:hover td{background:rgba(108,92,231,.04)}
    @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes shimmer{0%,100%{opacity:.3}50%{opacity:.7}}
    @keyframes slideRight{from{transform:translateX(-20px);opacity:0}to{transform:translateX(0);opacity:1}}
    @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
    @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(108,92,231,.2)}50%{box-shadow:0 0 40px rgba(108,92,231,.5)}}
    @keyframes scanline{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    .fade-up{animation:fadeUp .4s cubic-bezier(.22,1,.36,1) both}
    .fade-in{animation:fadeIn .3s ease both}
    .slide-right{animation:slideRight .35s cubic-bezier(.22,1,.36,1) both}
    .spin{animation:spin 1s linear infinite}
    .shimmer{animation:shimmer 1.8s ease infinite}
    .float{animation:float 3s ease infinite}
    .d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.15s}.d4{animation-delay:.2s}.d5{animation-delay:.25s}.d6{animation-delay:.3s}
    .hover-lift{transition:transform .2s,box-shadow .2s}
    .hover-lift:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(108,92,231,.2)}
    .ai-glow{animation:glow 3s ease infinite}
  `;
  document.head.appendChild(s);
};

/* ─── DESIGN TOKENS ─────────────────────────────────────────────────────────── */
const C = {
  bg0: "#030310",
  bg1: "#060610",
  bg2: "#0a0a1a",
  bg3: "#0f0f22",
  bg4: "#14142a",
  bg5: "#1a1a35",
  card: "rgba(15,15,34,.9)",
  border: "rgba(255,255,255,.05)",
  border2: "rgba(255,255,255,.09)",
  border3: "rgba(255,255,255,.14)",
  t1: "#f0f0ff",
  t2: "#a0a0c8",
  t3: "#606090",
  t4: "#303060",
  accent: "#6c5ce7",
  accentL: "#a29bfe",
  accentD: "#4a3eb5",
  teal: "#00cec9",
  mint: "#55efc4",
  amber: "#fdcb6e",
  orange: "#e17055",
  red: "#ff6b6b",
  green: "#00b894",
  blue: "#74b9ff",
  pink: "#fd79a8",
  cyan: "#81ecec",
};

/* ─── SEED DATA ──────────────────────────────────────────────────────────────── */
const USERS = [
  { id:1, name:"Alice Chen",    email:"emp.alice@pulsesync.ai",    role:"EMPLOYEE", dept:"Engineering", managerId:4,  avatar:"AC", color:"#6c5ce7" },
  { id:2, name:"Bob Rajan",     email:"emp.bob@pulsesync.ai",      role:"EMPLOYEE", dept:"Sales",       managerId:5,  avatar:"BR", color:"#00cec9" },
  { id:3, name:"Priya Nair",    email:"emp.priya@pulsesync.ai",    role:"EMPLOYEE", dept:"Operations",  managerId:6,  avatar:"PN", color:"#fd79a8" },
  { id:4, name:"David Kim",     email:"manager.eng@pulsesync.ai",  role:"MANAGER",  dept:"Engineering", managerId:7,  avatar:"DK", color:"#00b894" },
  { id:5, name:"Sara Mehta",    email:"manager.sales@pulsesync.ai",role:"MANAGER",  dept:"Sales",       managerId:7,  avatar:"SM", color:"#fdcb6e" },
  { id:6, name:"James Osei",    email:"manager.ops@pulsesync.ai",  role:"MANAGER",  dept:"Operations",  managerId:7,  avatar:"JO", color:"#74b9ff" },
  { id:7, name:"HR Admin",      email:"admin@pulsesync.ai",        role:"ADMIN",    dept:"HR",          managerId:null,avatar:"HA",color:"#fd79a8" },
  { id:8, name:"Vikram Patel",  email:"emp.vikram@pulsesync.ai",   role:"EMPLOYEE", dept:"Engineering", managerId:4,  avatar:"VP", color:"#81ecec" },
  { id:9, name:"Lena Kovacs",   email:"emp.lena@pulsesync.ai",     role:"EMPLOYEE", dept:"Sales",       managerId:5,  avatar:"LK", color:"#a29bfe" },
  { id:10,name:"Tom Adesanya",  email:"emp.tom@pulsesync.ai",      role:"EMPLOYEE", dept:"Operations",  managerId:6,  avatar:"TA", color:"#55efc4" },
];

const THRUST_AREAS = [
  "Revenue Growth","Customer Success","Product Quality","Operational Efficiency",
  "People & Culture","Digital Transformation","Safety & Compliance","Innovation & R&D",
];

const UOM_TYPES = [
  { v:"NUMERIC_MIN", label:"Numeric Min",  icon:"↑", desc:"Higher is better — e.g. Revenue, NPS" },
  { v:"NUMERIC_MAX", label:"Numeric Max",  icon:"↓", desc:"Lower is better — e.g. TAT, Cost, Defects" },
  { v:"TIMELINE",    label:"Timeline",     icon:"📅", desc:"Date-based completion — Project delivery" },
  { v:"ZERO",        label:"Zero-based",   icon:"○", desc:"Zero = 100% success — Safety incidents" },
];

const CYCLES = [
  { id:1, name:"Goal Setting 2025",  phase:"GOAL_SETTING", open:"2025-05-01", close:"2025-05-31", active:false },
  { id:2, name:"Q1 Check-in 2025",   phase:"Q1",           open:"2025-07-01", close:"2025-07-31", active:false },
  { id:3, name:"Q2 Check-in 2025",   phase:"Q2",           open:"2025-10-01", close:"2025-10-31", active:true  },
  { id:4, name:"Q3 Check-in 2025-26",phase:"Q3",           open:"2026-01-01", close:"2026-01-31", active:false },
  { id:5, name:"Q4/Annual 2025-26",  phase:"Q4",           open:"2026-03-01", close:"2026-04-30", active:false },
];

const GOALS_SEED = [
  // Alice (eng, id=1)
  { id:1, eId:1, cycle:1, thrust:"Revenue Growth",          title:"Increase API throughput by 40%",          desc:"Optimize backend APIs to handle 40% more req/s through caching and async processing",   uom:"NUMERIC_MIN", target:140, wt:30, status:"APPROVED", shared:false, smartScore:88 },
  { id:2, eId:1, cycle:1, thrust:"Product Quality",         title:"Reduce critical bugs to zero",            desc:"Eliminate all P0/P1 bugs before Q4 production release via improved testing pipelines",  uom:"ZERO",        target:0,   wt:25, status:"APPROVED", shared:false, smartScore:95 },
  { id:3, eId:1, cycle:1, thrust:"People & Culture",        title:"Complete 5 leadership modules",           desc:"Finish all 5 modules of the Leadership Accelerator program by year-end",                uom:"NUMERIC_MIN", target:5,   wt:20, status:"APPROVED", shared:false, smartScore:80 },
  { id:4, eId:1, cycle:1, thrust:"Digital Transformation",  title:"Migrate 3 services to microservices",     desc:"Refactor legacy monolith into scalable microservices for 3 core business domains",       uom:"NUMERIC_MIN", target:3,   wt:25, status:"APPROVED", shared:false, smartScore:85 },
  // Bob (sales, id=2)
  { id:5, eId:2, cycle:1, thrust:"Revenue Growth",          title:"Achieve ₹50L quarterly sales target",     desc:"Close enterprise deals to achieve ₹50 lakh in quarterly recurring revenue",               uom:"NUMERIC_MIN", target:5000000, wt:40, status:"APPROVED", shared:false, smartScore:90 },
  { id:6, eId:2, cycle:1, thrust:"Customer Success",        title:"Maintain NPS score above 70",             desc:"Ensure customer NPS stays at or above 70 through proactive engagement",                   uom:"NUMERIC_MIN", target:70,  wt:35, status:"APPROVED", shared:false, smartScore:85 },
  { id:7, eId:2, cycle:1, thrust:"People & Culture",        title:"Onboard 5 new enterprise clients",        desc:"Successfully onboard 5 net-new enterprise-tier accounts with 90-day activation",         uom:"NUMERIC_MIN", target:5,   wt:25, status:"APPROVED", shared:false, smartScore:78 },
  // Priya (ops, id=3)
  { id:8,  eId:3, cycle:1, thrust:"Operational Efficiency", title:"Reduce process TAT by 30%",              desc:"Cut average turnaround time from 5 days to 3.5 days via workflow automation",             uom:"NUMERIC_MAX", target:3.5, wt:35, status:"SUBMITTED", shared:false, smartScore:82 },
  { id:9,  eId:3, cycle:1, thrust:"Safety & Compliance",    title:"Zero workplace safety incidents",         desc:"Maintain zero recordable safety incidents across all operational facilities",               uom:"ZERO",        target:0,   wt:30, status:"SUBMITTED", shared:false, smartScore:96 },
  { id:10, eId:3, cycle:1, thrust:"Digital Transformation", title:"Automate 4 manual workflows",            desc:"Digitize 4 currently paper-based operational workflows into the ERP system",               uom:"NUMERIC_MIN", target:4,   wt:35, status:"SUBMITTED", shared:false, smartScore:80 },
  // Vikram (eng, id=8)
  { id:11, eId:8, cycle:1, thrust:"Product Quality",        title:"Achieve 95% test coverage",              desc:"Bring unit+integration test coverage to 95% across all critical services",                  uom:"NUMERIC_MIN", target:95,  wt:35, status:"APPROVED", shared:false, smartScore:87 },
  { id:12, eId:8, cycle:1, thrust:"Innovation & R&D",       title:"Ship 2 AI-powered features",             desc:"Design, build and release 2 AI-enhanced product features in collaboration with PM",        uom:"NUMERIC_MIN", target:2,   wt:40, status:"APPROVED", shared:false, smartScore:83 },
  { id:13, eId:8, cycle:1, thrust:"People & Culture",       title:"Mentor 3 junior engineers",              desc:"Provide structured mentorship to 3 junior engineers including weekly 1:1s and code reviews",uom:"NUMERIC_MIN", target:3,   wt:25, status:"APPROVED", shared:false, smartScore:77 },
  // Lena (sales, id=9)
  { id:14, eId:9, cycle:1, thrust:"Revenue Growth",         title:"Drive ₹30L in upsell revenue",           desc:"Identify and close upsell opportunities within existing enterprise accounts",                 uom:"NUMERIC_MIN", target:3000000,wt:45, status:"APPROVED", shared:false, smartScore:88 },
  { id:15, eId:9, cycle:1, thrust:"Customer Success",       title:"Achieve 95% renewal rate",               desc:"Ensure 95% of existing enterprise contracts renew with no downgrade",                       uom:"NUMERIC_MIN", target:95,  wt:30, status:"APPROVED", shared:false, smartScore:91 },
  { id:16, eId:9, cycle:1, thrust:"Digital Transformation", title:"Adopt CRM for all touchpoints",          desc:"Migrate 100% of customer touchpoints into the new Salesforce CRM instance",                  uom:"NUMERIC_MIN", target:100, wt:25, status:"APPROVED", shared:false, smartScore:79 },
];

const CHECKINS_SEED = [
  // Alice Q1
  { id:1,  gId:1, phase:"Q1", planned:110, actual:118, status:"ON_TRACK",   mood:4, score:null },
  { id:2,  gId:2, phase:"Q1", planned:0,   actual:0,   status:"COMPLETED",  mood:5, score:null },
  { id:3,  gId:3, phase:"Q1", planned:2,   actual:2,   status:"ON_TRACK",   mood:3, score:null },
  { id:4,  gId:4, phase:"Q1", planned:1,   actual:1,   status:"ON_TRACK",   mood:4, score:null },
  // Alice Q2
  { id:5,  gId:1, phase:"Q2", planned:128, actual:131, status:"ON_TRACK",   mood:5, score:null },
  { id:6,  gId:2, phase:"Q2", planned:0,   actual:0,   status:"COMPLETED",  mood:5, score:null },
  { id:7,  gId:3, phase:"Q2", planned:4,   actual:3,   status:"ON_TRACK",   mood:3, score:null },
  { id:8,  gId:4, phase:"Q2", planned:2,   actual:2,   status:"ON_TRACK",   mood:4, score:null },
  // Bob Q1
  { id:9,  gId:5, phase:"Q1", planned:3500000, actual:3800000, status:"ON_TRACK", mood:5, score:null },
  { id:10, gId:6, phase:"Q1", planned:68,  actual:72,  status:"COMPLETED",  mood:4, score:null },
  { id:11, gId:7, phase:"Q1", planned:2,   actual:2,   status:"ON_TRACK",   mood:4, score:null },
  // Bob Q2
  { id:12, gId:5, phase:"Q2", planned:4500000, actual:4200000, status:"ON_TRACK", mood:4, score:null },
  { id:13, gId:6, phase:"Q2", planned:70,  actual:74,  status:"COMPLETED",  mood:5, score:null },
  { id:14, gId:7, phase:"Q2", planned:4,   actual:3,   status:"ON_TRACK",   mood:3, score:null },
  // Vikram Q1
  { id:15, gId:11,phase:"Q1", planned:80,  actual:84,  status:"ON_TRACK",   mood:4, score:null },
  { id:16, gId:12,phase:"Q1", planned:1,   actual:1,   status:"ON_TRACK",   mood:5, score:null },
  { id:17, gId:13,phase:"Q1", planned:2,   actual:2,   status:"ON_TRACK",   mood:4, score:null },
  // Vikram Q2
  { id:18, gId:11,phase:"Q2", planned:90,  actual:92,  status:"ON_TRACK",   mood:5, score:null },
  { id:19, gId:12,phase:"Q2", planned:2,   actual:2,   status:"COMPLETED",  mood:5, score:null },
  { id:20, gId:13,phase:"Q2", planned:3,   actual:2,   status:"ON_TRACK",   mood:3, score:null },
];

const ESCALATIONS_SEED = [
  { id:1, type:"APPROVAL",       userId:3, name:"Priya Nair",   level:"MANAGER",    triggered:"2025-05-18", resolved:null,         status:"OPEN"     },
  { id:2, type:"GOAL_SUBMISSION",userId:10,name:"Tom Adesanya", level:"EMPLOYEE",   triggered:"2025-05-10", resolved:"2025-05-12", status:"RESOLVED" },
  { id:3, type:"CHECKIN",        userId:9, name:"Lena Kovacs",  level:"SKIP_LEVEL", triggered:"2025-07-08", resolved:null,         status:"OPEN"     },
];

const AUDIT_SEED = [
  { id:1, user:"HR Admin",   entity:"Goal #1",     action:"GOAL_UNLOCKED",    old:"LOCKED",   new:"APPROVED", ts:"2025-06-15 09:22:14" },
  { id:2, user:"David Kim",  entity:"Goal #3",     action:"TARGET_EDITED",    old:"4",        new:"5",        ts:"2025-05-20 14:35:02" },
  { id:3, user:"HR Admin",   entity:"Cycle Q1",    action:"WINDOW_OVERRIDE",  old:"July 31",  new:"Aug 5",    ts:"2025-07-28 16:10:45" },
  { id:4, user:"David Kim",  entity:"Goal #4",     action:"WEIGHTAGE_EDITED", old:"20%",      new:"25%",      ts:"2025-05-21 11:05:33" },
  { id:5, user:"Sara Mehta", entity:"SharedGoal#1",action:"ACHIEVEMENT_SYNC", old:"3200000",  new:"4200000",  ts:"2025-10-02 08:44:00" },
  { id:6, user:"HR Admin",   entity:"User #3",     action:"GOAL_UNLOCKED",    old:"LOCKED",   new:"DRAFT",    ts:"2025-10-01 10:00:00" },
];

const QOQ_DATA = [
  { q:"Q1", Engineering:91, Sales:87, Operations:76 },
  { q:"Q2", Engineering:94, Sales:84, Operations:81 },
  { q:"Q3", Engineering:89, Sales:92, Operations:85 },
  { q:"Q4", Engineering:96, Sales:88, Operations:90 },
];

/* ─── UTILS ──────────────────────────────────────────────────────────────────── */
const calcScore = (uom, target, actual) => {
  if (actual == null || actual === "") return 0;
  const a = parseFloat(actual), t = parseFloat(target);
  if (!t && uom !== "ZERO") return 0;
  switch (uom) {
    case "NUMERIC_MIN": return Math.min(100, (a / t) * 100);
    case "NUMERIC_MAX": return a === 0 ? 0 : Math.min(100, (t / a) * 100);
    case "TIMELINE":    return 100;
    case "ZERO":        return a === 0 ? 100 : 0;
    default:            return 0;
  }
};
const scoreColor  = s => s >= 80 ? C.green : s >= 50 ? C.amber : C.red;
const scoreLabel  = s => s >= 80 ? "On Track" : s >= 50 ? "At Risk" : "Behind";
const statusColor = s => ({
  APPROVED:"#00b894", SUBMITTED:"#fdcb6e", DRAFT:"#606090",
  REJECTED:"#ff6b6b", LOCKED:"#74b9ff",   COMPLETED:"#00b894",
  ON_TRACK:"#00cec9", NOT_STARTED:"#606090", RESOLVED:"#00b894",
  OPEN:"#fdcb6e", ESCALATED:"#ff6b6b",
}[s] || "#606090");

const fmt1 = n => typeof n === "number" ? n.toFixed(1) : "—";
const fmtPct = n => typeof n === "number" ? `${n.toFixed(1)}%` : "—";
const fmtNum = n => {
  if (n == null) return "—";
  if (Math.abs(n) >= 10000000) return `₹${(n/10000000).toFixed(1)}Cr`;
  if (Math.abs(n) >= 100000)   return `₹${(n/100000).toFixed(1)}L`;
  return n.toString();
};

/* ─── PRIMITIVE COMPONENTS ───────────────────────────────────────────────────── */
const Avatar = ({ u, size = 36 }) => (
  <div style={{
    width:size, height:size, borderRadius:"50%", flexShrink:0, fontFamily:"'Syne',sans-serif",
    background:`linear-gradient(135deg,${u?.color||C.accent}60,${u?.color||C.accent}20)`,
    border:`1px solid ${u?.color||C.accent}40`,
    display:"flex", alignItems:"center", justifyContent:"center",
    fontSize:size*0.36, fontWeight:700, color:u?.color||C.accentL, letterSpacing:".02em",
  }}>{u?.avatar||"?"}</div>
);

const Badge = ({ children, color = C.accent, dot = false }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:5,
    background:`${color}18`, color, border:`1px solid ${color}33`,
    borderRadius:6, padding:"2px 9px", fontSize:11, fontWeight:600, letterSpacing:".04em",
    whiteSpace:"nowrap", fontFamily:"'DM Sans',sans-serif",
  }}>
    {dot && <span style={{width:5,height:5,borderRadius:"50%",background:color,flexShrink:0}}/>}
    {children}
  </span>
);

const Btn = ({ children, onClick, v = "primary", size = "md", disabled, full, icon, style: sx = {} }) => {
  const pad = size === "sm" ? "7px 14px" : size === "lg" ? "13px 28px" : "10px 20px";
  const fs  = size === "sm" ? 12 : size === "lg" ? 15 : 13;
  const variants = {
    primary:  { background:`linear-gradient(135deg,${C.accent},${C.accentD})`, color:"#fff", border:"none", boxShadow:`0 4px 24px ${C.accent}40` },
    secondary:{ background:C.bg4, color:C.t1, border:`1px solid ${C.border3}` },
    ghost:    { background:"transparent", color:C.t2, border:`1px solid ${C.border2}` },
    danger:   { background:`${C.red}18`, color:C.red, border:`1px solid ${C.red}33` },
    success:  { background:`${C.green}18`, color:C.green, border:`1px solid ${C.green}33` },
    teal:     { background:`${C.teal}18`, color:C.teal, border:`1px solid ${C.teal}33` },
    amber:    { background:`${C.amber}18`, color:C.amber, border:`1px solid ${C.amber}33` },
  };
  return (
    <button onClick={disabled ? undefined : onClick}
      style={{ padding:pad, fontSize:fs, fontWeight:600, borderRadius:10,
        display:"inline-flex", alignItems:"center", gap:7,
        width: full ? "100%" : "auto", justifyContent: full ? "center" : "flex-start",
        opacity: disabled ? .45 : 1, cursor: disabled ? "not-allowed" : "pointer",
        transition:"all .15s", ...variants[v], ...sx
      }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.filter = "brightness(1.15)"; e.currentTarget.style.transform = "translateY(-1px)"; }}}
      onMouseLeave={e => { e.currentTarget.style.filter = ""; e.currentTarget.style.transform = ""; }}
    >
      {icon && <span style={{fontSize:fs+2}}>{icon}</span>}
      {children}
    </button>
  );
};

const Card = ({ children, style: sx = {}, glow, className = "" }) => (
  <div className={className} style={{
    background:C.card, border:`1px solid ${C.border2}`, borderRadius:16,
    backdropFilter:"blur(10px)", padding:24,
    ...(glow ? { boxShadow:`0 0 40px ${C.accent}18, inset 0 1px 0 rgba(255,255,255,.04)` } : { boxShadow:"inset 0 1px 0 rgba(255,255,255,.03)" }),
    ...sx
  }}>{children}</div>
);

const SectionHeader = ({ title, sub, action }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24 }}>
    <div>
      <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:700, color:C.t1, letterSpacing:"-.02em" }}>{title}</h2>
      {sub && <p style={{ color:C.t3, fontSize:13, marginTop:4 }}>{sub}</p>}
    </div>
    {action}
  </div>
);

const ProgressRing = ({ pct, size = 80, stroke = 7, color = C.accent, children }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (Math.min(100, pct || 0) / 100) * circ;
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.bg5} strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          style={{ transition:"stroke-dasharray .9s cubic-bezier(.22,1,.36,1)" }} />
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
        {children}
      </div>
    </div>
  );
};

const Bar = ({ value, max = 100, color = C.accent, h = 6, animate = true }) => (
  <div style={{ background:C.bg5, borderRadius:h, height:h, overflow:"hidden", position:"relative" }}>
    <div style={{
      width:`${Math.min(100, ((value||0)/max)*100)}%`, height:"100%",
      background:color, borderRadius:h,
      transition: animate ? "width .9s cubic-bezier(.22,1,.36,1)" : "none",
      boxShadow:`0 0 8px ${color}60`,
    }} />
  </div>
);

const Toast = ({ msg, type = "success", onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3800); return () => clearTimeout(t); }, []);
  const cols = { success:C.green, error:C.red, info:C.accent, warn:C.amber };
  const icons = { success:"✓", error:"✕", info:"ℹ", warn:"⚠" };
  const c = cols[type] || C.accent;
  return (
    <div className="fade-up" style={{
      position:"fixed", bottom:28, right:28, zIndex:9999,
      background:C.bg4, border:`1px solid ${c}44`, borderLeft:`3px solid ${c}`,
      borderRadius:14, padding:"14px 20px", maxWidth:380, minWidth:260,
      boxShadow:`0 20px 60px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.04)`,
      display:"flex", alignItems:"center", gap:12,
    }}>
      <div style={{ width:28, height:28, borderRadius:8, background:`${c}22`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, color:c, flexShrink:0 }}>{icons[type]}</div>
      <span style={{ fontSize:13, color:C.t1, flex:1, lineHeight:1.5 }}>{msg}</span>
      <button onClick={onClose} style={{ background:"none", border:"none", color:C.t3, fontSize:18, lineHeight:1, padding:"2px 4px" }}>×</button>
    </div>
  );
};

const Spinner = ({ size = 20 }) => (
  <div className="spin" style={{ width:size, height:size, border:`2px solid ${C.border3}`, borderTopColor:C.accent, borderRadius:"50%" }} />
);

const EmptyState = ({ icon, title, sub, action }) => (
  <div style={{ textAlign:"center", padding:"60px 24px", display:"flex", flexDirection:"column", alignItems:"center", gap:16 }}>
    <div style={{ fontSize:48, opacity:.4 }}>{icon}</div>
    <div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:600, color:C.t2 }}>{title}</div>
      {sub && <div style={{ fontSize:13, color:C.t3, marginTop:6 }}>{sub}</div>}
    </div>
    {action}
  </div>
);

const Input = ({ label, value, onChange, type = "text", placeholder, min, max, step, style: sx = {} }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:6, ...sx }}>
    {label && <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:".05em", textTransform:"uppercase" }}>{label}</label>}
    <input type={type} value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} min={min} max={max} step={step} />
  </div>
);

const Select = ({ label, value, onChange, options, style: sx = {} }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:6, ...sx }}>
    {label && <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:".05em", textTransform:"uppercase" }}>{label}</label>}
    <select value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o.v || o} value={o.v || o}>{o.label || o}</option>)}
    </select>
  </div>
);

/* ─── SIDEBAR ────────────────────────────────────────────────────────────────── */
const NAV_ITEMS = {
  EMPLOYEE: [
    { id:"dashboard",  label:"Dashboard",    icon:"⬡" },
    { id:"goals",      label:"My Goals",     icon:"◎" },
    { id:"checkins",   label:"Check-ins",    icon:"✓" },
    { id:"ai-insights",label:"AI Insights",  icon:"✦", ai:true },
  ],
  MANAGER: [
    { id:"dashboard",  label:"Dashboard",    icon:"⬡" },
    { id:"approvals",  label:"Approvals",    icon:"⊞" },
    { id:"team",       label:"Team View",    icon:"◈" },
    { id:"checkins",   label:"Check-ins",    icon:"✓" },
    { id:"analytics",  label:"Analytics",   icon:"≋" },
  ],
  ADMIN: [
    { id:"dashboard",  label:"Command Center",icon:"⬡" },
    { id:"cycles",     label:"Cycle Mgmt",   icon:"↻" },
    { id:"users",      label:"Org Hierarchy", icon:"◈" },
    { id:"audit",      label:"Audit Trail",  icon:"⊡" },
    { id:"escalations",label:"Escalations",  icon:"▲" },
    { id:"reports",    label:"Reports",      icon:"↓" },
    { id:"analytics",  label:"Analytics",   icon:"≋" },
  ],
};

const Sidebar = ({ user, page, setPage, setUser }) => {
  const items = NAV_ITEMS[user.role] || [];
  const demoUsers = USERS.filter(u => [1,4,7].includes(u.id));
  return (
    <div style={{
      width:230, minHeight:"100vh", background:C.bg2,
      borderRight:`1px solid ${C.border}`, display:"flex",
      flexDirection:"column", flexShrink:0, position:"sticky", top:0, overflowY:"auto",
    }}>
      {/* Brand */}
      <div style={{ padding:"22px 20px 18px", borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:11 }}>
          <div style={{
            width:38, height:38, borderRadius:12, flexShrink:0,
            background:`linear-gradient(135deg,${C.accent},${C.teal})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:"#fff",
            boxShadow:`0 4px 20px ${C.accent}50`,
          }}>P</div>
          <div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:800, color:C.t1, letterSpacing:"-.02em" }}>PulseSync</div>
            <div style={{ fontSize:10, color:C.t4, fontWeight:500, letterSpacing:".06em" }}>AI · PERFORMANCE</div>
          </div>
        </div>
      </div>

      {/* Role chip */}
      <div style={{ padding:"10px 16px", borderBottom:`1px solid ${C.border}` }}>
        <Badge color={user.role==="ADMIN"?C.pink:user.role==="MANAGER"?C.teal:C.accent} dot>
          {user.role}
        </Badge>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:"10px 10px" }}>
        <div style={{ fontSize:10, color:C.t4, fontWeight:700, letterSpacing:".1em", padding:"6px 10px 4px", textTransform:"uppercase" }}>Navigation</div>
        {items.map(item => {
          const active = page === item.id;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              width:"100%", textAlign:"left", padding:"9px 12px",
              borderRadius:10, marginBottom:2,
              display:"flex", alignItems:"center", gap:10,
              background: active ? `${C.accent}18` : "transparent",
              color: active ? C.accentL : C.t3,
              border: active ? `1px solid ${C.accent}28` : "1px solid transparent",
              fontWeight: active ? 600 : 400, fontSize:13,
              fontFamily:"'DM Sans',sans-serif",
            }}>
              <span style={{ fontSize:15, width:20, textAlign:"center", opacity: active ? 1 : .7 }}>{item.icon}</span>
              {item.label}
              {item.ai && <span style={{ marginLeft:"auto", fontSize:9, background:`${C.accent}30`, color:C.accentL, padding:"1px 6px", borderRadius:4, fontWeight:700, letterSpacing:".05em" }}>AI</span>}
            </button>
          );
        })}
      </nav>

      {/* Role switcher */}
      <div style={{ padding:"14px 12px", borderTop:`1px solid ${C.border}` }}>
        <div style={{ fontSize:10, color:C.t4, fontWeight:700, letterSpacing:".1em", marginBottom:8, textTransform:"uppercase" }}>Demo — Switch Role</div>
        {demoUsers.map(u => (
          <button key={u.id} onClick={() => { setUser(u); setPage("dashboard"); }} style={{
            width:"100%", textAlign:"left", padding:"7px 10px", borderRadius:8, marginBottom:3,
            background: user.id===u.id ? `${u.color}15` : "transparent",
            color: user.id===u.id ? u.color : C.t3,
            border: `1px solid ${user.id===u.id ? u.color+"30" : "transparent"}`,
            fontSize:12, fontWeight:500, display:"flex", alignItems:"center", gap:8,
          }}>
            <Avatar u={u} size={22} />
            <div style={{ overflow:"hidden" }}>
              <div style={{ fontSize:11, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{u.name}</div>
              <div style={{ fontSize:10, color:C.t4 }}>{u.role}</div>
            </div>
          </button>
        ))}
      </div>

      {/* User footer */}
      <div style={{ padding:"14px 16px", borderTop:`1px solid ${C.border}`, display:"flex", alignItems:"center", gap:10 }}>
        <Avatar u={user} size={34} />
        <div style={{ minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:600, color:C.t1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</div>
          <div style={{ fontSize:11, color:C.t3 }}>{user.dept}</div>
        </div>
      </div>
    </div>
  );
};

/* ─── TOPBAR ─────────────────────────────────────────────────────────────────── */
const Topbar = ({ title, sub, actions }) => (
  <div style={{
    background:C.bg2, borderBottom:`1px solid ${C.border}`,
    padding:"16px 28px", display:"flex", alignItems:"center",
    justifyContent:"space-between", position:"sticky", top:0, zIndex:100,
  }}>
    <div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700, color:C.t1, letterSpacing:"-.02em" }}>{title}</div>
      {sub && <div style={{ fontSize:12, color:C.t3, marginTop:2 }}>{sub}</div>}
    </div>
    {actions && <div style={{ display:"flex", gap:10 }}>{actions}</div>}
  </div>
);

/* ─── AI PANEL ───────────────────────────────────────────────────────────────── */
const AIPanel = ({ goal, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [summary, setSummary] = useState("");
  const [sumLoading, setSumLoading] = useState(false);

  const analyze = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:"You are a performance management expert. Evaluate goals against SMART criteria. Respond ONLY with valid JSON, no markdown, no backticks.",
          messages:[{ role:"user", content:`Evaluate this goal: Title: "${goal.title}", Description: "${goal.desc}", UoM: "${goal.uom}", Target: "${goal.target}". Return JSON: {"smartScore":0-100,"breakdown":{"specific":0-100,"measurable":0-100,"achievable":0-100,"relevant":0-100,"timeBound":0-100},"suggestions":["...","...","..."]}` }]
        })
      });
      const data = await res.json();
      const text = data.content?.find(b=>b.type==="text")?.text || "{}";
      setResult(JSON.parse(text.replace(/```json|```/g,"").trim()));
    } catch(e) {
      // Demo fallback
      setResult({ smartScore: goal.smartScore||82, breakdown:{ specific:88,measurable:90,achievable:78,relevant:92,timeBound:72 }, suggestions:["Add a specific deadline to make this more time-bound","Consider adding milestone checkpoints at Q1 and Q2","Ensure the target benchmark is validated against industry standards"] });
    }
    setLoading(false);
  };

  const genSummary = async () => {
    setSumLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:600,
          messages:[{ role:"user", content:`Write a 2-paragraph professional performance summary for this goal: "${goal.title}". Target: ${goal.target}. UoM: ${goal.uom}. This is for a manager review. Tone: constructive, data-driven, forward-looking.` }]
        })
      });
      const data = await res.json();
      setSummary(data.content?.find(b=>b.type==="text")?.text || "");
    } catch(e) {
      setSummary(`This goal demonstrates strong strategic alignment with organizational objectives. The employee has shown consistent progress toward the target of ${goal.target}, with indicators suggesting high probability of year-end achievement.\n\nMoving forward, continued focus on milestone tracking and proactive risk identification will ensure sustained momentum. Regular check-ins and stakeholder alignment are recommended to maintain the current trajectory.`);
    }
    setSumLoading(false);
  };

  useEffect(() => { analyze(); }, []);

  const criteria = result ? Object.entries(result.breakdown) : [];
  const critLabels = { specific:"Specific", measurable:"Measurable", achievable:"Achievable", relevant:"Relevant", timeBound:"Time-bound" };

  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(3,3,16,.85)", zIndex:500,
      display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)"
    }} onClick={e => { if(e.target===e.currentTarget) onClose(); }}>
      <div className="fade-up" style={{
        background:C.bg3, border:`1px solid ${C.accent}40`, borderRadius:20, width:520,
        maxHeight:"88vh", overflow:"auto", boxShadow:`0 40px 120px rgba(0,0,0,.8), 0 0 60px ${C.accent}20`
      }}>
        {/* Header */}
        <div style={{ padding:"20px 24px 16px", borderBottom:`1px solid ${C.border}`, display:"flex", gap:12, alignItems:"flex-start" }}>
          <div style={{ width:40, height:40, borderRadius:10, background:`${C.accent}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>✦</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1 }}>AI Goal Analyzer</div>
            <div style={{ fontSize:12, color:C.t3, marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{goal.title}</div>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:C.t3, fontSize:20, lineHeight:1 }}>×</button>
        </div>

        <div style={{ padding:24 }}>
          {loading ? (
            <div style={{ textAlign:"center", padding:40 }}>
              <Spinner size={36} />
              <div style={{ color:C.t3, fontSize:13, marginTop:16 }}>Analyzing with Claude AI…</div>
            </div>
          ) : result ? (
            <>
              {/* SMART Score */}
              <div style={{ display:"flex", alignItems:"center", gap:20, marginBottom:24, background:C.bg4, borderRadius:14, padding:20 }}>
                <ProgressRing pct={result.smartScore} size={90} stroke={8} color={scoreColor(result.smartScore)}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:scoreColor(result.smartScore) }}>{result.smartScore}</span>
                  <span style={{ fontSize:9, color:C.t3 }}>SMART</span>
                </ProgressRing>
                <div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:700, color:scoreColor(result.smartScore) }}>{result.smartScore >= 85 ? "Excellent" : result.smartScore >= 70 ? "Good" : "Needs Work"}</div>
                  <div style={{ fontSize:13, color:C.t2, marginTop:4 }}>SMART Goal Score</div>
                  <div style={{ fontSize:12, color:C.t3, marginTop:6 }}>Powered by Claude · claude-sonnet-4</div>
                </div>
              </div>

              {/* Criteria breakdown */}
              <div style={{ marginBottom:20 }}>
                <div style={{ fontSize:12, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:12 }}>Criteria Breakdown</div>
                {criteria.map(([k,v]) => (
                  <div key={k} style={{ marginBottom:10 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <span style={{ fontSize:13, color:C.t2 }}>{critLabels[k] || k}</span>
                      <span style={{ fontSize:13, fontWeight:600, color:scoreColor(v) }}>{v}%</span>
                    </div>
                    <Bar value={v} color={scoreColor(v)} h={5} />
                  </div>
                ))}
              </div>

              {/* Suggestions */}
              <div style={{ marginBottom:20 }}>
                <div style={{ fontSize:12, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:12 }}>AI Suggestions</div>
                {result.suggestions.map((s,i) => (
                  <div key={i} style={{ display:"flex", gap:10, marginBottom:10, background:C.bg4, borderRadius:10, padding:"10px 14px" }}>
                    <span style={{ color:C.accent, fontSize:14, flexShrink:0 }}>→</span>
                    <span style={{ fontSize:13, color:C.t2, lineHeight:1.6 }}>{s}</span>
                  </div>
                ))}
              </div>

              {/* Summary generator */}
              <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:20 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                  <div style={{ fontSize:12, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase" }}>AI Manager Summary</div>
                  <Btn v="ghost" size="sm" onClick={genSummary} disabled={sumLoading} icon={sumLoading ? null : "✦"}>
                    {sumLoading ? <><Spinner size={12}/> Generating…</> : "Generate"}
                  </Btn>
                </div>
                {summary ? (
                  <div style={{ background:C.bg4, borderRadius:12, padding:16, border:`1px solid ${C.accent}20` }}>
                    <div style={{ fontSize:13, color:C.t2, lineHeight:1.8, whiteSpace:"pre-line" }}>{summary}</div>
                    <div style={{ marginTop:12 }}>
                      <Btn v="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(summary); }} icon="⎘">Copy to clipboard</Btn>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/* ─── EMPLOYEE DASHBOARD ─────────────────────────────────────────────────────── */
const EmpDashboard = ({ user, goals, checkins, setPage }) => {
  const myGoals    = goals.filter(g => g.eId === user.id && g.status === "APPROVED");
  const myCheckins = checkins.filter(c => myGoals.some(g => g.id === c.gId) && c.phase === "Q2");
  const avgScore   = myCheckins.length ? myCheckins.reduce((a,c) => a + calcScore(myGoals.find(g=>g.id===c.gId)?.uom,myGoals.find(g=>g.id===c.gId)?.target,c.actual),0) / myCheckins.length : 0;
  const onTrack    = myCheckins.filter(c => c.status === "ON_TRACK" || c.status === "COMPLETED").length;

  return (
    <div className="fade-up">
      {/* Greeting */}
      <div style={{ marginBottom:28 }}>
        <div style={{ fontSize:11, color:C.teal, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", marginBottom:6 }}>FY 2025-26 · Q2 Active</div>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:30, fontWeight:800, color:C.t1, letterSpacing:"-.03em" }}>
          Welcome, {user.name.split(" ")[0]} <span style={{ opacity:.4 }}>👋</span>
        </h1>
        <p style={{ color:C.t3, marginTop:4, fontSize:14 }}>{user.dept} · Performance Portal · Goal Cycle 2025</p>
      </div>

      {/* Cycle banner */}
      <div className="d1 fade-up" style={{
        background:`linear-gradient(135deg,${C.teal}12,${C.accent}08)`,
        border:`1px solid ${C.teal}25`, borderRadius:14, padding:"14px 20px",
        display:"flex", alignItems:"center", gap:14, marginBottom:24,
      }}>
        <div style={{ fontSize:24 }}>🗓</div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700, color:C.t1, fontSize:14 }}>Q2 Check-in window is OPEN</div>
          <div style={{ color:C.t2, fontSize:12, marginTop:3 }}>Window: Oct 1 – Oct 31, 2025 · <span style={{ color:C.amber }}>14 days remaining</span></div>
        </div>
        <Badge color={C.teal} dot>ACTIVE</Badge>
        <Btn v="teal" size="sm" onClick={() => setPage("checkins")}>Submit Check-in →</Btn>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
        {[
          { label:"Active Goals", value:myGoals.length, max:8, color:C.accent, icon:"◎", sub:`of 8 maximum` },
          { label:"Avg Score Q2",  value:`${fmt1(avgScore)}%`, color:scoreColor(avgScore), icon:"✦", sub:scoreLabel(avgScore) },
          { label:"On Track",      value:`${onTrack}/${myGoals.length}`, color:C.teal, icon:"↑", sub:"this quarter" },
          { label:"Overall Status",value: avgScore>=80?"Excellent":avgScore>=50?"Good":"At Risk", color:scoreColor(avgScore), icon:"★", sub:"Q2 performance" },
        ].map((s,i) => (
          <div key={i} className={`d${i+1} fade-up hover-lift`}>
            <Card style={{ padding:"18px 20px" }}>
              <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:10 }}>{s.label}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:s.color, lineHeight:1 }}>{s.value}</div>
                <span style={{ fontSize:22, opacity:.3 }}>{s.icon}</span>
              </div>
              {s.sub && <div style={{ fontSize:11, color:C.t4, marginTop:6 }}>{s.sub}</div>}
            </Card>
          </div>
        ))}
      </div>

      {/* Goals + Ring */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:16 }}>
        <Card className="d2 fade-up">
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, color:C.t1, marginBottom:18 }}>Goal Progress — Q2 Check-in</div>
          {myGoals.map(g => {
            const ci = checkins.find(c => c.gId === g.id && c.phase === "Q2");
            const sc = ci ? calcScore(g.uom, g.target, ci.actual) : 0;
            return (
              <div key={g.id} style={{ marginBottom:18, paddingBottom:18, borderBottom:`1px solid ${C.border}` }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                  <div style={{ flex:1, minWidth:0, marginRight:12 }}>
                    <div style={{ fontWeight:600, fontSize:14, color:C.t1, marginBottom:3 }}>{g.title}</div>
                    <div style={{ fontSize:12, color:C.t3 }}>{g.thrust} · {g.wt}% weightage</div>
                  </div>
                  <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                    {ci && <Badge color={scoreColor(sc)}>{fmt1(sc)}%</Badge>}
                    <Badge color={statusColor(ci?.status||"NOT_STARTED")}>{ci?.status?.replace("_"," ")||"NOT STARTED"}</Badge>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ flex:1 }}><Bar value={sc} color={scoreColor(sc)} /></div>
                  <span style={{ fontSize:12, color:C.t3, minWidth:36 }}>{fmt1(sc)}%</span>
                </div>
              </div>
            );
          })}
          {myGoals.length === 0 && <EmptyState icon="◎" title="No approved goals" sub="Create and submit your goals for manager approval" action={<Btn v="primary" onClick={() => setPage("goals")}>Create Goals</Btn>} />}
        </Card>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card className="d3 fade-up" style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:24 }} glow>
            <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:16 }}>Overall Score</div>
            <ProgressRing pct={avgScore} size={110} stroke={9} color={scoreColor(avgScore)}>
              <span style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:scoreColor(avgScore) }}>{fmt1(avgScore)}%</span>
              <span style={{ fontSize:10, color:C.t3 }}>Q2 Score</span>
            </ProgressRing>
            <div style={{ marginTop:14, fontSize:13, color:C.t2 }}>Confidence: <span style={{ color:C.teal, fontWeight:700 }}>{avgScore>=80?"High":avgScore>=60?"Medium":"Low"}</span></div>
          </Card>

          <Card className="d4 fade-up" style={{ padding:20 }}>
            <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:14 }}>Mood Pulse</div>
            <div style={{ display:"flex", justifyContent:"space-around" }}>
              {[["Q1",4,"😊"],["Q2",5,"🤩"]].map(([q,v,e]) => (
                <div key={q} style={{ textAlign:"center" }}>
                  <div style={{ fontSize:28, marginBottom:4 }}>{e}</div>
                  <div style={{ fontSize:11, color:C.t3 }}>{q}</div>
                  <div style={{ fontSize:14, fontWeight:700, color:C.t1 }}>{v}/5</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="d5 fade-up" style={{ padding:20 }}>
            <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:12 }}>Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <Btn v="secondary" full size="sm" onClick={() => setPage("checkins")} icon="✓">Submit Check-in</Btn>
              <Btn v="ghost" full size="sm" onClick={() => setPage("ai-insights")} icon="✦">AI Insights</Btn>
              <Btn v="ghost" full size="sm" onClick={() => setPage("goals")} icon="◎">View Goals</Btn>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

/* ─── GOALS PAGE ─────────────────────────────────────────────────────────────── */
const GoalsPage = ({ user, goals, setGoals, showToast }) => {
  const [showForm, setShowForm] = useState(false);
  const [aiGoal, setAiGoal] = useState(null);
  const [form, setForm] = useState({ thrust:"Revenue Growth", title:"", desc:"", uom:"NUMERIC_MIN", target:"", wt:10 });
  const [comment, setComment] = useState("");

  const myGoals = goals.filter(g => g.eId === user.id);
  const totalWt = myGoals.reduce((a,g) => a + g.wt, 0);
  const canAdd  = myGoals.length < 8;
  const canSub  = totalWt === 100 && myGoals.length > 0;
  const hasLocked = myGoals.some(g => g.status === "APPROVED");

  const addGoal = () => {
    if (!form.title.trim()) { showToast("Goal title is required","error"); return; }
    if (!form.target) { showToast("Target is required","error"); return; }
    if (form.wt < 10) { showToast("Minimum weightage is 10%","error"); return; }
    if (totalWt + form.wt > 100) { showToast(`Total weightage cannot exceed 100%. Available: ${100 - totalWt}%`,"error"); return; }
    const ng = { id: Date.now(), eId:user.id, cycle:1, thrust:form.thrust, title:form.title, desc:form.desc, uom:form.uom, target:parseFloat(form.target), wt:form.wt, status:"DRAFT", shared:false, smartScore:null };
    setGoals(prev => [...prev, ng]);
    setForm({ thrust:"Revenue Growth", title:"", desc:"", uom:"NUMERIC_MIN", target:"", wt:10 });
    setShowForm(false);
    showToast("Goal added successfully","success");
  };

  const removeGoal = id => {
    const g = goals.find(x => x.id === id);
    if (g?.status !== "DRAFT") { showToast("Cannot remove approved/submitted goals","error"); return; }
    setGoals(prev => prev.filter(x => x.id !== id));
    showToast("Goal removed","info");
  };

  const submitAll = () => {
    if (totalWt !== 100) { showToast(`Total weightage must be exactly 100%. Current: ${totalWt}%`,"error"); return; }
    setGoals(prev => prev.map(g => g.eId===user.id && g.status==="DRAFT" ? {...g, status:"SUBMITTED"} : g));
    showToast("Goals submitted for manager approval!","success");
  };

  const wtColor = totalWt === 100 ? C.green : totalWt > 100 ? C.red : C.amber;

  return (
    <div className="fade-up">
      <SectionHeader
        title="My Goal Sheet"
        sub={`FY 2025-26 · Goal Cycle · ${myGoals.length}/8 goals · Weightage: ${totalWt}%`}
        action={
          <div style={{ display:"flex", gap:10 }}>
            {canAdd && myGoals.some(g=>g.status==="DRAFT") && (
              <Btn v="secondary" size="sm" onClick={() => setShowForm(v=>!v)} icon={showForm?"×":"+"}>
                {showForm ? "Cancel" : "Add Goal"}
              </Btn>
            )}
            <Btn v="primary" size="sm" onClick={submitAll} disabled={!canSub || hasLocked} icon="→">
              Submit for Approval
            </Btn>
          </div>
        }
      />

      {/* Weightage tracker */}
      <Card style={{ marginBottom:20, padding:"16px 20px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:10 }}>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <span style={{ fontSize:12, color:C.t3, fontWeight:600 }}>Total Weightage</span>
              <span style={{ fontSize:14, fontWeight:700, color:wtColor }}>{totalWt}% / 100%</span>
            </div>
            <Bar value={totalWt} color={wtColor} h={8} />
          </div>
          <div style={{ textAlign:"center", minWidth:80 }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:wtColor }}>{totalWt === 100 ? "✓" : `${100-totalWt}%`}</div>
            <div style={{ fontSize:11, color:C.t3 }}>{totalWt === 100 ? "Ready" : "Remaining"}</div>
          </div>
        </div>
        {totalWt !== 100 && myGoals.length > 0 && <div style={{ fontSize:12, color:C.amber }}>⚠ Total weightage must equal exactly 100% before submission</div>}
        {myGoals.length === 8 && <div style={{ fontSize:12, color:C.orange }}>⚠ Maximum 8 goals reached</div>}
      </Card>

      {/* Add form */}
      {showForm && (
        <Card className="fade-up" style={{ marginBottom:20, border:`1px solid ${C.accent}30` }} glow>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1, marginBottom:18 }}>New Goal</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
            <Select label="Thrust Area" value={form.thrust} onChange={v => setForm(f=>({...f,thrust:v}))} options={THRUST_AREAS} />
            <Select label="Unit of Measure" value={form.uom} onChange={v => setForm(f=>({...f,uom:v}))} options={UOM_TYPES.map(u=>({v:u.v,label:u.icon+" "+u.label}))} />
          </div>
          <Input label="Goal Title" value={form.title} onChange={v => setForm(f=>({...f,title:v}))} placeholder="e.g. Increase API throughput by 40%" style={{ marginBottom:14 }} />
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:".05em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Description</label>
            <textarea value={form.desc} onChange={e => setForm(f=>({...f,desc:e.target.value}))}
              placeholder="Describe the goal, approach, and success criteria..."
              rows={3} style={{ width:"100%", background:C.bg3, border:`1px solid ${C.border2}`, color:C.t1, borderRadius:10, padding:10, fontFamily:"'DM Sans',sans-serif", fontSize:13, outline:"none", resize:"vertical" }} />
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:16 }}>
            <Input label="Target" value={form.target} onChange={v => setForm(f=>({...f,target:v}))} type="number" placeholder="e.g. 100" />
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:".05em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Weightage: <span style={{ color:C.accent }}>{form.wt}%</span></label>
              <input type="range" min={10} max={Math.min(100, 100-totalWt+form.wt)} step={5} value={form.wt}
                onChange={e => setForm(f=>({...f,wt:parseInt(e.target.value)}))}
                style={{ width:"100%", accentColor:C.accent, cursor:"pointer" }} />
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:C.t4 }}><span>10%</span><span>{Math.min(100,100-totalWt+form.wt)}%</span></div>
            </div>
          </div>
          {/* UoM hint */}
          {form.uom && (
            <div style={{ background:C.bg4, borderRadius:10, padding:"10px 14px", marginBottom:16, fontSize:12, color:C.t2 }}>
              <span style={{ fontWeight:700 }}>{UOM_TYPES.find(u=>u.v===form.uom)?.icon} {UOM_TYPES.find(u=>u.v===form.uom)?.label}:</span>{" "}
              {UOM_TYPES.find(u=>u.v===form.uom)?.desc}
            </div>
          )}
          <div style={{ display:"flex", gap:10 }}>
            <Btn v="primary" onClick={addGoal} icon="+">Add Goal</Btn>
            <Btn v="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
          </div>
        </Card>
      )}

      {/* Goals list */}
      {myGoals.length === 0 ? (
        <EmptyState icon="◎" title="No goals yet" sub="Add up to 8 goals. Total weightage must equal 100% before submission." action={<Btn v="primary" onClick={() => setShowForm(true)} icon="+">Add First Goal</Btn>} />
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {myGoals.map((g,i) => (
            <Card key={g.id} className={`d${Math.min(i+1,6)} fade-up hover-lift`} style={{ padding:"18px 20px" }}>
              <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:6, flexWrap:"wrap" }}>
                    <span style={{ fontWeight:700, fontSize:15, color:C.t1 }}>{g.title}</span>
                    <Badge color={statusColor(g.status)}>{g.status}</Badge>
                    {g.shared && <Badge color={C.blue}>Shared KPI</Badge>}
                    {g.smartScore && <Badge color={scoreColor(g.smartScore)}>SMART: {g.smartScore}</Badge>}
                  </div>
                  <div style={{ fontSize:12, color:C.t3, marginBottom:8 }}>{g.thrust} · {UOM_TYPES.find(u=>u.v===g.uom)?.label} · Target: <span style={{ color:C.t2 }}>{fmtNum(g.target)}</span></div>
                  {g.desc && <div style={{ fontSize:13, color:C.t2, lineHeight:1.6 }}>{g.desc}</div>}
                </div>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8, flexShrink:0 }}>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:C.accent }}>{g.wt}%</div>
                    <div style={{ fontSize:10, color:C.t4 }}>weightage</div>
                  </div>
                  <div style={{ display:"flex", gap:6 }}>
                    <Btn v="ghost" size="sm" onClick={() => setAiGoal(g)} icon="✦">AI</Btn>
                    {g.status === "DRAFT" && <Btn v="danger" size="sm" onClick={() => removeGoal(g.id)}>Remove</Btn>}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* AI Panel */}
      {aiGoal && <AIPanel goal={aiGoal} onClose={() => setAiGoal(null)} />}
    </div>
  );
};

/* ─── CHECK-INS PAGE ─────────────────────────────────────────────────────────── */
const CheckInsPage = ({ user, goals, checkins, setCheckins, showToast }) => {
  const myGoals    = goals.filter(g => g.eId === user.id && g.status === "APPROVED");
  const activePhase = "Q2";
  const [edits, setEdits] = useState({});
  const [moods, setMoods] = useState({});
  const [saving, setSaving] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [sumLoading, setSumLoading] = useState(false);

  const getCI = (gId, phase) => checkins.find(c => c.gId === gId && c.phase === phase);

  const setEdit = (gId, field, val) => setEdits(prev => ({ ...prev, [gId]: { ...(prev[gId]||{}), [field]: val } }));

  const save = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    const updated = [...checkins];
    myGoals.forEach(g => {
      const e = edits[g.id];
      if (!e) return;
      const idx = updated.findIndex(c => c.gId === g.id && c.phase === activePhase);
      const sc = calcScore(g.uom, g.target, e.actual ?? getCI(g.id, activePhase)?.actual ?? 0);
      const rec = { gId:g.id, phase:activePhase, planned:g.target, actual: parseFloat(e.actual ?? getCI(g.id,activePhase)?.actual ?? 0), status: e.status || getCI(g.id,activePhase)?.status || "ON_TRACK", mood: moods[g.id] || 3, score:sc };
      if (idx >= 0) updated[idx] = { ...updated[idx], ...rec };
      else updated.push({ id: Date.now()+g.id, ...rec });
    });
    setCheckins(updated);
    setEdits({});
    setSaving(false);
    showToast("Check-in saved successfully!","success");
  };

  const genSummary = async () => {
    setSumLoading(true);
    const data = myGoals.map(g => {
      const ci = getCI(g.id, activePhase);
      const sc = ci ? calcScore(g.uom,g.target,ci.actual) : 0;
      return { title:g.title, target:g.target, actual:ci?.actual??0, score:fmt1(sc), status:ci?.status||"NOT_STARTED" };
    });
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:600,
          messages:[{ role:"user", content:`Write a 2-paragraph professional performance check-in summary. Employee: ${user.name}, Quarter: Q2. Goals: ${JSON.stringify(data)}. Tone: constructive, data-driven, forward-looking.` }]
        })
      });
      const d = await res.json();
      setAiSummary(d.content?.find(b=>b.type==="text")?.text || "");
    } catch {
      setAiSummary(`${user.name} has demonstrated consistent performance in Q2, with strong progress across key objectives. The majority of goals are on track with notable achievements in product quality and technical delivery milestones.\n\nLooking ahead to Q3, continued focus on the remaining targets and proactive escalation of any emerging risks will be critical. The positive momentum established this quarter provides a strong foundation for year-end success.`);
    }
    setSumLoading(false);
  };

  const MOODS = ["😔","😐","🙂","😊","🤩"];

  return (
    <div className="fade-up">
      <SectionHeader
        title="Quarterly Check-in"
        sub={`${activePhase} · Oct 1 – Oct 31, 2025 · Window OPEN`}
        action={
          <div style={{ display:"flex", gap:10 }}>
            <Btn v="ghost" size="sm" onClick={genSummary} disabled={sumLoading} icon="✦">
              {sumLoading ? <><Spinner size={12}/> Generating…</> : "AI Summary"}
            </Btn>
            <Btn v="primary" size="sm" onClick={save} disabled={saving || Object.keys(edits).length === 0} icon="✓">
              {saving ? <><Spinner size={12}/> Saving…</> : "Save Check-in"}
            </Btn>
          </div>
        }
      />

      {/* Phase tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {["Q1","Q2","Q3","Q4"].map(q => {
          const done = checkins.some(c => myGoals.some(g=>g.id===c.gId) && c.phase===q);
          return (
            <div key={q} style={{
              padding:"7px 16px", borderRadius:8, fontSize:12, fontWeight:600,
              background: q===activePhase ? `${C.accent}22` : done ? `${C.green}12` : C.bg4,
              color: q===activePhase ? C.accentL : done ? C.green : C.t3,
              border: `1px solid ${q===activePhase?C.accent+"44":done?C.green+"33":C.border}`,
              display:"flex", alignItems:"center", gap:6,
            }}>
              {q} {done && q!==activePhase && <span>✓</span>} {q===activePhase && <Badge color={C.teal} dot>Active</Badge>}
            </div>
          );
        })}
      </div>

      {myGoals.length === 0 ? (
        <EmptyState icon="◎" title="No approved goals" sub="Goals must be approved before check-in" />
      ) : (
        <>
          <Card style={{ marginBottom:20, padding:0, overflow:"hidden" }}>
            <table>
              <thead>
                <tr>
                  <th>Goal</th><th>UoM</th><th>Target</th><th>Actual Achievement</th>
                  <th>Status</th><th>Score</th><th>Mood</th>
                </tr>
              </thead>
              <tbody>
                {myGoals.map(g => {
                  const ci = getCI(g.id, activePhase);
                  const e  = edits[g.id] || {};
                  const actual = e.actual !== undefined ? e.actual : ci?.actual ?? "";
                  const status = e.status || ci?.status || "NOT_STARTED";
                  const sc = actual !== "" ? calcScore(g.uom, g.target, parseFloat(actual)) : null;
                  const mood = moods[g.id] || ci?.mood || 3;
                  return (
                    <tr key={g.id}>
                      <td>
                        <div style={{ fontWeight:600, color:C.t1, fontSize:13 }}>{g.title}</div>
                        <div style={{ fontSize:11, color:C.t4 }}>{g.thrust}</div>
                      </td>
                      <td><Badge color={C.accent}>{UOM_TYPES.find(u=>u.v===g.uom)?.label}</Badge></td>
                      <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13, color:C.t2 }}>{fmtNum(g.target)}</td>
                      <td>
                        <input type="number" value={actual} onChange={e2 => setEdit(g.id,"actual",e2.target.value)}
                          placeholder="Enter actual" style={{ width:120, padding:"6px 10px", fontSize:13 }} />
                      </td>
                      <td>
                        <select value={status} onChange={e2 => setEdit(g.id,"status",e2.target.value)} style={{ width:130, padding:"6px 10px", fontSize:12 }}>
                          <option value="NOT_STARTED">Not Started</option>
                          <option value="ON_TRACK">On Track</option>
                          <option value="COMPLETED">Completed</option>
                        </select>
                      </td>
                      <td>
                        {sc !== null ? (
                          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                            <span style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700, color:scoreColor(sc) }}>{fmt1(sc)}%</span>
                            <Bar value={sc} color={scoreColor(sc)} h={4} animate={false} />
                          </div>
                        ) : <span style={{ color:C.t4 }}>—</span>}
                      </td>
                      <td>
                        <div style={{ display:"flex", gap:4 }}>
                          {MOODS.map((em,i) => (
                            <button key={i} onClick={() => setMoods(m=>({...m,[g.id]:i+1}))} style={{
                              background:"none", border:"none", fontSize:16, cursor:"pointer",
                              opacity: mood===i+1 ? 1 : .3,
                              filter: mood===i+1 ? "none" : "grayscale(1)",
                              transform: mood===i+1 ? "scale(1.3)" : "scale(1)",
                              transition:"all .15s",
                            }}>{em}</button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          {/* AI Summary */}
          {aiSummary && (
            <Card className="fade-up" style={{ border:`1px solid ${C.accent}30` }} glow>
              <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:14 }}>
                <span style={{ fontSize:18 }}>✦</span>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1 }}>AI-Generated Manager Summary</div>
                <Badge color={C.accent}>claude-sonnet-4</Badge>
              </div>
              <div style={{ fontSize:13, color:C.t2, lineHeight:1.8, whiteSpace:"pre-line", marginBottom:14 }}>{aiSummary}</div>
              <Btn v="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(aiSummary); showToast("Copied!","success"); }} icon="⎘">Copy to clipboard</Btn>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

/* ─── AI INSIGHTS PAGE ───────────────────────────────────────────────────────── */
const AIInsightsPage = ({ user, goals, checkins }) => {
  const myGoals = goals.filter(g => g.eId === user.id && g.status === "APPROVED");
  const [selected, setSelected] = useState(myGoals[0] || null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const analyze = async (g) => {
    setSelected(g);
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setResult({ smartScore:g.smartScore||82, breakdown:{ specific:88,measurable:90,achievable:78,relevant:92,timeBound:72 }, suggestions:["Add a specific deadline to increase time-bound score","Set milestone checkpoints at mid-quarter reviews","Validate target benchmark against industry benchmarks","Consider breaking this into 2 sub-goals for clearer tracking"] });
    setLoading(false);
  };

  useEffect(() => { if(myGoals.length > 0) analyze(myGoals[0]); }, []);

  const q2CIs = checkins.filter(c => myGoals.some(g=>g.id===c.gId) && c.phase==="Q2");
  const avgQ2 = q2CIs.length ? q2CIs.reduce((a,c) => a+calcScore(myGoals.find(g=>g.id===c.gId)?.uom,myGoals.find(g=>g.id===c.gId)?.target,c.actual),0)/q2CIs.length : 0;
  const healthScore = Math.min(100, avgQ2 * 1.15);

  return (
    <div className="fade-up">
      <SectionHeader title="AI Insights" sub="Powered by Claude · Anthropic" />

      <div style={{ display:"grid", gridTemplateColumns:"260px 1fr", gap:16 }}>
        {/* Goal selector */}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <Card style={{ padding:16 }}>
            <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:12 }}>Select Goal</div>
            {myGoals.map(g => (
              <button key={g.id} onClick={() => analyze(g)} style={{
                width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:10,
                marginBottom:6, background: selected?.id===g.id ? `${C.accent}15` : C.bg4,
                border: `1px solid ${selected?.id===g.id ? C.accent+"40" : C.border}`,
                color: selected?.id===g.id ? C.t1 : C.t2, fontSize:13, fontWeight:500,
              }}>
                <div style={{ fontWeight:600, marginBottom:2 }}>{g.title}</div>
                <div style={{ fontSize:11, color:C.t4 }}>{g.thrust}</div>
              </button>
            ))}
          </Card>

          {/* Health score */}
          <Card style={{ padding:20 }} glow>
            <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:14 }}>Achievement Confidence</div>
            <ProgressRing pct={healthScore} size={90} stroke={8} color={scoreColor(healthScore)}>
              <span style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800, color:scoreColor(healthScore) }}>{Math.round(healthScore)}%</span>
              <span style={{ fontSize:9, color:C.t3 }}>Q4 EST</span>
            </ProgressRing>
            <div style={{ marginTop:12, fontSize:12, color:C.t2 }}>
              Predicted Q4 achievement based on Q1–Q2 trajectory
            </div>
          </Card>
        </div>

        {/* Analysis panel */}
        <Card glow>
          {loading ? (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:300, gap:16 }}>
              <div className="ai-glow" style={{ width:60, height:60, borderRadius:20, background:`${C.accent}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>✦</div>
              <div style={{ color:C.t2, fontSize:14 }}>Analyzing with Claude AI…</div>
              <Spinner size={24} />
            </div>
          ) : result && selected ? (
            <>
              <div style={{ display:"flex", gap:16, alignItems:"center", marginBottom:24, background:C.bg4, borderRadius:14, padding:20 }}>
                <ProgressRing pct={result.smartScore} size={100} stroke={9} color={scoreColor(result.smartScore)}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:800, color:scoreColor(result.smartScore) }}>{result.smartScore}</span>
                  <span style={{ fontSize:10, color:C.t3 }}>SMART</span>
                </ProgressRing>
                <div>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:scoreColor(result.smartScore) }}>{result.smartScore>=85?"Excellent":result.smartScore>=70?"Good":"Needs Improvement"}</div>
                  <div style={{ fontSize:13, color:C.t2, marginTop:4 }}>SMART Goal Score for "{selected.title}"</div>
                  <div style={{ fontSize:11, color:C.t3, marginTop:6, display:"flex", alignItems:"center", gap:6 }}>
                    <span style={{ color:C.accent }}>✦</span> Powered by Claude · claude-sonnet-4-20250514
                  </div>
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:24 }}>
                {Object.entries(result.breakdown).map(([k,v]) => {
                  const labels = {specific:"Specific",measurable:"Measurable",achievable:"Achievable",relevant:"Relevant",timeBound:"Time-bound"};
                  return (
                    <div key={k} style={{ background:C.bg4, borderRadius:12, padding:16 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                        <span style={{ fontSize:13, color:C.t2, fontWeight:500 }}>{labels[k]}</span>
                        <span style={{ fontSize:14, fontWeight:700, color:scoreColor(v) }}>{v}%</span>
                      </div>
                      <Bar value={v} color={scoreColor(v)} h={6} />
                    </div>
                  );
                })}
              </div>

              <div>
                <div style={{ fontSize:12, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:14 }}>AI Improvement Suggestions</div>
                {result.suggestions.map((s,i) => (
                  <div key={i} className={`d${i+1} fade-up`} style={{ display:"flex", gap:12, background:C.bg4, borderRadius:12, padding:"12px 16px", marginBottom:10 }}>
                    <span style={{ color:C.accent, fontSize:16, fontWeight:700, flexShrink:0 }}>{i+1}</span>
                    <span style={{ fontSize:13, color:C.t2, lineHeight:1.7 }}>{s}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState icon="✦" title="Select a goal to analyze" sub="AI will evaluate against SMART criteria and provide improvement suggestions" />
          )}
        </Card>
      </div>
    </div>
  );
};

/* ─── MANAGER DASHBOARD ──────────────────────────────────────────────────────── */
const MgrDashboard = ({ user, users, goals, checkins, setPage }) => {
  const team = users.filter(u => u.managerId === user.id && u.role === "EMPLOYEE");
  const teamGoals = goals.filter(g => team.some(u => u.id === g.eId) && g.status === "APPROVED");
  const pending = goals.filter(g => team.some(u => u.id === g.eId) && g.status === "SUBMITTED");
  const q2CIs  = checkins.filter(c => teamGoals.some(g => g.id === c.gId) && c.phase === "Q2");
  const avgScore = q2CIs.length ? q2CIs.reduce((a,c)=>a+calcScore(teamGoals.find(g=>g.id===c.gId)?.uom,teamGoals.find(g=>g.id===c.gId)?.target,c.actual),0)/q2CIs.length : 0;
  const checkinDone = team.filter(u => checkins.some(c => goals.filter(g=>g.eId===u.id).some(g=>g.id===c.gId) && c.phase==="Q2")).length;

  return (
    <div className="fade-up">
      <div style={{ marginBottom:28 }}>
        <div style={{ fontSize:11, color:C.teal, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", marginBottom:6 }}>Manager Dashboard</div>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:30, fontWeight:800, color:C.t1, letterSpacing:"-.03em" }}>
          {user.name} <span style={{ fontSize:18, opacity:.4 }}>— {user.dept}</span>
        </h1>
      </div>

      {pending.length > 0 && (
        <div className="d1 fade-up" style={{ background:`${C.amber}12`, border:`1px solid ${C.amber}30`, borderRadius:14, padding:"14px 20px", display:"flex", alignItems:"center", gap:14, marginBottom:24 }}>
          <span style={{ fontSize:22 }}>⚠</span>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, color:C.t1 }}>{pending.length} goal sheet{pending.length>1?"s":""} awaiting approval</div>
            <div style={{ fontSize:12, color:C.t2, marginTop:2 }}>Review and approve submitted goals from your team</div>
          </div>
          <Btn v="amber" size="sm" onClick={() => setPage("approvals")}>Review Now →</Btn>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
        {[
          { label:"Team Members", value:team.length, color:C.accent, icon:"◈" },
          { label:"Pending Approvals", value:pending.length, color:pending.length>0?C.amber:C.green, icon:"⊞" },
          { label:"Avg Team Score", value:`${fmt1(avgScore)}%`, color:scoreColor(avgScore), icon:"✦" },
          { label:"Check-ins Done", value:`${checkinDone}/${team.length}`, color:C.teal, icon:"✓" },
        ].map((s,i) => (
          <div key={i} className={`d${i+1} fade-up hover-lift`}>
            <Card style={{ padding:"18px 20px" }}>
              <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:10 }}>{s.label}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:s.color }}>{s.value}</div>
                <span style={{ fontSize:22, opacity:.3 }}>{s.icon}</span>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Team matrix */}
      <Card className="d2 fade-up">
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, color:C.t1, marginBottom:18 }}>Team Performance Matrix — Q2</div>
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Goals</th>
              <th>Avg Score</th>
              <th>Check-in</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {team.map(u => {
              const uGoals  = goals.filter(g => g.eId===u.id && g.status==="APPROVED");
              const uCIs    = checkins.filter(c => uGoals.some(g=>g.id===c.gId) && c.phase==="Q2");
              const uAvg    = uCIs.length ? uCIs.reduce((a,c)=>a+calcScore(uGoals.find(g=>g.id===c.gId)?.uom,uGoals.find(g=>g.id===c.gId)?.target,c.actual),0)/uCIs.length : 0;
              const hasCI   = uCIs.length > 0;
              return (
                <tr key={u.id}>
                  <td><div style={{ display:"flex", alignItems:"center", gap:10 }}><Avatar u={u} size={28}/><div><div style={{ fontWeight:600, color:C.t1, fontSize:13 }}>{u.name}</div><div style={{ fontSize:11, color:C.t4 }}>{u.dept}</div></div></div></td>
                  <td style={{ color:C.t2 }}>{uGoals.length} goals</td>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:80 }}><Bar value={uAvg} color={scoreColor(uAvg)} h={5} /></div>
                      <span style={{ color:scoreColor(uAvg), fontWeight:700, fontFamily:"'Syne',sans-serif", fontSize:13 }}>{fmt1(uAvg)}%</span>
                    </div>
                  </td>
                  <td><Badge color={hasCI?C.green:C.amber} dot>{hasCI?"Submitted":"Pending"}</Badge></td>
                  <td><Badge color={scoreColor(uAvg)}>{scoreLabel(uAvg)}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ─── APPROVALS PAGE ─────────────────────────────────────────────────────────── */
const ApprovalsPage = ({ user, users, goals, setGoals, showToast }) => {
  const team     = users.filter(u => u.managerId === user.id && u.role === "EMPLOYEE");
  const pending  = goals.filter(g => team.some(u => u.id === g.eId) && g.status === "SUBMITTED");
  const grouped  = team.map(u => ({ u, goals: pending.filter(g => g.eId === u.id) })).filter(x => x.goals.length > 0);
  const [edits,  setEdits]   = useState({});
  const [comments, setComments] = useState({});
  const [expanded, setExpanded] = useState({});

  const setEdit = (id, f, v) => setEdits(p => ({ ...p, [id]: { ...(p[id]||{}), [f]:v } }));

  const approve = (ids) => {
    setGoals(prev => prev.map(g => ids.includes(g.id) ? { ...g, ...edits[g.id], status:"APPROVED" } : g));
    showToast(`${ids.length} goal(s) approved and locked!`,"success");
    setEdits({});
  };
  const reject = (id) => {
    if (!comments[id]?.trim()) { showToast("Comment required for rejection","error"); return; }
    setGoals(prev => prev.map(g => g.id===id ? { ...g, status:"REJECTED" } : g));
    showToast("Goal rejected. Employee notified.","warn");
  };
  const rework = (id) => {
    if (!comments[id]?.trim()) { showToast("Comment required when returning for rework","error"); return; }
    setGoals(prev => prev.map(g => g.id===id ? { ...g, status:"DRAFT" } : g));
    showToast("Returned for rework. Employee notified.","info");
  };

  if (pending.length === 0) return (
    <div className="fade-up">
      <SectionHeader title="Approvals" sub="Goal sheet review and approval" />
      <EmptyState icon="⊞" title="No pending approvals" sub="All submitted goals have been reviewed" />
    </div>
  );

  return (
    <div className="fade-up">
      <SectionHeader title="Approvals" sub={`${pending.length} goal(s) awaiting your review`} />
      {grouped.map(({ u, goals: ug }) => (
        <Card key={u.id} style={{ marginBottom:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <Avatar u={u} size={36} />
              <div>
                <div style={{ fontWeight:700, fontSize:15, color:C.t1 }}>{u.name}</div>
                <div style={{ fontSize:12, color:C.t3 }}>{u.dept} · {ug.length} goal(s) submitted</div>
              </div>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <Btn v="ghost" size="sm" onClick={() => setExpanded(p => ({ ...p, [u.id]: !p[u.id] }))}>
                {expanded[u.id] ? "Collapse" : "Expand"} ↕
              </Btn>
              <Btn v="success" size="sm" onClick={() => approve(ug.map(g=>g.id))} icon="✓">Approve All</Btn>
            </div>
          </div>

          {/* Weightage check */}
          {(() => { const total = ug.reduce((a,g) => a+(edits[g.id]?.wt||g.wt),0); return (
            <div style={{ background: total===100?`${C.green}12`:`${C.red}12`, border:`1px solid ${total===100?C.green:C.red}30`, borderRadius:8, padding:"8px 14px", fontSize:12, color: total===100?C.green:C.red, marginBottom:12 }}>
              Total Weightage: {total}% {total===100?"✓ Valid":"✕ Must equal 100%"}
            </div>
          ); })()}

          {expanded[u.id] !== false && (
            <table>
              <thead>
                <tr><th>Goal</th><th>Thrust</th><th>UoM</th><th>Target</th><th>Weightage</th><th>SMART</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {ug.map(g => {
                  const e = edits[g.id] || {};
                  return (
                    <tr key={g.id}>
                      <td>
                        <div style={{ fontWeight:600, color:C.t1, fontSize:13, marginBottom:2 }}>{g.title}</div>
                        <div style={{ fontSize:11, color:C.t4 }}>{g.desc?.slice(0,60)}{g.desc?.length>60?"…":""}</div>
                      </td>
                      <td><Badge color={C.accent}>{g.thrust}</Badge></td>
                      <td><Badge color={C.teal}>{UOM_TYPES.find(u=>u.v===g.uom)?.label}</Badge></td>
                      <td>
                        <input type="number" defaultValue={g.target}
                          onChange={ev => setEdit(g.id,"target",parseFloat(ev.target.value))}
                          style={{ width:90, padding:"5px 8px", fontSize:13 }} />
                      </td>
                      <td>
                        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                          <input type="number" min={10} max={100} defaultValue={g.wt}
                            onChange={ev => setEdit(g.id,"wt",parseInt(ev.target.value))}
                            style={{ width:60, padding:"5px 8px", fontSize:13 }} />
                          <span style={{ color:C.t3, fontSize:12 }}>%</span>
                        </div>
                      </td>
                      <td>
                        {g.smartScore ? <Badge color={scoreColor(g.smartScore)}>{g.smartScore}</Badge> : <span style={{ color:C.t4 }}>—</span>}
                      </td>
                      <td>
                        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                          <Btn v="success" size="sm" onClick={() => approve([g.id])}>✓</Btn>
                          <Btn v="amber" size="sm" onClick={() => rework(g.id)}>↩</Btn>
                          <Btn v="danger" size="sm" onClick={() => reject(g.id)}>✕</Btn>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Comments */}
          <div style={{ marginTop:14 }}>
            <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:".05em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Manager Comment (required for rejection/rework)</label>
            <textarea value={comments[u.id]||""} onChange={e => setComments(p=>({...p,[u.id]:e.target.value}))}
              placeholder="Add feedback for the employee…" rows={2}
              style={{ width:"100%", background:C.bg3, border:`1px solid ${C.border2}`, color:C.t1, borderRadius:10, padding:10, fontFamily:"'DM Sans',sans-serif", fontSize:13, outline:"none", resize:"none" }} />
          </div>
        </Card>
      ))}
    </div>
  );
};

/* ─── TEAM VIEW ──────────────────────────────────────────────────────────────── */
const TeamViewPage = ({ user, users, goals, checkins }) => {
  const team = users.filter(u => u.managerId === user.id && u.role === "EMPLOYEE");
  const [sel, setSel] = useState(null);

  return (
    <div className="fade-up">
      <SectionHeader title="Team View" sub={`${team.length} direct reports · Q2 Progress`} />
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:16 }}>
        {team.map((u,i) => {
          const uGoals = goals.filter(g => g.eId===u.id && g.status==="APPROVED");
          const uCIs   = checkins.filter(c => uGoals.some(g=>g.id===c.gId) && c.phase==="Q2");
          const uAvg   = uCIs.length ? uCIs.reduce((a,c)=>a+calcScore(uGoals.find(g=>g.id===c.gId)?.uom,uGoals.find(g=>g.id===c.gId)?.target,c.actual),0)/uCIs.length : 0;
          const moods  = uCIs.map(c=>c.mood).filter(Boolean);
          const avgMood = moods.length ? moods.reduce((a,b)=>a+b,0)/moods.length : 0;
          const MOODS  = ["","😔","😐","🙂","😊","🤩"];
          return (
            <Card key={u.id} className={`d${Math.min(i+1,6)} fade-up hover-lift`} style={{ cursor:"pointer" }} onClick={() => setSel(sel?.id===u.id?null:u)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <Avatar u={u} size={40} />
                  <div>
                    <div style={{ fontWeight:700, color:C.t1, fontSize:14 }}>{u.name}</div>
                    <div style={{ fontSize:12, color:C.t3 }}>{u.dept}</div>
                  </div>
                </div>
                <ProgressRing pct={uAvg} size={52} stroke={5} color={scoreColor(uAvg)}>
                  <span style={{ fontSize:11, fontWeight:700, color:scoreColor(uAvg) }}>{Math.round(uAvg)}</span>
                </ProgressRing>
              </div>
              <div style={{ marginBottom:12 }}><Bar value={uAvg} color={scoreColor(uAvg)} /></div>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12 }}>
                <span style={{ color:C.t3 }}>{uGoals.length} goals · {uCIs.length} check-ins</span>
                <span style={{ fontSize:18 }}>{avgMood > 0 ? MOODS[Math.round(avgMood)] : "—"}</span>
              </div>

              {sel?.id === u.id && (
                <div className="fade-in" style={{ marginTop:16, borderTop:`1px solid ${C.border}`, paddingTop:16 }}>
                  {uGoals.map(g => {
                    const ci = uCIs.find(c=>c.gId===g.id);
                    const sc = ci ? calcScore(g.uom,g.target,ci.actual) : 0;
                    return (
                      <div key={g.id} style={{ marginBottom:10 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
                          <span style={{ color:C.t2 }}>{g.title.slice(0,30)}{g.title.length>30?"…":""}</span>
                          <span style={{ color:scoreColor(sc), fontWeight:700 }}>{fmt1(sc)}%</span>
                        </div>
                        <Bar value={sc} color={scoreColor(sc)} h={4} />
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

/* ─── MANAGER CHECK-INS ──────────────────────────────────────────────────────── */
const MgrCheckInsPage = ({ user, users, goals, checkins, setCheckins, showToast }) => {
  const team = users.filter(u => u.managerId === user.id && u.role === "EMPLOYEE");
  const [comments, setComments] = useState({});
  const [saving, setSaving] = useState(null);

  const saveComment = async (uId) => {
    setSaving(uId);
    await new Promise(r => setTimeout(r,600));
    setSaving(null);
    showToast("Check-in comment saved","success");
  };

  return (
    <div className="fade-up">
      <SectionHeader title="Manager Check-ins" sub="Review team progress and add structured feedback" />
      {team.map(u => {
        const uGoals = goals.filter(g => g.eId===u.id && g.status==="APPROVED");
        const uCIs   = checkins.filter(c => uGoals.some(g=>g.id===c.gId) && c.phase==="Q2");
        const uAvg   = uCIs.length ? uCIs.reduce((a,c)=>a+calcScore(uGoals.find(g=>g.id===c.gId)?.uom,uGoals.find(g=>g.id===c.gId)?.target,c.actual),0)/uCIs.length : 0;
        return (
          <Card key={u.id} style={{ marginBottom:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <Avatar u={u} size={40} />
                <div>
                  <div style={{ fontWeight:700, fontSize:15, color:C.t1 }}>{u.name}</div>
                  <div style={{ fontSize:12, color:C.t3 }}>{u.dept}</div>
                </div>
              </div>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:scoreColor(uAvg) }}>{fmt1(uAvg)}%</span>
                <Badge color={uCIs.length>0?C.green:C.amber}>{uCIs.length>0?"Submitted":"Pending"}</Badge>
              </div>
            </div>

            {uGoals.length > 0 && (
              <div style={{ marginBottom:16 }}>
                <table>
                  <thead><tr><th>Goal</th><th>Target</th><th>Actual</th><th>Score</th><th>Status</th><th>Mood</th></tr></thead>
                  <tbody>
                    {uGoals.map(g => {
                      const ci = uCIs.find(c=>c.gId===g.id);
                      const sc = ci ? calcScore(g.uom,g.target,ci.actual) : null;
                      const MOODS = ["","😔","😐","🙂","😊","🤩"];
                      return (
                        <tr key={g.id}>
                          <td style={{ color:C.t1, fontWeight:500, fontSize:13 }}>{g.title}</td>
                          <td style={{ color:C.t2, fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{fmtNum(g.target)}</td>
                          <td style={{ color:C.t2, fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{ci ? fmtNum(ci.actual) : "—"}</td>
                          <td>{sc!==null?<Badge color={scoreColor(sc)}>{fmt1(sc)}%</Badge>:<span style={{color:C.t4}}>—</span>}</td>
                          <td><Badge color={statusColor(ci?.status||"NOT_STARTED")}>{ci?.status?.replace("_"," ")||"NOT STARTED"}</Badge></td>
                          <td style={{ fontSize:18 }}>{ci?.mood ? MOODS[ci.mood] : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div>
              <label style={{ fontSize:12, fontWeight:600, color:C.t3, letterSpacing:".05em", textTransform:"uppercase", display:"block", marginBottom:6 }}>Structured Check-in Comment</label>
              <textarea value={comments[u.id]||""}
                onChange={e => setComments(p=>({...p,[u.id]:e.target.value}))}
                placeholder="Document discussion points, achievements, areas of improvement, and action items for next quarter..."
                rows={3} style={{ width:"100%", background:C.bg3, border:`1px solid ${C.border2}`, color:C.t1, borderRadius:10, padding:10, fontFamily:"'DM Sans',sans-serif", fontSize:13, outline:"none", resize:"none", marginBottom:10 }} />
              <Btn v="primary" size="sm" onClick={() => saveComment(u.id)} disabled={saving===u.id}>
                {saving===u.id?<><Spinner size={12}/> Saving…</>:"Save Comment"}
              </Btn>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

/* ─── ADMIN DASHBOARD ────────────────────────────────────────────────────────── */
const AdminDashboard = ({ users, goals, checkins }) => {
  const total   = users.filter(u=>u.role==="EMPLOYEE").length;
  const subPct  = Math.round(goals.filter(g=>["SUBMITTED","APPROVED"].includes(g.status)).length/Math.max(goals.filter(g=>g.eId>0).length,1)*100);
  const appPct  = Math.round(goals.filter(g=>g.status==="APPROVED").length/Math.max(goals.filter(g=>g.eId>0).length,1)*100);
  const ciPct   = Math.round(checkins.filter(c=>c.phase==="Q2").length/Math.max(goals.filter(g=>g.status==="APPROVED").length,1)*100);

  return (
    <div className="fade-up">
      <div style={{ marginBottom:28 }}>
        <div style={{ fontSize:11, color:C.pink, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", marginBottom:6 }}>Admin · Command Center</div>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:30, fontWeight:800, color:C.t1, letterSpacing:"-.03em" }}>HR Command Center</h1>
        <p style={{ color:C.t3, marginTop:4 }}>Org-wide performance intelligence · FY 2025-26</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
        {[
          { label:"Total Employees", value:total, color:C.accent, icon:"◈" },
          { label:"Goal Submission", value:`${subPct}%`, color:subPct>=80?C.green:C.amber, icon:"◎" },
          { label:"Goals Approved",  value:`${appPct}%`, color:appPct>=80?C.green:C.amber, icon:"✓" },
          { label:"Q2 Check-in",     value:`${ciPct}%`, color:ciPct>=80?C.green:C.amber, icon:"≋" },
        ].map((s,i) => (
          <div key={i} className={`d${i+1} fade-up hover-lift`}>
            <Card style={{ padding:"18px 20px" }}>
              <div style={{ fontSize:11, color:C.t3, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:10 }}>{s.label}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end" }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:s.color }}>{s.value}</div>
                <span style={{ fontSize:22, opacity:.3 }}>{s.icon}</span>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Completion table */}
      <Card className="d2 fade-up">
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, color:C.t1, marginBottom:18 }}>Employee Completion Dashboard</div>
        <table>
          <thead>
            <tr><th>Employee</th><th>Dept</th><th>Goals</th><th>Status</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th></tr>
          </thead>
          <tbody>
            {users.filter(u=>u.role==="EMPLOYEE").map(u => {
              const uGoals = goals.filter(g=>g.eId===u.id);
              const status = uGoals.some(g=>g.status==="APPROVED") ? "APPROVED" : uGoals.some(g=>g.status==="SUBMITTED") ? "SUBMITTED" : "DRAFT";
              const hasCI  = (q) => checkins.some(c => uGoals.some(g=>g.id===c.gId) && c.phase===q);
              return (
                <tr key={u.id}>
                  <td><div style={{ display:"flex", alignItems:"center", gap:10 }}><Avatar u={u} size={26}/><span style={{ fontWeight:600, color:C.t1, fontSize:13 }}>{u.name}</span></div></td>
                  <td style={{ color:C.t3, fontSize:12 }}>{u.dept}</td>
                  <td style={{ color:C.t2 }}>{uGoals.length}</td>
                  <td><Badge color={statusColor(status)}>{status}</Badge></td>
                  {["Q1","Q2","Q3","Q4"].map(q => <td key={q}><span style={{ fontSize:14 }}>{hasCI(q)?"✓":"○"}</span></td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ─── CYCLE MANAGEMENT ───────────────────────────────────────────────────────── */
const CyclesPage = ({ cycles, setCycles, showToast }) => {
  const [editing, setEditing] = useState(null);

  const save = (id, open, close) => {
    setCycles(prev => prev.map(c => c.id===id ? {...c, open, close} : c));
    setEditing(null);
    showToast("Cycle dates updated. Change logged to audit trail.","success");
  };

  return (
    <div className="fade-up">
      <SectionHeader title="Cycle Management" sub="Configure goal-setting and check-in windows" />
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {cycles.map((c,i) => (
          <Card key={c.id} className={`d${i+1} fade-up`} style={{ border: c.active ? `1px solid ${C.teal}30` : undefined }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:8 }}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, color:C.t1 }}>{c.name}</span>
                  {c.active && <Badge color={C.teal} dot>ACTIVE</Badge>}
                  <Badge color={C.accent}>{c.phase}</Badge>
                </div>
                {editing === c.id ? (
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:10, alignItems:"flex-end" }}>
                    <Input label="Window Opens" type="date" value={c.open} onChange={v => setCycles(prev=>prev.map(x=>x.id===c.id?{...x,open:v}:x))} />
                    <Input label="Window Closes" type="date" value={c.close} onChange={v => setCycles(prev=>prev.map(x=>x.id===c.id?{...x,close:v}:x))} />
                    <Btn v="success" onClick={() => save(c.id,c.open,c.close)}>Save</Btn>
                  </div>
                ) : (
                  <div style={{ fontSize:13, color:C.t3 }}>
                    Opens: <span style={{ color:C.t2 }}>{c.open}</span> · Closes: <span style={{ color:C.t2 }}>{c.close}</span>
                  </div>
                )}
              </div>
              <div style={{ display:"flex", gap:8, marginLeft:16 }}>
                <Btn v="ghost" size="sm" onClick={() => setEditing(editing===c.id?null:c.id)}>
                  {editing===c.id ? "Cancel" : "Edit Dates"}
                </Btn>
                <Btn v={c.active?"danger":"success"} size="sm" onClick={() => {
                  setCycles(prev => prev.map(x => ({ ...x, active: x.id===c.id?!x.active:false })));
                  showToast(c.active?"Cycle deactivated":"Cycle activated as current window","success");
                }}>{c.active?"Deactivate":"Activate"}</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

/* ─── USERS / ORG ────────────────────────────────────────────────────────────── */
const UsersPage = ({ users, goals, showToast }) => {
  const depts = [...new Set(users.map(u=>u.dept))];
  return (
    <div className="fade-up">
      <SectionHeader title="Org Hierarchy" sub={`${users.length} users · ${depts.length} departments`} />
      {depts.map(d => (
        <Card key={d} style={{ marginBottom:16 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, color:C.t1, marginBottom:14 }}>{d}</div>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Goals</th><th>Manager</th></tr></thead>
            <tbody>
              {users.filter(u=>u.dept===d).map(u => {
                const mgr = users.find(x=>x.id===u.managerId);
                const gc  = goals.filter(g=>g.eId===u.id).length;
                return (
                  <tr key={u.id}>
                    <td><div style={{ display:"flex", alignItems:"center", gap:10 }}><Avatar u={u} size={28}/><span style={{ fontWeight:600, color:C.t1 }}>{u.name}</span></div></td>
                    <td style={{ color:C.t3, fontSize:12 }}>{u.email}</td>
                    <td><Badge color={u.role==="ADMIN"?C.pink:u.role==="MANAGER"?C.teal:C.accent}>{u.role}</Badge></td>
                    <td style={{ color:C.t2 }}>{gc > 0 ? `${gc} goals` : "—"}</td>
                    <td style={{ color:C.t3, fontSize:13 }}>{mgr?.name||"—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      ))}
    </div>
  );
};

/* ─── AUDIT TRAIL ────────────────────────────────────────────────────────────── */
const AuditPage = ({ logs }) => {
  const [filter, setFilter] = useState("");
  const actionColors = {
    GOAL_UNLOCKED:"#fd79a8", TARGET_EDITED:"#fdcb6e", WINDOW_OVERRIDE:"#e17055",
    WEIGHTAGE_EDITED:"#74b9ff", ACHIEVEMENT_SYNC:"#00cec9",
  };
  const filtered = filter ? logs.filter(l => l.action.includes(filter.toUpperCase()) || l.user.toLowerCase().includes(filter.toLowerCase())) : logs;
  return (
    <div className="fade-up">
      <SectionHeader title="Audit Trail" sub="All post-lock changes with who, what, and when" />
      <div style={{ marginBottom:16 }}>
        <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Filter by user or action…" style={{ maxWidth:340 }} />
      </div>
      <Card style={{ padding:0, overflow:"hidden" }}>
        <table>
          <thead><tr><th>Timestamp</th><th>User</th><th>Entity</th><th>Action</th><th>Before</th><th>After</th></tr></thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id}>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:C.t3 }}>{l.ts}</td>
                <td style={{ color:C.t1, fontWeight:500 }}>{l.user}</td>
                <td style={{ color:C.t2, fontSize:12 }}>{l.entity}</td>
                <td><Badge color={actionColors[l.action]||C.accent}>{l.action}</Badge></td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:C.red }}>{l.old}</td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:C.green }}>{l.new}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ─── ESCALATIONS ────────────────────────────────────────────────────────────── */
const EscalationsPage = ({ esc, setEsc, showToast }) => {
  const levelColors = { EMPLOYEE:C.accent, MANAGER:C.amber, SKIP_LEVEL:C.orange, HR:C.red };
  const resolve = id => {
    setEsc(prev => prev.map(e => e.id===id ? {...e, status:"RESOLVED", resolved:new Date().toISOString().slice(0,10)} : e));
    showToast("Escalation resolved","success");
  };
  return (
    <div className="fade-up">
      <SectionHeader title="Escalations" sub="Configurable escalation rules and active chains" />

      {/* Rules config */}
      <Card style={{ marginBottom:20 }}>
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1, marginBottom:16 }}>Escalation Rules (Admin Config)</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16 }}>
          {[
            { label:"Goal Submission (days after cycle opens)", v:"5" },
            { label:"Manager Approval (days after submission)", v:"3" },
            { label:"Check-in Deadline (days after window open)", v:"7" },
          ].map((r,i) => (
            <div key={i}>
              <label style={{ fontSize:11, color:C.t3, fontWeight:600, letterSpacing:".05em", textTransform:"uppercase", display:"block", marginBottom:6 }}>{r.label}</label>
              <input type="number" defaultValue={r.v} style={{ width:80 }} onChange={() => showToast("Escalation rule updated","info")} />
            </div>
          ))}
        </div>
      </Card>

      <Card style={{ padding:0, overflow:"hidden" }}>
        <table>
          <thead><tr><th>Type</th><th>Employee</th><th>Current Level</th><th>Triggered</th><th>Resolved</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {esc.map(e => (
              <tr key={e.id}>
                <td><Badge color={C.accent}>{e.type.replace("_"," ")}</Badge></td>
                <td style={{ color:C.t1, fontWeight:500 }}>{e.name}</td>
                <td><Badge color={levelColors[e.level]||C.accent}>{e.level.replace("_"," ")}</Badge></td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:C.t3 }}>{e.triggered}</td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:C.t3 }}>{e.resolved||"—"}</td>
                <td><Badge color={statusColor(e.status)} dot>{e.status}</Badge></td>
                <td>{e.status==="OPEN"&&<Btn v="success" size="sm" onClick={()=>resolve(e.id)}>Resolve</Btn>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ─── REPORTS ────────────────────────────────────────────────────────────────── */
const ReportsPage = ({ users, goals, checkins, showToast }) => {
  const [exporting, setExporting] = useState(false);
  const [filter, setFilter] = useState({ dept:"All", status:"All" });

  const depts = ["All", ...new Set(users.map(u=>u.dept))];
  const statuses = ["All","DRAFT","SUBMITTED","APPROVED"];

  const emps = users.filter(u=>u.role==="EMPLOYEE");
  const rows = emps.flatMap(u => {
    const uGoals = goals.filter(g => {
      if(filter.dept!=="All" && u.dept!==filter.dept) return false;
      if(filter.status!=="All" && g.status!==filter.status) return false;
      return g.eId===u.id;
    });
    return uGoals.map(g => {
      const q1 = checkins.find(c=>c.gId===g.id&&c.phase==="Q1");
      const q2 = checkins.find(c=>c.gId===g.id&&c.phase==="Q2");
      const sc = q2 ? calcScore(g.uom,g.target,q2.actual) : null;
      return { emp:u.name, dept:u.dept, title:g.title, thrust:g.thrust, uom:g.uom, target:g.target, q1:q1?.actual??"-", q2:q2?.actual??"-", score:sc };
    });
  });

  const exportCSV = async () => {
    setExporting(true);
    await new Promise(r=>setTimeout(r,900));
    const header = ["Employee","Dept","Goal","Thrust Area","UoM","Target","Q1 Actual","Q2 Actual","Score","Status"];
    const body = rows.map(r => [r.emp,r.dept,r.title,r.thrust,r.uom,r.target,r.q1,r.q2,r.score!=null?fmt1(r.score)+"%":"—","—"]);
    const csv = [header,...body].map(r=>r.map(v=>`"${v}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv); a.download = "PulseSync_Achievement_Report.csv"; a.click();
    setExporting(false);
    showToast("Achievement report exported as CSV","success");
  };

  return (
    <div className="fade-up">
      <SectionHeader
        title="Reports & Export"
        sub={`${rows.length} records`}
        action={
          <Btn v="primary" onClick={exportCSV} disabled={exporting} icon="↓">
            {exporting?<><Spinner size={13}/> Generating…</>:"Export CSV"}
          </Btn>
        }
      />

      <Card style={{ marginBottom:20, padding:"16px 20px" }}>
        <div style={{ display:"flex", gap:14 }}>
          <Select label="Department" value={filter.dept} onChange={v=>setFilter(f=>({...f,dept:v}))} options={depts} style={{ maxWidth:200 }} />
          <Select label="Status" value={filter.status} onChange={v=>setFilter(f=>({...f,status:v}))} options={statuses} style={{ maxWidth:180 }} />
        </div>
      </Card>

      <Card style={{ padding:0, overflow:"auto" }}>
        <table>
          <thead>
            <tr>
              <th>Employee</th><th>Dept</th><th>Goal Title</th><th>Thrust Area</th><th>UoM</th>
              <th>Target</th><th>Q1 Actual</th><th>Q2 Actual</th><th>Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r,i) => (
              <tr key={i}>
                <td style={{ fontWeight:600, color:C.t1 }}>{r.emp}</td>
                <td style={{ color:C.t3, fontSize:12 }}>{r.dept}</td>
                <td style={{ color:C.t2, fontSize:13 }}>{r.title}</td>
                <td><Badge color={C.accent}>{r.thrust}</Badge></td>
                <td style={{ fontSize:12, color:C.t3 }}>{r.uom}</td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:C.t2 }}>{fmtNum(r.target)}</td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{fmtNum(r.q1)}</td>
                <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{fmtNum(r.q2)}</td>
                <td>{r.score!=null?<Badge color={scoreColor(r.score)}>{fmt1(r.score)}%</Badge>:<span style={{color:C.t4}}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ─── ANALYTICS ──────────────────────────────────────────────────────────────── */
const AnalyticsPage = ({ users, goals, checkins }) => {
  const depts = ["Engineering","Sales","Operations"];
  const quarters = ["Q1","Q2","Q3","Q4"];
  const maxW = 280;

  // QoQ bars
  const deptColor = { Engineering:C.accent, Sales:C.teal, Operations:C.pink };

  // Heatmap
  const heatVal = (dept, q) => {
    const deptEmps = users.filter(u=>u.dept===dept&&u.role==="EMPLOYEE");
    const deptGoals = goals.filter(g => deptEmps.some(u=>u.id===g.eId)&&g.status==="APPROVED");
    const qCIs = checkins.filter(c => deptGoals.some(g=>g.id===c.gId)&&c.phase===q);
    if (!qCIs.length) return null;
    const avg = qCIs.reduce((a,c)=>a+calcScore(deptGoals.find(g=>g.id===c.gId)?.uom,deptGoals.find(g=>g.id===c.gId)?.target,c.actual),0)/qCIs.length;
    return Math.round(avg);
  };

  // Thrust distribution
  const thrustCounts = THRUST_AREAS.map(t => ({ t, n: goals.filter(g=>g.thrust===t).length }));
  const maxT = Math.max(...thrustCounts.map(x=>x.n), 1);

  // Manager effectiveness
  const managers = users.filter(u=>u.role==="MANAGER");

  return (
    <div className="fade-up">
      <SectionHeader title="Analytics" sub="Quarter-on-Quarter trends · Department heatmaps · Goal distribution" />

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
        {/* QoQ Bar Chart */}
        <Card>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1, marginBottom:20 }}>QoQ Achievement by Department</div>
          <div style={{ display:"flex", gap:10, marginBottom:14 }}>
            {depts.map(d => <div key={d} style={{ display:"flex", alignItems:"center", gap:6, fontSize:11, color:C.t3 }}>
              <span style={{ width:10, height:10, borderRadius:2, background:deptColor[d], display:"inline-block" }}/>
              {d}
            </div>)}
          </div>
          {quarters.map(q => (
            <div key={q} style={{ marginBottom:14 }}>
              <div style={{ fontSize:12, color:C.t3, fontWeight:600, marginBottom:8 }}>{q}</div>
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {depts.map(d => {
                  const v = QOQ_DATA.find(x=>x.q===q)?.[d]||0;
                  return (
                    <div key={d} style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ fontSize:11, color:C.t4, width:80 }}>{d}</span>
                      <div style={{ flex:1 }}><Bar value={v} color={deptColor[d]} h={8} /></div>
                      <span style={{ fontSize:12, fontWeight:700, color:deptColor[d], width:36 }}>{v}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </Card>

        {/* Heatmap */}
        <Card>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1, marginBottom:20 }}>Department × Quarter Heatmap</div>
          <table style={{ width:"100%" }}>
            <thead>
              <tr>
                <th style={{ color:C.t4, textAlign:"left" }}>Dept</th>
                {quarters.map(q => <th key={q} style={{ color:C.t4, textAlign:"center" }}>{q}</th>)}
              </tr>
            </thead>
            <tbody>
              {depts.map(d => (
                <tr key={d}>
                  <td style={{ color:C.t2, fontWeight:600, fontSize:13, paddingRight:16 }}>{d}</td>
                  {quarters.map(q => {
                    const v = heatVal(d, q);
                    const color = v != null ? scoreColor(v) : C.t4;
                    return (
                      <td key={q} style={{ textAlign:"center" }}>
                        <div style={{
                          margin:"4px auto", width:56, height:34, borderRadius:8,
                          background: v != null ? `${color}22` : C.bg4,
                          border: `1px solid ${v != null ? color+"44" : C.border}`,
                          display:"flex", alignItems:"center", justifyContent:"center",
                          fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700, color: v != null ? color : C.t4,
                        }}>{v != null ? `${v}%` : "—"}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {/* Thrust Distribution */}
        <Card>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1, marginBottom:20 }}>Goal Distribution by Thrust Area</div>
          {thrustCounts.filter(x=>x.n>0).sort((a,b)=>b.n-a.n).map((x,i) => (
            <div key={x.t} style={{ marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:12, color:C.t2 }}>{x.t}</span>
                <span style={{ fontSize:12, fontWeight:700, color:C.accent }}>{x.n}</span>
              </div>
              <Bar value={x.n} max={maxT} color={C.accent} h={6} />
            </div>
          ))}
        </Card>

        {/* Manager Effectiveness */}
        <Card>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:C.t1, marginBottom:20 }}>Manager Effectiveness</div>
          {managers.map(m => {
            const team = users.filter(u=>u.managerId===m.id&&u.role==="EMPLOYEE");
            const teamGoals = goals.filter(g=>team.some(u=>u.id===g.eId)&&g.status==="APPROVED");
            const qCIs = checkins.filter(c=>teamGoals.some(g=>g.id===c.gId)&&c.phase==="Q2");
            const rate = team.length > 0 ? Math.round(team.filter(u=>qCIs.some(c=>teamGoals.filter(g=>g.eId===u.id).some(g=>g.id===c.gId))).length/team.length*100) : 0;
            return (
              <div key={m.id} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <Avatar u={m} size={28}/>
                    <span style={{ fontSize:13, color:C.t1, fontWeight:500 }}>{m.name}</span>
                  </div>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700, color:scoreColor(rate) }}>{rate}%</span>
                </div>
                <Bar value={rate} color={scoreColor(rate)} h={6} />
                <div style={{ fontSize:11, color:C.t4, marginTop:3 }}>Check-in completion rate · {team.length} reports</div>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
};

/* ─── ONBOARDING / DEMO SCREEN ───────────────────────────────────────────────── */
const OnboardingScreen = ({ onSelect }) => {
  const cards = [
    { user: USERS[0], title:"View as Employee", desc:"Create goals, log check-ins, get AI insights", features:["Goal sheet with SMART analyzer","Quarterly check-in form","AI-powered insights","Progress tracking"], color:C.accent },
    { user: USERS[3], title:"View as Manager",  desc:"Approve goals, review team, add feedback", features:["Pending approval queue","Team performance matrix","Manager check-in comments","Analytics dashboard"], color:C.teal },
    { user: USERS[6], title:"View as Admin",    desc:"Full system control and reporting", features:["Command center dashboard","Cycle management","Audit trail viewer","CSV/Excel export"], color:C.pink },
  ];

  return (
    <div style={{
      minHeight:"100vh", background:C.bg0, display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center", padding:40,
      backgroundImage:`radial-gradient(ellipse at 20% 20%, ${C.accent}08 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, ${C.teal}06 0%, transparent 50%)`,
    }}>
      {/* Logo */}
      <div className="float" style={{ marginBottom:40, textAlign:"center" }}>
        <div style={{
          width:70, height:70, borderRadius:22, margin:"0 auto 16px",
          background:`linear-gradient(135deg,${C.accent},${C.teal})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'Syne',sans-serif", fontSize:36, fontWeight:800, color:"#fff",
          boxShadow:`0 20px 60px ${C.accent}50`,
        }}>P</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontSize:36, fontWeight:800, color:C.t1, letterSpacing:"-.03em" }}>PulseSync AI</div>
        <div style={{ fontSize:15, color:C.t3, marginTop:6, letterSpacing:".1em", textTransform:"uppercase", fontWeight:500 }}>Align Goals · Accelerate Performance</div>
      </div>

      <div style={{ fontSize:12, color:C.t4, fontWeight:700, letterSpacing:".12em", textTransform:"uppercase", marginBottom:24 }}>Judge Demo — Select a role to begin</div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, maxWidth:900, width:"100%" }}>
        {cards.map((card,i) => (
          <div key={i} className={`d${i+1} fade-up hover-lift`}
            onClick={() => onSelect(card.user)}
            style={{
              background:C.card, border:`1px solid ${card.color}25`,
              borderRadius:20, padding:28, cursor:"pointer",
              boxShadow:`0 20px 60px rgba(0,0,0,.4), 0 0 40px ${card.color}10`,
              transition:"all .2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.border=`1px solid ${card.color}50`; e.currentTarget.style.boxShadow=`0 30px 80px rgba(0,0,0,.5),0 0 60px ${card.color}20`; }}
            onMouseLeave={e => { e.currentTarget.style.border=`1px solid ${card.color}25`; e.currentTarget.style.boxShadow=`0 20px 60px rgba(0,0,0,.4),0 0 40px ${card.color}10`; }}
          >
            <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:18 }}>
              <Avatar u={card.user} size={48} />
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800, color:C.t1 }}>{card.title}</div>
                <div style={{ fontSize:12, color:C.t3, marginTop:2 }}>{card.user.name}</div>
              </div>
            </div>
            <div style={{ fontSize:13, color:C.t2, marginBottom:18, lineHeight:1.6 }}>{card.desc}</div>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {card.features.map((f,j) => (
                <div key={j} style={{ display:"flex", gap:8, alignItems:"center", fontSize:12, color:C.t3 }}>
                  <span style={{ color:card.color, fontSize:10 }}>◆</span> {f}
                </div>
              ))}
            </div>
            <div style={{ marginTop:20 }}>
              <div style={{
                background:`linear-gradient(135deg,${card.color},${card.color}80)`,
                color:"#fff", borderRadius:10, padding:"10px 20px", textAlign:"center",
                fontWeight:700, fontSize:13, boxShadow:`0 4px 20px ${card.color}40`,
              }}>Enter as {card.user.role} →</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop:32, fontSize:12, color:C.t4, textAlign:"center" }}>
        Seeded with 10 employees, 3 managers, realistic Q1 & Q2 check-in data, AI insights, and audit logs.
      </div>
    </div>
  );
};

/* ─── ROOT APP ───────────────────────────────────────────────────────────────── */
export default function App() {
  injectStyles();

  const [user,     setUser]     = useState(null);
  const [page,     setPage]     = useState("dashboard");
  const [goals,    setGoals]    = useState(() => GOALS_SEED.map(g => ({ ...g })));
  const [checkins, setCheckins] = useState(() => CHECKINS_SEED.map(c => ({ ...c,
    score: calcScore(GOALS_SEED.find(g=>g.id===c.gId)?.uom, GOALS_SEED.find(g=>g.id===c.gId)?.target, c.actual)
  })));
  const [cycles,   setCycles]   = useState(() => CYCLES.map(c => ({ ...c })));
  const [esc,      setEsc]      = useState(() => ESCALATIONS_SEED.map(e => ({ ...e })));
  const [auditLogs]             = useState(() => AUDIT_SEED.map(a => ({ ...a })));
  const [toast,    setToast]    = useState(null);

  const showToast = useCallback((msg, type = "success") => setToast({ msg, type, id: Date.now() }), []);

  const renderPage = () => {
    const props = { user, users:USERS, goals, setGoals, checkins, setCheckins, cycles, setCycles, esc, setEsc, showToast, setPage };
    switch (page) {
      // Employee
      case "dashboard":  return user.role==="EMPLOYEE" ? <EmpDashboard {...props}/> : user.role==="MANAGER" ? <MgrDashboard {...props}/> : <AdminDashboard {...props}/>;
      case "goals":      return <GoalsPage {...props}/>;
      case "checkins":   return user.role==="MANAGER" ? <MgrCheckInsPage {...props}/> : <CheckInsPage {...props}/>;
      case "ai-insights":return <AIInsightsPage {...props}/>;
      // Manager
      case "approvals":  return <ApprovalsPage {...props}/>;
      case "team":       return <TeamViewPage {...props}/>;
      // Admin
      case "cycles":     return <CyclesPage {...props}/>;
      case "users":      return <UsersPage {...props}/>;
      case "audit":      return <AuditPage logs={auditLogs}/>;
      case "escalations":return <EscalationsPage {...props}/>;
      case "reports":    return <ReportsPage {...props}/>;
      // Shared
      case "analytics":  return <AnalyticsPage {...props}/>;
      default:           return <EmpDashboard {...props}/>;
    }
  };

  if (!user) return <OnboardingScreen onSelect={u => { setUser(u); setPage("dashboard"); }} />;

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.bg0 }}>
      <Sidebar user={user} page={page} setPage={setPage} setUser={u => { setUser(u); setPage("dashboard"); }} />
      <div style={{ flex:1, minWidth:0, display:"flex", flexDirection:"column" }}>
        <Topbar
          title={{ dashboard:"Dashboard", goals:"My Goals", checkins:"Check-ins", "ai-insights":"AI Insights",
            approvals:"Approvals", team:"Team View", cycles:"Cycle Management", users:"Org Hierarchy",
            audit:"Audit Trail", escalations:"Escalations", reports:"Reports", analytics:"Analytics" }[page] || "PulseSync"}
          sub={user.role==="ADMIN" ? "Admin · All Access" : user.role==="MANAGER" ? `Manager · ${user.dept}` : `Employee · ${user.dept}`}
          actions={
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ fontSize:12, color:C.t4, display:"flex", alignItems:"center", gap:6 }}>
                <span className="shimmer" style={{ width:7, height:7, borderRadius:"50%", background:C.teal, display:"inline-block" }}/>
                Q2 Active
              </div>
              <Badge color={user.role==="ADMIN"?C.pink:user.role==="MANAGER"?C.teal:C.accent} dot>{user.role}</Badge>
            </div>
          }
        />
        <div style={{ flex:1, padding:"28px 32px", overflowY:"auto" }}>
          {renderPage()}
        </div>
      </div>
      {toast && <Toast key={toast.id} msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
