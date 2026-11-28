/* SealBox device simulator: renders Mandi, Dukaan and Pro with their white-screen UI.
   SB.Device(el, model, {static, amount, controls, log, voice}) */
(function(){
"use strict";
var SB=window.SB||(window.SB={});
var ICON={
  bt:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7 7l10 10-5 5V2l5 5L7 17"/></svg>',
  phone:'<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="18" r="1.3" fill="currentColor"/></svg>',
  print:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" d="M6 9V3h12v6M6 17H3v-7h18v7h-3M7 14h10v7H7z"/></svg>',
  lan:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" d="M5 4h14v11H5zM12 15v5M8 20h8"/></svg>',
  spk:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  ok:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M4 12.5l5 5L20 6.5"/></svg>',
  bad:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
  wait:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 7.5V12l3 2"/></svg>',
  del:'<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M9 5h11v14H9l-6-7z"/><path stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 9l5 6M17 9l-5 6"/></svg>'
};
function bat(p){var w=Math.max(1,Math.round(14*p/100));return '<svg viewBox="0 0 28 14"><rect x="1" y="1" width="23" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="25" y="4.5" width="2.4" height="5" rx="1" fill="currentColor"/><rect x="3.2" y="3.2" width="'+(w*1.33).toFixed(1)+'" height="7.6" rx="1" fill="currentColor"/></svg>';}

var MODELS={
  mandi:{payee:"Ramu Sabzi Bhandar",phone:"98XXX XXX12",vpa:"demo.ramu@sealbox",ep:true,maxDigits:5,battery:86,
    keys:[["1"],["2"],["3"],["x","✕","stop"],["4"],["5"],["6"],["del","del"],["7"],["8"],["9"],["fp","123"],["voice","spk"],["0"],["00"],["ok","✓","go"]]},
  dukaan:{payee:"Sharma General Store",phone:"98XXX XXX45",vpa:"demo.sharma@sealbox",ep:false,maxDigits:6,battery:64,
    keys:[["bill","F1<small>Bill</small>","fn"],["khata","F2<small>Khata</small>","fn"],["fp","F3<small>123</small>","fn"],["print","F4<small>Print</small>","fn"],
          ["1"],["2"],["3"],["x","✕","stop"],["4"],["5"],["6"],["del","del"],["7"],["8"],["9"],["."],["00"],["0"],["voice","spk"],["ok","✓","go"]]},
  pro:{payee:"FreshMart, Counter 3",phone:"98XXX XXX78",vpa:"demo.freshmart@sealbox",ep:false,maxDigits:6,battery:100,
    keys:[["x","✕<small>Cancel</small>","stop"],["home","⌂<small>Home</small>"],["ok","✓<small>Confirm</small>","go"]]}
};

SB.Device=function(root,model,opts){
  opts=opts||{};
  var M=MODELS[model], st={mode:"entry",amt:opts.amount||"",bill:model==="pro"?20417:1042,ref:"",phone:true,counter:18341,timers:[],last:"",lastVoice:null,khata:null,tip:false,printer:true,lamp:false,big:false};
  var isStatic=!!opts.static;
  root.innerHTML="";
  var dev=document.createElement("div");
  dev.className="dev dev-"+model+(isStatic?" static":"");
  dev.setAttribute("role","group");dev.setAttribute("aria-label","SealBox "+model+" simulator");
  var keysHtml=M.keys.map(function(k){
    var id=k[0], lab=k[1]||k[0], cls=k[2]||"";
    if(lab==="del")lab=ICON.del; if(lab==="spk")lab=ICON.spk;
    var aria={x:"Cancel",del:"Delete",ok:"Confirm",fp:"Number mode for basic phones",voice:"Repeat voice",bill:"Bill number",khata:"Khata",print:"Print",home:"Home"}[id]||id;
    return '<button class="k '+cls+'" type="button" data-k="'+id+'" aria-label="'+aria+'"'+(isStatic?' tabindex="-1"':'')+'>'+lab+'</button>';
  }).join("");
  var top = model==="mandi" ? '<span class="speaker"><i></i><i></i><i></i></span><span class="led"></span>' : '<span class="bar"></span>'+(model==="dukaan"?'<span class="side-vol"><i></i><i></i></span>':'');
  dev.innerHTML='<div class="body">'+top+
    '<div class="bezel">'+(model==="mandi"?'<span class="lamp"></span>':'')+'<div class="scr'+(M.ep?' ep':'')+'" aria-live="polite"></div></div>'+
    '<div class="keys">'+keysHtml+'</div>'+
    '<div class="label">SEALBOX '+model.toUpperCase()+'</div>'+
    (model==="pro"?'<span class="nfc">'+'<svg width="12" height="12" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 8a6 6 0 0 1 0 8M10 5a10 10 0 0 1 0 14M14 2.5a14 14 0 0 1 0 19"/></svg>TAP</span>':'')+
    '</div>';
  root.appendChild(dev);
  var scr=dev.querySelector(".scr"), led=dev.querySelector(".led,.bar");

  function clearT(){st.timers.forEach(clearTimeout);st.timers=[];}
  function later(fn,ms){st.timers.push(setTimeout(fn,SB.reduce?Math.min(ms,250):ms));}
  function setLed(s){if(led)led.className=(model==="mandi"?"led":"bar")+(s?" s-"+s:"");}
  function flash(){if(!M.ep||SB.reduce)return;scr.classList.remove("epaper-flash");void scr.offsetWidth;scr.classList.add("epaper-flash");}
  function fmt(n){return Number(n||0).toLocaleString("en-IN",{minimumFractionDigits:model==="mandi"?0:2,maximumFractionDigits:2});}
  function val(){return Math.round(Number(st.amt||0)*100)/100;}
  function say(hi,en){st.lastVoice=[hi,en];if(opts.voice)opts.voice.textContent=hi?"Voice: “"+hi+"” / "+en:"";}
  function log(m){if(!opts.log)return;var t=new Date().toTimeString().slice(0,8);opts.log.textContent=t+"  "+m+"\n"+opts.log.textContent;}
  function toast(m,bad){var t=document.createElement("div");t.className="ui-toast"+(bad?" bad":"");t.textContent=m;scr.appendChild(t);requestAnimationFrame(function(){t.classList.add("show");});setTimeout(function(){t.classList.remove("show");setTimeout(function(){t.remove();},300);},3200);}
  function ref(){var ch="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",s="SB",a=new Uint32Array(10);try{crypto.getRandomValues(a);}catch(e){for(var i=0;i<10;i++)a[i]=Math.random()*1e9;}for(var j=0;j<10;j++)s+=ch[a[j]%ch.length];return s;}
  function status(){
    var ic='<span class="ic">';
    if(model==="pro")ic+='<span title="Store network">'+ICON.lan+'</span>';
    ic+='<span title="Phone link" style="opacity:'+(st.phone?1:.3)+'">'+ICON.bt+'</span>';
    if(model==="dukaan"&&st.printer)ic+='<span title="Printer">'+ICON.print+'</span>';
    ic+=bat(M.battery)+'</span>';
    var left=model==="mandi"?(M.battery+"%"):model==="dukaan"?"10:42":"10:42  Asha";
    return '<div class="ui-status"><span>'+left+'</span>'+ic+'</div>';
  }
  function foot(a,b){return '<div class="ui-foot"><span>'+a+'</span><span>'+b+'</span></div>';}

  function entry(){
    st.mode="entry";setLed("");
    var a=st.amt, shown=a?(a.indexOf(".")>=0?Number(a.split(".")[0]||0).toLocaleString("en-IN")+"."+a.split(".")[1]:Number(a).toLocaleString("en-IN")):"0";
    var hint=a?(st.big?'Large amount. Press <b>✓</b> again':'Press <b>✓</b> to show QR'):(st.last&&model==="mandi"?'Press <b>✓</b> to repeat ₹'+fmt(st.last):'Type the amount');
    if(model==="pro"){
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-tabs"><span class="on">Sale</span><span data-tab="tip">'+(st.tip?"Tip 10% ✓":"Tip")+'</span><span data-tab="refund">Refund</span><span data-tab="shift">Shift</span></div>'+
        '<div class="ui-amt" style="font-size:16cqw;margin-top:1cqw"><span class="rs">₹</span>'+shown+'</div>'+
        '<div class="ui-hint" style="font-size:4.6cqw">'+(st.tip&&a?'+ tip ₹'+fmt(val()*0.1)+' = ₹'+fmt(val()*1.1)+' · ':'')+'Bill #'+st.bill+' · '+(a?'press ✓ Confirm':'or send from billing')+'</div>'+
        '<div class="ui-keypad">'+["1","2","3","4","5","6","7","8","9",".","0","del"].map(function(k){return '<button type="button" data-k="'+k+'"'+(isStatic?' tabindex="-1"':'')+' aria-label="'+(k==="del"?"Delete":k)+'">'+(k==="del"?"⌫":k)+'</button>';}).join("")+'</div></div>';
    }else{
      scr.innerHTML='<div class="ui">'+status()+'<div class="ui-name">'+M.payee+'</div>'+
        '<div class="ui-amt"><span class="rs">₹</span>'+shown+'</div><div class="ui-hint">'+hint+'</div>'+
        foot(model==="mandi"?"Bill "+st.bill:"Bill #"+st.bill+(st.khata?" · Khata: "+st.khata:""), model==="mandi"?"Day ₹2,340":"Today ₹18,420")+'</div>';
    }
    bindScreen();
  }
  function qrSize(){return model==="mandi"?62:model==="dukaan"?52:58;}
  function showQR(again){
    var v=val();
    if(!(v>0)){ if(model==="mandi"&&st.last){st.amt=String(st.last);v=val();} else {toast("Type the amount first");return;} }
    var limit=model==="mandi"?2000:20000;
    if(!again&&v>=limit&&!st.big){st.big=true;entry();say("","");log("Large amount ₹"+fmt(v)+": asking for a second ✓");return;}
    st.big=false;clearT();st.ref=ref();st.mode="qr";
    var amt=v.toFixed(2);
    var uri="upi://pay?pa="+M.vpa+"&pn="+encodeURIComponent(M.payee)+"&am="+amt+"&cu=INR&tr="+st.ref+"&tn="+encodeURIComponent("Bill "+st.bill);
    var m=SB.qrMatrix(uri)||SB.fakeMatrix(33), n=m.length, sz=qrSize();
    var q='<div class="q" style="width:'+sz+'cqw;height:'+sz+'cqw"><svg viewBox="0 0 '+(n+2)+' '+(n+2)+'" role="img" aria-label="Demo UPI QR for ₹'+fmt(v)+'"><rect width="'+(n+2)+'" height="'+(n+2)+'" fill="'+(M.ep?"#ECECE4":"#fff")+'"/><path fill="#111" d="'+SB.qrPath(m,1,1,n)+'"/></svg><div class="demo-stamp"><span>DEMO</span></div></div>';
    var tot=st.tip&&model==="pro"?v*1.1:v;
    var meta='<div class="meta"><div><div class="l">Pay</div><div class="a">₹'+fmt(tot)+'</div></div>'+
      (model!=="mandi"?'<div><div class="l">To</div><div class="v">'+M.payee+'</div></div>':'')+
      (st.khata&&model==="dukaan"?'<div><div class="l">Khata</div><div class="v">'+st.khata+'</div></div>':'')+
      '<div><div class="l">Bill</div><div class="v">#'+st.bill+'</div></div></div>';
    var name=model==="mandi"?'<div class="ui-name">'+M.payee+'</div>':'';
    scr.innerHTML='<div class="ui">'+status()+name+'<div class="ui-qr">'+q+meta+'</div>'+
      '<div class="ui-banner b-wait">'+ICON.wait+'<span>'+(st.phone?'Waiting for payment':'Phone away, will confirm later')+'</span></div></div>';
    flash();setLed(st.phone?"wait":"warn");
    say("₹"+fmt(tot)+" ka QR tayyar hai","QR for ₹"+fmt(tot)+" is ready");
    log("QR shown  ₹"+fmt(tot)+"  ref="+st.ref+"  bill="+st.bill);
    sync();
  }
  function full(kind,glyph,t1,t2,t3,extra){scr.innerHTML='<div class="ui-full '+kind+'"><div class="g">'+glyph+'</div><div class="t1">'+t1+'</div><div class="t2">'+t2+'</div>'+(t3?'<div class="t3">'+t3+'</div>':'')+(extra||'')+'</div>';flash();}
  function utr(){var s="5";for(var i=0;i<11;i++)s+=Math.floor(Math.random()*10);return s;}
  function paid(note){
    var v=st.tip&&model==="pro"?val()*1.1:val(),u=utr();st.counter++;st.mode="paid";
    full("ok",ICON.ok,"₹"+fmt(v),"मिल गए · received","UTR "+u+(model==="mandi"?"":" · Bill #"+st.bill));
    setLed("ok");say("₹"+fmt(v)+" mil gaye","₹"+fmt(v)+" received");
    log("PAID  ref="+st.ref+"  utr="+u+"  counter="+st.counter+"  signature OK"+(note?"  ("+note+")":""));
    if(model==="dukaan"&&st.printer)log("Receipt sent to Bluetooth printer");
    st.last=val();
    later(function(){st.bill++;st.amt="";st.khata=null;entry();say("","");},6000);sync();
  }
  function failed(){st.mode="failed";full("bad",ICON.bad,"Not paid","पैसे नहीं आए · ask to try again","No money left the customer’s account");setLed("bad");say("Payment nahi hua","Payment not received");log("Declined by customer's bank  ref="+st.ref);later(function(){showQR(true);},5000);sync();}
  function pending(){
    st.mode="pending";
    full("warn",ICON.wait,"Checking…","सामान अभी न दें · don’t hand over yet","",'<div class="ui-steps"><div class="on" data-s="1"><b>0 s</b>Sent to bank</div><div data-s="2"><b>15 s</b>No reply, pending</div><div data-s="3"><b>90 s</b>Status check 1 of 3</div><div data-s="4"><b>OK</b>Bank confirms</div></div>');
    setLed("warn");say("Bank se confirm ho raha hai","Checking with the bank");log("No reply in 15 s: PENDING. Next check at 90 s.");
    [[1200,2],[3000,3],[4800,4]].forEach(function(p){later(function(){var e=scr.querySelector('[data-s="'+p[1]+'"]');if(e)e.classList.add("on");if(p[1]===3)log("Status check 1 of 3");},p[0]);});
    later(function(){paid("after status check");},5800);sync();
  }
  function verify(next){st.mode="verifying";var b=scr.querySelector(".ui-banner span");if(b)b.textContent="Customer paid, confirming…";log("Customer entered UPI PIN");sync();later(next,1600);}
  function fp(){
    var v=val(); if(!(v>0)){toast("Type the amount, then press 123");return;}
    clearT();if(!st.ref)st.ref=ref();st.mode="fp";
    scr.innerHTML='<div class="ui">'+status()+'<div class="ui-name">Basic phone? Pay by number</div>'+
      '<div style="font:800 15cqw/1 var(--f-body);margin-top:2cqw">₹'+fmt(v)+'</div>'+
      '<div style="font:700 9cqw/1.1 var(--f-body);letter-spacing:.02em">'+M.phone+'</div>'+
      '<div class="ui-hint" style="text-align:left;font-size:5cqw">'+M.payee+'. Use UPI 123PAY: call your bank’s 123PAY number or open UPI on your phone.</div>'+
      '<div class="ui-banner b-wait" style="margin-top:auto">'+ICON.wait+'<span>Waiting for payment</span></div></div>';
    flash();setLed("wait");say("Is number par ₹"+fmt(v)+" bhejein","Send ₹"+fmt(v)+" to this number");log("123 mode for basic phones  ₹"+fmt(v));sync();
  }
  function cancel(){clearT();st.amt="";st.big=false;st.khata=null;entry();say("","");log("Cancelled");sync();}
  function press(k){
    if(isStatic)return;
    if(k==="x")return cancel();
    if(k==="ok"){ if(st.mode==="entry")return showQR(); if(st.mode==="fp")return showQR(true); return; }
    if(k==="home")return cancel();
    if(k==="fp"){ if(st.mode==="entry"||st.mode==="qr")return fp(); return; }
    if(k==="voice"){ if(st.lastVoice&&st.lastVoice[0]){say(st.lastVoice[0],st.lastVoice[1]);log("Repeat voice");} return; }
    if(k==="bill"&&st.mode==="entry"){st.bill++;entry();toast("Next bill: #"+st.bill);return;}
    if(k==="khata"&&st.mode==="entry"){st.khata=st.khata?null:"Meena (₹1,240 due)";entry();toast(st.khata?"Khata: Meena, ₹1,240 due":"Khata removed");return;}
    if(k==="print"){toast(st.printer?"Last receipt sent to printer":"No printer paired");log("Print last receipt");return;}
    if(st.mode!=="entry")return;
    var a=st.amt;
    if(k==="del")a=a.slice(0,-1);
    else if(k==="."){if(model==="mandi")return;if(a.indexOf(".")<0)a=(a||"0")+".";}
    else if(k==="00"){if(!a||a.indexOf(".")>=0)return;a+= "00";}
    else { if(a.indexOf(".")>=0){if(a.split(".")[1].length>=2)return;}else if(a==="0")a=""; a+=k; }
    var intPart=a.split(".")[0];if(intPart.length>M.maxDigits)return;
    st.amt=a;st.big=false;entry();
  }
  function bindScreen(){
    scr.querySelectorAll(".ui-keypad button").forEach(function(b){b.addEventListener("click",function(){press(b.dataset.k);});});
    scr.querySelectorAll("[data-tab]").forEach(function(t){t.style.cursor="pointer";t.addEventListener("click",function(){
      var tb=t.dataset.tab; if(isStatic)return;
      if(tb==="tip"){st.tip=!st.tip;entry();}
      else if(tb==="refund"){toast("Refunds need the manager PIN");log("Refund tab: manager PIN required");}
      else if(tb==="shift"){toast("Shift (Asha): 64 sales, ₹48,210");}
    });});
  }
  dev.querySelectorAll(".keys .k").forEach(function(b){b.addEventListener("click",function(){press(b.dataset.k);});});

  /* demo controls */
  var C={};
  function sync(){
    if(!opts.controls)return;
    var waiting=st.mode==="qr"||st.mode==="fp";
    ["pay","fail","slow","shot","fake"].forEach(function(id){if(C[id])C[id].disabled=!waiting;});
    if(C.phone)C.phone.lastChild.textContent=st.phone?"Phone walks away":"Phone comes back";
  }
  if(opts.controls&&!isStatic){
    var defs=[["pay","Customer pays","var(--ok)"],["fail","Payment fails","var(--bad)"],["slow","Bank is slow","var(--warn)"],["shot","Customer shows a screenshot","var(--bad)"],["fake","Fake Bluetooth “PAID”","var(--bad)"],["phone","Phone walks away","var(--dukaan)"]];
    if(model==="mandi")defs.push(["lamp","Evening: night lamp","var(--mandi)"]);
    if(model==="dukaan")defs.push(["printer","Unpair printer","var(--dukaan)"]);
    if(model==="pro")defs.push(["lan","Store network drops","var(--pro)"]);
    var row=document.createElement("div");row.className="row";
    defs.forEach(function(d){var b=document.createElement("button");b.type="button";b.className="ctl";b.innerHTML='<i style="background:'+d[2]+'"></i><span>'+d[1]+'</span>';row.appendChild(b);C[d[0]]=b;});
    opts.controls.appendChild(row);
    C.pay.addEventListener("click",function(){ if(!st.phone){st.mode="unconfirmed";setLed("warn");toast("Money may have arrived. Phone is away, so the box will confirm when it returns.");log("Payment sent while phone away: unconfirmed");sync();return;} verify(paid); });
    C.fail.addEventListener("click",function(){verify(failed);});
    C.slow.addEventListener("click",function(){st.mode="verifying";log("Customer entered UPI PIN. Bank not answering…");sync();later(pending,1100);});
    C.shot.addEventListener("click",function(){toast("A screenshot is not proof. Still waiting for your bank.",true);log("Screenshot shown. No bank confirmation for "+st.ref+". Box stays blue.");say("Abhi payment nahi aaya","Payment not received yet");});
    C.fake.addEventListener("click",function(){toast("Blocked: Bluetooth “PAID” without your phone’s signature.",true);log("Unsigned PAID from unknown device. Signature check failed. Dropped.");});
    C.phone.addEventListener("click",function(){
      st.phone=!st.phone;log(st.phone?"Phone back in range":"Phone out of range. QR still works.");
      if(st.phone&&st.mode==="unconfirmed"){log("Phone checks bank for "+st.ref+": found");paid("confirmed late");return;}
      if(st.mode==="entry")entry(); else if(st.mode==="qr"){var b=scr.querySelector(".ui-banner span");if(b)b.textContent=st.phone?"Waiting for payment":"Phone away, will confirm later";setLed(st.phone?"wait":"warn");var ic=scr.querySelector(".ui-status");if(ic)ic.outerHTML=status();}
      sync();
    });
    if(C.lamp)C.lamp.addEventListener("click",function(){st.lamp=!st.lamp;dev.classList.toggle("lit",st.lamp);C.lamp.lastChild.textContent=st.lamp?"Turn night lamp off":"Evening: night lamp";log(st.lamp?"Night lamp on (lights the e-paper screen and keys)":"Night lamp off");});
    if(C.printer)C.printer.addEventListener("click",function(){st.printer=!st.printer;C.printer.lastChild.textContent=st.printer?"Unpair printer":"Pair printer";if(st.mode==="entry")entry();log(st.printer?"Bluetooth printer paired":"Printer unpaired");});
    if(C.lan)C.lan.addEventListener("click",function(){toast("Store network down. Switched to Bluetooth via the manager’s phone.");log("LAN lost: falling back to Bluetooth confirmation");});
    root.addEventListener("keydown",function(e){
      if(st.mode!=="entry"&&e.key!=="Escape")return;
      if(/^[0-9]$/.test(e.key))press(e.key); else if(e.key==="."&&model!=="mandi")press("."); else if(e.key==="Backspace")press("del"); else if(e.key==="Enter"){e.preventDefault();press("ok");} else if(e.key==="Escape")press("x");
    });
    root.tabIndex=0;
  }
  if(isStatic){ if(st.amt){showQR(true);setLed("wait");} else entry(); }
  else { entry(); log("Box ready. Type an amount, then press ✓."); sync(); }
  return {press:press};
};
})();
