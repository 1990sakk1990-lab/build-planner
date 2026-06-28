import { useState } from "react";

const C = {
  bg:"#0d0d0f", panel:"#13131a", card:"#1a1a24", border:"#252535",
  borderHov:"#3d3d55", text:"#e8e8f0", muted:"#5a5a7a", dim:"#2e2e42",
  accent:"#7c6fff", accentDim:"#1e1830", gold:"#f0b429", goldDim:"#2e2208",
  red:"#e05252", redDim:"#2d1515", green:"#4ade80",
  rare:"#5b9cf6", rareDim:"#0d1c38", epic:"#a855f7", epicDim:"#1c0d30",
};

const RARITIES = ["Common","Rare","Epic","Legendary"];
const RS = {
  Common:    { c:"#9ca3af", bg:"#1c1c2a", b:"#32324a" },
  Rare:      { c:C.rare,    bg:C.rareDim, b:"#1e3a6a" },
  Epic:      { c:C.epic,    bg:C.epicDim, b:"#3d1560" },
  Legendary: { c:C.gold,    bg:C.goldDim, b:"#5a3d08" },
};

const FACTIONS = [
  { id:"shinigami", label:"Shinigami", glyph:"卍", color:"#5b9cf6", glow:"#5b9cf614", desc:"Guardians of souls. Master spiritual pressure and blade arts." },
  { id:"quincy",    label:"Quincy",    glyph:"✦",  color:"#a78bfa", glow:"#a78bfa14", desc:"Spirit weapon wielders. Shape reishi into lethal precision." },
  { id:"hollow",    label:"Hollow",    glyph:"☠",  color:"#f87171", glow:"#f8717114", desc:"Born from unrest. Consume and evolve beyond death." },
];

const NODES = [
  { id:1,  label:"Core",       x:50, y:8,  tier:0, ch:[2,3] },
  { id:2,  label:"Offense I",  x:25, y:22, tier:1, ch:[4,5] },
  { id:3,  label:"Defense I",  x:75, y:22, tier:1, ch:[6,7] },
  { id:4,  label:"Agility",    x:12, y:38, tier:2, ch:[8] },
  { id:5,  label:"Strength",   x:38, y:38, tier:2, ch:[9] },
  { id:6,  label:"Guard",      x:62, y:38, tier:2, ch:[10] },
  { id:7,  label:"Endurance",  x:88, y:38, tier:2, ch:[11] },
  { id:8,  label:"Flash Step", x:12, y:55, tier:3, ch:[12] },
  { id:9,  label:"Burst",      x:38, y:55, tier:3, ch:[13] },
  { id:10, label:"Iron Body",  x:62, y:55, tier:3, ch:[14] },
  { id:11, label:"Regen",      x:88, y:55, tier:3, ch:[14] },
  { id:12, label:"Bankai",     x:20, y:73, tier:4, ch:[15] },
  { id:13, label:"Overload",   x:50, y:73, tier:4, ch:[15] },
  { id:14, label:"Fortress",   x:78, y:73, tier:4, ch:[] },
  { id:15, label:"AWAKENING",  x:35, y:90, tier:5, ch:[] },
];

const ICONS = ["⭐","🔥","❄️","⚡","💀","🌀","🩸","🌙","💠","🔮","⚔️","🛡️","🏹","🦅","🧥","🥷","🗡️","🪬","🌟","🔱","☄️","🧿","💎","🪄"];
const W_TYPES = ["Sword","Ranged","Melee","Staff","Dual Blades","Spear"];
const A_TYPES = ["Light","Medium","Heavy","Robe","Cloak","Barrier"];
const C_TYPES = ["Offensive","Defensive","Utility","Passive","Spirit","Soul"];

/* ─── small helpers ─── */
function Badge({ rarity }) {
  const s = RS[rarity] || RS.Common;
  return <span style={{ fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:20,
    background:s.bg, color:s.c, border:`1px solid ${s.b}`, letterSpacing:"0.05em",
    textTransform:"uppercase", flexShrink:0 }}>{rarity}</span>;
}

function Empty({ msg }) {
  return <div style={{ border:`1px dashed ${C.dim}`, borderRadius:10, padding:"28px 0",
    textAlign:"center", color:C.muted, fontSize:12 }}>{msg}</div>;
}

function Sep({ label }) {
  return <div style={{ display:"flex", alignItems:"center", gap:8, margin:"16px 0 10px" }}>
    <div style={{ flex:1, height:"1px", background:C.border }}/>
    {label && <span style={{ fontSize:10, color:C.muted, letterSpacing:"0.1em",
      textTransform:"uppercase", fontWeight:600 }}>{label}</span>}
    <div style={{ flex:1, height:"1px", background:C.border }}/>
  </div>;
}

function Btn({ children, onClick, color=C.accent, bg=C.accentDim, sm }) {
  const [hov, setHov] = useState(false);
  return <button onClick={onClick}
    onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{ fontSize:sm?11:12, fontWeight:700, padding:sm?"3px 10px":"6px 16px",
      borderRadius:sm?20:9, cursor:"pointer", border:`1px solid ${color}`,
      background:hov?color:bg, color:hov?"#fff":color,
      transition:"all 0.15s", letterSpacing:"0.03em", whiteSpace:"nowrap" }}>
    {children}
  </button>;
}

/* ─── add-item modal ─── */
function AddModal({ kind, typeOpts, accent, onClose, onAdd }) {
  const [f, setF] = useState({ name:"", subtype:"", rarity:"Common", stat:"", icon:"⭐" });
  const s = k => v => setF(p=>({...p,[k]:v}));
  const ok = f.name.trim() && f.subtype && f.stat.trim();
  const singular = { weapons:"weapon", armors:"armor", charms:"charm" }[kind] || kind;

  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()}
      style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", zIndex:300,
        display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(6px)" }}>
      <div style={{ background:C.card, borderRadius:18, border:`1px solid ${C.borderHov}`,
        padding:26, width:370, maxWidth:"94vw" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <span style={{ fontWeight:700, fontSize:15, color:C.text, letterSpacing:"0.02em" }}>
            Add {singular}
          </span>
          <button onClick={onClose} style={{ background:"none", border:"none",
            cursor:"pointer", color:C.muted, fontSize:22, lineHeight:1 }}>✕</button>
        </div>

        <FL label="Name">
          <input value={f.name} onChange={e=>s("name")(e.target.value)}
            placeholder={`${singular} name`}
            style={inputSt} />
        </FL>
        <FL label="Type">
          <select value={f.subtype} onChange={e=>s("subtype")(e.target.value)} style={inputSt}>
            <option value="">Select type…</option>
            {typeOpts.map(t=><option key={t}>{t}</option>)}
          </select>
        </FL>
        <FL label="Rarity">
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {RARITIES.map(r=>{
              const rs = RS[r]; const on = f.rarity===r;
              return <button key={r} onClick={()=>s("rarity")(r)}
                style={{ padding:"5px 12px", borderRadius:20, fontSize:11, fontWeight:700,
                  cursor:"pointer", letterSpacing:"0.04em", textTransform:"uppercase",
                  background:on?rs.bg:"transparent", color:on?rs.c:C.muted,
                  border:on?`1px solid ${rs.b}`:`1px solid ${C.border}`,
                  transition:"all 0.12s" }}>{r}</button>;
            })}
          </div>
        </FL>
        <FL label="Stat bonus">
          <input value={f.stat} onChange={e=>s("stat")(e.target.value)}
            placeholder="+40 ATK · +15% Speed…" style={inputSt} />
        </FL>
        <FL label="Icon">
          <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
            {ICONS.map(ic=><button key={ic} onClick={()=>s("icon")(ic)}
              style={{ width:34, height:34, fontSize:18, borderRadius:8, cursor:"pointer",
                border:f.icon===ic?`1.5px solid ${accent}`:`1px solid ${C.border}`,
                background:f.icon===ic?`${accent}22`:C.panel, transition:"all 0.1s" }}>
              {ic}
            </button>)}
          </div>
        </FL>

        <button onClick={()=>ok&&onAdd({...f,id:Date.now().toString()})}
          style={{ marginTop:8, width:"100%", padding:"12px 0", borderRadius:10, border:"none",
            background:ok?accent:C.dim, color:ok?"#fff":C.muted,
            fontWeight:700, fontSize:14, cursor:ok?"pointer":"default",
            transition:"background 0.15s", letterSpacing:"0.03em" }}>
          Add {singular}
        </button>
      </div>
    </div>
  );
}

const inputSt = { width:"100%", boxSizing:"border-box", background:C.panel,
  border:`1px solid ${C.border}`, borderRadius:9, padding:"9px 12px",
  color:C.text, fontSize:13, outline:"none", marginBottom:0 };

function FL({ label, children }) {
  return <div style={{ marginBottom:14 }}>
    <div style={{ fontSize:10, color:C.muted, marginBottom:5, letterSpacing:"0.08em",
      textTransform:"uppercase", fontWeight:700 }}>{label}</div>
    {children}
  </div>;
}

/* ─── item row ─── */
function ItemRow({ item, isEq, onEquip, onUnequip, canEquip }) {
  const [hov, setHov] = useState(false);
  return <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{ display:"flex", alignItems:"center", gap:11, padding:"10px 12px",
      borderRadius:10, background:isEq?C.accentDim:hov?C.card:C.panel,
      border:`1px solid ${isEq?"#7c6fff66":hov?C.borderHov:C.border}`,
      transition:"all 0.15s" }}>
    <span style={{ fontSize:22, lineHeight:1, flexShrink:0 }}>{item.icon}</span>
    <div style={{ flex:1, minWidth:0 }}>
      <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:3, flexWrap:"wrap" }}>
        <span style={{ fontWeight:700, fontSize:13, color:C.text }}>{item.name}</span>
        <Badge rarity={item.rarity}/>
      </div>
      <div style={{ fontSize:11, color:C.muted }}>
        {item.subtype}
        {item.stat&&<span style={{ color:C.gold, marginLeft:6, fontWeight:600 }}>{item.stat}</span>}
      </div>
    </div>
    {isEq
      ? <Btn onClick={onUnequip} color={C.red} bg={C.redDim} sm>Unequip</Btn>
      : canEquip
        ? <Btn onClick={()=>onEquip(item)} color={C.accent} bg={C.accentDim} sm>Equip</Btn>
        : <span style={{ fontSize:11, color:C.dim, paddingRight:4 }}>Full</span>}
  </div>;
}

/* ─── skill tree ─── */
function SkillTree({ unlocked, onToggle, onHover, fac }) {
  const canDo = n => n.id===1||NODES.some(p=>p.ch.includes(n.id)&&unlocked.has(p.id));
  const edges = [];
  NODES.forEach(n=>n.ch.forEach(cid=>{
    const c=NODES.find(x=>x.id===cid);
    if(c) edges.push({from:n,to:c,lit:unlocked.has(n.id)&&unlocked.has(cid)});
  }));

  return <svg viewBox="0 0 100 100" style={{ width:"100%", height:"100%", display:"block" }}>
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.4" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="glow2" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="2.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    {edges.map((e,i)=>
      <line key={i} x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y}
        stroke={e.lit?fac.color:"#252535"} strokeWidth={e.lit?"0.9":"0.5"}
        strokeDasharray={e.lit?"none":"2 2"} opacity={e.lit?0.85:0.6}/>
    )}
    {NODES.map(n=>{
      const on=unlocked.has(n.id), can=canDo(n);
      const r=n.tier===5?7:n.tier===0?5.5:4.5;
      const isBig=n.tier===5;
      return <g key={n.id}
        onClick={()=>can&&onToggle(n.id)}
        onMouseEnter={()=>onHover(n.id)} onMouseLeave={()=>onHover(null)}
        style={{ cursor:can?"pointer":"default" }}>
        {on&&<circle cx={n.x} cy={n.y} r={r+4} fill={fac.color} opacity={0.12}
          filter={isBig?"url(#glow2)":"url(#glow)"}/>}
        <circle cx={n.x} cy={n.y} r={r}
          fill={on?fac.color:can?"#1e1e2e":"#111118"}
          stroke={on?fac.color:can?"#3a3a5a":"#1e1e2e"}
          strokeWidth={on?0:0.8} filter={on?"url(#glow)":"none"}/>
        {on&&<circle cx={n.x} cy={n.y} r={r*0.38} fill="#fff" opacity={0.9}/>}
        {!on&&can&&<circle cx={n.x} cy={n.y} r={r*0.28} fill={fac.color} opacity={0.45}/>}
        <text x={n.x} y={n.y+(r+4.8)} textAnchor="middle"
          fontSize={isBig?"3.8":"2.9"} fontWeight={on?"700":"400"}
          fill={on?fac.color:can?"#5a5a7a":"#303045"}>
          {n.label}
        </text>
      </g>;
    })}
  </svg>;
}

/* ─── sidebar button ─── */
function SideBtn({ icon, label, active, onClick, color }) {
  const [hov, setHov] = useState(false);
  return <button onClick={onClick} title={label}
    onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
    style={{ width:46, height:46, borderRadius:10, border:"none",
      background:active?`${color}22`:hov?"#1c1c28":"transparent",
      color:active?color:hov?"#b0b0cc":C.muted, fontSize:19,
      cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
      transition:"all 0.15s", position:"relative" }}>
    {active&&<span style={{ position:"absolute", left:0, top:"50%",
      transform:"translateY(-50%)", width:3, height:22,
      borderRadius:"0 2px 2px 0", background:color }}/>}
    {icon}
  </button>;
}

/* ─── stat bar ─── */
function StatBar({ label, val, max, color, icon }) {
  const pct = Math.min(100, Math.round((val/max)*100));
  return <div style={{ marginBottom:14 }}>
    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
      <span style={{ fontSize:12, color:C.muted }}>{icon} {label}</span>
      <span style={{ fontSize:12, fontWeight:700, color }}>{val}</span>
    </div>
    <div style={{ height:4, background:C.card, borderRadius:4, overflow:"hidden" }}>
      <div style={{ width:`${pct}%`, height:"100%", background:color,
        borderRadius:4, transition:"width 0.3s" }}/>
    </div>
  </div>;
}

/* ══════════════════════
   APP
══════════════════════ */
export default function App() {
  const [screen, setScreen]   = useState("faction");
  const [faction, setFaction] = useState(null);
  const [panel, setPanel]     = useState("skills");
  const [hovNode, setHovNode] = useState(null);

  const [unlocked, setUnlocked] = useState(new Set([1]));
  const [sp, setSp]             = useState(100);

  const [weapons, setWeapons]   = useState([]);
  const [armors,  setArmors]    = useState([]);
  const [charms,  setCharms]    = useState([]);

  const [eqWeapon, setEqWeapon] = useState(null);
  const [eqArmor,  setEqArmor]  = useState(null);
  const [eqCharms, setEqCharms] = useState([]);

  const [stats, setStats] = useState({ hp:0, reiatsu:0, posture:0, speed:0, pts:400 });

  const [modal, setModal] = useState(null); // null | "weapons" | "armors" | "charms"

  const fac = FACTIONS.find(f=>f.id===faction)||FACTIONS[0];

  const toggleSkill = id => {
    const nx = new Set(unlocked);
    if(nx.has(id)){ if(id===1)return; nx.delete(id); setSp(p=>p+1); }
    else { if(sp<=0)return; nx.add(id); setSp(p=>p-1); }
    setUnlocked(nx);
  };

  const adjStat = (k,d) => setStats(s=>{
    const nv = Math.max(0,s[k]+d);
    const diff = nv-s[k];
    if(diff>0&&s.pts<=0)return s;
    return {...s,[k]:nv,pts:s.pts-diff};
  });

  /* ── faction screen ── */
  if(screen==="faction") return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex",
      flexDirection:"column", alignItems:"center", justifyContent:"center",
      fontFamily:"inherit", padding:24 }}>
      <div style={{ textAlign:"center", marginBottom:36 }}>
        <div style={{ fontSize:10, letterSpacing:"0.22em", textTransform:"uppercase",
          color:C.muted, marginBottom:10, fontWeight:700 }}>⬡ BUILD PLANNER</div>
        <h1 style={{ margin:0, fontSize:30, fontWeight:800, color:C.text,
          letterSpacing:"-0.03em" }}>Choose your faction</h1>
        <p style={{ margin:"8px 0 0", color:C.muted, fontSize:13 }}>
          Your faction shapes your skill tree and playstyle.
        </p>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:10, width:"100%", maxWidth:460 }}>
        {FACTIONS.map(f=>{
          const [hov,setHov]=useState(false);
          return <button key={f.id}
            onClick={()=>{ setFaction(f.id); setScreen("main"); }}
            onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
            style={{ display:"flex", alignItems:"center", gap:18, padding:"18px 22px",
              borderRadius:14, border:`1px solid ${hov?f.color:C.border}`,
              background:hov?f.glow:C.panel, cursor:"pointer", textAlign:"left",
              transition:"all 0.2s", boxShadow:hov?`0 0 32px ${f.glow}`:"none" }}>
            <span style={{ fontSize:28, width:50, height:50, display:"flex",
              alignItems:"center", justifyContent:"center", borderRadius:12,
              background:hov?`${f.color}22`:C.card, color:f.color,
              border:`1px solid ${hov?f.color:C.border}`, flexShrink:0,
              transition:"all 0.2s" }}>{f.glyph}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:800, fontSize:15, color:hov?f.color:C.text,
                marginBottom:4, transition:"color 0.2s" }}>{f.label}</div>
              <div style={{ fontSize:12, color:C.muted, lineHeight:1.5 }}>{f.desc}</div>
            </div>
            <span style={{ color:hov?f.color:C.dim, fontSize:20,
              transition:"color 0.2s" }}>›</span>
          </button>;
        })}
      </div>
    </div>
  );

  /* ── tabs ── */
  const tabs = [
    { id:"skills",  icon:"◈", label:"Skill Tree" },
    { id:"weapons", icon:"⚔", label:"Weapons" },
    { id:"armors",  icon:"🛡", label:"Armors" },
    { id:"charms",  icon:"💠", label:"Charms" },
    { id:"stats",   icon:"◆", label:"Stats" },
  ];

  const hoveredNode = NODES.find(n=>n.id===hovNode);

  /* ── right panel content ── */
  const renderPanel = () => {
    if(panel==="skills") return <>
      <Sep label="Build summary"/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
        {[
          { l:"Skills",  v:unlocked.size-1,                  c:fac.color },
          { l:"SP left", v:sp,                               c:sp>0?C.gold:C.red },
          { l:"Gear",    v:[eqWeapon,eqArmor].filter(Boolean).length, c:C.accent },
          { l:"Charms",  v:`${eqCharms.length}/3`,           c:C.green },
        ].map(m=><div key={m.l} style={{ background:C.card, border:`1px solid ${C.border}`,
          borderRadius:10, padding:"10px 12px" }}>
          <div style={{ fontSize:10, color:C.muted, marginBottom:4, textTransform:"uppercase",
            letterSpacing:"0.07em", fontWeight:700 }}>{m.l}</div>
          <div style={{ fontSize:20, fontWeight:800, color:m.c }}>{m.v}</div>
        </div>)}
      </div>
      <Sep label="Equipped"/>
      {[eqWeapon&&{...eqWeapon,_s:"Weapon"},eqArmor&&{...eqArmor,_s:"Armor"},
        ...eqCharms.map(c=>({...c,_s:"Charm"}))].filter(Boolean).length===0
        ? <Empty msg="No gear equipped"/>
        : [eqWeapon&&{...eqWeapon,_s:"Weapon"},eqArmor&&{...eqArmor,_s:"Armor"},
            ...eqCharms.map(c=>({...c,_s:"Charm"}))].filter(Boolean).map(item=>(
          <div key={item.id+item._s} style={{ display:"flex", alignItems:"center", gap:10,
            padding:"9px 0", borderBottom:`1px solid ${C.border}` }}>
            <span style={{ fontSize:20 }}>{item.icon}</span>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:12, fontWeight:700, color:C.text }}>{item.name}</div>
              <div style={{ fontSize:11, color:C.muted }}>{item._s}
                {item.stat&&<span style={{ color:C.gold, marginLeft:6 }}>{item.stat}</span>}
              </div>
            </div>
          </div>
        ))}
    </>;

    if(panel==="weapons") return <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
        <span style={{ fontSize:10, color:C.muted, textTransform:"uppercase",
          letterSpacing:"0.09em", fontWeight:700 }}>Weapons</span>
        <Btn onClick={()=>setModal("weapons")} color={fac.color} bg={`${fac.color}18`} sm>+ Add</Btn>
      </div>
      {weapons.length===0
        ? <Empty msg="No weapons added yet"/>
        : weapons.map(w=><div key={w.id} style={{ marginBottom:6 }}><ItemRow item={w}
            isEq={eqWeapon?.id===w.id}
            onEquip={setEqWeapon} onUnequip={()=>setEqWeapon(null)}
            canEquip={true}/></div>)}
    </>;

    if(panel==="armors") return <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
        <span style={{ fontSize:10, color:C.muted, textTransform:"uppercase",
          letterSpacing:"0.09em", fontWeight:700 }}>Armors</span>
        <Btn onClick={()=>setModal("armors")} color={fac.color} bg={`${fac.color}18`} sm>+ Add</Btn>
      </div>
      {armors.length===0
        ? <Empty msg="No armors added yet"/>
        : armors.map(a=><div key={a.id} style={{ marginBottom:6 }}><ItemRow item={a}
            isEq={eqArmor?.id===a.id}
            onEquip={setEqArmor} onUnequip={()=>setEqArmor(null)}
            canEquip={true}/></div>)}
    </>;

    if(panel==="charms") return <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
        <span style={{ fontSize:10, color:C.muted, textTransform:"uppercase",
          letterSpacing:"0.09em", fontWeight:700 }}>Charms <span style={{ color:C.dim }}>({eqCharms.length}/3)</span></span>
        <Btn onClick={()=>setModal("charms")} color={fac.color} bg={`${fac.color}18`} sm>+ Add</Btn>
      </div>
      {eqCharms.length>0&&<div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
        {eqCharms.map(c=><span key={c.id} style={{ fontSize:11, padding:"3px 10px",
          borderRadius:20, background:C.accentDim, color:C.accent,
          border:`1px solid ${C.accent}44`, display:"flex", alignItems:"center", gap:5 }}>
          {c.icon} {c.name}
          <button onClick={()=>setEqCharms(ec=>ec.filter(x=>x.id!==c.id))}
            style={{ background:"none", border:"none", cursor:"pointer",
              color:C.accent, fontSize:13, lineHeight:1, padding:0 }}>✕</button>
        </span>)}
      </div>}
      {charms.length===0
        ? <Empty msg="No charms added yet"/>
        : charms.map(c=><div key={c.id} style={{ marginBottom:6 }}><ItemRow item={c}
            isEq={eqCharms.some(x=>x.id===c.id)}
            onEquip={it=>setEqCharms(ec=>[...ec,it])}
            onUnequip={()=>setEqCharms(ec=>ec.filter(x=>x.id!==c.id))}
            canEquip={eqCharms.some(x=>x.id===c.id)||eqCharms.length<3}/></div>)}
    </>;

    if(panel==="stats") return <>
      <Sep label="Attributes"/>
      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10,
        padding:"10px 14px", marginBottom:16, display:"flex",
        justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ fontSize:12, color:C.muted }}>Build points</span>
        <span style={{ fontSize:15, fontWeight:800, color:stats.pts>0?C.gold:C.red }}>
          {stats.pts} / 400
        </span>
      </div>
      {[
        { k:"hp",      l:"Max HP",         icon:"❤", color:"#e05252", max:300 },
        { k:"reiatsu", l:"Reiatsu",        icon:"✦", color:fac.color, max:300 },
        { k:"posture", l:"Posture",        icon:"◈", color:"#4ade80", max:300 },
        { k:"speed",   l:"Shunpo Stamina", icon:"⚡",color:"#f0b429", max:200 },
      ].map(a=><div key={a.k} style={{ marginBottom:12 }}>
        <StatBar label={a.l} val={stats[a.k]} max={a.max} color={a.color} icon={a.icon}/>
        <div style={{ display:"flex", gap:5 }}>
          {[5,25].map(d=><button key={d} onClick={()=>adjStat(a.k,d)}
            style={{ flex:1, padding:"5px 0", borderRadius:8, border:`1px solid ${a.color}33`,
              background:`${a.color}0e`, color:a.color, fontSize:12, fontWeight:700, cursor:"pointer" }}>+{d}</button>)}
          <button onClick={()=>adjStat(a.k,-5)}
            style={{ flex:1, padding:"5px 0", borderRadius:8, border:`1px solid ${C.border}`,
              background:"transparent", color:C.muted, fontSize:12, fontWeight:700, cursor:"pointer" }}>−5</button>
        </div>
      </div>)}
      <button onClick={()=>setStats({hp:0,reiatsu:0,posture:0,speed:0,pts:400})}
        style={{ width:"100%", marginTop:8, padding:"9px 0", borderRadius:10,
          border:`1px solid ${C.border}`, background:"transparent", color:C.muted,
          fontSize:11, fontWeight:700, cursor:"pointer", letterSpacing:"0.06em" }}>
        RESET STATS
      </button>
    </>;

    return null;
  };

  /* ── main layout ── */
  return (
    <div style={{ height:"100vh", display:"flex", background:C.bg,
      color:C.text, fontFamily:"inherit", overflow:"hidden" }}>

      {/* sidebar */}
      <div style={{ width:54, display:"flex", flexDirection:"column",
        alignItems:"center", padding:"10px 0", borderRight:`1px solid ${C.border}`,
        background:C.panel, gap:3, flexShrink:0 }}>
        <div style={{ width:34, height:34, borderRadius:9,
          background:C.accentDim, border:`1px solid ${C.accent}55`,
          display:"flex", alignItems:"center", justifyContent:"center",
          color:C.accent, fontSize:14, fontWeight:800, marginBottom:10,
          letterSpacing:"-0.02em" }}>B</div>
        <div style={{ height:1, width:30, background:C.border, marginBottom:4 }}/>
        {tabs.map(t=><SideBtn key={t.id} icon={t.icon} label={t.label}
          active={panel===t.id} onClick={()=>setPanel(t.id)} color={fac.color}/>)}
        <div style={{ flex:1 }}/>
        <SideBtn icon="↩" label="Change faction" active={false}
          onClick={()=>{ setScreen("faction"); setUnlocked(new Set([1])); setSp(100); }}
          color={C.muted}/>
      </div>

      {/* center canvas */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* top bar */}
        <div style={{ height:46, borderBottom:`1px solid ${C.border}`,
          display:"flex", alignItems:"center", paddingInline:20, gap:14,
          flexShrink:0, background:C.panel }}>
          <span style={{ fontWeight:800, fontSize:12, color:fac.color,
            letterSpacing:"0.1em" }}>{fac.label.toUpperCase()}</span>
          <span style={{ color:C.border }}>│</span>
          <span style={{ fontSize:12, color:C.muted }}>SP</span>
          <span style={{ fontSize:14, fontWeight:800, color:sp>0?C.gold:C.red }}>{sp}</span>
          <span style={{ color:C.border }}>│</span>
          <span style={{ fontSize:12, color:C.muted }}>Nodes</span>
          <span style={{ fontSize:14, fontWeight:800, color:fac.color }}>{unlocked.size-1}</span>
          <div style={{ flex:1 }}/>
          {unlocked.has(15)&&<span style={{ fontSize:11, fontWeight:800,
            color:C.gold, letterSpacing:"0.08em" }}>✦ AWAKENING</span>}
          <button onClick={()=>{ setUnlocked(new Set([1])); setSp(100); }}
            style={{ fontSize:10, fontWeight:700, padding:"5px 12px", borderRadius:8,
              border:`1px solid ${C.border}`, background:"transparent",
              color:C.muted, cursor:"pointer", letterSpacing:"0.06em" }}>RESET</button>
        </div>

        {/* tree */}
        <div style={{ flex:1, position:"relative", overflow:"hidden" }}>
          {/* dot grid bg */}
          <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%",
            opacity:0.035, pointerEvents:"none" }}>
            <defs>
              <pattern id="dots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.8" fill={fac.color}/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)"/>
          </svg>

          {/* hover tooltip */}
          {hoveredNode&&<div style={{ position:"absolute", top:14, left:"50%",
            transform:"translateX(-50%)", background:C.card,
            border:`1px solid ${fac.color}44`, borderRadius:10,
            padding:"7px 18px", pointerEvents:"none", zIndex:10,
            display:"flex", flexDirection:"column", alignItems:"center", gap:1 }}>
            <span style={{ fontSize:13, fontWeight:800, color:fac.color }}>{hoveredNode.label}</span>
            <span style={{ fontSize:10, color:C.muted }}>
              {unlocked.has(hoveredNode.id)
                ? "Click to refund · returns 1 SP"
                : NODES.some(p=>p.ch.includes(hoveredNode.id)&&unlocked.has(p.id))
                  ? "Click to unlock · costs 1 SP"
                  : "Unlock parent node first"}
            </span>
          </div>}

          <div style={{ position:"absolute", inset:0 }}>
            <SkillTree unlocked={unlocked} onToggle={toggleSkill}
              onHover={setHovNode} fac={fac}/>
          </div>
        </div>

        {/* bottom bar */}
        <div style={{ height:34, borderTop:`1px solid ${C.border}`,
          display:"flex", alignItems:"center", paddingInline:20,
          background:C.panel, flexShrink:0 }}>
          <span style={{ fontSize:10, color:C.dim }}>
            Click node to unlock · click again to refund
          </span>
        </div>
      </div>

      {/* right panel */}
      <div style={{ width:288, display:"flex", flexDirection:"column",
        borderLeft:`1px solid ${C.border}`, background:C.panel, flexShrink:0 }}>
        <div style={{ padding:"13px 16px 11px", borderBottom:`1px solid ${C.border}`,
          display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
          <span style={{ fontSize:15, color:fac.color }}>{tabs.find(t=>t.id===panel)?.icon}</span>
          <span style={{ fontWeight:700, fontSize:13, color:C.text, letterSpacing:"0.02em" }}>
            {tabs.find(t=>t.id===panel)?.label}
          </span>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"14px 14px 24px" }}>
          {renderPanel()}
        </div>
      </div>

      {/* add-item modal */}
      {modal==="weapons"&&<AddModal kind="weapons" typeOpts={W_TYPES} accent={fac.color}
        onClose={()=>setModal(null)}
        onAdd={item=>{ setWeapons(ws=>[...ws,item]); setModal(null); }}/>}
      {modal==="armors"&&<AddModal kind="armors" typeOpts={A_TYPES} accent={fac.color}
        onClose={()=>setModal(null)}
        onAdd={item=>{ setArmors(as=>[...as,item]); setModal(null); }}/>}
      {modal==="charms"&&<AddModal kind="charms" typeOpts={C_TYPES} accent={fac.color}
        onClose={()=>setModal(null)}
        onAdd={item=>{ setCharms(cs=>[...cs,item]); setModal(null); }}/>}
    </div>
  );
}
