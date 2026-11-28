/* SealBox scroll-scrubbed exploded view. Scroll down to take the box apart, up to put it back.
   World units are millimetres. Isometric: X=(u-v)cos30, Y=(u+v)/2 - z. */
(function(){
"use strict";
var SB=window.SB||(window.SB={});
var NS="http://www.w3.org/2000/svg", C30=0.8660254;
function P(u,v,z){return [(u-v)*C30,(u+v)*0.5-z];}
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
function pts(a){return a.map(function(p){return p[0].toFixed(2)+","+p[1].toFixed(2);}).join(" ");}
function shade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;r=Math.round(r*f);g=Math.round(g*f);b=Math.round(b*f);return "#"+((1<<24)+(Math.min(255,r)<<16)+(Math.min(255,g)<<8)+Math.min(255,b)).toString(16).slice(1);}
function slab(g,r,z,h,c,o){
  o=o||{};var u0=r[0],v0=r[1],u1=r[2],v1=r[3],t=z+h,op=o.op==null?1:o.op,sw=o.stroke||"rgba(0,0,0,.28)";
  var common={stroke:sw,"stroke-width":.7,"vector-effect":"non-scaling-stroke","stroke-linejoin":"round","fill-opacity":op};
  function poly(points,fill){var a={points:pts(points),fill:fill};for(var k in common)a[k]=common[k];return el("polygon",a,g);}
  poly([P(u0,v1,t),P(u1,v1,t),P(u1,v1,z),P(u0,v1,z)],o.l||shade(c,.8));
  poly([P(u1,v0,t),P(u1,v1,t),P(u1,v1,z),P(u1,v0,z)],o.r||shade(c,.64));
  if(!o.noTop)poly([P(u0,v0,t),P(u1,v0,t),P(u1,v1,t),P(u0,v1,t)],o.top||c);
}
function flat(g,z){return el("g",{transform:"matrix("+C30+",0.5,"+(-C30)+",0.5,0,"+(-z)+")"},g);}
var A={
  rect:function(f,x,y,w,h,fill,rx,extra){var a={x:x,y:y,width:w,height:h,fill:fill};if(rx)a.rx=rx;for(var k in extra||{})a[k]=extra[k];return el("rect",a,f);},
  circ:function(f,x,y,r,fill,extra){var a={cx:x,cy:y,r:r,fill:fill};for(var k in extra||{})a[k]=extra[k];return el("circle",a,f);},
  text:function(f,x,y,s,size,fill,anchor,weight){var t=el("text",{x:x,y:y,"font-size":size,fill:fill,"text-anchor":anchor||"middle","font-weight":weight||700,"font-family":"Instrument Sans, Arial, sans-serif","dominant-baseline":"central"},f);t.textContent=s;return t;},
  qr:function(f,x,y,size,dark,light){var m=SB.qrMatrix("upi://pay?pa=demo@sealbox&pn=Demo&am=40.00&cu=INR&tr=SB7K2P9Q4M1X")||SB.fakeMatrix(29);A.rect(f,x-1,y-1,size+2,size+2,light||"#fff");el("path",{d:SB.qrPath(m,x,y,size),fill:dark||"#111"},f);},
  pads:function(f,cols,rows,gold){cols.forEach(function(u){rows.forEach(function(v){A.circ(f,u,v,3.2,gold||"#C9A54A");A.circ(f,u,v,1.6,"#146B45");});});}
};
function holePath(outer,holes){ // outer rect + holes in flat coords -> path d
  function r(q){return "M"+q[0]+" "+q[1]+"H"+q[2]+"V"+q[3]+"H"+q[0]+"Z";}
  return r(outer)+holes.map(r).join("");
}
var GOLD="#C9A54A",CHIP="#24292C",SILVER="#B9C1C5",BEIGE="#E3D4A2",WHITE="#EEF0EF";

/* ---------------- MODELS ---------------- */
var MODELS={};
var SHELL="#33322F",SHELL_TOP="#3B3A37",SHELL_IN="#1E1D1B";
function shellTray(g,fp,h,inset,bosses){
  slab(g,fp,0,h,SHELL,{top:SHELL_TOP});
  var f=flat(g,h);A.rect(f,fp[0]+inset,fp[1]+inset,fp[2]-fp[0]-2*inset,fp[3]-fp[1]-2*inset,SHELL_IN,4);
  bosses.forEach(function(p){A.circ(f,p[0],p[1],3.2,"#4A4844");A.circ(f,p[0],p[1],1.1,"#111");});
  A.rect(f,fp[0]+inset-1.4,fp[1]+inset-1.4,fp[2]-fp[0]-2*inset+2.8,fp[3]-fp[1]-2*inset+2.8,"none",5,{stroke:"#6A665F","stroke-width":.5,"stroke-dasharray":"2 1.5"});
  return f;
}
function sideCut(g,face,a,b,z0,z1,fill){ // face: "front" (v=v1) or "right" (u=u1)
  var p=face.f==="front"?[P(a,face.v,z0),P(b,face.v,z0),P(b,face.v,z1),P(a,face.v,z1)]:[P(face.u,a,z0),P(face.u,b,z0),P(face.u,b,z1),P(face.u,a,z1)];
  el("polygon",{points:pts(p),fill:fill||"#0E0E0D"},g);
}
function frontShell(g,fp,z0,h,holes,extra){
  slab(g,fp,z0,h,SHELL,{noTop:true});
  var f=flat(g,z0+h);
  el("path",{d:holePath(fp,holes),"fill-rule":"evenodd",fill:SHELL_TOP,stroke:"rgba(0,0,0,.35)","stroke-width":.6,"vector-effect":"non-scaling-stroke"},f);
  if(extra)extra(f);return f;
}

/* MANDI: 72 x 122 x 20 mm, Bluetooth only, 16 rubber keys */
(function(){
  var KU=[-23.25,-7.75,7.75,23.25], KV=[5,19.6,34.2,48.8], R=6.3;
  var leg=[["1","2","3","✕"],["4","5","6","⌫"],["7","8","9","123"],["VOL","0","00","✓"]];
  var fp=[-36,-61,36,61];
  MODELS.mandi={name:"Mandi",fp:fp,gap:28,lift:40,dims:"72 × 122 × 20 mm",
  layers:[
   {name:"Rear shell",sub:"graphite PC + ABS, hook slot",draw:function(g){
      var f=shellTray(g,fp,13,3,[[-30,-55],[30,-55],[-30,55],[30,55]]);
      for(var i=0;i<5;i++)A.rect(f,7+i*4.4,-40,1.6,14,"#0E0E0D",.8);
      A.rect(f,-26,2,40,1.2,"#2A2926");A.rect(f,-26,36,40,1.2,"#2A2926");
      A.rect(f,-20,-24,30,12,"#2A2926",2);
      sideCut(g,{f:"front",v:61},-4.5,4.5,4.5,7.7);
      sideCut(g,{f:"right",u:36},-56,-48,7,10,"#141413");
    },calls:[
      [-20,10,13,"Rear shell","graphite PC + ABS, 2 mm walls","Matte graphite hides dirt and scratches on a cart. Fine texture, UV-stable."],
      [30,55,13,"Screw bosses ×4","M2 × 6, tamper seal on one","A paper seal over one screw shows if the box was opened."],
      [16,-33,13,"Speaker slots","rear-firing, mesh behind","Five slots with a dust and water mesh behind them."],
      [0,61,6,"USB-C opening","bottom edge, faces down","Faces down so rain doesn’t run in. Any phone charger works."],
      [36,-52,8.5,"Hook slot","hang it on the cart pole","A moulded slot for a string, hook or lanyard."],
      [-34.6,10,13,"Gasket groove","silicone cord, IPX4 target","A silicone cord in this groove seals the two halves against splashes."],
      [-6,19,13,"Battery ribs","stop the cell moving",""],
      [-5,-18,13,"Label recess","serial, 5V⎓0.5A, WPC and BIS numbers","Model, serial, input rating, radio approval number and the e-waste symbol."]
    ]},
   {name:"Battery and speaker",sub:"1,000 mAh LiPo, 23 mm speaker",draw:function(g){
      slab(g,[-33,-58,33,58],2,1.2,"#4A4844");
      slab(g,[-25,2,25,36],3.2,7,"#B7BEC2",{top:"#C9CFD2"});
      var f=flat(g,10.2);A.text(f,0,15,"1000 mAh",5,"#3B4644");A.text(f,0,22,"3.7 V LiPo",3.6,"#55615F","middle",600);
      slab(g,[25,6,31,14],3.2,1.4,"#1C7A47");
      slab(g,[6,-42,30,-18],3.2,4.5,"#2A2F33",{top:"#33393D"});
      var s=flat(g,7.7);[10.5,7.8,5,2.4].forEach(function(r,k){A.circ(s,18,-30,r,k%2?"#444B50":"#1D2124");});
      slab(g,[-31,40,-25,46],3.2,3,"#F2F2F0");
    },calls:[
      [0,15,10.2,"LiPo cell","1,000 mAh, 3.7 V, 803450","5–7 days per charge with e-paper (target, to measure in the pilot). BIS-registered cells only."],
      [28,10,4.6,"Protection board","DW01 + 8205","Cuts off at over-charge, over-discharge and short circuit."],
      [-28,43,6.2,"JST-PH plug","keyed, can’t go in backwards",""],
      [18,-30,7.7,"Speaker","23 mm, 8 Ω, 1 W","Loud enough for ‘₹40 mil gaye’ in a busy mandi."],
      [6,-20,7.7,"Acoustic gasket","seals speaker to the shell",""],
      [-30,-30,3.2,"Mid-frame","holds the heavy parts",""]
    ]},
   {name:"Main board",sub:"ESP32-C3, Bluetooth LE only",draw:function(g){
      slab(g,[-33,-58,33,58],9,1.6,"#146B45",{top:"#18784E"});
      var f=flat(g,10.6);
      for(var u=-28;u<=28;u+=8)el("path",{d:"M"+u+" -56V56",stroke:"#1C8457","stroke-width":.35},f);
      KU.forEach(function(u){KV.forEach(function(v){A.circ(f,u,v,3.6,GOLD);A.circ(f,u,v,1.8,"#146B45");A.circ(f,u,v,.8,GOLD);});});
      A.rect(f,-17,-50,34,38,"none",1,{stroke:"#1C8457","stroke-width":.8});
      [-6,-2,2,6].forEach(function(u){A.circ(f,u-20,-5,1,GOLD);});
      A.rect(f,22,-58,10,4,"#1E6B48");
      slab(g,[20,-56,33,-40],10.6,2.4,SILVER,{top:"#C9D0D3"});
      var m=flat(g,13);A.rect(m,20,-56,13,4,"#1E6B48");el("path",{d:"M21 -54h2v-1.4h2v1.4h2v-1.4h2v1.4h2",stroke:GOLD,"stroke-width":.5,fill:"none"},m);A.text(m,26.5,-46,"C3",3.4,"#2C3634");
      slab(g,[-4.5,53,4.5,58],10.6,3.2,"#AEB6BA");
      slab(g,[8,50,13,54],10.6,1,CHIP);slab(g,[-14,50,-10,53],10.6,.9,CHIP);slab(g,[22,-34,26,-30],10.6,.9,CHIP);
      slab(g,[-10,-10,10,-6],10.6,1.2,BEIGE);
      slab(g,[-30,-58,-26,-55],10.6,1.4,WHITE);slab(g,[-14,-57,-10,-54],10.6,1.4,WHITE);slab(g,[10,-57,14,-54],10.6,1.4,WHITE);
      slab(g,[-31,-50,-27,-46],10.6,1.6,"#2B2B2B");slab(g,[-31,40,-25,46],10.6,4,"#F2F2F0");
      slab(g,[-32,6,-28,18],10.6,.8,"#0F5536");
    },calls:[
      [26.5,-46,13,"ESP32-C3-MINI-1","Bluetooth LE 5 only, 4 MB flash","RISC-V chip, Bluetooth LE 5. Wi-Fi is never switched on in Mandi firmware. Pre-certified module. Secure boot, flash encryption and an eFuse HMAC key."],
      [26.5,-55,13,"PCB antenna","top-right corner, clear of the screen","Corner placement keeps the antenna away from the e-paper and the battery for 10 m+ range."],
      [0,55.5,13.8,"USB-C socket","charging + factory flashing",""],
      [10.5,52,11.6,"Charger IC","TP4056-class, 500 mA","Charges from any 5 V phone charger while you keep selling."],
      [-12,51.5,11.5,"3.3 V regulator","ME6211, tiny standby current","Low standby current is what makes a week of battery possible."],
      [24,-32,11.5,"Audio amplifier","NS4168, I2S class-D","Voice clips are stored in flash."],
      [0,-8,11.8,"E-paper connector","24-pin FPC",""],
      [7.75,19.6,10.6,"Key contacts ×16","gold rings under each key","A carbon pill on the rubber key shorts each gold pad. This is the cheapest reliable key there is: no switches to buy."],
      [-30,12,11.4,"Key resistor ladder","16 keys on 2 analog pins","Every key gives a different voltage, so 16 keys need only two chip pins."],
      [-28,-56.5,12,"Status LED","RGB, feeds the light bar",""],
      [0,-55.5,12,"Night lamp LEDs ×2","light the screen after dark","E-paper has no backlight, so two white LEDs shine down across it."],
      [-29,-48,12.2,"Boot and reset","reached through a pinhole",""],
      [-28,43,14.6,"Battery socket","JST-PH",""],
      [-20,-5,10.6,"Test pads","pogo-pin factory test",""]
    ]},
   {name:"E-paper screen",sub:"1.54 in, 200 × 200, black on white",draw:function(g){
      slab(g,[-18.6,-48,18.6,-14],12.4,1.2,"#D9DAD3",{top:"#E7E8E1"});
      var f=flat(g,13.6);A.rect(f,-14,-45,28,28,"#E8E7DF");A.qr(f,-9.5,-43.5,19,"#151515","#E8E7DF");A.text(f,0,-20.5,"₹40",3.6,"#111");
      A.rect(f,-6,-16,12,1.4,"#2B2B2B");
      slab(g,[-6,-14,6,-6],11.2,.4,"#D8A84A",{op:.95});
    },calls:[
      [0,-34,13.6,"Active area","27.6 mm square, 200 × 200 px","QR at about 5 px per module. Scans from 10–25 cm (to test)."],
      [-16,-46,13.6,"E-paper panel","readable in direct sun","Reflects light like paper, so the noon sun makes it clearer, not darker."],
      [0,-15.3,13.6,"Driver on glass","SSD1681",""],
      [0,-10,11.6,"Ribbon cable","folds down to the board",""],
      [14,-20,13.6,"Holds an image unpowered","shows ‘Closed’ when off","The firmware draws a ‘Closed’ screen before sleeping so an old QR is never left up."]
    ]},
   {name:"Rubber keypad",sub:"16 round keys, one silicone sheet",draw:function(g){
      slab(g,[-32,-2,32,56],11.2,1,"#2E2D2B");
      KV.forEach(function(v,ri){KU.forEach(function(u,ci){
        var c=(ri===3&&ci===3)?"#3E8E5A":(ri===0&&ci===3)?"#D9631B":"#CFCBC3";
        slab(g,[u-R*.86,v-R*.86,u+R*.86,v+R*.86],12.2,3,c,{top:shade(c,1.06)});
        var f=flat(g,15.2);A.circ(f,u,v,R*.8,shade(c,1.08));var L=leg[ri][ci];A.text(f,u,v,L,L.length>1?2.6:4.2,(c==="#CFCBC3")?"#262523":"#FFFFFF");
        if(L==="5")A.circ(f,u,v+2.7,.55,"#262523");
      });});
      slab(g,[-12,-58,12,-55],11.2,2.4,"#FFF6D6",{op:.75});
      slab(g,[-30,-58,-26,-55],11.2,4,"#DDEFF6",{op:.7});
    },calls:[
      [23.25,48.8,15.2,"✓ Show QR","green, bottom right","Where the right thumb rests. With no amount typed, ✓ offers the last amount again."],
      [23.25,5,15.2,"✕ Cancel","orange, top right","Calculator convention: clear is top right."],
      [-7.75,19.6,15.2,"Tactile dot on 5","find keys without looking",""],
      [23.25,34.2,15.2,"123 key","number mode for basic phones",""],
      [-23.25,48.8,15.2,"VOL key","tap: repeat voice; hold: volume",""],
      [-32,26,12.2,"Silicone sheet","one piece, 60 Shore A, sealed","One rubber sheet is the cheapest keypad to make at volume and seals out rain. Laser-etched legends don’t wear off."],
      [-28,-56.5,15.2,"Light pipe","carries the status colour",""],
      [0,-56.5,13.6,"Lamp diffuser","spreads the night lamp",""]
    ]},
   {name:"Window lens",sub:"0.8 mm PC, hard-coated",draw:function(g){
      slab(g,[-20,-50,20,-12],14.6,.8,"#CFE6EE",{op:.3,stroke:"rgba(160,210,225,.8)"});
      var f=flat(g,15.4);el("path",{d:"M-16 -16 L2 -46 L8 -46 L-10 -16 Z",fill:"rgba(255,255,255,.35)"},f);
    },calls:[
      [0,-31,15.4,"Window lens","polycarbonate, anti-scratch",""],
      [-18,-14,15.4,"Waterproof tape","seals lens to shell",""]
    ]},
   {name:"Front shell",sub:"graphite, light bar, 16 key holes",draw:function(g){
      var holes=[[-17.4,-48.4,17.4,-13.6]];KV.forEach(function(v){KU.forEach(function(u){holes.push([u-6.6,v-6.6,u+6.6,v+6.6]);});});
      frontShell(g,fp,15.6,3.4,holes,function(f){A.rect(f,-12,-57.2,24,1.4,"#E5A000",.7);A.text(f,0,-5.4,"sealbox",2.8,"#77736C");A.rect(f,23,-57,6,1.2,"#1A1918",.6);});
    },calls:[
      [-30,-25,19,"Front shell","graphite PC + ABS",""],
      [0,-57,19,"Light bar","marigold at rest; blue, green, amber, red for payments","The one place Mandi’s marigold colour appears."],
      [0,-31,19,"Screen window","35 × 35 mm",""],
      [0,-5.4,19,"Wordmark","debossed, not printed",""],
      [26,-56.4,19,"Reset pinhole","for a paper clip",""]
    ]}
  ]};
})();

/* DUKAAN: 78 x 134 x 22 mm, Bluetooth + Wi-Fi, 3.5" touch */
(function(){
  var fp=[-39,-67,39,67];
  MODELS.dukaan={name:"Dukaan",fp:fp,gap:32,lift:52,dims:"78 × 134 × 22 mm",
  layers:[
   {name:"Rear shell",sub:"graphite, stand, wall keyholes",draw:function(g){
      var f=shellTray(g,fp,15,3,[[-33,-61],[33,-61],[-33,61],[33,61]]);
      A.rect(f,-14,24,28,22,"#2A2926",3);A.rect(f,-20,-30,40,3,"#2A2926",1.5);
      sideCut(g,{f:"front",v:67},-4.5,4.5,5,8.2);
      sideCut(g,{f:"right",u:39},-37,-29,8,11,"#141413");sideCut(g,{f:"right",u:39},-27,-19,8,11,"#141413");
    },calls:[
      [-26,0,15,"Rear shell","graphite PC + ABS, 2.2 mm",""],
      [0,35,15,"Fold-out stand","tilts the screen 20° to the customer",""],
      [0,-28.5,15,"Wall keyholes","two screws, 40 mm apart",""],
      [0,67,6.6,"USB-C","charging + billing PC link","Carries data too: billing software sends the amount over USB."],
      [39,-28,9.5,"Volume buttons","side, + and −",""],
      [33,61,15,"Screw bosses ×4","M2, tamper seal",""]
    ]},
   {name:"Battery and speaker",sub:"3,000 mAh LiPo, 28 mm speaker",draw:function(g){
      slab(g,[-36,-64,36,64],2,1.2,"#4A4844");
      slab(g,[-20,-50,20,10],3.2,10,"#B7BEC2",{top:"#C9CFD2"});
      var f=flat(g,13.2);A.text(f,0,-22,"3000 mAh",5,"#3B4644");A.text(f,0,-15,"3.7 V LiPo",3.6,"#55615F","middle",600);
      slab(g,[20,-10,26,-2],3.2,1.4,"#1C7A47");
      slab(g,[-14,40,14,62],3.2,5,"#2A2F33",{top:"#33393D"});
      var s=flat(g,8.2);[10,7.5,5,2.4].forEach(function(r,k){A.circ(s,0,51,r,k%2?"#444B50":"#1D2124");});
    },calls:[
      [0,-22,13.2,"LiPo cell","3,000 mAh, 104060","About two shop days with the screen dimming between sales (target). A pouch cell fits a 22 mm body; an 18650 would not."],
      [23,-6,4.6,"Protection board","IS 16046-2 battery safety",""],
      [0,51,8.2,"Speaker","28 mm, 2 W, sealed box",""],
      [-34,20,3.2,"Mid-frame","steel insert stiffens the body",""]
    ]},
   {name:"Main board",sub:"ESP32-S3, Bluetooth LE + Wi-Fi",draw:function(g){
      slab(g,[-36,-64,36,64],13,1.6,"#146B45",{top:"#18784E"});
      var f=flat(g,14.6);
      for(var i=0;i<6;i++)A.rect(f,-15+i*6,-64,3,1.8,"#EEF0EF");
      slab(g,[-35,-64,-17,-38.5],14.6,3,SILVER,{top:"#C9D0D3"});
      var m=flat(g,17.6);A.rect(m,-35,-64,18,6,"#1E6B48");A.text(m,-26,-49,"S3",4,"#2C3634");
      slab(g,[-5,60,5,64],14.6,3.2,"#AEB6BA");
      slab(g,[14,-50,22,-42],14.6,1,CHIP);slab(g,[24,-50,30,-44],14.6,1,CHIP);
      slab(g,[-14,22,14,27],14.6,1.2,BEIGE);slab(g,[18,22,28,26],14.6,1.2,BEIGE);
      slab(g,[-21,33,-15,39],14.6,2,"#2B2B2B");slab(g,[10,33,16,39],14.6,2,"#2B2B2B");
      slab(g,[33,-37,36,-31],14.6,2,"#2B2B2B");slab(g,[33,-27,36,-21],14.6,2,"#2B2B2B");
      slab(g,[24,-6,30,0],14.6,3.6,"#F2F2F0");slab(g,[-30,50,-24,56],14.6,3.6,"#F2F2F0");slab(g,[-6,44,6,50],14.6,1,CHIP);
    },calls:[
      [-26,-49,17.6,"ESP32-S3-WROOM-1","Wi-Fi + Bluetooth LE 5, 8 MB flash","Wi-Fi confirms payments straight from the shop’s network. Bluetooth links the owner and staff phones and the printer."],
      [-26,-62,17.6,"Antenna end","above the screen, clear of metal",""],
      [18,-46,15.6,"Charger IC","1 A, from USB-C",""],
      [27,-47,15.6,"3.3 V regulator","",""],
      [0,-46,14.6,"Light bar LEDs ×6","WS2812, top edge",""],
      [0,24.5,15.8,"Display connector","SPI, ST7796",""],
      [23,24,15.8,"Touch connector","I2C, FT6336U",""],
      [-18,36,16.6,"✕ key switch","sealed tactile switch",""],
      [13,36,16.6,"✓ key switch","sealed tactile switch",""],
      [34.5,-29,16.6,"Side switches","volume + and −",""],
      [0,47,15.6,"Audio amplifier","NS4168",""],
      [0,62,17.8,"USB-C","USB serial to billing PC",""],
      [27,-3,18.2,"Battery socket","",""],
      [-27,53,18.2,"Speaker socket","",""]
    ]},
   {name:"Touch screen",sub:"3.5 in IPS, 320 × 480, portrait",draw:function(g){
      slab(g,[-27,-58,27,21],16,2.8,"#1E2426",{top:"#F4F6F5"});
      var f=flat(g,18.8);A.rect(f,-24.5,-55,49,73.5,"#FFFFFF");A.text(f,-21,-51.5,"Sharma General Store",2.4,"#55625F","start",600);
      A.qr(f,-17,-47,34,"#111","#fff");A.text(f,0,-6,"₹240.00",6,"#14201E");A.text(f,0,0,"Bill #1042",2.6,"#55625F","middle",600);
      A.rect(f,-21,8,42,6,"#E4F2F8",1.5);A.text(f,0,11,"Waiting for payment",2.8,"#0B5A72");
      slab(g,[-8,21,8,27],14.6,.4,"#D8A84A");
    },calls:[
      [0,-30,18.8,"IPS panel","3.5 in, 320 × 480, 450 nits","Portrait suits a big QR above the amount. Wide viewing angle for customers scanning from the side."],
      [0,-6,18.8,"White interface","black digits, colour only for state",""],
      [0,11,18.8,"Status line","colour + words + icon",""],
      [-27,0,17.4,"LED backlight","auto-dims between sales",""],
      [0,24,15,"Display FPC","",""]
    ]},
   {name:"Touch glass",sub:"1.1 mm glass with touch sensor",draw:function(g){
      slab(g,[-29,-60,29,23],18.8,1.1,"#CFE6EE",{op:.3,stroke:"rgba(160,210,225,.8)"});
      var f=flat(g,19.9);for(var u=-26;u<=26;u+=6)el("path",{d:"M"+u+" -58V21",stroke:"rgba(170,230,245,.35)","stroke-width":.3},f);
      el("path",{d:"M-24 18 L4 -56 L12 -56 L-16 18 Z",fill:"rgba(255,255,255,.3)"},f);
      slab(g,[-6,23,6,28],18.2,.4,"#D8A84A");
    },calls:[
      [0,-20,19.9,"Capacitive touch glass","FT6336U, wet-finger mode","Keys on screen are 15 mm wide. Works with damp fingers; ✕ and ✓ are also physical for wet hands."],
      [0,-58,19.9,"Anti-glare etch","",""],
      [0,25.5,18.6,"Touch FPC","6-pin I2C",""]
    ]},
   {name:"Keys and light pipe",sub:"two silicone keys, light bar diffuser",draw:function(g){
      slab(g,[-29,30,-7,43],16.6,3,"#D9631B",{top:"#E2722D"});slab(g,[-3,30,29,43],16.6,3,"#3E8E5A",{top:"#4A9C66"});
      var f=flat(g,19.6);A.text(f,-18,36.5,"✕",5,"#fff");A.text(f,13,36.5,"✓",5,"#fff");
      slab(g,[-12,-63.5,12,-62],17,2,"#DDEFF6",{op:.7});
    },calls:[
      [-18,36.5,19.6,"✕ Cancel","physical, orange",""],
      [13,36.5,19.6,"✓ Confirm","physical, green, the widest key","The most important action always works, even with wet hands."],
      [0,-62.7,19,"Light bar diffuser","peacock blue at rest",""]
    ]},
   {name:"Front shell",sub:"graphite, window, two key holes",draw:function(g){
      frontShell(g,fp,19.9,2.1,[[-26,-57,26,20.5],[-29.6,29.4,-6.4,43.6],[-3.6,29.4,29.6,43.6]],function(f){A.rect(f,-12,-63.4,24,1.3,"#0B6E83",.6);A.text(f,0,54,"sealbox",2.8,"#77736C");for(var i=0;i<5;i++)A.rect(f,-8+i*3.6,59.5,1.4,3.2,"#1A1918",.7);});
    },calls:[
      [-33,-20,22,"Front shell","graphite PC + ABS",""],
      [0,-62.7,22,"Light bar","peacock blue at rest",""],
      [0,61,22,"Speaker slots","front-firing",""],
      [0,54,22,"Wordmark","debossed",""]
    ]}
  ]};
})();

/* PRO: 116 x 160 x 26 mm, Wi-Fi only, 4" touch */
(function(){
  var fp=[-58,-80,58,80];
  MODELS.pro={name:"Pro",fp:fp,gap:36,lift:62,dims:"116 × 160 × 26 mm",
  layers:[
   {name:"Rear shell",sub:"graphite, VESA 75, lock slot, dock pins",draw:function(g){
      var f=shellTray(g,fp,19,3,[[-51,-73],[51,-73],[-51,73],[51,73]]);
      [[-37.5,-37.5],[37.5,-37.5],[-37.5,37.5],[37.5,37.5]].forEach(function(p){A.circ(f,p[0],p[1],2.6,"#55524D");});
      for(var i=0;i<5;i++)A.circ(f,-16+i*8,70,1.8,GOLD);
      A.rect(f,-12,-8,24,14,"#2A2926",2);
      sideCut(g,{f:"front",v:80},-5,5,7,10.4);
      sideCut(g,{f:"right",u:58},30,36,9,12);
    },calls:[
      [-40,0,19,"Rear shell","PC + ABS, 2.6 mm",""],
      [37.5,37.5,19,"VESA 75 mount","fits standard POS arms",""],
      [58,33,10.5,"Lock slot","cable lock against theft",""],
      [0,80,8.7,"USB-C","power + POS link",""],
      [0,70,19,"Dock pins ×5","charge and data from the dock",""],
      [0,-1,19,"Tamper switch boss","opening wipes the keys",""],
      [-30,40,19,"No network port","Pro is Wi-Fi only","No Ethernet socket: one less part to fail and to seal."]
    ]},
   {name:"Battery and speaker",sub:"2 × 18650, fuel gauge, 36 mm speaker",draw:function(g){
      slab(g,[-55,-77,55,77],2,1.2,"#4A4844");
      slab(g,[-33,34,32,52],3.2,16,"#2F6FB5",{top:"#3A84D1"});slab(g,[-33,55,32,73],3.2,16,"#2F6FB5",{top:"#3A84D1"});
      var f=flat(g,19.2);A.text(f,0,43,"18650  2600 mAh",4.4,"#EAF2FF");A.text(f,0,64,"18650  2600 mAh",4.4,"#EAF2FF");
      slab(g,[10,-62,46,-26],3.2,8,"#2A2F33",{top:"#33393D"});
      var s=flat(g,11.2);[14,10,6,3].forEach(function(r,k){A.circ(s,28,-44,r,k%2?"#444B50":"#1D2124");});
      slab(g,[-50,-60,-24,-44],3.2,1.6,"#1C7A47");
    },calls:[
      [0,43,19.2,"2 × 18650 cells","5,200 mAh, in parallel","A full day off the dock (target)."],
      [-37,-52,4.8,"BMS + fuel gauge","MAX17048, true %",""],
      [28,-44,11.2,"Speaker","36 mm, 3 W",""],
      [-50,10,3.2,"Chassis","aluminium-reinforced",""]
    ]},
   {name:"Main board",sub:"ESP32-S3, Wi-Fi only, 4-layer",draw:function(g){
      slab(g,[-55,-77,55,77],19,1.6,"#1C2326",{top:"#22292C"});
      var f=flat(g,20.6);
      for(var i=0;i<8;i++)A.rect(f,-21+i*6,-77,3,1.8,"#EEF0EF");
      for(var x=-50;x<=50;x+=10)el("path",{d:"M"+x+" -74V74",stroke:"#2B3437","stroke-width":.35},f);
      slab(g,[-54,-77,-36,-51],20.6,3,SILVER,{top:"#C9D0D3"});
      var m=flat(g,23.6);A.rect(m,-54,-77,18,6,"#1E6B48");A.text(m,-45,-62,"S3",4,"#2C3634");
      slab(g,[-5,73,5,77],20.6,3.2,"#AEB6BA");
      slab(g,[20,-60,28,-52],20.6,1,CHIP);slab(g,[32,-62,40,-54],20.6,2.6,"#3B3B3B");
      slab(g,[-20,8,20,13],20.6,1.4,BEIGE);slab(g,[26,8,36,12],20.6,1.4,BEIGE);
      slab(g,[30,20,36,26],20.6,.8,CHIP);slab(g,[-40,30,-32,36],20.6,1,CHIP);slab(g,[-6,-6,6,6],20.6,3,"#2B2B2B");
      [-32,0,32].forEach(function(u){slab(g,[u-3,48,u+3,54],20.6,2,"#2B2B2B");});
      slab(g,[44,-30,50,-24],20.6,1,CHIP);
    },calls:[
      [-45,-62,23.6,"ESP32-S3-WROOM-1","Wi-Fi 2.4 GHz, 16 MB flash, 8 MB PSRAM","Wi-Fi only: Pro talks to the payment partner and the POS over the store network. The chip’s Bluetooth radio is switched off in firmware."],
      [-45,-75,23.6,"Antenna","top-left corner, above the glass edge",""],
      [24,-56,21.6,"Power-path charger","runs from dock while charging",""],
      [36,-58,23.2,"Boost inductor","",""],
      [0,-76,20.6,"Light bar LEDs ×8","WS2812",""],
      [0,10.5,22,"Display connector","40-pin RGB",""],
      [31,10,22,"Touch connector","6-pin I2C",""],
      [33,23,21.4,"NFC tag chip","NT3H2111, rewritten per sale","A customer taps an Android phone and the UPI app opens with the amount filled in (to test across apps)."],
      [-36,33,21.6,"Audio amplifier","NS4168",""],
      [0,0,23.6,"Tamper switch","opening wipes keys, alerts console",""],
      [0,51,22.6,"Key switches ×3","✕, Home, ✓",""],
      [0,75,23.8,"USB-C","power + POS link",""],
      [47,-27,21.6,"Fuel-gauge link","I2C",""]
    ]},
   {name:"Touch screen",sub:"4 in IPS, 480 × 480, ST7701S",draw:function(g){
      slab(g,[-40,-70,40,10],22.6,3.2,"#1E2426",{top:"#F4F6F5"});
      var f=flat(g,25.8);A.rect(f,-36,-65,72,72,"#FFFFFF");
      A.qr(f,-32,-56,38,"#111","#fff");A.text(f,22,-48,"₹1,280",6,"#14201E");A.text(f,22,-40,"Bill 20417",3,"#55625F","middle",600);
      [["Sale",1],["Tip",0],["Refund",0],["Shift",0]].forEach(function(t,i){A.rect(f,-33+i*16.8,-14,15.6,5.6,t[1]?"#14201E":"#EEF1F0",1.5);A.text(f,-25.2+i*16.8,-11.2,t[0],2.6,t[1]?"#fff":"#4B5755");});
      A.rect(f,-33,-5,66,7,"#E4F2F8",1.5);A.text(f,0,-1.5,"Waiting for payment",3.2,"#0B5A72");
      slab(g,[-8,10,8,16],20.6,.4,"#D8A84A");
    },calls:[
      [22,-48,25.8,"4 in square IPS","480 × 480, 500 nits",""],
      [-13,-37,25.8,"QR area","about 42 mm, scans from 50 cm",""],
      [-25,-11,25.8,"Touch tabs","Sale, Tip, Refund, Shift",""],
      [0,-1.5,25.8,"Status line","colour + words + icon",""],
      [0,13,21,"Display FPC","",""]
    ]},
   {name:"Touch film and NFC coil",sub:"GT911 touch, 13.56 MHz coil",draw:function(g){
      slab(g,[-40,-70,40,10],25.8,.6,"#9FD3E0",{op:.3,stroke:"rgba(160,220,235,.6)"});
      var f=flat(g,26.4);for(var u=-36;u<=36;u+=8)el("path",{d:"M"+u+" -68V8",stroke:"rgba(160,225,240,.5)","stroke-width":.35},f);
      slab(g,[-18,14,18,30],25.8,.4,"#2D2D2D");
      var c=flat(g,26.2);[0,2.5,5].forEach(function(d){A.rect(c,-16+d,15.5+d,32-2*d,13-2*d,"none",2.5,{stroke:"#C98A3C","stroke-width":.8});});
    },calls:[
      [0,-30,26.4,"Capacitive touch","GT911, wet-finger mode",""],
      [0,22,26.2,"NFC antenna coil","under the TAP mark",""],
      [-18,22,26.2,"Ferrite sheet","shields the coil from the board",""]
    ]},
   {name:"Cover glass",sub:"1.8 mm, anti-glare, printed mask",draw:function(g){
      slab(g,[-50,-72,50,32],26.4,1.8,"#1B2224",{op:.9,top:"#151B1C"});
      var f=flat(g,28.2);A.rect(f,-37,-66,74,74,"#F4F6F5");A.qr(f,-32,-56,38,"#111","#fff");
      el("path",{d:"M-44 26 L0 -68 L12 -68 L-32 26 Z",fill:"rgba(255,255,255,.08)"},f);
      A.text(f,0,22,"TAP",4,"#8A9597");
    },calls:[
      [-44,-20,28.2,"Edge-to-edge glass","1.8 mm, anti-glare, oil-resistant",""],
      [0,22,28.2,"TAP mark","printed over the NFC coil",""],
      [-44,20,28.2,"Black mask","printed on the back of the glass",""]
    ]},
   {name:"Front frame and keys",sub:"graphite frame, 3 keys, light bar",draw:function(g){
      frontShell(g,fp,28.2,1.8,[[-50,-72,50,32]],function(f){A.rect(f,-16,-76.6,32,1.2,"#3B3F9C",.6);A.text(f,0,70,"sealbox",2.8,"#77736C");});
      [[-32,"✕","#D9631B"],[0,"⌂","#CFCBC3"],[32,"✓","#3E8E5A"]].forEach(function(k){slab(g,[k[0]-14,44,k[0]+14,58],26,4.4,k[2],{top:shade(k[2],1.08)});var t=flat(g,30.4);A.text(t,k[0],51,k[1],6,k[2]==="#CFCBC3"?"#262523":"#F4F6F5");});
    },calls:[
      [-52,0,30,"Front frame","graphite PC + ABS",""],
      [0,-76,30,"Light bar","indigo at rest",""],
      [32,51,30.4,"✓ Confirm","hardware key",""],
      [-32,51,30.4,"✕ Cancel","hardware key",""],
      [0,51,30.4,"Home","back to the sale screen",""]
    ]}
  ]};
})();

/* ---------------- ENGINE ---------------- */
SB.Teardown=function(opt){
  var svg=opt.svg, panel=opt.panel, section=opt.section, bar=opt.bar;
  var model=null, layerG=[], callG=null, ovG=null, n=0, m=0, W=800, H=600, t=0, seg=-1, focus=-1;
  function build(name){
    model=MODELS[name]; n=model.layers.length; m=n+3;
    while(svg.firstChild)svg.removeChild(svg.firstChild);
    var root=el("g",{},svg); layerG=[];
    model.layers.forEach(function(L,i){var g=el("g",{class:"td-layer"},root);L.draw(g);layerG.push(g);});
    ovG=el("g",{},svg); callG=el("g",{},svg); liftCur=[];
    svg._root=root; seg=-1; resize(); update(true);
  }
  function resize(){var r=svg.getBoundingClientRect();W=Math.max(300,r.width);H=Math.max(260,r.height);svg.setAttribute("viewBox","0 0 "+W+" "+H);}
  function bounds(p){
    var f=model.fp, topZ=model.layers[n-1].topZ||30, zt=topZ+(n-1)*model.gap*p+(model.lift||0)*p;
    return {x0:(f[0]-f[3])*C30, x1:(f[2]-f[1])*C30, y0:(f[0]+f[1])*.5-zt, y1:(f[2]+f[3])*.5};
  }
  function view(p){
    var b=bounds(p), wide=W>=760, res=wide?Math.min(250,W*.25):12;
    var s=Math.min((W-2*res-30)/(b.x1-b.x0),(H-70)/(b.y1-b.y0));
    var cx=wide?W/2:W/2, cy=(H-30)/2+6;
    return {s:s,X0:cx-s*(b.x0+b.x1)/2,Y0:cy-s*(b.y0+b.y1)/2,b:b,wide:wide};
  }
  var liftCur=[],liftAnim=false;
  function off(i,p){return i*model.gap*p+(liftCur[i]||0)*p;}
  function toV(V,u,v,z,i,p){var w=P(u,v,z);return [V.X0+V.s*w[0],V.Y0+V.s*(w[1]-off(i,p))];}
  function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
  function update(force){
    var p=ease(Math.min(1,Math.max(0,t*m))), s=Math.min(m-1,Math.floor(t*m));
    var f=(s>=2&&s<=n+1)?(n-1-(s-2)):-1, need=false;
    for(var j=0;j<n;j++){var tg=(f>=0&&j>f)?(model.lift||0):0;if(liftCur[j]==null)liftCur[j]=tg;var d=tg-liftCur[j];if(Math.abs(d)>.3){liftCur[j]+=SB.reduce?d:d*.18;need=true;}else liftCur[j]=tg;}
    if(need&&!liftAnim){liftAnim=true;requestAnimationFrame(function(){liftAnim=false;update();});}
    var V=view(p);
    svg._root.setAttribute("transform","translate("+V.X0.toFixed(2)+","+V.Y0.toFixed(2)+") scale("+V.s.toFixed(4)+")");
    layerG.forEach(function(g,i){
      g.setAttribute("transform","translate(0,"+(-off(i,p)).toFixed(2)+")");
      var op=1; if(f>=0&&i!==f&&p>.6)op=.13;
      if(p<.02&&i>0&&i<n-1)op=0;
      g.style.opacity=op;
    });
    drawCallouts(V,p,f,s);
    if(bar)bar.style.width=(t*100).toFixed(1)+"%";
    if(s!==seg||force){seg=s;focus=f;renderPanel(s,f);}
  }
  function layout(items,top,bottom,gap){
    items.sort(function(a,b){return a.y-b.y;});
    for(var i=0;i<items.length;i++){items[i].ly=Math.max(items[i].y,i?items[i-1].ly+gap:top);}
    var over=items.length?items[items.length-1].ly-bottom:0;
    if(over>0){for(var j=items.length-1;j>=0;j--){items[j].ly-= over; if(j>0&&items[j-1].ly>items[j].ly-gap){over=items[j-1].ly-(items[j].ly-gap);}else break;}}
    for(var k=0;k<items.length;k++)items[k].ly=Math.max(top,items[k].ly);
  }
  function drawCallouts(V,p,f,s){
    while(callG.firstChild)callG.removeChild(callG.firstChild);
    while(ovG.firstChild)ovG.removeChild(ovG.firstChild);
    var dl=V.X0+V.s*V.b.x0, dr=V.X0+V.s*V.b.x1;
    if(f>=0&&p>.6){
      var L=model.layers[f], items=L.calls.map(function(c,k){var q=toV(V,c[0],c[1],c[2],f,p);return {x:q[0],y:q[1],c:c,k:k+1};});
      if(V.wide){
        var cxm=(dl+dr)/2, R=items.filter(function(o){return o.x>=cxm;}), Lf=items.filter(function(o){return o.x<cxm;});
        layout(R,24,H-60,34);layout(Lf,24,H-60,34);
        R.forEach(function(o){draw(o,dr+22,"start");});Lf.forEach(function(o){draw(o,dl-22,"end");});
      }
      items.forEach(function(o){el("circle",{cx:o.x,cy:o.y,r:9.5,class:"co-dot"},callG);var tx=el("text",{x:o.x,y:o.y,class:"co-num"},callG);tx.textContent=o.k;});
    }else if(p>.6&&(s===1||s===n+2)){
      var its=model.layers.map(function(L,i){var c=model.fp;var q=toV(V,c[2],c[1],L.topZ||0,i,p);return {x:q[0],y:q[1],i:i,L:L};});
      if(V.wide){layout(its,24,H-60,40);its.forEach(function(o){
        var x2=dr+28;el("path",{d:"M"+o.x.toFixed(1)+" "+o.y.toFixed(1)+"L"+(x2-6)+" "+o.ly.toFixed(1),class:"ly-lead"},ovG);
        var a=el("text",{x:x2,y:o.ly-3,class:"ly-name"},ovG);a.textContent=(o.i+1)+". "+o.L.name;
        var b=el("text",{x:x2,y:o.ly+13,class:"ly-sub"},ovG);b.textContent=o.L.sub;});}
      its.forEach(function(o){el("circle",{cx:o.x,cy:o.y,r:9.5,class:"co-dot"},ovG);var tx=el("text",{x:o.x,y:o.y,class:"co-num"},ovG);tx.textContent=o.i+1;});
    }
    function draw(o,x,anchor){
      var dir=anchor==="start"?-1:1;
      el("path",{d:"M"+o.x.toFixed(1)+" "+o.y.toFixed(1)+"L"+(x+dir*14).toFixed(1)+" "+o.ly.toFixed(1)+"H"+(x+dir*4).toFixed(1),class:"co-lead"},callG);
      var a=el("text",{x:x,y:o.ly-3,class:"co-txt","text-anchor":anchor},callG);a.textContent=o.k+"  "+o.c[3];
      if(o.c[4]){var b=el("text",{x:x,y:o.ly+12,class:"co-txt2","text-anchor":anchor},callG);b.textContent=o.c[4];}
    }
  }
  function renderPanel(s,f){
    var h="";
    if(s===0){h='<p class="sub">'+model.dims+'</p><h2>SealBox '+model.name+', closed</h2><p class="muted">Scroll down to take it apart. Scroll up to put it back together. Each layer, then every part on it, gets a numbered label.</p><p class="muted small">'+n+' layers, '+model.layers.reduce(function(a,L){return a+L.calls.length;},0)+' labelled parts.</p>';}
    else if(s===1||s===n+2){
      h='<p class="sub">'+(s===1?"Exploded view":"All layers")+'</p><h2>'+n+' layers, top to bottom</h2><ul class="td-parts">'+
        model.layers.map(function(L,i){return {L:L,i:i};}).reverse().map(function(o){return '<li class="jump" data-layer="'+o.i+'"><span class="n">'+(o.i+1)+'</span><div><h4>'+o.L.name+'</h4><p>'+o.L.sub+' · '+o.L.calls.length+' parts</p></div></li>';}).join("")+'</ul>';
    }else{
      var L=model.layers[f];
      h='<p class="sub">Layer '+(f+1)+' of '+n+'</p><h2>'+L.name+'</h2><p class="muted">'+L.sub+'</p><ul class="td-parts">'+
        L.calls.map(function(c,k){return '<li><span class="n">'+(k+1)+'</span><div><h4>'+c[3]+'</h4><p>'+(c[5]||c[4])+'</p></div></li>';}).join("")+'</ul>';
    }
    h+='<div class="td-nav"><button type="button" data-go="-1">↑ Previous</button><button type="button" data-go="1">Next ↓</button></div>';
    panel.innerHTML=h;
    panel.querySelectorAll("[data-layer]").forEach(function(li){li.addEventListener("click",function(){goSeg(2+(n-1-Number(li.dataset.layer)));});});
    panel.querySelectorAll("[data-go]").forEach(function(b){b.addEventListener("click",function(){goSeg(Math.max(0,Math.min(m-1,seg+Number(b.dataset.go))));});});
  }
  function goSeg(k){
    var r=section.getBoundingClientRect(), top=r.top+scrollY, span=section.offsetHeight-innerHeight;
    var target=top+span*((k+.5)/m); if(k===0)target=top+2;
    scrollTo({top:target,behavior:SB.reduce?"auto":"smooth"});
  }
  function onScroll(){
    var r=section.getBoundingClientRect(), span=section.offsetHeight-innerHeight;
    t=Math.min(1,Math.max(0,-r.top/Math.max(1,span)));update();
  }
  var ticking=false;
  addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll();});}},{passive:true});
  addEventListener("resize",function(){resize();update(true);});
  /* topZ per layer: highest z used in callouts (approximation of the layer's top) */
  Object.keys(MODELS).forEach(function(k){MODELS[k].layers.forEach(function(L){L.topZ=Math.max.apply(null,L.calls.map(function(c){return c[2];}));});});
  return {load:function(name){build(name);onScroll();},sections:function(){return m;},count:function(name){var M=MODELS[name];return M.layers.reduce(function(a,L){return a+L.calls.length;},0);}};
};
SB.TeardownModels=MODELS;
})();
