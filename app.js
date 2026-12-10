const REFRESH_MS = 60000;
const GOLD_BULLETIN = "https://raw.githubusercontent.com/syp-rates-live/syp-rates/main/gold-bulletin.json";
const GOLD_SOURCE = "https://pma.gov.sy/prices";
const FX_API = "https://open.er-api.com/v6/latest/USD";
const CUR={
SYP:["sy","الليرة السورية","Syrian Pound"],
USD:["us","الدولار الأمريكي","US Dollar"],EUR:["eu","اليورو","Euro"],SAR:["sa","الريال السعودي","Saudi Riyal"],AED:["ae","الدرهم الإماراتي","UAE Dirham"],EGP:["eg","الجنيه المصري","Egyptian Pound"],TRY:["tr","الليرة التركية","Turkish Lira"],
GBP:["gb","الجنيه الإسترليني","British Pound"],JOD:["jo","الدينار الأردني","Jordanian Dinar"],LBP:["lb","الليرة اللبنانية","Lebanese Pound"],KWD:["kw","الدينار الكويتي","Kuwaiti Dinar"],QAR:["qa","الريال القطري","Qatari Riyal"],IQD:["iq","الدينار العراقي","Iraqi Dinar"],BHD:["bh","الدينار البحريني","Bahraini Dinar"],OMR:["om","الريال العماني","Omani Rial"],LYD:["ly","الدينار الليبي","Libyan Dinar"],CHF:["ch","الفرنك السويسري","Swiss Franc"],SEK:["se","الكرونة السويدية","Swedish Krona"],NOK:["no","الكرونة النرويجية","Norwegian Krone"],DKK:["dk","الكرونة الدنماركية","Danish Krone"],CAD:["ca","الدولار الكندي","Canadian Dollar"],AUD:["au","الدولار الأسترالي","Australian Dollar"],NZD:["nz","الدولار النيوزيلندي","New Zealand Dollar"],RUB:["ru","الروبل الروسي","Russian Ruble"],CNY:["cn","اليوان الصيني","Chinese Yuan"],JPY:["jp","الين الياباني","Japanese Yen"],SGD:["sg","الدولار السنغافوري","Singapore Dollar"],MYR:["my","الرينغيت الماليزي","Malaysian Ringgit"],DZD:["dz","الدينار الجزائري","Algerian Dinar"],MAD:["ma","الدرهم المغربي","Moroccan Dirham"],TND:["tn","الدينار التونسي","Tunisian Dinar"],BRL:["br","الريال البرازيلي","Brazilian Real"],ZAR:["za","الراند الجنوب أفريقي","South African Rand"]};
const MAIN=["USD","EUR","SAR","AED","EGP","TRY"];
const LOCAL=new Set(["us","eu","sa","tr","ae","sy","eg"]);
const flagSrc=c=>{const f=CUR[c]&&CUR[c][0]; if(!f) return ""; return LOCAL.has(f)?`flag-${f}.svg`:`https://flagcdn.com/w80/${f}.png`;};
let showAll=location.hash==="#all";
const CURS_OLD = [
  {c:"EUR",ar:"اليورو",en:"Euro"},{c:"SAR",ar:"الريال السعودي",en:"Saudi Riyal"},
  {c:"TRY",ar:"الليرة التركية",en:"Turkish Lira"},{c:"AED",ar:"الدرهم الإماراتي",en:"UAE Dirham"}
];
const FLAG={USD:"us",EUR:"eu",SAR:"sa",TRY:"tr",AED:"ae",SYP:"sy"};
const KARATS = [24,21,18];
const SPREAD = 0.01;
const T = {
 ar:{live:"مباشر - يتحدث تلقائياً كل دقيقة",ago:"آخر تحديث",more:"عرض كل العملات",less:"عرض أقل",usd:"الدولار الأمريكي",conv:"محوّل العملات",tabcur:"محوّل عملات",tabgold:"محوّل ذهب",gram:"الوزن بالغرام",rateused:"السعر المستخدم",buy:"شراء",sell:"مبيع",cur:"العملات",currency:"العملة",chg:"التغير",gold:"الذهب",h24:"تغير 24 ساعة",goldHero:"غرام عيار 21 • مبيع (ليرة جديدة)", goldChange:"التغيّر عن النشرة السابقة", goldNo:"نشرة الذهب غير متاحة", goldOld:"آخر نشرة متاحة", goldInfo:"سعر الغرام الرسمي، قبل أجور الصياغة.", goldSource:"الهيئة العامة لإدارة المعادن الثمينة",karat:"العيار",usdg:"$/غ",
     note:"الأسعار إرشادية وقد تختلف بين المحافظات والصرافين. لا يعتبر هذا الموقع عرضاً للبيع أو الشراء.",upd:"آخر تحديث",stale:"تعذر التحديث، يعرض آخر بيانات"},
 en:{live:"Live - auto-updates every minute",ago:"Last updated",more:"View all currencies",less:"Show less",usd:"US Dollar",conv:"Converter",tabcur:"Currency converter",tabgold:"Gold converter",gram:"Weight in grams",rateused:"Rate used",buy:"Buy",sell:"Sell",cur:"Currencies",currency:"Currency",chg:"Change",gold:"Gold",h24:"24h change",goldHero:"21K gram • Sell (new SYP)", goldChange:"Change vs previous bulletin", goldNo:"Gold bulletin unavailable", goldOld:"Last available bulletin", goldInfo:"Official gram prices before crafting fees.", goldSource:"Precious Metals Authority of Syria",karat:"Karat",usdg:"$/g",
     note:"Prices are indicative and may differ between cities and exchangers. Not an offer to buy or sell.",upd:"Updated",stale:"Update failed, showing last data"}
};
let lang = localStorage.getItem("lang") || "ar", last = null;
const $ = id => document.getElementById(id);
const f = (n,d=2) => n==null||isNaN(n) ? "--" : Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const pct = (a,b) => (a&&b) ? (a-b)/b*100 : null;
function chg(el,v){ if(v==null){el.textContent="--";el.className="chg";return;}
  el.textContent=(v>0?"▲ +":v<0?"▼ ":"")+v.toFixed(2)+"%"; el.className="chg "+(v>0?"up":v<0?"dn":""); }
async function j(u){ const r = await fetch(u,{cache:"no-store"}); if(!r.ok) throw new Error(u); return r.json(); }
const SYPNOW="https://sypnow.com/api/v1/";
let chgCache={t:0,v:{}};
async function marketRates(){
  const j1=await j(SYPNOW+"rates/latest?type=market&city=damascus");
  if(!j1.success) throw new Error("sypnow");
  const mk={}; let ts=null;
  j1.data.forEach(x=>{ if(x.quote==="SYP"){ mk[x.base]={buy:x.buy,sell:x.sell}; ts=ts&&ts>x.timestamp?ts:x.timestamp; } });
  if(!mk.USD) throw new Error("no usd");
  return {mk,ts,src:"SYPNow"};
}
async function marketFallback(){
  const b=await j("https://banksyria.com/api/rates");
  const q=b.quotes.filter(x=>x.market==="street"&&x.buy&&x.sell).sort((x,y)=>y.observedAt.localeCompare(x.observedAt))[0];
  if(!q) throw new Error("no street");
  return {mk:{USD:{buy:q.buy,sell:q.sell}},ts:q.observedAt,src:"Bank Syria"};
}
async function changes(){
  if(Date.now()-chgCache.t<600000 && (!showAll||chgCache.all)) return chgCache.v;
  const out={};
  const codes=showAll?Object.keys(CUR):MAIN; await Promise.all(codes.map(async c=>{
    try{ const s=await j(SYPNOW+`rates/series?pair=${c}_SYP&type=market&range=1d`); out[c]=s.data.stats.changePct; }catch(e){}
  }));
  if(Object.keys(out).length){chgCache={t:Date.now(),v:out,all:showAll};}
  return out;
}
async function load(){
  const [m,fx,ch,gb] = await Promise.allSettled([marketRates().catch(()=>marketFallback()),j(FX_API),changes(),j(GOLD_BULLETIN).catch(()=>j("gold-bulletin.json"))]);
  let r;
  if(m.status==="fulfilled"){
    const x=m.value; r={usd:{buy:x.mk.USD.buy,sell:x.mk.USD.sell}, mk:x.mk, chg:(ch.value||{}), updated:x.ts, src:x.src};
  } else {
    const rr=await j("rates.json?t="+Date.now()); r=Object.assign({},rr,{chg:{}});
  }
  const raw=gb.value;
  const valid=q=>q&&Number.isFinite(q.buy)&&q.buy>0&&Number.isFinite(q.sell)&&q.sell>=q.buy&&Number.isFinite(Date.parse(q.updated));
  const bulletin=raw?.source===GOLD_SOURCE&&KARATS.every(k=>valid(raw.syp?.[k])&&valid(raw.usd?.[k]))?raw:last?.bulletin;
  last = {r, bulletin, fx: fx.value?.rates, ts:new Date(r.updated)};
  render(); $("dot").className="dot";
}
var render=function(){
  if(!last) return; const {r,fx}=last, u=r.usd, t=T[lang];
  $("usd-sell").textContent=f(u.sell); $("usd-sell2").textContent=f(u.sell); $("usd-buy").textContent=f(u.buy);
  $("sample").hidden=!r._sample; $("src").hidden=!r.src; if(r.src) $("src").innerHTML=(lang==="ar"?"المصدر: ":"Source: ")+"<a href=\"https://sypnow.com\" target=\"_blank\" rel=\"noopener\">"+(r.src==="SYPNow"?"SYPNow":"Bank Syria")+"</a>";
  const uc = r.chg&&r.chg.USD!=null ? r.chg.USD : pct(u.sell,u.prev_sell); chg($("usd-chg"),uc);
  const box=$("cur"); box.querySelectorAll(".tr:not(.th)").forEach(e=>e.remove());
  const rows=showAll?[...MAIN,...Object.keys(CUR).filter(c=>!MAIN.includes(c)&&c!=="SYP")]:MAIN;
  rows.forEach(c=>{ const m=r.mk&&r.mk[c]; let b,s,cc=null;
    if(m){b=m.buy;s=m.sell; cc=r.chg&&r.chg[c]!=null?r.chg[c]:(c==="USD"?uc:null);}
    else if(MAIN.includes(c)){const per=fx&&fx[c]; if(!per) return; const mid=(u.buy+u.sell)/2/per; b=mid*(1-SPREAD); s=mid*(1+SPREAD); cc=uc;}
    else return;
    const dp=s<0.01?5:s<1?4:2, x=CUR[c];
    const d=document.createElement("div"); d.className="tr";
    d.innerHTML=`<span class="n"><img class="fl" src="${flagSrc(c)}" alt="" width="34" height="24" loading="lazy" onerror="this.style.visibility='hidden'"><span class="nt">${c}<small>${lang==="ar"?x[1]:x[2]}</small></span></span><span>${f(b,dp)}</span><span>${f(s,dp)}</span><span class="chg ${cc>0?"up":cc<0?"dn":""}">${cc==null?"--":(cc>0?"+":"")+cc.toFixed(2)+"%"}</span>`;
    box.appendChild(d);});
  $("more").textContent=showAll?t.less:t.more;
  renderGold();
  convertGold();
  showAgo();
}
function setLang(){ const t=T[lang]; document.documentElement.lang=lang; document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-i]").forEach(e=>e.textContent=t[e.dataset.i]); $("lang").textContent=lang==="ar"?"EN":"عربي";
  if(typeof fillSelects==="function"&&$("from").options.length){ fillSelects(); fillGoldSelects(); } document.title=lang==="ar"?"أسعار الليرة السورية اليوم":"Syrian Lira Rates Today"; render(); }
$("lang").onclick=()=>{lang=lang==="ar"?"en":"ar";localStorage.setItem("lang",lang);setLang();};
async function tick(){ try{await load();}catch(e){$("dot").className="dot off";} }
setLang(); tick(); setInterval(tick,REFRESH_MS);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick();});

// ---- converter ----
const CODES=["SYP",...MAIN,...Object.keys(CUR).filter(c=>!MAIN.includes(c)&&c!=="SYP")];
function rateSYP(c){ // returns {buy,sell} SYP per 1 unit
  if(!last) return null; const u=last.r.usd; if(c==="USD") return {buy:u.buy,sell:u.sell};
  if(last.r.mk&&last.r.mk[c]) return last.r.mk[c]; const per=last.fx&&last.fx[c]; if(!per) return null; const mid=(u.buy+u.sell)/2/per; return {buy:mid*(1-SPREAD),sell:mid*(1+SPREAD)};
}
function convert(){
  const amt=parseFloat($("amt").value), f_=$("from").value, t_=$("to").value, out=$("res"), note=$("cnote");
  if(isNaN(amt)||f_===t_&&false){out.textContent="--";return;}
  let v=null, used="";
  if(f_==="SYP"&&t_!=="SYP"){const r=rateSYP(t_); if(r){v=amt/r.sell; used=`1 ${t_} = ${f(r.sell)} SYP`;}}
  else if(t_==="SYP"&&f_!=="SYP"){const r=rateSYP(f_); if(r){v=amt*r.buy; used=`1 ${f_} = ${f(r.buy)} SYP`;}}
  else if(f_===t_){v=amt;}
  else {const a_=rateSYP(f_), b_=rateSYP(t_); if(a_&&b_){v=amt*a_.buy/b_.sell; used=`1 ${f_} = ${f(a_.buy/b_.sell,4)} ${t_}`;}}
  out.textContent=v==null?"--":f(v, t_==="SYP"?0:2)+" "+t_;
  note.textContent=used?T[lang].rateused+": "+used:"";
}
function fillSelects(){ for(const id of ["from","to"]){ const el=$(id), v=el.value; el.innerHTML=CODES.map(c=>`<option value="${c}">${c} - ${lang==="ar"?CUR[c][1]:CUR[c][2]}</option>`).join(""); if(v) el.value=v; } }
(function(){ fillSelects(); $("from").value="USD"; $("to").value="SYP";
  ["amt","from","to"].forEach(id=>$(id).addEventListener("input",convert));
  $("swap").onclick=()=>{const a=$("from").value;$("from").value=$("to").value;$("to").value=a;convert();};
  const _r=render; render=function(){_r();convert();}; })();

$("more").onclick=async()=>{showAll=!showAll; render(); if(showAll){ try{ await changes(); }catch(e){} tick(); } };

function showAgo(){ if(!last) return; const t=T[lang]; const mins=Math.max(0,Math.round((Date.now()-last.ts.getTime())/60000));
  let txt; try{ const rtf=new Intl.RelativeTimeFormat(lang==="ar"?"ar-u-nu-latn":"en",{numeric:"always"}); txt=mins<1?(lang==="ar"?"الآن":"just now"):(mins<60?rtf.format(-mins,"minute"):rtf.format(-Math.round(mins/60),"hour")); }catch(e){ txt=mins+" min"; }
  $("updated").textContent=t.ago+": "+txt; $("dot").className="dot"+(mins>60?" off":""); }
setInterval(showAgo,30000);

// ---- tabs + gold converter ----
function renderGold(){
  const t=T[lang], bulletin=last.bulletin, q=bulletin?.syp?.[21], g=$("gold");
  $("gold-hero-price").textContent=q?f(q.sell,0):"--";
  chg($("gold-hero-change"),pct(q?.sell,q?.previous?.sell));
  const status=$("gold-status"), note=$("gold-note"), source=$("gold-source");
  source.textContent=t.goldSource;
  note.textContent=t.goldInfo;
  g.querySelectorAll(".tr:not(.th)").forEach(e=>e.remove());
  if(!q){status.textContent=t.goldNo; return;}
  const updated=new Date(q.updated);
  const ts=new Intl.DateTimeFormat(lang==="ar"?"ar-SY-u-nu-latn":"en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Damascus"}).format(updated);
  status.textContent=(Date.now()-updated.getTime()>36*3600000?t.goldOld:t.upd)+": "+ts+(lang==="ar"?" (دمشق)":" (Damascus)");
  for(const k of KARATS){
    const p=bulletin.syp[k], usd=bulletin.usd[k];
    const d=document.createElement("div"); d.className="tr";
    d.innerHTML=`<span class="n"><img class="fl gb" src="gold-bar.svg?v=20261210b" alt="" width="34" height="24"><span class="nt">${k}K<span class="chg"></span><small><bdi dir="ltr">$${f(usd.sell)} / g</bdi></small></span></span><span>${f(p.buy,0)}</span><span>${f(p.sell,0)}</span>`;
    chg(d.querySelector(".chg"),pct(p.sell,p.previous?.sell)); g.appendChild(d);
  }
}
function convertGold(){
  const out=$("gres"), note=$("gnote"); if(!out||!last) return;
  const w=parseFloat($("gw").value), k=parseInt($("gk").value), cur=$("gcur").value;
  const bulletin=last.bulletin, q=bulletin?.syp[k], usd=bulletin?.usd[k];
  if(!q||!usd||!Number.isFinite(w)||w<0){out.textContent="--";note.textContent="";return;}
  const per=cur==="SYP"?q.sell:cur==="USD"?usd.sell:usd.sell*last.fx?.[cur];
  const suffix=cur==="SYP"?(lang==="ar"?"ل.س جديدة":"new SYP"):cur;
  out.textContent=Number.isFinite(per)?f(w*per,cur==="SYP"?0:2)+" "+suffix:"--";
  note.textContent=`${k}K: ${f(q.sell,0)} `+(lang==="ar"?"ل.س جديدة / غرام":"new SYP / g");
}
function fillGoldSelects(){ const el=$("gcur"), v=el.value; el.innerHTML=CODES.map(c=>`<option value="${c}">${c} - ${lang==="ar"?CUR[c][1]:CUR[c][2]}</option>`).join(""); el.value=v||"SYP"; }
(function(){ fillGoldSelects(); ["gw","gk","gcur"].forEach(id=>$(id).addEventListener("input",convertGold));
  document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{ document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x===b)); $("pane-cur").hidden=b.dataset.p!=="cur"; $("pane-gold").hidden=b.dataset.p!=="gold"; }); })();
