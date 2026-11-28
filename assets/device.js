/* SealBox simulators, design direction A (counter calculator).
   Mandi: Bluetooth only, 16 physical rubber keys, e-paper.
   Dukaan: Bluetooth + Wi-Fi, 3.5" touch screen, 2 hardware keys.
   Pro: Wi-Fi only, 4" touch screen, 3 hardware keys.
   SB.Device(el, model, {static, amount, controls, log, voice}) */
(function(){
"use strict";
var SB=window.SB||(window.SB={});
var NS="http://www.w3.org/2000/svg";
var I={
  bt:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7 7l10 10-5 5V2l5 5L7 17"/></svg>',
  wifi:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M3 9.5a13 13 0 0 1 18 0M6.5 13a8 8 0 0 1 11 0M10 16.5a3 3 0 0 1 4 0"/><circle cx="12" cy="20" r="1.4" fill="currentColor"/></svg>',
  print:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" d="M6 9V3h12v6M6 17H3v-7h18v7h-3M7 14h10v7H7z"/></svg>',
  spk:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  ok:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.5l5 5L19.5 7"/></svg>',
  bad:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
  wait:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 7.5V12l3 2"/></svg>',
  del:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M9 5h11v14H9l-6-7z"/><path stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 9l5 6M17 9l-5 6"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>'
};
function bat(p){return '<svg viewBox="0 0 28 14"><rect x="1" y="1" width="23" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="25" y="4.5" width="2.4" height="5" rx="1" fill="currentColor"/><rect x="3.2" y="3.2" width="'+(18.6*p/100).toFixed(1)+'" height="7.6" rx="1" fill="currentColor"/></svg>';}

/* geometry in millimetres */
var G={
  mandi:{W:72,H:122,R:14,acc:"#E5A000",scr:[19,13,34,34],lbar:[24,4.4,24,1.3],lamp:[25,8.6,22,1.1],brand:55.6,
    keys:(function(){var a=[],L=[["1","2","3","x"],["4","5","6","del"],["7","8","9","fp"],["voice","0","00","ok"]];for(var r=0;r<4;r++)for(var c=0;c<4;c++)a.push({k:L[r][c],x:6.45+c*15.5,y:59.7+r*14.6,w:12.6,h:12.6,shape:"round"});return a;})()},
  dukaan:{W:78,H:134,R:15,acc:"#0B6E83",scr:[14.5,12,49,73.5],lbar:[27,4.2,24,1.3],brand:121,
    keys:[{k:"x",x:10,y:97,w:22,h:13,shape:"pill"},{k:"ok",x:36,y:97,w:32,h:13,shape:"pill"}]},
  pro:{W:116,H:160,R:17,acc:"#3B3F9C",scr:[22,15,72,72],glass:[8,8,100,104],lbar:[42,3.4,32,1.2],brand:150,
    keys:[{k:"x",x:12,y:124,w:28,h:14,shape:"pill"},{k:"home",x:44,y:124,w:28,h:14,shape:"pill"},{k:"ok",x:76,y:124,w:28,h:14,shape:"pill"}]}
};
var MODELS={
  mandi:{payee:"Ramu Sabzi Bhandar",short:"Ramu Sabzi",phone:"98XXX XXX12",vpa:"demo.ramu@sealbox",ep:true,maxDigits:5,battery:86,radios:["bt"]},
  dukaan:{payee:"Sharma General Store",short:"Sharma Store",phone:"98XXX XXX45",vpa:"demo.sharma@sealbox",maxDigits:6,battery:64,radios:["bt","wifi"]},
  pro:{payee:"FreshMart, Counter 3",short:"FreshMart",phone:"98XXX XXX78",vpa:"demo.freshmart@sealbox",maxDigits:6,battery:100,radios:["wifi"]}
};
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
var gid=0;
function art(model){
  var g=G[model],svg=el("svg",{class:"art",viewBox:"0 0 "+g.W+" "+g.H,"aria-hidden":"true"}),d=el("defs",{},svg),id="b"+(gid++);
  var lg=el("linearGradient",{id:id,x1:0,y1:0,x2:0,y2:1},d);el("stop",{offset:0,"stop-color":"#3A3936"},lg);el("stop",{offset:1,"stop-color":"#232220"},lg);
  el("rect",{x:1,y:2.2,width:g.W,height:g.H,rx:g.R,fill:"rgba(15,20,18,.22)"},svg);
  el("rect",{x:0,y:0,width:g.W,height:g.H,rx:g.R,fill:"url(#"+id+")"},svg);
  el("rect",{x:.45,y:.45,width:g.W-.9,height:g.H-.9,rx:g.R-.45,fill:"none",stroke:"rgba(255,255,255,.10)","stroke-width":.6},svg);
  el("rect",{x:0,y:0,width:g.W,height:g.H,rx:g.R,fill:"none",stroke:"#121211","stroke-width":.5},svg);
  var s=g.scr;
  if(g.glass){var q=g.glass;el("rect",{x:q[0],y:q[1],width:q[2],height:q[3],rx:6,fill:"#0F1314"},svg);
    el("path",{d:"M"+(q[0]+5)+" "+(q[1]+q[3]-5)+"L"+(q[0]+q[2]*.52)+" "+(q[1]+4)+"L"+(q[0]+q[2]*.64)+" "+(q[1]+4)+"L"+(q[0]+q[2]*.14)+" "+(q[1]+q[3]-5)+"Z",fill:"rgba(255,255,255,.045)"},svg);
    var tx=el("text",{x:g.W/2,y:q[1]+q[3]-7,"text-anchor":"middle","font-size":3,"font-weight":700,fill:"#76817F","font-family":"Instrument Sans, Arial, sans-serif"},svg);tx.textContent="TAP";
    el("path",{d:"M"+(g.W/2-9)+" "+(q[1]+q[3]-9.6)+"a3 3 0 0 1 0 3.4M"+(g.W/2-11)+" "+(q[1]+q[3]-10.6)+"a5 5 0 0 1 0 5.4",fill:"none",stroke:"#76817F","stroke-width":.5,"stroke-linecap":"round"},svg);
  }else{
    el("rect",{x:s[0]-2.4,y:s[1]-2.4,width:s[2]+4.8,height:s[3]+4.8,rx:3,fill:"#151616"},svg);
    el("rect",{x:s[0]-2.4,y:s[1]-2.4,width:s[2]+4.8,height:s[3]+4.8,rx:3,fill:"none",stroke:"rgba(0,0,0,.6)","stroke-width":.5},svg);
  }
  var b=el("text",{x:g.W/2,y:g.brand,"text-anchor":"middle","font-size":2.8,"font-weight":700,"letter-spacing":".3",fill:"#77736C","font-family":"Instrument Sans, Arial, sans-serif"},svg);b.textContent="sealbox";
  if(model==="dukaan"){for(var i=0;i<5;i++)el("rect",{x:g.W/2-8+i*3.6,y:126.5,width:1.4,height:3.2,rx:.7,fill:"#1A1918"},svg);
    el("rect",{x:g.W-.4,y:30,width:1.2,height:8,rx:.6,fill:"#2C2B29"},svg);el("rect",{x:g.W-.4,y:40,width:1.2,height:8,rx:.6,fill:"#2C2B29"},svg);}
  if(model==="mandi"){el("rect",{x:g.W-13,y:5,width:6,height:1.2,rx:.6,fill:"#1A1918"},svg);}
  return svg;
}
function pct(v,t){return (v/t*100).toFixed(3)+"%";}
function place(e,r,g){e.style.left=pct(r[0],g.W);e.style.top=pct(r[1],g.H);e.style.width=pct(r[2],g.W);e.style.height=pct(r[3],g.H);}
var LEG={x:"✕",ok:"✓",del:I.del,fp:"123",voice:I.spk,home:I.home};
var ARIA={x:"Cancel",ok:"Confirm",del:"Delete",fp:"Number mode for basic phones",voice:"Repeat voice",home:"Home"};

SB.Device=function(root,model,opts){
  opts=opts||{};
  var g=G[model],M=MODELS[model],isStatic=!!opts.static;
  var st={mode:"entry",amt:opts.amount||"",bill:model==="pro"?20417:1042,ref:"",link:true,counter:18341,timers:[],last:"",lastVoice:null,khata:false,tip:false,printer:true,big:false};
  root.innerHTML="";
  var dev=document.createElement("div");dev.className="dev dev-"+model+(isStatic?" static":"");dev.style.setProperty("--acc",g.acc);
  dev.setAttribute("role","group");dev.setAttribute("aria-label","SealBox "+model+" simulator");
  dev.appendChild(art(model));
  var lbar=document.createElement("span");lbar.className="lbar";place(lbar,g.lbar,g);dev.appendChild(lbar);
  if(g.lamp){var lamp=document.createElement("span");lamp.className="lamp";place(lamp,g.lamp,g);dev.appendChild(lamp);}
  var scr=document.createElement("div");scr.className="scr"+(M.ep?" ep":"");scr.setAttribute("aria-live","polite");place(scr,g.scr,g);dev.appendChild(scr);
  g.keys.forEach(function(k){
    var b=document.createElement("button");b.type="button";b.className="hk "+k.shape+(k.k==="ok"?" go":k.k==="x"?" stop":"")+((k.k.length>1&&!/^\d+$/.test(k.k)&&k.k!=="ok")||k.k==="00"?" sm":"");
    b.dataset.k=k.k;b.setAttribute("aria-label",ARIA[k.k]||k.k);if(isStatic)b.tabIndex=-1;
    var lab=LEG[k.k]||k.k; if(model!=="mandi"&&k.k==="ok")lab="✓<small>Confirm</small>"; if(model!=="mandi"&&k.k==="x")lab="✕<small>Cancel</small>"; if(k.k==="home")lab=I.home+"<small>Home</small>";
    b.innerHTML=lab;place(b,[k.x,k.y,k.w,k.h],g);dev.appendChild(b);
    b.addEventListener("click",function(){press(k.k);});
  });
  root.appendChild(dev);

  function clearT(){st.timers.forEach(clearTimeout);st.timers=[];}
  function later(fn,ms){st.timers.push(setTimeout(fn,SB.reduce?Math.min(ms,250):ms));}
  function setLed(s){lbar.className="lbar"+(s?" s-"+s:"");}
  function flash(){if(!M.ep||SB.reduce)return;scr.classList.remove("epaper-flash");void scr.offsetWidth;scr.classList.add("epaper-flash");}
  function fmt(n){return Number(n||0).toLocaleString("en-IN",{minimumFractionDigits:model==="mandi"?0:2,maximumFractionDigits:2});}
  function val(){return Math.round(Number(st.amt||0)*100)/100;}
  function total(){return st.tip&&model==="pro"?Math.round(val()*110)/100:val();}
  function say(hi,en){st.lastVoice=[hi,en];if(opts.voice)opts.voice.textContent=hi?"Voice: “"+hi+"” / "+en:"";}
  function log(m){if(!opts.log)return;var t=new Date().toTimeString().slice(0,8);opts.log.textContent=t+"  "+m+"\n"+opts.log.textContent;}
  function toast(m,bad){var t=document.createElement("div");t.className="ui-toast"+(bad?" bad":"");t.textContent=m;scr.appendChild(t);requestAnimationFrame(function(){t.classList.add("show");});setTimeout(function(){t.classList.remove("show");setTimeout(function(){t.remove();},300);},3200);}
  function ref(){var ch="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",s="SB",a=new Uint32Array(10);try{crypto.getRandomValues(a);}catch(e){for(var i=0;i<10;i++)a[i]=Math.random()*1e9;}for(var j=0;j<10;j++)s+=ch[a[j]%ch.length];return s;}
  function status(){
    var ic=M.radios.map(function(r){return '<span style="opacity:'+(st.link||M.radios.length>1&&r==="bt"?1:.3)+'">'+I[r]+'</span>';}).join("");
    if(model==="dukaan"&&st.printer)ic+=I.print;
    var left=model==="mandi"?M.battery+"%":model==="dukaan"?"10:42":"10:42  Asha";
    return '<div class="ui-status"><span>'+left+'</span><span class="ic">'+ic+bat(M.battery)+'</span></div>';
  }
  function shown(){var a=st.amt;if(!a)return "0";var p=a.split(".");return Number(p[0]||0).toLocaleString("en-IN")+(p.length>1?"."+p[1]:"");}
  function keypad(){return '<div class="ui-keypad">'+["1","2","3","4","5","6","7","8","9",".","0","del"].map(function(k){return '<button type="button" data-k="'+k+'" aria-label="'+(k==="del"?"Delete":k)+'"'+(isStatic?' tabindex="-1"':'')+'>'+(k==="del"?"⌫":k)+'</button>';}).join("")+'</div>';}
  function entry(){
    st.mode="entry";setLed("");
    var hint=st.amt?(st.big?"Large amount. Press ✓ again":"Press ✓ to show QR"):(st.last&&model==="mandi"?"✓ repeats ₹"+fmt(st.last):"Type the amount");
    if(model==="mandi"){
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-name">'+M.short+'</div><div class="ui-amt" style="margin-top:auto"><span class="rs">₹</span>'+shown()+'</div><div class="ui-rule"></div><div class="ui-hint">'+hint+'</div><div class="ui-foot"><span>Bill '+st.bill+'</span><span>Day ₹2,340</span></div></div>';
    }else if(model==="dukaan"){
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-chips"><button type="button" data-c="bill">#'+st.bill+'</button><button type="button" data-c="khata" class="'+(st.khata?"on":"")+'">Khata</button><button type="button" data-c="fp">123</button><button type="button" data-c="print">Print</button></div>'+
        '<div class="ui-amt" style="font-size:17cqw"><span class="rs">₹</span>'+shown()+'</div><div class="ui-hint" style="font-size:4.6cqw">'+(st.khata?"Khata: Meena, ₹1,240 due · ":"")+hint+'</div>'+keypad()+'</div>';
    }else{
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-tabs"><span class="on">Sale</span><span data-tab="tip">'+(st.tip?"Tip 10% ✓":"Tip")+'</span><span data-tab="refund">Refund</span><span data-tab="shift">Shift</span></div>'+
        '<div class="ui-amt" style="font-size:14cqw"><span class="rs">₹</span>'+shown()+'</div><div class="ui-hint" style="font-size:4cqw">'+(st.tip&&st.amt?"Tip ₹"+fmt(val()*.1)+", total ₹"+fmt(total())+". ":"")+"Bill "+st.bill+". "+hint+'</div>'+keypad()+'</div>';
    }
    bind();
  }
  function qrSvg(v){
    var uri="upi://pay?pa="+M.vpa+"&pn="+encodeURIComponent(M.payee)+"&am="+v.toFixed(2)+"&cu=INR&tr="+st.ref+"&tn="+encodeURIComponent("Bill "+st.bill);
    var m=SB.qrMatrix(uri)||SB.fakeMatrix(33),n=m.length;
    return '<svg viewBox="0 0 '+(n+2)+' '+(n+2)+'" role="img" aria-label="Demo UPI QR for ₹'+fmt(v)+'"><rect width="'+(n+2)+'" height="'+(n+2)+'" fill="'+(M.ep?"#E8E7DF":"#fff")+'"/><path fill="#111" d="'+SB.qrPath(m,1,1,n)+'"/></svg>';
  }
  function showQR(again){
    var v=val();
    if(!(v>0)){ if(model==="mandi"&&st.last){st.amt=String(st.last);v=val();} else {toast("Type the amount first");return;} }
    var limit=model==="mandi"?2000:20000;
    if(!again&&v>=limit&&!st.big){st.big=true;entry();log("Large amount ₹"+fmt(v)+": asking for a second ✓");return;}
    st.big=false;clearT();st.ref=ref();st.mode="qr";var tv=total();
    var mark='<span class="demo-mark">DEMO</span>';
    if(model==="mandi"){
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-qr"><div class="q" style="width:60cqw;height:60cqw">'+qrSvg(tv)+mark+'</div><div class="a">₹'+fmt(tv)+'</div></div></div>';
    }else if(model==="dukaan"){
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-name">'+M.payee+'</div><div class="ui-qr"><div class="q" style="width:76cqw;height:76cqw">'+qrSvg(tv)+mark+'</div><div class="a">₹'+fmt(tv)+'</div><div class="m">Bill #'+st.bill+(st.khata?" · Khata: Meena":"")+'</div></div><div class="ui-banner b-wait">'+I.wait+'<span>'+(st.link?"Waiting for payment":"Wi-Fi down, confirming by phone")+'</span></div></div>';
    }else{
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-side"><div class="q" style="width:54cqw;height:54cqw;position:relative">'+qrSvg(tv)+mark+'</div><div class="meta"><div><div class="l">Pay</div><div class="a">₹'+fmt(tv)+'</div></div><div><div class="l">To</div><div class="v">'+M.short+'</div></div><div><div class="l">Bill</div><div class="v">'+st.bill+'</div></div>'+(st.tip?'<div><div class="l">Tip</div><div class="v">10% incl.</div></div>':'')+'</div></div>'+
        '<div class="ui-tabs"><span class="on">Sale</span><span>Tip</span><span>Refund</span><span>Shift</span></div><div class="ui-banner b-wait">'+I.wait+'<span>'+(st.link?"Waiting for payment":"Main Wi-Fi down, on backup")+'</span></div></div>';
    }
    flash();setLed(st.link?"wait":"warn");
    say("₹"+fmt(tv)+" ka QR tayyar hai","QR for ₹"+fmt(tv)+" is ready");log("QR shown  ₹"+fmt(tv)+"  ref="+st.ref+"  bill="+st.bill);sync();
  }
  function full(kind,glyph,t1,t2,t3,extra){scr.innerHTML='<div class="ui-full '+kind+'"><div class="g">'+glyph+'</div><div class="t1">'+t1+'</div><div class="t2">'+t2+'</div>'+(t3?'<div class="t3">'+t3+'</div>':'')+(extra||'')+'</div>';flash();}
  function utr(){var s="5";for(var i=0;i<11;i++)s+=Math.floor(Math.random()*10);return s;}
  function paid(note){
    var v=total(),u=utr();st.counter++;st.mode="paid";
    full("ok",I.ok,"₹"+fmt(v),"मिल गए · received","UTR "+u);setLed("ok");say("₹"+fmt(v)+" mil gaye","₹"+fmt(v)+" received");
    log("PAID  ref="+st.ref+"  utr="+u+"  counter="+st.counter+"  signature OK"+(note?"  ("+note+")":""));
    if(model==="dukaan"&&st.printer)log("Receipt sent to Bluetooth printer");
    st.last=val();later(function(){st.bill++;st.amt="";st.khata=false;entry();say("","");},6000);sync();
  }
  function failed(){st.mode="failed";full("bad",I.bad,"Not paid","पैसे नहीं आए · try again","No money left the customer’s account");setLed("bad");say("Payment nahi hua","Payment not received");log("Declined by customer's bank  ref="+st.ref);later(function(){showQR(true);},5000);sync();}
  function pending(){
    st.mode="pending";
    full("warn",I.wait,"Checking","सामान अभी न दें · don’t hand over yet","",'<div class="ui-steps"><div class="on" data-s="1"><b>0 s</b>Sent to bank</div><div data-s="2"><b>15 s</b>No reply</div><div data-s="3"><b>90 s</b>Check 1 of 3</div><div data-s="4"><b>OK</b>Confirmed</div></div>');
    setLed("warn");say("Bank se confirm ho raha hai","Checking with the bank");log("No reply in 15 s: PENDING. Next check at 90 s.");
    [[1200,2],[3000,3],[4800,4]].forEach(function(p){later(function(){var e=scr.querySelector('[data-s="'+p[1]+'"]');if(e)e.classList.add("on");},p[0]);});
    later(function(){paid("after status check");},5800);sync();
  }
  function verify(next){st.mode="verifying";var b=scr.querySelector(".ui-banner span");if(b)b.textContent="Customer paid, confirming…";log("Customer entered UPI PIN");sync();later(next,1600);}
  function fp(){
    var v=val();if(!(v>0)){toast("Type the amount, then press 123");return;}
    clearT();if(!st.ref)st.ref=ref();st.mode="fp";
    scr.innerHTML='<div class="ui">'+status()+'<div class="ui-name">Basic phone? Pay this number</div><div style="font:800 '+(model==="mandi"?18:15)+'cqw/1 var(--f-body);margin-top:auto">₹'+fmt(v)+'</div><div style="font:800 '+(model==="mandi"?11:9)+'cqw/1.1 var(--f-body)">'+M.phone+'</div><div class="ui-hint" style="text-align:left">'+M.short+'. UPI 123PAY: call your bank’s 123PAY number or open UPI on your phone.</div>'+(model==="mandi"?'':'<div class="ui-banner b-wait">'+I.wait+'<span>Waiting for payment</span></div>')+'</div>';
    flash();setLed("wait");say("Is number par ₹"+fmt(v)+" bhejein","Send ₹"+fmt(v)+" to this number");log("123 mode for basic phones  ₹"+fmt(v));sync();
  }
  function cancel(){clearT();st.amt="";st.big=false;st.khata=false;entry();say("","");log("Cancelled");sync();}
  function press(k){
    if(isStatic)return;
    if(k==="x"||k==="home")return cancel();
    if(k==="ok"){if(st.mode==="entry")return showQR();if(st.mode==="fp")return showQR(true);return;}
    if(k==="fp"){if(st.mode==="entry"||st.mode==="qr")return fp();return;}
    if(k==="voice"){if(st.lastVoice&&st.lastVoice[0]){say(st.lastVoice[0],st.lastVoice[1]);log("Repeat voice");}return;}
    if(st.mode!=="entry")return;
    var a=st.amt;
    if(k==="del")a=a.slice(0,-1);
    else if(k==="."){if(model==="mandi")return;if(a.indexOf(".")<0)a=(a||"0")+".";}
    else if(k==="00"){if(!a||a.indexOf(".")>=0)return;a+="00";}
    else{if(a.indexOf(".")>=0){if(a.split(".")[1].length>=2)return;}else if(a==="0")a="";a+=k;}
    if(a.split(".")[0].length>M.maxDigits)return;
    st.amt=a;st.big=false;entry();
  }
  function bind(){
    scr.querySelectorAll(".ui-keypad button").forEach(function(b){b.addEventListener("click",function(){press(b.dataset.k);});});
    scr.querySelectorAll("[data-c]").forEach(function(b){b.addEventListener("click",function(){if(isStatic)return;var c=b.dataset.c;
      if(c==="bill"){st.bill++;entry();toast("Next bill: #"+st.bill);}
      else if(c==="khata"){st.khata=!st.khata;entry();toast(st.khata?"Khata: Meena, ₹1,240 due":"Khata removed");}
      else if(c==="fp")fp();
      else if(c==="print"){toast(st.printer?"Last receipt sent to printer":"No printer paired");log("Print last receipt");}
    });});
    scr.querySelectorAll("[data-tab]").forEach(function(t){t.addEventListener("click",function(){if(isStatic)return;var tb=t.dataset.tab;
      if(tb==="tip"){st.tip=!st.tip;entry();}else if(tb==="refund"){toast("Refunds need the manager PIN");log("Refund: manager PIN required");}else toast("Shift (Asha): 64 sales, ₹48,210");});});
  }
  /* demo controls */
  var C={};
  function sync(){if(!opts.controls)return;var w=st.mode==="qr"||st.mode==="fp";["pay","fail","slow","shot","fake"].forEach(function(id){if(C[id])C[id].disabled=!w;});
    if(C.link)C.link.lastChild.textContent=linkLabel();}
  function linkLabel(){return model==="mandi"?(st.link?"Phone walks away":"Phone comes back"):model==="dukaan"?(st.link?"Shop Wi-Fi drops":"Shop Wi-Fi returns"):(st.link?"Main Wi-Fi drops":"Main Wi-Fi returns");}
  if(opts.controls&&!isStatic){
    var defs=[["pay","Customer pays","var(--ok)"],["fail","Payment fails","var(--bad)"],["slow","Bank is slow","var(--warn)"],["shot","Customer shows a screenshot","var(--bad)"],["fake",model==="pro"?"Fake “PAID” on the network":"Fake Bluetooth “PAID”","var(--bad)"],["link",linkLabel(),"var(--dukaan)"]];
    if(model==="mandi")defs.push(["lamp","Evening: night lamp","var(--mandi)"]);
    if(model==="dukaan")defs.push(["printer","Unpair printer","var(--dukaan)"]);
    var row=document.createElement("div");row.className="row";
    defs.forEach(function(d){var b=document.createElement("button");b.type="button";b.className="ctl";b.innerHTML='<i style="background:'+d[2]+'"></i><span>'+d[1]+'</span>';row.appendChild(b);C[d[0]]=b;});
    opts.controls.appendChild(row);
    C.pay.addEventListener("click",function(){
      if(!st.link&&model==="mandi"){st.mode="unconfirmed";setLed("warn");toast("Money may have arrived. Phone is away, so the box will confirm when it returns.");log("Paid while phone away: unconfirmed");sync();return;}
      if(!st.link)log(model==="dukaan"?"Confirming through the owner’s phone over Bluetooth":"Confirming over the backup Wi-Fi network");
      verify(paid);});
    C.fail.addEventListener("click",function(){verify(failed);});
    C.slow.addEventListener("click",function(){st.mode="verifying";log("Customer entered UPI PIN. Bank not answering…");sync();later(pending,1100);});
    C.shot.addEventListener("click",function(){toast("A screenshot is not proof. Still waiting for your bank.",true);log("Screenshot shown. No bank confirmation for "+st.ref+".");say("Abhi payment nahi aaya","Payment not received yet");});
    C.fake.addEventListener("click",function(){toast("Blocked: “PAID” without a valid signature.",true);log("Unsigned PAID message. Signature check failed. Dropped and logged.");});
    C.link.addEventListener("click",function(){
      st.link=!st.link;
      log(model==="mandi"?(st.link?"Phone back in range":"Phone out of range. QR still works."):model==="dukaan"?(st.link?"Shop Wi-Fi back":"Shop Wi-Fi down. Falling back to the owner’s phone over Bluetooth."):(st.link?"Main Wi-Fi back":"Main Wi-Fi down. Switched to the backup network."));
      if(st.link&&st.mode==="unconfirmed"){log("Phone checks bank for "+st.ref+": found");paid("confirmed late");return;}
      if(st.mode==="entry")entry();else if(st.mode==="qr"){var b=scr.querySelector(".ui-banner span");if(b)b.textContent=st.link?"Waiting for payment":(model==="dukaan"?"Wi-Fi down, confirming by phone":"Main Wi-Fi down, on backup");var s=scr.querySelector(".ui-status");if(s)s.outerHTML=status();setLed(st.link||model!=="mandi"?"wait":"warn");}
      sync();});
    if(C.lamp)C.lamp.addEventListener("click",function(){var on=dev.classList.toggle("lit");C.lamp.lastChild.textContent=on?"Night lamp off":"Evening: night lamp";log(on?"Night lamp on":"Night lamp off");});
    if(C.printer)C.printer.addEventListener("click",function(){st.printer=!st.printer;C.printer.lastChild.textContent=st.printer?"Unpair printer":"Pair printer";if(st.mode==="entry")entry();log(st.printer?"Printer paired":"Printer unpaired");});
    root.tabIndex=0;
    root.addEventListener("keydown",function(e){
      if(st.mode!=="entry"&&e.key!=="Escape")return;
      if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==="."&&model!=="mandi")press(".");else if(e.key==="Backspace")press("del");else if(e.key==="Enter"){e.preventDefault();press("ok");}else if(e.key==="Escape")press("x");});
  }
  if(isStatic){if(st.amt)showQR(true);else entry();}
  else{entry();log("Box ready. Type an amount, then press ✓.");sync();}
  return {press:press};
};
SB.DeviceGeometry=G;
})();
