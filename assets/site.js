/* Shared header, footer and small helpers for every SealBox page. */
(function(){
  "use strict";
  var NAV=[
    ["models.html","Models"],
    ["assembly.html","Inside the box"],
    ["payments.html","How payments work"],
    ["security.html","Security"],
    ["ecosystem.html","Ecosystem"],
    ["build.html","Build guide"],
    ["faq.html","FAQ"]
  ];
  var here=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  if(here==="")here="index.html";
  var modelPages=["mandi.html","dukaan.html","pro.html"];
  function cur(href){return href===here||(href==="models.html"&&modelPages.indexOf(here)>=0)?' aria-current="page"':"";}
  var head=document.getElementById("site-head");
  if(head){
    head.className="site-head";
    head.innerHTML='<div class="wrap"><a class="logo" href="index.html"><span class="logo-mark" aria-hidden="true"><i></i><i></i><i></i></span>SealBox</a>'+
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>'+
      '<nav class="nav" id="nav" aria-label="Main">'+NAV.map(function(n){return '<a href="'+n[0]+'"'+cur(n[0])+'>'+n[1]+'</a>';}).join("")+
      '<a class="cta" href="pricing.html"'+cur("pricing.html")+'>Pricing</a></nav></div>';
    var btn=head.querySelector(".menu-btn"),nav=head.querySelector(".nav");
    btn.addEventListener("click",function(){var o=nav.classList.toggle("open");btn.setAttribute("aria-expanded",String(o));btn.textContent=o?"Close":"Menu";});
  }
  var foot=document.getElementById("site-foot");
  if(foot){
    foot.className="site-foot";
    foot.innerHTML='<div class="wrap"><div class="cols">'+
      '<div><h4>Models</h4><a href="mandi.html">SealBox Mandi</a><a href="dukaan.html">SealBox Dukaan</a><a href="pro.html">SealBox Pro</a><a href="models.html">Compare models</a></div>'+
      '<div><h4>How it works</h4><a href="assembly.html">Inside the box</a><a href="payments.html">How payments work</a><a href="security.html">Security</a><a href="ecosystem.html">Ecosystem</a></div>'+
      '<div><h4>For builders</h4><a href="build.html">Build guide</a><a href="design.html">Design plan</a><a href="build.html#bom">Parts lists</a><a href="build.html#ble">Bluetooth protocol</a><a href="build.html#cert">Certification</a></div>'+
      '<div><h4>Buying</h4><a href="pricing.html">Pricing</a><a href="faq.html">FAQ</a><a href="sources.html">Sources</a></div>'+
      '</div><p>SealBox is a prototype under development. It is not certified by NPCI, RBI, BIS or WPC yet. Demo QR codes on this site point to a placeholder UPI ID and cannot receive money. Figures marked <span class="ev ev-a">assumed</span> are design targets, <span class="ev ev-r">reported</span> come from the sources page, <span class="ev ev-d">derived</span> are calculated.</p></div>';
  }
  /* QR helpers used by device.js and teardown.js */
  window.SB=window.SB||{};
  SB.qrMatrix=function(text){
    try{ if(typeof qrcode!=="function") return null;
      var q=qrcode(0,"M"); q.addData(text); q.make();
      var n=q.getModuleCount(),m=[];
      for(var r=0;r<n;r++){var row=[];for(var c=0;c<n;c++)row.push(q.isDark(r,c));m.push(row);}
      return m;
    }catch(e){return null;}
  };
  SB.fakeMatrix=function(n){
    var m=[],seed=11;
    for(var r=0;r<n;r++){var row=[];for(var c=0;c<n;c++){seed=(seed*9301+49297)%233280;row.push(seed/233280>.52);}m.push(row);}
    function f(R,C){for(var r=0;r<7;r++)for(var c=0;c<7;c++)m[R+r][C+c]=(r===0||r===6||c===0||c===6||(r>1&&r<5&&c>1&&c<5));}
    f(0,0);f(0,n-7);f(n-7,0);return m;
  };
  SB.qrPath=function(m,x0,y0,size){
    var n=m.length,s=size/n,d="";
    for(var r=0;r<n;r++){var c=0;while(c<n){if(m[r][c]){var c2=c;while(c2<n&&m[r][c2])c2++;
      d+="M"+(x0+c*s).toFixed(3)+" "+(y0+r*s).toFixed(3)+"h"+((c2-c)*s).toFixed(3)+"v"+s.toFixed(3)+"h-"+((c2-c)*s).toFixed(3)+"z";c=c2;}else c++;}}
    return d;
  };
  SB.reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
})();
