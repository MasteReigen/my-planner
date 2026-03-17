import { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {} };
const load = (key, fb) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; } catch(e) { return fb; } };

const PRESET_COLORS = ["#FF6B6B","#4ECDC4","#FFE66D","#A8E6CF","#FF8B94","#B4A7D6","#87CEEB","#98D8AA","#F7B267","#E8FF47","#D4A5A5","#9B8EA8"];
const fmt = (n) => `₨ ${Number(n||0).toLocaleString("en-LK",{minimumFractionDigits:2})}`;
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const today = new Date();
const todayStr = today.toISOString().split("T")[0];

const SUGGESTED_CATS = [
  {name:"Food & Dining",icon:"🍛",color:"#FF6B6B"},{name:"Transport",icon:"🚗",color:"#4ECDC4"},
  {name:"Shopping",icon:"🛍️",color:"#FFE66D"},{name:"Utilities",icon:"💡",color:"#A8E6CF"},
  {name:"Health",icon:"🏥",color:"#FF8B94"},{name:"Entertainment",icon:"🎮",color:"#B4A7D6"},
  {name:"Education",icon:"📚",color:"#87CEEB"},{name:"Savings",icon:"💰",color:"#98D8AA"},
];
const INCOME_SOURCES = [{name:"Salary",icon:"💼"},{name:"Freelance",icon:"💻"},{name:"Business",icon:"🏪"},{name:"Investment",icon:"📈"},{name:"Gift",icon:"🎁"},{name:"Other",icon:"💵"}];
const EVENT_COLORS = {reminder:"#E8FF47",bill:"#FF6B6B",event:"#4ECDC4",personal:"#B4A7D6"};

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [expenses,    setExpenses]    = useState(() => load("mp_exp", []));
  const [income,      setIncome]      = useState(() => load("mp_inc", []));
  const [categories,  setCategories]  = useState(() => load("mp_cats", [{name:"Food & Dining",icon:"🍛",color:"#FF6B6B"},{name:"Transport",icon:"🚗",color:"#4ECDC4"},{name:"Utilities",icon:"💡",color:"#A8E6CF"}]));
  const [budgets,     setBudgets]     = useState(() => load("mp_budgets", {}));
  const [goals,       setGoals]       = useState(() => load("mp_goals", []));
  const [events,      setEvents]      = useState(() => load("mp_events", []));
  const [bills,       setBills]       = useState(() => load("mp_bills", []));
  const [payday,      setPayday]      = useState(() => load("mp_payday", {day:25,amount:""}));

  useEffect(() => save("mp_exp",      expenses),   [expenses]);
  useEffect(() => save("mp_inc",      income),     [income]);
  useEffect(() => save("mp_cats",     categories), [categories]);
  useEffect(() => save("mp_budgets",  budgets),    [budgets]);
  useEffect(() => save("mp_goals",    goals),      [goals]);
  useEffect(() => save("mp_events",   events),     [events]);
  useEffect(() => save("mp_bills",    bills),      [bills]);
  useEffect(() => save("mp_payday",   payday),     [payday]);

  useEffect(() => { if (showExp) expDescRef.current?.focus(); }, [showExp]);
  useEffect(() => { if (showInc) incDescRef.current?.focus(); }, [showInc]);
  useEffect(() => { if (showGoal) goalNameRef.current?.focus(); }, [showGoal]);
  useEffect(() => { if (showCat) catNameRef.current?.focus(); }, [showCat]);
  useEffect(() => { if (showEvt) evtTitleRef.current?.focus(); }, [showEvt]);
  useEffect(() => { if (showBill) billNameRef.current?.focus(); }, [showBill]);
  useEffect(() => { if (showPay) paydayDayRef.current?.focus(); }, [showPay]);

  const [calView, setCalView]       = useState("month");
  const [calDate, setCalDate]       = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selDay,  setSelDay]        = useState(null);
  const [filterMonth, setFilterMonth] = useState(today.getMonth());
  const filterYear = today.getFullYear();

  const [showExp,   setShowExp]   = useState(false);
  const [showInc,   setShowInc]   = useState(false);
  const [showGoal,  setShowGoal]  = useState(false);
  const [showCat,   setShowCat]   = useState(false);
  const [showEvt,   setShowEvt]   = useState(false);
  const [showBill,  setShowBill]  = useState(false);
  const [showPay,   setShowPay]   = useState(false);
  const [showFab,   setShowFab]   = useState(false);
  const [customCat, setCustomCat] = useState(false);

  const expDescRef = useRef(null);
  const incDescRef = useRef(null);
  const goalNameRef = useRef(null);
  const catNameRef = useRef(null);
  const evtTitleRef = useRef(null);
  const billNameRef = useRef(null);
  const paydayDayRef = useRef(null);

  const [eF, setEF] = useState({desc:"",amount:"",category:"",customCat:"",date:todayStr,note:""});
  const [iF, setIF] = useState({desc:"",amount:"",source:"Salary",date:todayStr,note:""});
  const [gF, setGF] = useState({name:"",target:"",saved:"",icon:"🎯"});
  const [cF, setCF] = useState({name:"",icon:"📁",color:"#E8FF47"});
  const [evF,setEvF]= useState({title:"",date:todayStr,time:"",type:"reminder",note:""});
  const [bF, setBF] = useState({name:"",amount:"",dueDay:"",icon:"📄",color:"#4ECDC4"});

  // ── computed ──
  const fExp = expenses.filter(e => { const d=new Date(e.date); return d.getMonth()===filterMonth && d.getFullYear()===filterYear; });
  const fInc = income.filter(e =>  { const d=new Date(e.date); return d.getMonth()===filterMonth && d.getFullYear()===filterYear; });
  const totalSpent  = fExp.reduce((s,e)=>s+e.amount, 0);
  const totalIncome = fInc.reduce((s,e)=>s+e.amount, 0);
  const totalBudget = Object.values(budgets).reduce((a,b)=>a+b, 0);
  const netSavings  = totalIncome - totalSpent;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings/totalIncome)*100) : 0;

  const getCat = n => categories.find(c=>c.name===n) || {name:n,icon:"📦",color:"#888"};
  const byCat  = [...new Set([...categories.map(c=>c.name),...expenses.map(e=>e.category)])].map(name => {
    const cat = getCat(name);
    return {...cat, spent:fExp.filter(e=>e.category===name).reduce((s,e)=>s+e.amount,0), budget:budgets[name]||0};
  }).filter(c=>c.spent>0||c.budget>0);

  // monthly trend last 6 months
  const trend = Array.from({length:6},(_,i)=>{
    const m = (today.getMonth()-5+i+12)%12;
    const y = today.getFullYear() - (today.getMonth()-5+i < 0 ? 1 : 0);
    const inc = income.filter(e=>{const d=new Date(e.date);return d.getMonth()===m&&d.getFullYear()===y;}).reduce((s,e)=>s+e.amount,0);
    const exp = expenses.filter(e=>{const d=new Date(e.date);return d.getMonth()===m&&d.getFullYear()===y;}).reduce((s,e)=>s+e.amount,0);
    return {month:MONTHS[m].slice(0,3), income:inc, expenses:exp, savings:inc-exp};
  });

  // ── actions ──
  const addExpense = () => {
    const cat = customCat ? eF.customCat : eF.category;
    if (!eF.desc||!eF.amount||!cat) return;
    if (customCat && !categories.find(c=>c.name===cat))
      setCategories(p=>[...p,{name:cat,icon:"📦",color:PRESET_COLORS[p.length%PRESET_COLORS.length]}]);
    setExpenses(p=>[...p,{id:Date.now(),desc:eF.desc,amount:parseFloat(eF.amount),category:cat,date:eF.date,note:eF.note}]);
    setEF({desc:"",amount:"",category:"",customCat:"",date:todayStr,note:""});
    setCustomCat(false); setShowExp(false); setShowFab(false);
  };
  const addIncome = () => {
    if (!iF.desc||!iF.amount) return;
    setIncome(p=>[...p,{id:Date.now(),...iF,amount:parseFloat(iF.amount)}]);
    setIF({desc:"",amount:"",source:"Salary",date:todayStr,note:""});
    setShowInc(false); setShowFab(false);
  };
  const addGoal = () => {
    if (!gF.name||!gF.target) return;
    setGoals(p=>[...p,{...gF,id:Date.now(),target:parseFloat(gF.target),saved:parseFloat(gF.saved)||0}]);
    setGF({name:"",target:"",saved:"",icon:"🎯"}); setShowGoal(false);
  };
  const addCat = () => {
    if (!cF.name||categories.find(c=>c.name===cF.name)) return;
    setCategories(p=>[...p,{...cF}]); setCF({name:"",icon:"📁",color:"#E8FF47"}); setShowCat(false);
  };
  const addEvent = () => {
    if (!evF.title||!evF.date) return;
    setEvents(p=>[...p,{...evF,id:Date.now()}]);
    setEvF({title:"",date:todayStr,time:"",type:"reminder",note:""}); setShowEvt(false);
  };
  const addBill = () => {
    if (!bF.name||!bF.dueDay) return;
    setBills(p=>[...p,{...bF,id:Date.now(),amount:parseFloat(bF.amount)||0,dueDay:parseInt(bF.dueDay),paid:false}]);
    setBF({name:"",amount:"",dueDay:"",icon:"📄",color:"#4ECDC4"}); setShowBill(false);
  };

  // ── calendar ──
  const gds = d => getDateStr(d.getFullYear(),d.getMonth(),d.getDate());
  const getDateStr = (y,m,d) => `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
  const {first,total:dTotal,year:cY,month:cM} = {
    first: new Date(calDate.getFullYear(),calDate.getMonth(),1).getDay(),
    total: new Date(calDate.getFullYear(),calDate.getMonth()+1,0).getDate(),
    year:  calDate.getFullYear(), month: calDate.getMonth()
  };
  const weekDays = () => { const s=new Date(calDate); s.setDate(s.getDate()-s.getDay()); return Array.from({length:7},(_,i)=>{const d=new Date(s);d.setDate(s.getDate()+i);return d;}); };
  const dayItems = (y,m,d) => ({
    dayExp:    expenses.filter(e=>e.date===getDateStr(y,m,d)),
    dayInc:    income.filter(e=>e.date===getDateStr(y,m,d)),
    dayEvents: events.filter(e=>e.date===getDateStr(y,m,d)),
    dayBills:  bills.filter(b=>b.dueDay===d&&m===calDate.getMonth()),
    isPayday:  payday.day===d&&m===calDate.getMonth(),
  });
  const nextPay = payday.day>=today.getDate() ? `${payday.day} ${MONTHS[today.getMonth()].slice(0,3)}` : `${payday.day} ${MONTHS[(today.getMonth()+1)%12].slice(0,3)}`;
  const pieData = byCat.filter(c=>c.spent>0).map(c=>({name:c.name,value:c.spent,color:c.color}));

  // ── shared styles ──
  const S = {
    label: {fontSize:10,color:"#444",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:6},
    row:   {display:"flex",flexDirection:"column",gap:6},
    grid2: {display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},
    sep:   {borderBottom:"1px solid #1a1a24",padding:"9px 0"},
  };

  const Modal = ({onClose,title,children,width=420}) => (
    <div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
      <div className="card" style={{width:"100%",maxWidth:width,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>{title}</div>
        {children}
      </div>
    </div>
  );

  const Field = ({label,children}) => <div style={S.row}><div style={S.label}>{label}</div>{children}</div>;

  const ModalActions = ({onCancel,onSave,saveLabel="Save"}) => (
    <div style={{display:"flex",gap:8,marginTop:16}}>
      <button type="button" className="btn btn-ghost" style={{flex:1,padding:11}} onClick={onCancel}>Cancel</button>
      <button type="button" className="btn btn-yellow" style={{flex:2,padding:11}} onClick={onSave}>{saveLabel}</button>
    </div>
  );

  return (
    <div style={{fontFamily:"'Syne',sans-serif",height:"100vh",width:"100vw",background:"#0A0A10",color:"#F0EDE8",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet"/>
      <style>{`
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html,body,#root{width:100%;height:100%;overflow:hidden}
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-thumb{background:#2a2a38;border-radius:2px}
        .card{background:#13131a;border:1px solid #1e1e2a;border-radius:16px;padding:18px}
        .btn{cursor:pointer;border:none;border-radius:10px;font-family:'Syne',sans-serif;font-weight:700;transition:all 0.15s}
        .btn-yellow{background:#E8FF47;color:#0A0A10;padding:9px 18px;font-size:13px}
        .btn-yellow:hover{background:#d4eb2e;transform:translateY(-1px)}
        .btn-ghost{background:#1a1a24;color:#777;padding:7px 13px;font-size:12px;border:1px solid #22222e}
        .btn-ghost:hover{color:#ccc;border-color:#3a3a50}
        .btn-danger{background:#2a1212;color:#ff6b6b;padding:5px 10px;font-size:11px;border:none;border-radius:8px;cursor:pointer;font-family:'Syne',sans-serif;font-weight:700}
        .input{background:#1a1a24;border:1px solid #22222e;border-radius:10px;padding:9px 13px;color:#F0EDE8;font-family:'Syne',sans-serif;font-size:13px;width:100%;outline:none;transition:border 0.15s}
        .input:focus{border-color:#E8FF47}
        select.input option{background:#1a1a24}
        .progress-bar{background:#1a1a24;border-radius:999px;overflow:hidden}
        .progress-fill{height:100%;border-radius:999px;transition:width 0.4s ease}
        .modal-bg{position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(8px)}
        .mono{font-family:'DM Mono',monospace}
        .nav-btn{background:none;border:none;cursor:pointer;padding:8px 13px;border-radius:9px;font-family:'Syne',sans-serif;font-size:12px;font-weight:700;color:#555;transition:all 0.2s;white-space:nowrap}
        .nav-btn.active{background:#E8FF47;color:#0A0A10}
        .nav-btn:hover:not(.active){color:#ccc;background:#1a1a24}
        .cal-day{border-radius:10px;cursor:pointer;transition:background 0.12s;padding:5px;border:1px solid transparent;min-height:70px}
        .cal-day:hover{background:#1a1a24}
        .cal-day.today{border-color:#E8FF47!important}
        .cal-day.selected{background:#1a1a24;border-color:#4ECDC4}
        .cal-day.other-month{opacity:0.18;pointer-events:none}
        .chip{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border-radius:4px;font-size:9px;font-weight:700;margin-bottom:2px;line-height:1.4}
        .tag-pill{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid #22222e;background:#1a1a24;color:#777;transition:all 0.15s}
        .tag-pill:hover{border-color:#E8FF47;color:#E8FF47}
        .toggle-row{display:flex;background:#13131a;border:1px solid #1e1e2a;border-radius:10px;padding:3px;gap:2px}
        .toggle-opt{flex:1;padding:6px;border:none;border-radius:7px;cursor:pointer;font-family:'Syne',sans-serif;font-size:11px;font-weight:700;transition:all 0.15s}
        .toggle-opt.on{background:#E8FF47;color:#0A0A10}
        .toggle-opt:not(.on){background:transparent;color:#555}
        .fab{position:fixed;bottom:28px;right:28px;z-index:160;width:56px;height:56px;border-radius:50%;background:#E8FF47;color:#0A0A10;font-size:26px;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 24px #E8FF4766;transition:all 0.2s;font-weight:700}
        .fab:hover{transform:scale(1.08);box-shadow:0 6px 32px #E8FF4799}
        .quick-menu{position:fixed;bottom:96px;right:28px;z-index:155;display:flex;flex-direction:column;gap:8px;align-items:flex-end;animation:fadeUp 0.2s ease}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .quick-btn{display:flex;align-items:center;gap:10px;background:#16161f;border:1px solid #2a2a38;border-radius:12px;padding:10px 16px;cursor:pointer;font-family:'Syne',sans-serif;font-weight:700;font-size:13px;color:#F0EDE8;transition:all 0.15s;white-space:nowrap;box-shadow:0 4px 20px rgba(0,0,0,0.5)}
        .quick-btn:hover{background:#1e1e2a;border-color:#E8FF47;color:#E8FF47}
        .week-col{flex:1;min-width:0;border-right:1px solid #1a1a24;padding:6px}
        .week-col:last-child{border-right:none}
        .sl{font-size:10px;font-weight:700;color:#444;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px}
        .saving-ring{display:flex;align-items:center;justify-content:center;width:80px;height:80px;border-radius:50%;background:conic-gradient(#4ECDC4 var(--pct), #1a1a24 0);position:relative}
        .saving-ring-inner{position:absolute;width:60px;height:60px;border-radius:50%;background:#13131a;display:flex;align-items:center;justify-content:center;flex-direction:column}
      `}</style>

      {/* NAV */}
      <div style={{borderBottom:"1px solid #1a1a24",padding:"11px 20px",display:"flex",alignItems:"center",gap:12,background:"#0A0A10",flexShrink:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:9,flexShrink:0}}>
          <div style={{background:"#E8FF47",borderRadius:10,width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>💸</div>
          <span style={{fontWeight:800,fontSize:15,letterSpacing:"-0.5px",whiteSpace:"nowrap"}}>MyPlanner</span>
        </div>
        <div style={{display:"flex",gap:2,background:"#13131a",border:"1px solid #1e1e2a",borderRadius:12,padding:3,overflowX:"auto",flex:1}}>
          {[["dashboard","📊","Dashboard"],["calendar","📅","Calendar"],["expenses","📝","Expenses"],["income","💵","Income"],["savings","🏦","Savings"],["budget","🎯","Budget"],["goals","⭐","Goals"],["bills","💳","Bills"]].map(([id,ic,lb])=>(
            <button key={id} className={`nav-btn ${tab===id?"active":""}`} onClick={()=>setTab(id)}>{ic} {lb}</button>
          ))}
        </div>
        {payday.amount && <div style={{background:"#98D8AA22",border:"1px solid #98D8AA44",borderRadius:8,padding:"5px 10px",fontSize:11,color:"#98D8AA",fontWeight:700,whiteSpace:"nowrap",flexShrink:0}}>💰 {nextPay}</div>}
      </div>

      {/* CONTENT */}
      <div style={{flex:1,overflowY:"auto",padding:"20px",paddingBottom:100,maxWidth:1400,width:"100%",margin:"0 auto"}}>

        {/* ══ DASHBOARD ══ */}
        {tab==="dashboard" && (<div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:2}}>
            {MONTHS.map((m,i)=>(
              <button key={m} onClick={()=>setFilterMonth(i)} style={{background:filterMonth===i?"#E8FF47":"#13131a",color:filterMonth===i?"#0A0A10":"#555",border:`1px solid ${filterMonth===i?"#E8FF47":"#1e1e2a"}`,borderRadius:8,padding:"5px 12px",cursor:"pointer",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:11,whiteSpace:"nowrap",flexShrink:0}}>{m.slice(0,3)}</button>
            ))}
          </div>

          {/* KPIs */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
            {[
              {label:"Income",    val:fmt(totalIncome), sub:`${fInc.length} entries`,      color:"#98D8AA"},
              {label:"Spent",     val:fmt(totalSpent),  sub:`${fExp.length} transactions`, color:"#FF6B6B"},
              {label:"Saved",     val:fmt(Math.abs(netSavings)), sub:netSavings>=0?`${savingsRate}% savings rate`:"Overspent!", color:netSavings>=0?"#4ECDC4":"#FF6B6B"},
              {label:"Budget",    val:totalBudget>0?`${Math.min(100,Math.round(totalSpent/totalBudget*100))}%`:"—", sub:totalBudget>0?`of ${fmt(totalBudget)}`:"Set a budget →", color:"#E8FF47"},
            ].map(k=>(
              <div key={k.label} className="card">
                <div style={{fontSize:10,color:"#444",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:8}}>{k.label}</div>
                <div className="mono" style={{fontSize:20,fontWeight:800,color:k.color}}>{k.val}</div>
                <div style={{fontSize:11,color:"#444",marginTop:4}}>{k.sub}</div>
              </div>
            ))}
          </div>

          {totalBudget>0 && <div className="card">
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <span style={{fontWeight:700,fontSize:14}}>Monthly Budget</span>
              <span className="mono" style={{fontSize:12,color:"#555"}}>{Math.min(100,Math.round(totalSpent/totalBudget*100))}%</span>
            </div>
            <div className="progress-bar" style={{height:10}}>
              <div className="progress-fill" style={{width:`${Math.min(100,totalSpent/totalBudget*100)}%`,background:totalSpent>totalBudget?"#FF6B6B":"linear-gradient(90deg,#E8FF47,#4ECDC4)"}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:8,fontSize:11}}>
              <span className="mono" style={{color:"#555"}}>Spent: {fmt(totalSpent)}</span>
              <span className="mono" style={{color:totalSpent>totalBudget?"#FF6B6B":"#4ECDC4"}}>{totalSpent>totalBudget?`${fmt(totalSpent-totalBudget)} over`:`${fmt(totalBudget-totalSpent)} left`}</span>
            </div>
          </div>}

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <div className="card">
              <div style={{fontWeight:700,fontSize:14,marginBottom:14}}>Spending by Category</div>
              {pieData.length>0 ? <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>{pieData.map((e,i)=><Cell key={i} fill={e.color}/>)}</Pie>
                    <Tooltip formatter={v=>fmt(v)} contentStyle={{background:"#13131a",border:"1px solid #1e1e2a",borderRadius:8,fontFamily:"Syne",fontSize:12}}/>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:8}}>
                  {pieData.map(c=><span key={c.name} style={{display:"flex",alignItems:"center",gap:4,fontSize:10,color:"#777"}}><span style={{width:8,height:8,borderRadius:2,background:c.color,display:"inline-block"}}/>{c.name}</span>)}
                </div>
              </> : <div style={{height:180,display:"flex",alignItems:"center",justifyContent:"center",color:"#333",fontSize:13}}>Add expenses to see chart</div>}
            </div>

            <div className="card">
              <div style={{fontWeight:700,fontSize:14,marginBottom:14}}>Income vs Spending Trend</div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={trend} margin={{left:-15}}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:"#555"}}/>
                  <YAxis tick={{fontSize:9,fill:"#555"}} tickFormatter={v=>`₨${(v/1000).toFixed(0)}k`}/>
                  <Tooltip formatter={v=>fmt(v)} contentStyle={{background:"#13131a",border:"1px solid #1e1e2a",borderRadius:8,fontFamily:"Syne",fontSize:12}}/>
                  <Line type="monotone" dataKey="income" stroke="#98D8AA" strokeWidth={2} dot={{fill:"#98D8AA",r:3}} name="Income"/>
                  <Line type="monotone" dataKey="expenses" stroke="#FF6B6B" strokeWidth={2} dot={{fill:"#FF6B6B",r:3}} name="Expenses"/>
                  <Line type="monotone" dataKey="savings" stroke="#4ECDC4" strokeWidth={2} strokeDasharray="4 2" dot={false} name="Savings"/>
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <span style={{fontWeight:700,fontSize:14}}>Recent Expenses</span>
                <button className="btn btn-ghost" onClick={()=>setTab("expenses")}>View all</button>
              </div>
              {fExp.slice(-5).reverse().map(e=>{const cat=getCat(e.category);return(
                <div key={e.id} style={{display:"flex",alignItems:"center",gap:10,...S.sep}}>
                  <div style={{width:32,height:32,background:`${cat.color}20`,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{cat.icon}</div>
                  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{e.desc}</div><div style={{fontSize:11,color:"#555"}}>{e.category} · {e.date}</div></div>
                  <div className="mono" style={{fontWeight:700,color:"#FF6B6B",fontSize:13}}>-{fmt(e.amount)}</div>
                </div>
              );})}
              {fExp.length===0 && <div style={{color:"#333",fontSize:13,padding:"20px 0",textAlign:"center"}}>No expenses this month</div>}
            </div>

            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <span style={{fontWeight:700,fontSize:14}}>Recent Income</span>
                <button className="btn btn-ghost" onClick={()=>setTab("income")}>View all</button>
              </div>
              {fInc.slice(-5).reverse().map(e=>{const src=INCOME_SOURCES.find(s=>s.name===e.source)||{icon:"💵"};return(
                <div key={e.id} style={{display:"flex",alignItems:"center",gap:10,...S.sep}}>
                  <div style={{width:32,height:32,background:"#98D8AA20",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{src.icon}</div>
                  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{e.desc}</div><div style={{fontSize:11,color:"#555"}}>{e.source} · {e.date}</div></div>
                  <div className="mono" style={{fontWeight:700,color:"#98D8AA",fontSize:13}}>+{fmt(e.amount)}</div>
                </div>
              );})}
              {fInc.length===0 && <div style={{color:"#333",fontSize:13,padding:"20px 0",textAlign:"center"}}>No income this month</div>}
            </div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <span style={{fontWeight:700,fontSize:14}}>Upcoming Bills</span>
                <button className="btn btn-ghost" onClick={()=>setTab("bills")}>View all</button>
              </div>
              {bills.filter(b=>!b.paid).slice(0,4).map(b=>{
                const d=b.dueDay-today.getDate();
                return(<div key={b.id} style={{display:"flex",alignItems:"center",gap:10,...S.sep}}>
                  <span style={{fontSize:18}}>{b.icon}</span>
                  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{b.name}</div><div style={{fontSize:11,color:d<0?"#FF6B6B":d<=3?"#FFE66D":"#555"}}>{d<0?`Overdue ${Math.abs(d)}d`:d===0?"Due today!`":`Due in ${d}d`}</div></div>
                  {b.amount>0&&<span className="mono" style={{fontSize:12,color:"#FF6B6B",fontWeight:700}}>{fmt(b.amount)}</span>}
                </div>);})}
              {bills.filter(b=>!b.paid).length===0 && <div style={{color:"#333",fontSize:13,padding:"20px 0",textAlign:"center"}}>No pending bills</div>}
            </div>

            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <span style={{fontWeight:700,fontSize:14}}>Goals Progress</span>
                <button className="btn btn-ghost" onClick={()=>setTab("goals")}>View all</button>
              </div>
              {goals.slice(0,3).map(g=>{const p=Math.min(100,(g.saved/g.target)*100);return(
                <div key={g.id} style={{...S.sep}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                    <span style={{fontSize:13,fontWeight:600}}>{g.icon} {g.name}</span>
                    <span className="mono" style={{fontSize:11,color:"#E8FF47"}}>{Math.round(p)}%</span>
                  </div>
                  <div className="progress-bar" style={{height:6}}><div className="progress-fill" style={{width:`${p}%`,background:p>=100?"#4ECDC4":"#E8FF47"}}/></div>
                  <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:10,color:"#555"}}>
                    <span className="mono">{fmt(g.saved)}</span><span className="mono">{fmt(g.target)}</span>
                  </div>
                </div>
              );})}
              {goals.length===0 && <div style={{color:"#333",fontSize:13,padding:"20px 0",textAlign:"center"}}>No goals yet</div>}
            </div>
          </div>
        </div>)}

        {/* ══ SAVINGS ══ */}
        {tab==="savings" && (<div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div style={{fontWeight:800,fontSize:22,marginBottom:4}}>Savings Overview</div>

          <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:2}}>
            {MONTHS.map((m,i)=>(
              <button key={m} onClick={()=>setFilterMonth(i)} style={{background:filterMonth===i?"#E8FF47":"#13131a",color:filterMonth===i?"#0A0A10":"#555",border:`1px solid ${filterMonth===i?"#E8FF47":"#1e1e2a"}`,borderRadius:8,padding:"5px 12px",cursor:"pointer",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:11,whiteSpace:"nowrap",flexShrink:0}}>{m.slice(0,3)}</button>
            ))}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
            <div className="card" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12,padding:24}}>
              <div style={{fontSize:12,color:"#555",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.8px"}}>Savings Rate</div>
              <div style={{position:"relative",width:90,height:90}}>
                <svg width="90" height="90" style={{transform:"rotate(-90deg)"}}>
                  <circle cx="45" cy="45" r="38" fill="none" stroke="#1a1a24" strokeWidth="8"/>
                  <circle cx="45" cy="45" r="38" fill="none" stroke={savingsRate>0?"#4ECDC4":"#FF6B6B"} strokeWidth="8"
                    strokeDasharray={`${Math.max(0,savingsRate)/100*2*Math.PI*38} ${2*Math.PI*38}`} strokeLinecap="round"/>
                </svg>
                <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}>
                  <div className="mono" style={{fontSize:18,fontWeight:800,color:savingsRate>0?"#4ECDC4":"#FF6B6B"}}>{savingsRate}%</div>
                </div>
              </div>
              <div style={{fontSize:12,color:"#555",textAlign:"center"}}>{savingsRate>20?"Great saving!":savingsRate>0?"Keep it up!":"Overspending"}</div>
            </div>

            <div className="card">
              <div style={{fontSize:10,color:"#444",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:12}}>This Month</div>
              {[
                {label:"Total Income",  val:fmt(totalIncome),              color:"#98D8AA", icon:"📥"},
                {label:"Total Spent",   val:fmt(totalSpent),               color:"#FF6B6B", icon:"📤"},
                {label:"Net Savings",   val:fmt(Math.abs(netSavings)),     color:netSavings>=0?"#4ECDC4":"#FF6B6B", icon:netSavings>=0?"✅":"⚠️"},
              ].map(r=>(
                <div key={r.label} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #1a1a24"}}>
                  <span style={{fontSize:16}}>{r.icon}</span>
                  <div style={{flex:1,fontSize:13,fontWeight:600}}>{r.label}</div>
                  <span className="mono" style={{fontSize:13,fontWeight:700,color:r.color}}>{netSavings<0&&r.label==="Net Savings"?"-":""}{r.val}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{fontSize:10,color:"#444",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:12}}>All Time</div>
              {[
                {label:"Total Earned", val:fmt(income.reduce((s,e)=>s+e.amount,0)),    color:"#98D8AA"},
                {label:"Total Spent",  val:fmt(expenses.reduce((s,e)=>s+e.amount,0)),  color:"#FF6B6B"},
                {label:"Net Worth",    val:fmt(Math.abs(income.reduce((s,e)=>s+e.amount,0)-expenses.reduce((s,e)=>s+e.amount,0))), color:"#4ECDC4"},
              ].map(r=>(
                <div key={r.label} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #1a1a24"}}>
                  <div style={{flex:1,fontSize:13,fontWeight:600,color:"#aaa"}}>{r.label}</div>
                  <span className="mono" style={{fontSize:13,fontWeight:700,color:r.color}}>{r.val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div style={{fontWeight:700,fontSize:14,marginBottom:16}}>6-Month Savings Trend</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={trend} margin={{left:-10}}>
                <XAxis dataKey="month" tick={{fontSize:11,fill:"#555"}}/>
                <YAxis tick={{fontSize:9,fill:"#555"}} tickFormatter={v=>`₨${(v/1000).toFixed(0)}k`}/>
                <Tooltip formatter={v=>fmt(v)} contentStyle={{background:"#13131a",border:"1px solid #1e1e2a",borderRadius:8,fontFamily:"Syne",fontSize:12}}/>
                <Bar dataKey="income"   fill="#98D8AA" name="Income"   radius={[4,4,0,0]}/>
                <Bar dataKey="expenses" fill="#FF6B6B" name="Expenses" radius={[4,4,0,0]}/>
                <Bar dataKey="savings"  fill="#4ECDC4" name="Savings"  radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <span style={{fontWeight:700,fontSize:14}}>⭐ Savings Goals</span>
              <button className="btn btn-yellow" onClick={()=>setShowGoal(true)}>+ New Goal</button>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:12}}>
              {goals.map(g=>{const p=Math.min(100,(g.saved/g.target)*100);return(
                <div key={g.id} style={{background:"#0e0e16",border:"1px solid #1e1e2a",borderRadius:14,padding:16,position:"relative",overflow:"hidden"}}>
                  <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,#E8FF47 ${p}%,#1a1a24 ${p}%)`}}/>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginTop:6,marginBottom:12}}>
                    <div><div style={{fontSize:24,marginBottom:4}}>{g.icon}</div><div style={{fontWeight:800,fontSize:15}}>{g.name}</div></div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
                      <span style={{background:"#E8FF4720",color:"#E8FF47",padding:"3px 9px",borderRadius:7,fontWeight:800,fontSize:13}}>{Math.round(p)}%</span>
                      <button className="btn-danger" style={{fontSize:10,padding:"3px 7px"}} onClick={()=>setGoals(gs=>gs.filter(x=>x.id!==g.id))}>✕</button>
                    </div>
                  </div>
                  <div className="progress-bar" style={{height:7,marginBottom:8}}><div className="progress-fill" style={{width:`${p}%`,background:p>=100?"#4ECDC4":"#E8FF47"}}/></div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:11}}>
                    <div><div style={{color:"#444",fontSize:9,marginBottom:2}}>SAVED</div><div className="mono" style={{fontWeight:700,color:"#E8FF47"}}>{fmt(g.saved)}</div></div>
                    <div style={{textAlign:"right"}}><div style={{color:"#444",fontSize:9,marginBottom:2}}>TARGET</div><div className="mono" style={{fontWeight:700}}>{fmt(g.target)}</div></div>
                  </div>
                  <input className="input" type="number" placeholder="Add amount → Enter" style={{marginTop:10,padding:"7px 10px",fontSize:12}}
                    onKeyDown={e=>{if(e.key==="Enter"&&e.target.value){setGoals(gs=>gs.map(gl=>gl.id===g.id?{...gl,saved:Math.min(gl.target,gl.saved+parseFloat(e.target.value))}:gl));e.target.value="";}}}/>
                </div>
              );})}
              {goals.length===0 && <div style={{color:"#333",fontSize:13,padding:"30px 0",gridColumn:"1/-1",textAlign:"center"}}><div style={{fontSize:36,marginBottom:10}}>⭐</div>No goals yet. Create one!</div>}
            </div>
          </div>
        </div>)}

        {/* ══ INCOME ══ */}
        {tab==="income" && (<div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div><div style={{fontWeight:800,fontSize:22}}>Income</div><div style={{color:"#555",fontSize:12}}>{fInc.length} entries · {fmt(totalIncome)} this month</div></div>
            <div style={{display:"flex",gap:8}}>
              <div style={{display:"flex",gap:4,overflowX:"auto"}}>
                {MONTHS.map((m,i)=><button key={m} onClick={()=>setFilterMonth(i)} style={{background:filterMonth===i?"#E8FF47":"#13131a",color:filterMonth===i?"#0A0A10":"#555",border:`1px solid ${filterMonth===i?"#E8FF47":"#1e1e2a"}`,borderRadius:7,padding:"5px 10px",cursor:"pointer",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:11,whiteSpace:"nowrap",flexShrink:0}}>{m.slice(0,3)}</button>)}
              </div>
              <button className="btn btn-yellow" onClick={()=>setShowInc(true)}>+ Add Income</button>
            </div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:10,marginBottom:16}}>
            {INCOME_SOURCES.map(src=>{
              const amt=fInc.filter(e=>e.source===src.name).reduce((s,e)=>s+e.amount,0);
              return amt>0&&(<div key={src.name} className="card" style={{textAlign:"center"}}>
                <div style={{fontSize:24,marginBottom:6}}>{src.icon}</div>
                <div style={{fontSize:12,fontWeight:700,color:"#888"}}>{src.name}</div>
                <div className="mono" style={{fontSize:15,fontWeight:800,color:"#98D8AA",marginTop:4}}>{fmt(amt)}</div>
              </div>);
            })}
          </div>

          {fInc.length===0 && <div style={{textAlign:"center",padding:"60px 20px",color:"#333"}}><div style={{fontSize:40,marginBottom:12}}>💵</div><div>No income logged for {MONTHS[filterMonth]}</div><button className="btn btn-yellow" style={{marginTop:12}} onClick={()=>setShowInc(true)}>Add Income</button></div>}
          {fInc.slice().reverse().map(e=>{const src=INCOME_SOURCES.find(s=>s.name===e.source)||{icon:"💵"};return(
            <div key={e.id} className="card" style={{marginBottom:8,display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:40,height:40,background:"#98D8AA20",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{src.icon}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,fontSize:14}}>{e.desc}</div>
                <div style={{fontSize:11,color:"#555"}}>{e.source} · {e.date}{e.note&&` · ${e.note}`}</div>
              </div>
              <div className="mono" style={{fontWeight:700,color:"#98D8AA",fontSize:15,marginRight:10}}>+{fmt(e.amount)}</div>
              <button className="btn-danger" onClick={()=>setIncome(p=>p.filter(x=>x.id!==e.id))}>✕</button>
            </div>
          );})}
        </div>)}

        {/* ══ EXPENSES ══ */}
        {tab==="expenses" && (<div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div><div style={{fontWeight:800,fontSize:22}}>Expenses</div><div style={{color:"#555",fontSize:12}}>{fExp.length} transactions · {fmt(totalSpent)}</div></div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"flex-end"}}>
              <div style={{display:"flex",gap:4,overflowX:"auto"}}>
                {MONTHS.map((m,i)=><button key={m} onClick={()=>setFilterMonth(i)} style={{background:filterMonth===i?"#E8FF47":"#13131a",color:filterMonth===i?"#0A0A10":"#555",border:`1px solid ${filterMonth===i?"#E8FF47":"#1e1e2a"}`,borderRadius:7,padding:"5px 10px",cursor:"pointer",fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:11,whiteSpace:"nowrap",flexShrink:0}}>{m.slice(0,3)}</button>)}
              </div>
              <button className="btn btn-yellow" onClick={()=>setShowExp(true)}>+ Add</button>
            </div>
          </div>
          {[...new Set(fExp.map(e=>e.category))].map(catName=>{
            const cat=getCat(catName);
            const catExp=fExp.filter(e=>e.category===catName);
            return(<div key={catName} className="card" style={{marginBottom:10}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <span style={{fontSize:18}}>{cat.icon}</span>
                <span style={{fontWeight:700,fontSize:14}}>{catName}</span>
                <span className="mono" style={{marginLeft:"auto",color:cat.color,fontWeight:700,fontSize:13}}>{fmt(catExp.reduce((s,e)=>s+e.amount,0))}</span>
              </div>
              {catExp.map(e=>(
                <div key={e.id} style={{display:"flex",alignItems:"center",padding:"8px 0",borderTop:"1px solid #1a1a24"}}>
                  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{e.desc}</div><div style={{fontSize:11,color:"#555"}}>{e.date}{e.note&&` · ${e.note}`}</div></div>
                  <span className="mono" style={{color:"#FF6B6B",fontWeight:700,fontSize:13,marginRight:10}}>{fmt(e.amount)}</span>
                  <button className="btn-danger" onClick={()=>setExpenses(p=>p.filter(x=>x.id!==e.id))}>✕</button>
                </div>
              ))}
            </div>);})}
          {fExp.length===0 && <div style={{textAlign:"center",padding:"60px 20px",color:"#333"}}><div style={{fontSize:40,marginBottom:12}}>📝</div><div>No expenses for {MONTHS[filterMonth]}</div><button className="btn btn-yellow" style={{marginTop:12}} onClick={()=>setShowExp(true)}>Add Expense</button></div>}
        </div>)}

        {/* ══ BUDGET ══ */}
        {tab==="budget" && (<div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div><div style={{fontWeight:800,fontSize:22}}>Budget</div><div style={{color:"#555",fontSize:12}}>Set limits per category</div></div>
            <button className="btn btn-yellow" onClick={()=>setShowCat(true)}>+ Category</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
            {categories.map(cat=>{
              const spent=fExp.filter(e=>e.category===cat.name).reduce((s,e)=>s+e.amount,0);
              const budget=budgets[cat.name]||0;
              const pct=budget>0?Math.min(100,(spent/budget)*100):0;
              const over=spent>budget&&budget>0;
              return(<div key={cat.name} className="card">
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                  <span style={{fontSize:20}}>{cat.icon}</span>
                  <div style={{flex:1}}><div style={{fontWeight:700,fontSize:14}}>{cat.name}</div>{over&&<span style={{fontSize:10,color:"#FF6B6B",fontWeight:700}}>⚠ Over budget</span>}</div>
                  <button className="btn-danger" style={{fontSize:10,padding:"3px 7px"}} onClick={()=>{setCategories(p=>p.filter(c=>c.name!==cat.name));setBudgets(b=>{const nb={...b};delete nb[cat.name];return nb;});}}>✕</button>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:10}}>
                  <span style={{fontSize:11,color:"#555",whiteSpace:"nowrap"}}>₨ Limit:</span>
                  <input className="input" type="number" placeholder="0" value={budgets[cat.name]||""} onChange={e=>setBudgets(b=>({...b,[cat.name]:parseFloat(e.target.value)||0}))} style={{padding:"7px 10px",fontSize:13}}/>
                </div>
                <div className="progress-bar" style={{height:7}}><div className="progress-fill" style={{width:`${pct}%`,background:over?"#FF6B6B":pct>80?"#FFE66D":cat.color}}/></div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:8,fontSize:11}}>
                  <span className="mono" style={{color:"#555"}}>Spent: {fmt(spent)}</span>
                  <span className="mono" style={{color:over?"#FF6B6B":"#4ECDC4"}}>{over?`+${fmt(spent-budget)} over`:budget>0?`${fmt(budget-spent)} left`:"No limit"}</span>
                </div>
              </div>);})}
          </div>
          <div style={{marginTop:20}}><div className="sl">Suggested categories</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {SUGGESTED_CATS.filter(s=>!categories.find(c=>c.name===s.name)).map(s=>(
                <button key={s.name} className="tag-pill" onClick={()=>setCategories(p=>[...p,s])}>{s.icon} {s.name} +</button>
              ))}
            </div>
          </div>
        </div>)}

        {/* ══ GOALS ══ */}
        {tab==="goals" && (<div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div><div style={{fontWeight:800,fontSize:22}}>Goals</div><div style={{color:"#555",fontSize:12}}>Track your milestones</div></div>
            <button className="btn btn-yellow" onClick={()=>setShowGoal(true)}>+ New Goal</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
            {goals.map(g=>{const p=Math.min(100,(g.saved/g.target)*100);return(
              <div key={g.id} className="card" style={{position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,#E8FF47 ${p}%,#1e1e2a ${p}%)`}}/>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginTop:8,marginBottom:14}}>
                  <div><div style={{fontSize:28,marginBottom:4}}>{g.icon}</div><div style={{fontWeight:800,fontSize:16}}>{g.name}</div></div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6}}>
                    <span style={{background:"#E8FF4720",color:"#E8FF47",padding:"4px 10px",borderRadius:8,fontWeight:800,fontSize:14}}>{Math.round(p)}%</span>
                    <button className="btn-danger" style={{fontSize:10}} onClick={()=>setGoals(p=>p.filter(x=>x.id!==g.id))}>✕</button>
                  </div>
                </div>
                <div className="progress-bar" style={{height:8,marginBottom:10}}><div className="progress-fill" style={{width:`${p}%`,background:p>=100?"#4ECDC4":"#E8FF47"}}/></div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12}}>
                  <div><div style={{color:"#444",fontSize:10,marginBottom:2}}>SAVED</div><div className="mono" style={{fontWeight:700,color:"#E8FF47"}}>{fmt(g.saved)}</div></div>
                  <div style={{textAlign:"right"}}><div style={{color:"#444",fontSize:10,marginBottom:2}}>TARGET</div><div className="mono" style={{fontWeight:700}}>{fmt(g.target)}</div></div>
                </div>
                <input className="input" type="number" placeholder="Add amount → Enter" style={{marginTop:12,padding:"7px 10px",fontSize:12}}
                  onKeyDown={e=>{if(e.key==="Enter"&&e.target.value){setGoals(gs=>gs.map(gl=>gl.id===g.id?{...gl,saved:Math.min(gl.target,gl.saved+parseFloat(e.target.value))}:gl));e.target.value="";}}}/>
              </div>
            );})}
            {goals.length===0 && <div style={{textAlign:"center",padding:"60px 20px",color:"#333",gridColumn:"1/-1"}}><div style={{fontSize:40,marginBottom:12}}>⭐</div><div>No goals yet</div><button className="btn btn-yellow" style={{marginTop:12}} onClick={()=>setShowGoal(true)}>Create Goal</button></div>}
          </div>
        </div>)}

        {/* ══ CALENDAR ══ */}
        {tab==="calendar" && (<div style={{display:"flex",gap:16}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <button className="btn btn-ghost" onClick={()=>setCalDate(d=>new Date(d.getFullYear(),d.getMonth()-1,1))}>‹</button>
              <div style={{fontWeight:800,fontSize:20,flex:1}}>{MONTHS[cM]} {cY}</div>
              <button className="btn btn-ghost" onClick={()=>setCalDate(d=>new Date(d.getFullYear(),d.getMonth()+1,1))}>›</button>
              <div className="toggle-row" style={{width:150}}>
                <button className={`toggle-opt ${calView==="month"?"on":""}`} onClick={()=>setCalView("month")}>Month</button>
                <button className={`toggle-opt ${calView==="week"?"on":""}`} onClick={()=>setCalView("week")}>Week</button>
              </div>
              <button className="btn btn-yellow" onClick={()=>setShowEvt(true)}>+ Event</button>
            </div>

            {calView==="month" && (<div className="card" style={{padding:10}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:6}}>
                {DAYS.map(d=><div key={d} style={{textAlign:"center",fontSize:10,fontWeight:700,color:"#444",padding:"3px 0"}}>{d}</div>)}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
                {Array.from({length:first}).map((_,i)=>{const pd=new Date(cY,cM,0).getDate();return<div key={`p${i}`} className="cal-day other-month"><div style={{fontSize:11,color:"#333",fontWeight:600}}>{pd-first+i+1}</div></div>;})}
                {Array.from({length:dTotal}).map((_,i)=>{
                  const day=i+1;
                  const isToday=day===today.getDate()&&cM===today.getMonth()&&cY===today.getFullYear();
                  const {dayExp,dayInc,dayEvents,dayBills,isPayday}=dayItems(cY,cM,day);
                  return(<div key={day} className={`cal-day ${isToday?"today":""} ${selDay===day?"selected":""}`} onClick={()=>setSelDay(selDay===day?null:day)}>
                    <div style={{fontSize:11,fontWeight:700,color:isToday?"#E8FF47":"#bbb",marginBottom:2}}>{day}</div>
                    {isPayday && <div className="chip" style={{background:"#98D8AA22",color:"#98D8AA",display:"block"}}>💰</div>}
                    {dayBills.slice(0,1).map(b=><div key={b.id} className="chip" style={{background:"#FF6B6B22",color:"#FF6B6B",display:"block"}}>💳</div>)}
                    {dayEvents.slice(0,1).map(ev=><div key={ev.id} className="chip" style={{background:`${EVENT_COLORS[ev.type]}22`,color:EVENT_COLORS[ev.type],display:"block"}}>📅</div>)}
                    {dayInc.length>0 && <div className="chip" style={{background:"#98D8AA22",color:"#98D8AA",display:"block"}}>+{dayInc.length}</div>}
                    {dayExp.length>0 && <div style={{display:"flex",gap:2,flexWrap:"wrap",marginTop:1}}>{dayExp.slice(0,4).map(e=>{const c=getCat(e.category);return<span key={e.id} style={{width:5,height:5,borderRadius:"50%",background:c.color,display:"inline-block"}}/>;})}</div>}
                  </div>);
                })}
              </div>
            </div>)}

            {calView==="week" && (<div className="card" style={{padding:10}}>
              <div style={{display:"flex"}}>
                {weekDays().map(d=>{
                  const ds=gds(d);
                  const isToday=d.toDateString()===today.toDateString();
                  const wExp=expenses.filter(e=>e.date===ds);
                  const wInc=income.filter(e=>e.date===ds);
                  const wEv=events.filter(e=>e.date===ds);
                  const wBills=bills.filter(b=>b.dueDay===d.getDate());
                  const wPay=payday.day===d.getDate();
                  return(<div key={ds} style={{flex:1,minWidth:0,borderRight:"1px solid #1a1a24",padding:"6px 4px"}}>
                    <div style={{textAlign:"center",marginBottom:8}}>
                      <div style={{fontSize:9,color:"#444",fontWeight:700}}>{DAYS[d.getDay()]}</div>
                      <div style={{width:26,height:26,borderRadius:"50%",background:isToday?"#E8FF47":"transparent",color:isToday?"#0A0A10":"#bbb",fontWeight:800,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center",margin:"3px auto 0"}}>{d.getDate()}</div>
                    </div>
                    {wPay&&<div className="chip" style={{background:"#98D8AA22",color:"#98D8AA",display:"block",marginBottom:3}}>💰 Pay</div>}
                    {wBills.map(b=><div key={b.id} className="chip" style={{background:"#FF6B6B22",color:"#FF6B6B",display:"block",marginBottom:3}}>💳 {b.name}</div>)}
                    {wEv.map(ev=><div key={ev.id} className="chip" style={{background:`${EVENT_COLORS[ev.type]}22`,color:EVENT_COLORS[ev.type],display:"block",marginBottom:3}}>{ev.title}</div>)}
                    {wInc.map(e=><div key={e.id} className="chip" style={{background:"#98D8AA22",color:"#98D8AA",display:"block",marginBottom:3}}>+{fmt(e.amount)}</div>)}
                    {wExp.map(e=>{const c=getCat(e.category);return<div key={e.id} className="chip" style={{background:`${c.color}22`,color:c.color,display:"block",marginBottom:3}}>{c.icon} {e.desc}</div>;})}
                  </div>);
                })}
              </div>
            </div>)}

            {selDay && calView==="month" && (()=>{
              const {dayExp,dayInc,dayEvents,dayBills,isPayday}=dayItems(cY,cM,selDay);
              const hasAny=dayExp.length+dayInc.length+dayEvents.length+dayBills.length>0||isPayday;
              return(<div className="card" style={{marginTop:12}}>
                <div style={{fontWeight:800,fontSize:15,marginBottom:12}}>{selDay} {MONTHS[cM]}</div>
                {isPayday&&<div style={{display:"flex",gap:10,alignItems:"center",...S.sep}}><span>💰</span><div><div style={{fontSize:13,fontWeight:600,color:"#98D8AA"}}>Payday!</div>{payday.amount&&<div className="mono" style={{fontSize:11,color:"#666"}}>{fmt(payday.amount)}</div>}</div></div>}
                {dayBills.map(b=><div key={b.id} style={{display:"flex",gap:10,alignItems:"center",...S.sep}}><span>{b.icon}</span><div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:"#FF6B6B"}}>{b.name} due</div></div>{b.amount>0&&<span className="mono" style={{fontSize:12,color:"#FF6B6B"}}>{fmt(b.amount)}</span>}</div>)}
                {dayEvents.map(ev=><div key={ev.id} style={{display:"flex",gap:10,alignItems:"center",...S.sep}}><div style={{width:8,height:8,borderRadius:2,background:EVENT_COLORS[ev.type],flexShrink:0,marginTop:3}}/><div><div style={{fontSize:13,fontWeight:600}}>{ev.title}</div>{ev.time&&<div style={{fontSize:11,color:"#555"}}>{ev.time}</div>}{ev.note&&<div style={{fontSize:11,color:"#555"}}>{ev.note}</div>}</div><button className="btn-danger" style={{marginLeft:"auto"}} onClick={()=>setEvents(p=>p.filter(x=>x.id!==ev.id))}>✕</button></div>)}
                {dayInc.map(e=>{const src=INCOME_SOURCES.find(s=>s.name===e.source)||{icon:"💵"};return<div key={e.id} style={{display:"flex",gap:10,alignItems:"center",...S.sep}}><div style={{width:30,height:30,background:"#98D8AA20",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>{src.icon}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{e.desc}</div><div style={{fontSize:11,color:"#555"}}>{e.source}</div></div><span className="mono" style={{fontSize:13,color:"#98D8AA",fontWeight:700}}>+{fmt(e.amount)}</span></div>;})}
                {dayExp.map(e=>{const cat=getCat(e.category);return<div key={e.id} style={{display:"flex",gap:10,alignItems:"center",...S.sep}}><div style={{width:30,height:30,background:`${cat.color}20`,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>{cat.icon}</div><div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{e.desc}</div><div style={{fontSize:11,color:"#555"}}>{e.category}</div></div><span className="mono" style={{fontSize:13,color:"#FF6B6B",fontWeight:700}}>-{fmt(e.amount)}</span></div>;})}
                {!hasAny&&<div style={{color:"#333",fontSize:13,padding:"12px 0"}}>Nothing on this day</div>}
                <div style={{display:"flex",gap:8,marginTop:12}}>
                  <button className="btn btn-ghost" onClick={()=>{setEF(f=>({...f,date:getDateStr(cY,cM,selDay)}));setShowExp(true);}}>+ Expense</button>
                  <button className="btn btn-ghost" onClick={()=>{setIF(f=>({...f,date:getDateStr(cY,cM,selDay)}));setShowInc(true);}}>+ Income</button>
                  <button className="btn btn-ghost" onClick={()=>{setEvF(f=>({...f,date:getDateStr(cY,cM,selDay)}));setShowEvt(true);}}>+ Event</button>
                </div>
              </div>);
            })()}
          </div>

          {/* Calendar sidebar */}
          <div style={{width:230,flexShrink:0,display:"flex",flexDirection:"column",gap:12}}>
            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontWeight:700,fontSize:13}}>💰 Payday</span>
                <button className="btn btn-ghost" style={{padding:"4px 9px",fontSize:11}} onClick={()=>setShowPay(true)}>Edit</button>
              </div>
              {payday.amount?<><div className="mono" style={{color:"#98D8AA",fontWeight:800,fontSize:17}}>{fmt(payday.amount)}</div><div style={{fontSize:11,color:"#555",marginTop:4}}>Every {payday.day}th of month</div><div style={{fontSize:11,color:"#98D8AA",marginTop:4,fontWeight:700}}>Next: {nextPay}</div></>:<div style={{fontSize:12,color:"#444"}}>Tap Edit to set payday</div>}
            </div>
            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontWeight:700,fontSize:13}}>💳 Bills</span>
                <button className="btn btn-ghost" style={{padding:"4px 9px",fontSize:11}} onClick={()=>setShowBill(true)}>+</button>
              </div>
              {bills.slice(0,4).map(b=><div key={b.id} style={{display:"flex",gap:8,alignItems:"center",padding:"5px 0",borderBottom:"1px solid #1a1a24"}}><span style={{fontSize:14}}>{b.icon}</span><div style={{flex:1}}><div style={{fontSize:12,fontWeight:600}}>{b.name}</div><div style={{fontSize:10,color:"#555"}}>Day {b.dueDay}</div></div></div>)}
              {bills.length===0&&<div style={{fontSize:12,color:"#333"}}>No bills yet</div>}
            </div>
            <div className="card">
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <span style={{fontWeight:700,fontSize:13}}>📅 Events</span>
                <button className="btn btn-ghost" style={{padding:"4px 9px",fontSize:11}} onClick={()=>setShowEvt(true)}>+</button>
              </div>
              {events.sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5).map(ev=><div key={ev.id} style={{display:"flex",gap:8,alignItems:"flex-start",padding:"5px 0",borderBottom:"1px solid #1a1a24"}}><div style={{width:6,height:6,borderRadius:1,background:EVENT_COLORS[ev.type],flexShrink:0,marginTop:4}}/><div><div style={{fontSize:12,fontWeight:600}}>{ev.title}</div><div style={{fontSize:10,color:"#555"}}>{ev.date}{ev.time&&` · ${ev.time}`}</div></div></div>)}
              {events.length===0&&<div style={{fontSize:12,color:"#333"}}>No events yet</div>}
            </div>
          </div>
        </div>)}

        {/* ══ BILLS ══ */}
        {tab==="bills" && (<div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div><div style={{fontWeight:800,fontSize:22}}>Bills</div><div style={{color:"#555",fontSize:12}}>Recurring payments</div></div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn btn-ghost" onClick={()=>setShowPay(true)}>💰 Payday</button>
              <button className="btn btn-yellow" onClick={()=>setShowBill(true)}>+ Add Bill</button>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:12}}>
            {bills.map(b=>{const d=b.dueDay-today.getDate();const soon=d>=0&&d<=5;const over=d<0;return(
              <div key={b.id} className="card" style={{borderColor:soon?"#FFE66D44":over?"#FF6B6B44":"#1e1e2a"}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:12}}>
                  <div style={{width:40,height:40,background:`${b.color}20`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{b.icon}</div>
                  <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{b.name}</div><div style={{fontSize:11,color:over?"#FF6B6B":soon?"#FFE66D":"#555"}}>{over?`Overdue ${Math.abs(d)}d`:d===0?"Due today!":`Due in ${d}d (day ${b.dueDay})`}</div></div>
                  <button className="btn-danger" style={{fontSize:10}} onClick={()=>setBills(p=>p.filter(x=>x.id!==b.id))}>✕</button>
                </div>
                {b.amount>0&&<div className="mono" style={{fontSize:18,fontWeight:800,color:b.color,marginBottom:10}}>{fmt(b.amount)}</div>}
                <button className="btn" style={{width:"100%",background:b.paid?"#1a1a24":"#E8FF4720",color:b.paid?"#555":"#E8FF47",border:`1px solid ${b.paid?"#1e1e2a":"#E8FF4740"}`,padding:"8px",fontSize:12,fontFamily:"'Syne',sans-serif",fontWeight:700,borderRadius:9}} onClick={()=>setBills(p=>p.map(x=>x.id===b.id?{...x,paid:!x.paid}:x))}>
                  {b.paid?"✓ Paid":"Mark as Paid"}
                </button>
              </div>);})}
            {bills.length===0&&<div style={{textAlign:"center",padding:"60px 20px",color:"#333",gridColumn:"1/-1"}}><div style={{fontSize:40,marginBottom:12}}>💳</div><div>No bills added</div><button className="btn btn-yellow" style={{marginTop:12}} onClick={()=>setShowBill(true)}>Add Bill</button></div>}
          </div>
        </div>)}
      </div>

      {/* ══ FAB ══ */}
      {showFab && (<div className="quick-menu">
        {[["💸","Add Expense",()=>{setShowExp(true);setShowFab(false);}],["💵","Add Income",()=>{setShowInc(true);setShowFab(false);}],["📅","Add Event",()=>{setShowEvt(true);setShowFab(false);}],["⭐","New Goal",()=>{setShowGoal(true);setShowFab(false);}],["💳","Add Bill",()=>{setShowBill(true);setShowFab(false);}]].map(([ic,lb,fn])=>(
          <button key={lb} className="quick-btn" onClick={fn}><span style={{fontSize:18}}>{ic}</span>{lb}</button>
        ))}
      </div>)}
      <button className="fab" onClick={()=>setShowFab(f=>!f)} style={{transform:showFab?"rotate(45deg) scale(1.05)":"none"}}>{showFab?"×":"+"}</button>

      {/* ══ MODALS ══ */}

      {showExp && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowExp(false)}>
        <div className="card" style={{width:"100%",maxWidth:430}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>💸 Add Expense</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Description"><input ref={expDescRef} className="input" placeholder="e.g. Lunch at hotel" value={eF.desc} onChange={e=>setEF(f=>({...f,desc:e.target.value}))}/></Field>
            <Field label="Amount (₨)"><input className="input" type="number" placeholder="0.00" value={eF.amount} onChange={e=>setEF(f=>({...f,amount:e.target.value}))}/></Field>
            <Field label="Category">
              <div className="toggle-row" style={{marginBottom:8}}>
                <button type="button" className={`toggle-opt ${!customCat?"on":""}`} onClick={()=>setCustomCat(false)}>Pick existing</button>
                <button type="button" className={`toggle-opt ${customCat?"on":""}`} onClick={()=>setCustomCat(true)}>Type new</button>
              </div>
              {!customCat?<select className="input" value={eF.category} onChange={e=>setEF(f=>({...f,category:e.target.value}))}><option value="">Select...</option>{categories.map(c=><option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}</select>
              :<input className="input" placeholder="Type category name" value={eF.customCat} onChange={e=>setEF(f=>({...f,customCat:e.target.value}))}/>}
            </Field>
            <div style={S.grid2}>
              <Field label="Date"><input className="input" type="date" value={eF.date} onChange={e=>setEF(f=>({...f,date:e.target.value}))}/></Field>
              <Field label="Note (optional)"><input className="input" placeholder="Any note" value={eF.note} onChange={e=>setEF(f=>({...f,note:e.target.value}))}/></Field>
            </div>
            <ModalActions onCancel={()=>setShowExp(false)} onSave={addExpense} saveLabel="Add Expense"/>
          </div>
        </div>
      </div>)}

      {showInc && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowInc(false)}>
        <div className="card" style={{width:"100%",maxWidth:430}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>💵 Add Income</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Description"><input ref={incDescRef} className="input" placeholder="e.g. Monthly salary" value={iF.desc} onChange={e=>setIF(f=>({...f,desc:e.target.value}))}/></Field>
            <Field label="Amount (₨)"><input className="input" type="number" placeholder="0.00" value={iF.amount} onChange={e=>setIF(f=>({...f,amount:e.target.value}))}/></Field>
            <Field label="Source">
              <select className="input" value={iF.source} onChange={e=>setIF(f=>({...f,source:e.target.value}))}>
                {INCOME_SOURCES.map(s=><option key={s.name} value={s.name}>{s.icon} {s.name}</option>)}
              </select>
            </Field>
            <div style={S.grid2}>
              <Field label="Date"><input className="input" type="date" value={iF.date} onChange={e=>setIF(f=>({...f,date:e.target.value}))}/></Field>
              <Field label="Note (optional)"><input className="input" placeholder="Any note" value={iF.note} onChange={e=>setIF(f=>({...f,note:e.target.value}))}/></Field>
            </div>
            <ModalActions onCancel={()=>setShowInc(false)} onSave={addIncome} saveLabel="Add Income"/>
          </div>
        </div>
      </div>)}

      {showGoal && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowGoal(false)}>
        <div className="card" style={{width:"100%",maxWidth:380}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>⭐ New Goal</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={S.grid2}>
              <Field label="Goal Name"><input ref={goalNameRef} className="input" placeholder="e.g. New Laptop" value={gF.name} onChange={e=>setGF(f=>({...f,name:e.target.value}))}/></Field>
              <Field label="Icon"><input className="input" placeholder="🎯" value={gF.icon} onChange={e=>setGF(f=>({...f,icon:e.target.value}))}/></Field>
            </div>
            <Field label="Target (₨)"><input className="input" type="number" placeholder="100000" value={gF.target} onChange={e=>setGF(f=>({...f,target:e.target.value}))}/></Field>
            <Field label="Already Saved (₨)"><input className="input" type="number" placeholder="0" value={gF.saved} onChange={e=>setGF(f=>({...f,saved:e.target.value}))}/></Field>
            <ModalActions onCancel={()=>setShowGoal(false)} onSave={addGoal} saveLabel="Create Goal"/>
          </div>
        </div>
      </div>)}

      {showCat && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowCat(false)}>
        <div className="card" style={{width:"100%",maxWidth:360}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>📁 New Category</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Name"><input ref={catNameRef} className="input" placeholder="e.g. Groceries" value={cF.name} onChange={e=>setCF(f=>({...f,name:e.target.value}))}/></Field>
            <div style={S.grid2}>
              <Field label="Icon"><input className="input" placeholder="🛒" value={cF.icon} onChange={e=>setCF(f=>({...f,icon:e.target.value}))}/></Field>
              <Field label="Color"><input className="input" type="color" value={cF.color} onChange={e=>setCF(f=>({...f,color:e.target.value}))} style={{padding:4,height:40,cursor:"pointer"}}/></Field>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {PRESET_COLORS.map(c=><button key={c} onClick={()=>setCF(f=>({...f,color:c}))} style={{width:24,height:24,borderRadius:6,background:c,border:cF.color===c?"2px solid #fff":"none",cursor:"pointer"}}/>)}
            </div>
            <ModalActions onCancel={()=>setShowCat(false)} onSave={addCat} saveLabel="Add Category"/>
          </div>
        </div>
      </div>)}

      {showEvt && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowEvt(false)}>
        <div className="card" style={{width:"100%",maxWidth:400}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>📅 Add Event</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Title"><input ref={evtTitleRef} className="input" placeholder="e.g. Doctor appointment" value={evF.title} onChange={e=>setEvF(f=>({...f,title:e.target.value}))}/></Field>
            <Field label="Type">
              <select className="input" value={evF.type} onChange={e=>setEvF(f=>({...f,type:e.target.value}))}>
                <option value="reminder">📌 Reminder</option><option value="event">📅 Event</option>
                <option value="personal">👤 Personal</option><option value="bill">💳 Bill related</option>
              </select>
            </Field>
            <div style={S.grid2}>
              <Field label="Date"><input className="input" type="date" value={evF.date} onChange={e=>setEvF(f=>({...f,date:e.target.value}))}/></Field>
              <Field label="Time (optional)"><input className="input" type="time" value={evF.time} onChange={e=>setEvF(f=>({...f,time:e.target.value}))}/></Field>
            </div>
            <Field label="Note (optional)"><input className="input" placeholder="Any notes..." value={evF.note} onChange={e=>setEvF(f=>({...f,note:e.target.value}))}/></Field>
            <ModalActions onCancel={()=>setShowEvt(false)} onSave={addEvent} saveLabel="Add Event"/>
          </div>
        </div>
      </div>)}

      {showBill && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowBill(false)}>
        <div className="card" style={{width:"100%",maxWidth:400}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>💳 Add Bill</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={S.grid2}>
              <Field label="Bill Name"><input ref={billNameRef} className="input" placeholder="e.g. Electricity" value={bF.name} onChange={e=>setBF(f=>({...f,name:e.target.value}))}/></Field>
              <Field label="Icon"><input className="input" placeholder="💡" value={bF.icon} onChange={e=>setBF(f=>({...f,icon:e.target.value}))}/></Field>
            </div>
            <Field label="Amount (₨) — optional"><input className="input" type="number" placeholder="0.00" value={bF.amount} onChange={e=>setBF(f=>({...f,amount:e.target.value}))}/></Field>
            <Field label="Due Day (1–31)"><input className="input" type="number" min="1" max="31" placeholder="e.g. 15" value={bF.dueDay} onChange={e=>setBF(f=>({...f,dueDay:e.target.value}))}/></Field>
            <ModalActions onCancel={()=>setShowBill(false)} onSave={addBill} saveLabel="Add Bill"/>
          </div>
        </div>
      </div>)}

      {showPay && (<div className="modal-bg" onMouseDown={e=>e.target===e.currentTarget&&setShowPay(false)}>
        <div className="card" style={{width:"100%",maxWidth:360}}>
          <div style={{fontWeight:800,fontSize:18,marginBottom:18}}>💰 Payday Settings</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Payday (day of month)"><input ref={paydayDayRef} className="input" type="number" min="1" max="31" placeholder="25" value={payday.day} onChange={e=>setPayday(p=>({...p,day:parseInt(e.target.value)||25}))}/></Field>
            <Field label="Salary Amount (₨)"><input className="input" type="number" placeholder="e.g. 80000" value={payday.amount} onChange={e=>setPayday(p=>({...p,amount:e.target.value}))}/></Field>
            <ModalActions onCancel={()=>setShowPay(false)} onSave={()=>setShowPay(false)} saveLabel="Save"/>
          </div>
        </div>
      </div>)}
    </div>
  );
}
