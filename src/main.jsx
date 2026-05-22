import React, { useState, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";

const C = {
  bg:"#0a0c10",panel:"#0f1318",border:"#1c2333",
  accent:"#00d4aa",accent2:"#3b82f6",accent3:"#f59e0b",
  red:"#ef4444",green:"#22c55e",muted:"#4b5563",
  text:"#e2e8f0",dim:"#94a3b8",purple:"#a855f7",
};

const FINNHUB_KEY = "d87pffpr01qmhakgrm90d87pffpr01qmhakgrm9g";

const TICKER_META = {
  VOO:{name:"Vanguard S&P 500 ETF",yield:1.42},
  QQQ:{name:"Invesco Nasdaq 100 ETF",yield:0.62},
  SPY:{name:"SPDR S&P 500 ETF",yield:1.38},
  SCHD:{name:"Schwab US Dividend Equity",yield:3.6},
  JEPQ:{name:"JPM Nasdaq Equity Premium",yield:11.2},
  JEPI:{name:"JPM Equity Premium Income",yield:8.9},
  GLD:{name:"SPDR Gold Shares",yield:0},
  AAPL:{name:"Apple Inc",yield:0.5},
  MSFT:{name:"Microsoft Corp",yield:0.74},
  NVDA:{name:"NVIDIA Corp",yield:0.03},
  AMZN:{name:"Amazon.com",yield:0},
  META:{name:"Meta Platforms",yield:0.44},
  GOOGL:{name:"Alphabet Inc",yield:0},
  TSLA:{name:"Tesla Inc",yield:0},
  BRK:{name:"Berkshire Hathaway B",yield:0},
  JPM:{name:"JPMorgan Chase",yield:2.1},
  LLY:{name:"Eli Lilly",yield:0.7},
  V:{name:"Visa Inc",yield:0.76},
  UNH:{name:"UnitedHealth Group",yield:1.5},
  XOM:{name:"ExxonMobil",yield:3.4},
  WMT:{name:"Walmart Inc",yield:1.0},
  MA:{name:"Mastercard",yield:0.55},
  JNJ:{name:"Johnson & Johnson",yield:3.1},
  COST:{name:"Costco Wholesale",yield:0.5},
  HD:{name:"Home Depot",yield:2.4},
  PG:{name:"Procter & Gamble",yield:2.3},
  NFLX:{name:"Netflix Inc",yield:0},
  BAC:{name:"Bank of America",yield:2.4},
  AMD:{name:"Advanced Micro Devices",yield:0},
  PLTR:{name:"Palantir Technologies",yield:0},
  CRWD:{name:"CrowdStrike Holdings",yield:0},
  BABA:{name:"Alibaba Group",yield:1.2},
  MU:{name:"Micron Technology",yield:0.4},
  AVGO:{name:"Broadcom Inc",yield:1.3},
  ORCL:{name:"Oracle Corp",yield:1.0},
};
const TICKER_LIST = Object.keys(TICKER_META);

async function fetchPrice(ticker) {
  const res = await fetch(
    `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${FINNHUB_KEY}`
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const d = await res.json();
  if (!d.c || d.c === 0) throw new Error("no price");
  return {
    price: d.c,
    changeP: +((d.c - d.pc) / d.pc * 100).toFixed(2),
    high: d.h,
    low: d.l,
    prevClose: d.pc,
    live: true,
  };
}

const fmt = n => n>=1e6?`$${(n/1e6).toFixed(2)}M`:n>=1000?`$${(n/1000).toFixed(1)}k`:`$${Math.round(n)}`;
const fmtFull = n => `$${Math.round(n).toLocaleString()}`;

function useNow() {
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const i=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(i);},[]);
  return now;
}

function useMarketData() {
  const [prices,setPrices]=useState({});
  const [status,setStatus]=useState("loading");
  const [lastUpdate,setLastUpdate]=useState(null);
  const [progress,setProgress]=useState({loaded:0,total:TICKER_LIST.length});

  const refresh = useCallback(async()=>{
    setStatus("loading");
    setProgress({loaded:0,total:TICKER_LIST.length});
    let ok=0;
    for(let i=0;i<TICKER_LIST.length;i++){
      const t=TICKER_LIST[i];
      try{
        const live=await fetchPrice(t);
        setPrices(prev=>({...prev,[t]:{...prev[t],...live}}));
        ok++;
      }catch{}
      setProgress({loaded:i+1,total:TICKER_LIST.length});
      await new Promise(r=>setTimeout(r,220));
    }
    setStatus(ok>0?"live":"error");
    setLastUpdate(new Date());
  },[]);

  useEffect(()=>{refresh();},[]);
  useEffect(()=>{const i=setInterval(refresh,5*60*1000);return()=>clearInterval(i);},[refresh]);
  return{prices,status,lastUpdate,progress,refresh};
}

function Tag({children,color=C.accent}){
  return <span style={{padding:"2px 8px",borderRadius:4,fontSize:11,fontWeight:700,background:`${color}22`,color,border:`1px solid ${color}44`,whiteSpace:"nowrap"}}>{children}</span>;
}
function Panel({title,children,accent,style={}}){
  return(
    <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:"18px 20px",...style,borderTop:accent?`2px solid ${accent}`:`1px solid ${C.border}`}}>
      {title&&<div style={{marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
        <h3 style={{color:C.text,fontSize:12,fontWeight:700,letterSpacing:"0.06em",textTransform:"uppercase",margin:0}}>{title}</h3>
        {accent&&<div style={{flex:1,height:1,background:`linear-gradient(90deg,${accent}44,transparent)`}}/>}
      </div>}
      {children}
    </div>
  );
}
function NumInput({label,value,onChange,placeholder="0"}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      {label&&<label style={{color:C.dim,fontSize:10,fontWeight:600,textTransform:"uppercase"}}>{label}</label>}
      <div style={{display:"flex",alignItems:"center",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden"}}>
        <span style={{padding:"0 10px",color:C.dim,fontSize:13}}>$</span>
        <input type="number" value={value||""} placeholder={placeholder} onChange={e=>onChange(parseFloat(e.target.value)||0)}
          style={{flex:1,padding:"9px 8px",background:"transparent",border:"none",outline:"none",color:C.text,fontSize:13}}/>
      </div>
    </div>
  );
}
function generateSignals(positions,cash,prices){
  const signals=[];
  const total=positions.reduce((s,p)=>s+p.value,0)+cash;
  positions.forEach(pos=>{
    const live=prices[pos.ticker];if(!live)return;
    const meta=TICKER_META[pos.ticker]||{};
    const drawdown=live.high>0?((live.price-live.high)/live.high*100).toFixed(1):0;
    const rsi=Math.min(80,Math.max(20,Math.round(50+live.changeP*3)));
    if(rsi<35) signals.push({ticker:pos.ticker,type:"oportunidad",priority:"alta",msg:`${pos.ticker} en $${live.price?.toFixed(2)} — RSI ${rsi}, posible sobreventa. Cambio hoy: ${live.changeP}%`});
    if(live.changeP<-5) signals.push({ticker:pos.ticker,type:"corrección",priority:"alta",msg:`${pos.ticker} cayó ${live.changeP}% hoy. Zona de acumulación potencial a $${live.price?.toFixed(2)}.`});
    if((meta.yield||0)>5) signals.push({ticker:pos.ticker,type:"income",priority:"baja",msg:`${pos.ticker} genera ${meta.yield}% yield ≈ $${Math.round(pos.value*(meta.yield||0)/100/12)}/mes.`});
  });
  if(total>0&&cash/total>0.30) signals.push({ticker:"CASH",type:"señal",priority:"media",msg:`${((cash/total)*100).toFixed(0)}% en cash. Considera desplegar en correcciones.`});
  if(total>0&&cash/total<0.08) signals.push({ticker:"CASH",type:"riesgo",priority:"alta",msg:`Cash muy bajo (${((cash/total)*100).toFixed(0)}%). Sin capital para caídas.`});
  return[...new Map(signals.map(s=>[s.ticker+s.type,s])).values()].slice(0,10);
}

function projectPortfolio(positions,cash,years,monthlyAdd,returnRate,incomeReinvested){
  let total=positions.reduce((s,p)=>s+p.value,0)+cash;
  const by=total>0?positions.reduce((s,p)=>{const m=TICKER_META[p.ticker];return s+(m?p.value*(m.yield||0)/100:0);},0)/total:0.04;
  return Array.from({length:years},(_,i)=>{
    const add=monthlyAdd*12,inc=total*by;
    total=total+total*(returnRate/100)+add+(incomeReinvested?inc:0);
    return{year:new Date().getFullYear()+i+1,value:Math.round(total),monthlyIncome:Math.round(total*by/12),annualIncome:Math.round(total*by),totalAdded:Math.round(add*(i+1))};
  });
}

function StatusBar({status,lastUpdate,refresh,now,progress}){
  const cfg={
    loading:{color:C.accent2,label:`Cargando precios reales... ${progress.loaded}/${progress.total}`,icon:"⏳"},
    live:{color:C.green,label:"Precios en vivo — Finnhub",icon:"🟢"},
    error:{color:C.red,label:"Error de conexión",icon:"⚠️"},
  }[status]||{};
  const fmtT=d=>d?d.toLocaleTimeString("es",{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"—";
  const fmtD=d=>d.toLocaleDateString("es",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
  return(
    <div style={{background:`${cfg.color}11`,border:`1px solid ${cfg.color}33`,borderRadius:10,padding:"12px 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:cfg.color,boxShadow:`0 0 8px ${cfg.color}`,animation:"pulse 2s infinite"}}/>
          <div>
            <div style={{color:C.text,fontWeight:800,fontSize:18}}>{fmtT(now)}</div>
            <div style={{color:C.dim,fontSize:11}}>{fmtD(now)}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:10,alignItems:"center"}}>
          <div style={{textAlign:"right"}}>
            <div style={{color:cfg.color,fontSize:12,fontWeight:700}}>{cfg.icon} {cfg.label}</div>
            {lastUpdate&&<div style={{color:C.muted,fontSize:10}}>Actualizado: {fmtT(lastUpdate)}</div>}
          </div>
          <button onClick={refresh} disabled={status==="loading"} style={{padding:"8px 14px",background:`${C.accent2}22`,border:`1px solid ${C.accent2}`,borderRadius:8,color:status==="loading"?C.muted:C.accent2,cursor:status==="loading"?"not-allowed":"pointer",fontWeight:700,fontSize:13}}>
            {status==="loading"?"⏳":"🔄"}
          </button>
        </div>
      </div>
      {status==="loading"&&(
        <div style={{marginTop:10}}>
          <div style={{background:C.bg,borderRadius:4,overflow:"hidden",height:4}}>
            <div style={{height:"100%",width:`${progress.total>0?(progress.loaded/progress.total*100):0}%`,background:`linear-gradient(90deg,${C.accent},${C.accent2})`,borderRadius:4,transition:"width 0.3s"}}/>
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard({positions,cash,prices,status,lastUpdate,refresh,now,progress}){
  const total=positions.reduce((s,p)=>s+p.value,0)+cash;
  const invested=positions.reduce((s,p)=>s+p.value,0);
  const monthlyInc=positions.reduce((s,p)=>{const m=TICKER_META[p.ticker];return s+((m?.yield||0)>0?p.value*m.yield/100/12:0);},0);
  const signals=generateSignals(positions,cash,prices);
  const liveCount=Object.values(prices).filter(p=>p?.live).length;
  const watch=["AAPL","MSFT","NVDA","AMZN","META","GOOGL","TSLA","JPM","VOO","QQQ","BABA","MU","AVGO","ORCL"];
  return(
    <div style={{display:"grid",gap:16}}>
      <StatusBar status={status} lastUpdate={lastUpdate} refresh={refresh} now={now} progress={progress}/>
      {liveCount>0&&<div style={{background:`${C.green}11`,border:`1px solid ${C.green}33`,borderRadius:8,padding:"8px 14px",color:C.green,fontSize:12,fontWeight:700}}>● {liveCount} precios en vivo via Finnhub</div>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        {[
          {l:"Total",v:total>0?fmtFull(total):"—",sub:total>0?`${fmtFull(invested)} invertido`:"Agrega posiciones",c:C.accent},
          {l:"Cash",v:fmtFull(cash),sub:total>0?`${((cash/(total||1))*100).toFixed(1)}% del total`:"",c:C.accent3},
          {l:"Income/Mes",v:`$${monthlyInc.toFixed(0)}`,sub:`$${(monthlyInc*12).toFixed(0)}/año`,c:C.green},
          {l:"Señales",v:signals.length,sub:`${signals.filter(s=>s.priority==="alta").length} alta prioridad`,c:C.red},
        ].map(k=>(
          <div key={k.l} style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",borderTop:`2px solid ${k.c}`}}>
            <div style={{color:C.dim,fontSize:10,textTransform:"uppercase"}}>{k.l}</div>
            <div style={{color:k.c,fontSize:22,fontWeight:800,margin:"4px 0 2px"}}>{k.v}</div>
            <div style={{color:C.dim,fontSize:10}}>{k.sub}</div>
          </div>
        ))}
      </div>
      <Panel title="📡 Mercado Live" accent={C.accent2}>
        {watch.map(t=>{
          const live=prices[t];const meta=TICKER_META[t];
          if(!live?.price) return<div key={t} style={{color:C.muted,fontSize:11,padding:"4px 0"}}>{t} cargando...</div>;
          return(
            <div key={t} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontWeight:800,color:C.text,width:52,fontSize:13}}>{t}</span>
              <span style={{color:C.text,fontSize:13,fontWeight:700,width:70}}>${live.price.toFixed(2)}</span>
              <span style={{color:live.changeP<0?C.red:C.green,fontSize:12,fontWeight:700,width:56,textAlign:"right"}}>{live.changeP>0?"+":""}{live.changeP}%</span>
              {live.live&&<span style={{color:C.green,fontSize:9}}>●LIVE</span>}
            </div>
          );
        })}
      </Panel>
      {signals.length>0&&(
        <Panel title="⚡ Señales" accent={C.green}>
          {signals.slice(0,5).map((s,i)=>{
            const cols={oportunidad:C.green,corrección:C.red,señal:C.accent3,income:C.accent,riesgo:C.red};
            const col=cols[s.type]||C.accent;
            return<div key={i} style={{padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
              <div style={{display:"flex",gap:6,marginBottom:4,flexWrap:"wrap"}}><Tag color={col}>{s.ticker}</Tag><Tag color={col}>{s.type}</Tag>{s.priority==="alta"&&<Tag color={C.red}>⚡</Tag>}</div>
              <p style={{color:C.dim,fontSize:12,margin:0,lineHeight:1.5}}>{s.msg}</p>
            </div>;
          })}
        </Panel>
      )}
    </div>
  );
}

function Portfolio({positions,setPositions,cash,setCash,prices}){
  const [ticker,setTicker]=useState("");
  const [value,setValue]=useState(0);
  const [avgCost,setAvgCost]=useState(0);
  const [error,setError]=useState("");
  const total=positions.reduce((s,p)=>s+p.value,0)+cash;
  const add=()=>{
    const t=ticker.toUpperCase().trim();
    if(!t){setError("Ingresa ticker.");return;}
    if(value<=0){setError("Valor > 0.");return;}
    if(positions.find(p=>p.ticker===t)){setError(`${t} ya existe.`);return;}
    setPositions(prev=>[...prev,{ticker:t,value,avgCost:avgCost||(prices[t]?.price||0)}]);
    setTicker("");setValue(0);setAvgCost(0);setError("");
  };
  return(
    <div style={{display:"grid",gap:16}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
        {[{l:"Total",v:fmtFull(total),c:C.accent},{l:"Invertido",v:fmtFull(total-cash),c:C.accent2},{l:"Cash",v:fmtFull(cash),c:C.accent3}].map(k=>(
          <div key={k.l} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",borderLeft:`3px solid ${k.c}`}}>
            <div style={{color:C.dim,fontSize:10,textTransform:"uppercase"}}>{k.l}</div>
            <div style={{color:k.c,fontSize:18,fontWeight:800,marginTop:4}}>{k.v}</div>
          </div>
        ))}
      </div>
      <Panel title="💵 Cash" accent={C.accent3}><div style={{maxWidth:320}}><NumInput label="Cash disponible" value={cash} onChange={setCash} placeholder="5000"/></div></Panel>
      <Panel title="📋 Posiciones" accent={C.accent}>
        {positions.map(p=>{
          const live=prices[p.ticker];const meta=TICKER_META[p.ticker];
          const pnl=live&&p.avgCost>0?((live.price-p.avgCost)/p.avgCost*100):null;
          const pct=total>0?(p.value/total*100).toFixed(1):0;
          const inc=(meta?.yield||0)>0?p.value*meta.yield/100/12:0;
          return(
            <div key={p.ticker} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px",marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <div>
                  <span style={{fontWeight:800,color:C.text,fontSize:15}}>{p.ticker}</span>
                  {live?.live&&<span style={{color:C.green,fontSize:9,marginLeft:6}}>●LIVE</span>}
                  {meta&&<div style={{color:C.dim,fontSize:10}}>{meta.name}</div>}
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  {pnl!==null&&<span style={{color:pnl>=0?C.green:C.red,fontWeight:700}}>{pnl>=0?"+":""}{pnl.toFixed(1)}%</span>}
                  <button onClick={()=>setPositions(prev=>prev.filter(x=>x.ticker!==p.ticker))} style={{background:`${C.red}22`,border:`1px solid ${C.red}44`,borderRadius:6,color:C.red,cursor:"pointer",fontWeight:800,fontSize:14,padding:"2px 8px"}}>×</button>
                </div>
              </div>
              {live?.price&&<div style={{color:live.changeP<0?C.red:C.green,fontSize:12,marginBottom:8}}>${live.price.toFixed(2)} · {live.changeP>0?"+":""}{live.changeP}%{inc>0?` · ~$${inc.toFixed(0)}/mes`:""}</div>}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <NumInput label="Valor ($)" value={p.value} onChange={v=>setPositions(prev=>prev.map(x=>x.ticker===p.ticker?{...x,value:v}:x))}/>
                <NumInput label="Avg Cost ($)" value={p.avgCost} onChange={v=>setPositions(prev=>prev.map(x=>x.ticker===p.ticker?{...x,avgCost:v}:x))} placeholder={live?.price?.toFixed(2)||"0"}/>
              </div>
              <div style={{color:C.muted,fontSize:10,marginTop:6}}>{pct}% del portafolio</div>
            </div>
          );
        })}
        <div style={{borderTop:positions.length>0?`1px solid ${C.border}`:"none",paddingTop:positions.length>0?16:0}}>
          <div style={{color:C.dim,fontSize:11,fontWeight:700,marginBottom:10,textTransform:"uppercase"}}>＋ Agregar</div>
          <input value={ticker} placeholder="Ticker (VOO, NVDA...)" onChange={e=>setTicker(e.target.value.toUpperCase())} onKeyDown={e=>e.key==="Enter"&&add()}
            style={{width:"100%",padding:"9px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,outline:"none",color:C.text,fontSize:13,marginBottom:8}}/>
          {ticker&&prices[ticker]?.live&&<div style={{color:C.green,fontSize:11,marginBottom:8}}>✓ ${prices[ticker].price?.toFixed(2)} · {prices[ticker].changeP>0?"+":""}{prices[ticker].changeP}% · LIVE</div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
            <NumInput label="Valor total ($)" value={value} onChange={setValue} placeholder="10000"/>
            <NumInput label="Precio promedio ($)" value={avgCost} onChange={setAvgCost} placeholder="0"/>
          </div>
          <button onClick={add} style={{width:"100%",padding:"11px",background:`${C.accent}22`,border:`1px solid ${C.accent}`,borderRadius:8,color:C.accent,cursor:"pointer",fontWeight:800,fontSize:14}}>+ Agregar posición</button>
          {error&&<div style={{color:C.red,fontSize:12,marginTop:8}}>⚠ {error}</div>}
          <div style={{marginTop:14}}>
            <div style={{color:C.muted,fontSize:10,marginBottom:6}}>Tickers disponibles:</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {TICKER_LIST.map(t=>(
                <button key={t} onClick={()=>setTicker(t)} style={{padding:"3px 8px",borderRadius:4,border:`1px solid ${C.border}`,background:"transparent",color:C.dim,cursor:"pointer",fontSize:10}}>{t}</button>
              ))}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
function Signals({positions,cash,prices}){
  const signals=generateSignals(positions,cash,prices);
  const tColors={oportunidad:C.green,corrección:C.red,señal:C.accent3,income:C.accent,riesgo:C.red};
  const tIcons={oportunidad:"🎯",corrección:"⚠️",señal:"📡",income:"💵",riesgo:"🔴"};
  return(
    <div style={{display:"grid",gap:16}}>
      <Panel title="⚡ Señales Tu Portafolio" accent={C.green}>
        {signals.length===0
          ?<div style={{color:C.dim,fontSize:13,textAlign:"center",padding:"28px 0"}}>Agrega posiciones para ver señales.</div>
          :<div style={{display:"grid",gap:10}}>{signals.map((s,i)=>{
            const col=tColors[s.type]||C.accent;
            return<div key={i} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",borderLeft:`4px solid ${col}`,display:"flex",gap:10}}>
              <span style={{fontSize:18}}>{tIcons[s.type]||"📊"}</span>
              <div>
                <div style={{display:"flex",gap:6,marginBottom:5,flexWrap:"wrap"}}><Tag color={col}>{s.ticker}</Tag><Tag color={col}>{s.type.toUpperCase()}</Tag>{s.priority==="alta"&&<Tag color={C.red}>⚡ ALTA</Tag>}{prices[s.ticker]?.live&&s.ticker!=="CASH"&&<Tag color={C.green}>LIVE</Tag>}</div>
                <p style={{color:C.text,fontSize:12,margin:0,lineHeight:1.6}}>{s.msg}</p>
              </div>
            </div>;
          })}</div>
        }
      </Panel>
      <Panel title="📡 Watchlist Completa" accent={C.accent2}>
        <div style={{display:"grid",gap:8}}>
          {TICKER_LIST.map(t=>{
            const live=prices[t];const meta=TICKER_META[t];
            if(!live?.price) return<div key={t} style={{color:C.muted,fontSize:11,padding:4}}>{t} cargando...</div>;
            const rsi=Math.min(80,Math.max(20,Math.round(50+live.changeP*3)));
            const sig=rsi<35?"ACUMULAR":rsi<45?"REVISAR":rsi>65?"ESPERAR":"NEUTRAL";
            const col=rsi<35?C.green:rsi<45?C.accent3:rsi>65?C.red:C.muted;
            return(
              <div key={t} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:9,padding:"10px 12px",borderLeft:`3px solid ${col}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <div>
                    <span style={{fontWeight:800,color:C.text,fontSize:13}}>{t}</span>
                    {live.live&&<span style={{color:C.green,fontSize:9,marginLeft:4}}>●LIVE</span>}
                    <div style={{color:C.dim,fontSize:10}}>{meta?.name}</div>
                  </div>
                  <span style={{padding:"3px 8px",borderRadius:4,background:`${col}22`,color:col,fontSize:11,fontWeight:800}}>{sig}</span>
                </div>
                <div style={{display:"flex",gap:12,fontSize:12,flexWrap:"wrap"}}>
                  <span style={{fontWeight:800,color:C.text}}>${live.price.toFixed(2)}</span>
                  <span style={{color:live.changeP<0?C.red:C.green,fontWeight:700}}>{live.changeP>0?"+":""}{live.changeP}%</span>
                  <span style={{color:C.muted}}>H:${live.high?.toFixed(2)} L:${live.low?.toFixed(2)}</span>
                  {(meta?.yield||0)>0&&<Tag color={C.accent}>{meta.yield}%</Tag>}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

function Projection({positions,cash}){
  const [years,setYears]=useState(10);
  const [monthly,setMonthly]=useState(500);
  const [rate,setRate]=useState(15);
  const [reinvest,setReinvest]=useState(true);
  const total=positions.reduce((s,p)=>s+p.value,0)+cash;
  const monthlyInc=positions.reduce((s,p)=>{const m=TICKER_META[p.ticker];return s+((m?.yield||0)>0?p.value*m.yield/100/12:0);},0);
  const proj=projectPortfolio(positions,cash,years,monthly,rate,reinvest);
  const last=proj[proj.length-1];
  const maxV=last?.value||1;
  const COLS=[C.accent,C.accent2,C.accent3,C.green,C.purple,"#f43f5e","#06b6d4","#84cc16","#f97316","#8b5cf6"];
  return(
    <div style={{display:"grid",gap:16}}>
      <Panel title="⚙️ Parámetros" accent={C.accent}>
        <div style={{display:"grid",gap:12}}>
          <div>
            <label style={{color:C.dim,fontSize:10,display:"block",marginBottom:6,textTransform:"uppercase",fontWeight:700}}>Horizonte</label>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{[5,10,15,20,30].map(y=><button key={y} onClick={()=>setYears(y)} style={{padding:"7px 12px",borderRadius:6,border:`1px solid ${years===y?C.accent:C.border}`,background:years===y?`${C.accent}22`:"transparent",color:years===y?C.accent:C.dim,cursor:"pointer",fontSize:13,fontWeight:700}}>{y}a</button>)}</div>
          </div>
          <NumInput label="Aporte mensual" value={monthly} onChange={setMonthly} placeholder="500"/>
          <div>
            <label style={{color:C.dim,fontSize:10,display:"block",marginBottom:6,textTransform:"uppercase",fontWeight:700}}>Retorno anual</label>
            <div style={{display:"flex",gap:6}}>{[8,12,15,20].map(r=><button key={r} onClick={()=>setRate(r)} style={{padding:"7px 12px",borderRadius:6,border:`1px solid ${rate===r?C.accent2:C.border}`,background:rate===r?`${C.accent2}22`:"transparent",color:rate===r?C.accent2:C.dim,cursor:"pointer",fontSize:13,fontWeight:700}}>{r}%</button>)}</div>
          </div>
          <button onClick={()=>setReinvest(v=>!v)} style={{padding:"10px",borderRadius:8,border:`1px solid ${reinvest?C.green:C.border}`,background:reinvest?`${C.green}22`:"transparent",color:reinvest?C.green:C.dim,cursor:"pointer",fontWeight:700,fontSize:13}}>
            {reinvest?"✓ Dividendos reinvertidos":"Dividendos NO reinvertidos"}
          </button>
        </div>
      </Panel>
      {total>0?(
        <>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[{l:"Capital Hoy",v:fmtFull(total),c:C.accent},{l:"Income/Mes",v:`$${monthlyInc.toFixed(0)}`,c:C.green},{l:`En ${years}a`,v:last?fmt(last.value):"—",c:C.accent3},{l:"Income Final",v:last?`$${last.monthlyIncome.toLocaleString()}/mes`:"—",c:C.purple}].map(k=>(
              <div key={k.l} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px",borderLeft:`3px solid ${k.c}`}}>
                <div style={{color:C.dim,fontSize:10,textTransform:"uppercase"}}>{k.l}</div>
                <div style={{color:k.c,fontSize:18,fontWeight:800,marginTop:4}}>{k.v}</div>
              </div>
            ))}
          </div>
          <Panel title={`📊 Proyección ${years} Años`} accent={C.accent3}>
            <div style={{display:"flex",alignItems:"flex-end",gap:3,height:120,marginBottom:10}}>
              {proj.map((row,i)=>{const h=Math.max(6,(row.value/maxV)*100);const col=COLS[i%COLS.length];return(
                <div key={row.year} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                  <div style={{color:C.dim,fontSize:6,whiteSpace:"nowrap"}}>{fmt(row.value)}</div>
                  <div style={{width:"100%",height:h,background:col,borderRadius:"2px 2px 0 0"}}/>
                  <div style={{color:C.dim,fontSize:6}}>{row.year}</div>
                </div>
              );})}
            </div>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
              <thead><tr>{["Año","Valor","×","$/mes"].map(h=><th key={h} style={{color:C.muted,fontSize:10,textAlign:"left",padding:"5px 8px",borderBottom:`1px solid ${C.border}`,textTransform:"uppercase"}}>{h}</th>)}</tr></thead>
              <tbody>{proj.map((row,i)=>(
                <tr key={row.year} style={{background:i%2===0?"transparent":`${C.border}33`}}>
                  <td style={{padding:"7px 8px",color:COLS[i%COLS.length],fontWeight:800}}>{row.year}</td>
                  <td style={{padding:"7px 8px",color:C.text,fontWeight:700}}>{fmtFull(row.value)}</td>
                  <td style={{padding:"7px 8px",color:C.accent3}}>{(row.value/total).toFixed(1)}×</td>
                  <td style={{padding:"7px 8px",color:C.accent}}>${row.monthlyIncome.toLocaleString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </Panel>
          <Panel title="🏆 Hitos Income/Mes" accent={C.green}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
              {[250,500,1000,2000,5000,10000].map(m=>{
                const already=monthlyInc>=m;const hit=proj.find(r=>r.monthlyIncome>=m);
                return<div key={m} style={{background:C.bg,border:`1px solid ${already||hit?C.green:C.border}`,borderRadius:10,padding:12,textAlign:"center",opacity:already||hit?1:0.4}}>
                  <div style={{fontSize:18,marginBottom:4}}>{already?"✅":hit?"🎯":"⏳"}</div>
                  <div style={{color:C.green,fontWeight:800,fontSize:13}}>${m}/mes</div>
                  <div style={{color:C.dim,fontSize:10,marginTop:4}}>{already?"¡Ya lo tienes!":hit?`En ${hit.year}`:"-"}</div>
                </div>;
              })}
            </div>
          </Panel>
        </>
      ):<Panel accent={C.muted}><div style={{color:C.dim,textAlign:"center",padding:"28px 0",fontSize:13}}>👈 Agrega posiciones para ver proyección.</div></Panel>}
    </div>
  );
}

function App(){
  const [tab,setTab]=useState("Dashboard");
  const [positions,setPositions]=useState([]);
  const [cash,setCash]=useState(0);
  const now=useNow();
  const {prices,status,lastUpdate,progress,refresh}=useMarketData();

  useEffect(()=>{try{const s=localStorage.getItem("apex_v1");if(s){const d=JSON.parse(s);setPositions(d.p||[]);setCash(d.c||0);}}catch{};},[]);
  useEffect(()=>{try{localStorage.setItem("apex_v1",JSON.stringify({p:positions,c:cash}));}catch{};},[positions,cash]);

  const TABS=["Dashboard","Portafolio","Señales","Proyección"];
  const VIEWS={
    "Dashboard":<Dashboard positions={positions} cash={cash} prices={prices} status={status} lastUpdate={lastUpdate} refresh={refresh} now={now} progress={progress}/>,
    "Portafolio":<Portfolio positions={positions} setPositions={setPositions} cash={cash} setCash={setCash} prices={prices}/>,
    "Señales":<Signals positions={positions} cash={cash} prices={prices}/>,
    "Proyección":<Projection positions={positions} cash={cash}/>,
  };

  return(
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"system-ui,sans-serif"}}>
      <style>{`*{box-sizing:border-box;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:#0a0c10;}::-webkit-scrollbar-thumb{background:#1c2333;border-radius:2px;}button,input{font-family:inherit;}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}input[type=number]::-webkit-inner-spin-button{opacity:0.3;}`}</style>
      <div style={{borderBottom:`1px solid ${C.border}`,padding:"0 16px",background:C.bg,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10,height:50}}>
          <span style={{fontWeight:800,fontSize:14}}>⚡<span style={{color:C.accent}}>APEX</span><span style={{color:C.text}}>TRADER</span></span>
          <div style={{display:"flex",gap:1,overflowX:"auto",flex:1}}>
            {TABS.map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:"5px 10px",borderRadius:6,border:"none",cursor:"pointer",fontSize:11,fontWeight:700,background:tab===t?`${C.accent}22`:"transparent",color:tab===t?C.accent:C.dim,borderBottom:`2px solid ${tab===t?C.accent:"transparent"}`,whiteSpace:"nowrap"}}>{t}</button>
            ))}
          </div>
        </div>
      </div>
      <div style={{maxWidth:900,margin:"0 auto",padding:"16px"}}>{VIEWS[tab]}</div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App/>);
