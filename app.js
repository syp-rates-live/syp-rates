const REFRESH_MS = 60000;
const GOLD_API = "https://api.gold-api.com/price/XAU";
const FX_API = "https://open.er-api.com/v6/latest/USD";
const CURS = [
  {c:"EUR",ar:"اليورو",en:"Euro"},{c:"SAR",ar:"الريال السعودي",en:"Saudi Riyal"},
  {c:"TRY",ar:"الليرة التركية",en:"Turkish Lira"},{c:"AED",ar:"الدرهم الإماراتي",en:"UAE Dirham"}
];
const KARATS = [{k:24,p:1},{k:21,p:0.875},{k:18,p:0.75},{k:14,p:0.585}];
const OZ = 31.1035, SPREAD = 0.01;
const T = {
 ar:{usd:"الدولار الأمريكي",conv:"محوّل العملات",rateused:"السعر المستخدم",buy:"شراء",sell:"مبيع",cur:"العملات",currency:"العملة",chg:"التغير",gold:"الذهب",ounce:"الأونصة (دولار)",karat:"العيار",usdg:"$/غ",
     note:"الأسعار إرشادية وقد تختلف بين المحافظات والصرافين. لا يعتبر هذا الموقع عرضاً للبيع أو الشراء.",upd:"آخر تحديث",stale:"تعذر التحديث، يعرض آخر بيانات"},
 en:{usd:"US Dollar",conv:"Converter",rateused:"Rate used",buy:"Buy",sell:"Sell",cur:"Currencies",currency:"Currency",chg:"Change",gold:"Gold",ounce:"Ounce (USD)",karat:"Karat",usdg:"$/g",
     note:"Prices are indicative and may differ between cities and exchangers. Not an offer to buy or sell.",upd:"Updated",stale:"Update failed, showing last data"}
};
let lang = localStorage.getItem("lang") || "ar", last = null;
const $ = id => document.getElementById(id);
const f = (n,d=2) => n==null||isNaN(n) ? "--" : Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const pct = (a,b) => (a&&b) ? (a-b)/b*100 : null;
function chg(el,v){ if(v==null){el.textContent="--";el.className="chg";return;}
  el.textContent=(v>0?"▲ +":v<0?"▼ ":"")+v.toFixed(2)+"%"; el.className="chg "+(v>0?"up":v<0?"dn":""); }
async function j(u){ const r = await fetch(u,{cache:"no-store"}); if(!r.ok) throw new Error(u); return r.json(); }
async function load(){
  const [rates,gold,fx] = await Promise.allSettled([j("rates.json?t="+Date.now()),j(GOLD_API),j(FX_API)]);
  if(rates.status!=="fulfilled") throw new Error("rates");
  last = {r:rates.value, xau: gold.value?.price, fx: fx.value?.rates, ts:new Date(rates.value.updated)};
  render(); $("dot").className="dot";
}
var render=function(){
  if(!last) return; const {r,xau,fx}=last, u=r.usd, t=T[lang];
  $("usd-sell").textContent=f(u.sell); $("usd-sell2").textContent=f(u.sell); $("usd-buy").textContent=f(u.buy);
  $("sample").hidden=!r._sample;
  const uc = pct(u.sell,u.prev_sell); chg($("usd-chg"),uc);
  const box=$("cur"); box.querySelectorAll(".tr:not(.th)").forEach(e=>e.remove());
  CURS.forEach(x=>{ const per=fx&&fx[x.c]; if(!per) return; const mid=(u.buy+u.sell)/2/per, b=mid*(1-SPREAD), s=mid*(1+SPREAD);
    const d=document.createElement("div"); d.className="tr";
    d.innerHTML=`<span class="n">${x.c}<small>${lang==="ar"?x.ar:x.en}</small></span><span>${f(b)}</span><span>${f(s)}</span><span class="chg ${uc>0?"up":uc<0?"dn":""}">${uc==null?"--":uc.toFixed(2)+"%"}</span>`;
    box.appendChild(d);});
  $("xau").textContent="$"+f(xau); chg($("xau-chg"),pct(xau,r.prev_xau_usd));
  const g=$("gold"); g.querySelectorAll(".tr:not(.th)").forEach(e=>e.remove());
  if(xau) KARATS.forEach(k=>{ const usdg=xau/OZ*k.p, mid=usdg*(u.buy+u.sell)/2;
    const d=document.createElement("div"); d.className="tr";
    d.innerHTML=`<span class="n">${k.k}K</span><span>${f(mid*(1-SPREAD),0)}</span><span>${f(mid*(1+SPREAD),0)}</span><span>$${f(usdg)}</span>`; g.appendChild(d);});
  $("updated").textContent=t.upd+": "+last.ts.toLocaleString(lang==="ar"?"ar-SY-u-nu-latn":"en-GB");
}
function setLang(){ const t=T[lang]; document.documentElement.lang=lang; document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-i]").forEach(e=>e.textContent=t[e.dataset.i]); $("lang").textContent=lang==="ar"?"EN":"عربي";
  document.title=lang==="ar"?"أسعار الليرة السورية اليوم":"Syrian Lira Rates Today"; render(); }
$("lang").onclick=()=>{lang=lang==="ar"?"en":"ar";localStorage.setItem("lang",lang);setLang();};
async function tick(){ try{await load();}catch(e){$("dot").className="dot off";} }
setLang(); tick(); setInterval(tick,REFRESH_MS);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick();});

// ---- converter ----
const CODES=["SYP","USD","EUR","SAR","TRY","AED"];
function rateSYP(c){ // returns {buy,sell} SYP per 1 unit
  if(!last) return null; const u=last.r.usd; if(c==="USD") return {buy:u.buy,sell:u.sell};
  const per=last.fx&&last.fx[c]; if(!per) return null; const mid=(u.buy+u.sell)/2/per; return {buy:mid*(1-SPREAD),sell:mid*(1+SPREAD)};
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
(function(){ for(const id of ["from","to"]) $(id).innerHTML=CODES.map(c=>`<option>${c}</option>`).join("");
  $("from").value="USD"; $("to").value="SYP";
  ["amt","from","to"].forEach(id=>$(id).addEventListener("input",convert));
  $("swap").onclick=()=>{const a=$("from").value;$("from").value=$("to").value;$("to").value=a;convert();};
  const _r=render; render=function(){_r();convert();}; })();
