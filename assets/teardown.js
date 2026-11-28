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

/* MANDI: 96 x 104 x 24 mm */
(function(){
  var KU=[-33,-11,11,33], KV=[14,25,36,47];
  var legends=[["1","2","3","✕"],["4","5","6","⌫"],["7","8","9","123"],["🔊","0","00","✓"]];
  MODELS.mandi={name:"Mandi",fp:[-48,-52,48,52],gap:30,lift:46,dims:"96 × 104 × 24 mm",
  layers:[
   {name:"Rear shell",sub:"marigold ABS, IPX4",draw:function(g){
      slab(g,[-48,-52,48,52],0,16,"#E5A000",{top:"#EDB22A"});
      var f=flat(g,16);A.rect(f,-45,-49,90,98,"#B98200",5);
      [[-40,-44],[40,-44],[-40,44],[40,44]].forEach(function(p){A.circ(f,p[0],p[1],3.4,"#F0BC3F");A.circ(f,p[0],p[1],1.2,"#7A5400");});
      for(var i=0;i<5;i++)A.rect(f,18+i*4,-46,1.6,10,"#6E4C00",.8);
      A.rect(f,-30,0,52,1.4,"#A57300");A.rect(f,-30,30,52,1.4,"#A57300");
      A.rect(f,-46.5,-50.5,93,101,"none",6,{stroke:"#7A5400","stroke-width":.6,"stroke-dasharray":"2 1.5"});
      var p=[P(-6,52,6),P(6,52,6),P(6,52,9.2),P(-6,52,9.2)];el("polygon",{points:pts(p),fill:"#2A2A2A"},g);
      var h=[P(48,-50,10),P(48,-42,10),P(48,-42,13),P(48,-50,13)];el("polygon",{points:pts(h),fill:"#6E4C00"},g);
    },calls:[
      [0,0,16,"Rear shell","ABS + PC, UV-stable marigold","2.2 mm walls, UV-stabilised so it doesn’t fade on a cart in the sun. Bright colour so it’s easy to spot and hard to lose."],
      [40,44,16,"Screw bosses ×4","M2 self-tapping, tamper seal","Four M2 × 8 mm screws. A paper seal over one screw shows if the box was opened."],
      [24,-41,16,"Speaker holes","rear-firing, mesh inside","Five slots behind the speaker, with a mesh to keep dust and water out."],
      [0,52,7,"USB-C opening","bottom edge, faces down","Faces downward so rain doesn’t run into it. Any phone charger works."],
      [48,-46,11.5,"Hook and lanyard slot","hang it on the cart","A moulded slot for a string or hook, so the box hangs at eye level on a cart or a pole."],
      [-46.5,10,16,"Gasket groove","silicone O-ring, IPX4 target","A silicone cord sits in this groove so splashes can’t get in between the two halves."],
      [-4,30,16,"Battery cradle ribs","hold the cell in place","Ribs stop the battery moving if the box is dropped."],
      [-20,-20,16,"Label recess","serial, 5V⎓1A, WPC/BIS marks","Printed label: model, serial number, input rating, radio approval number and the e-waste symbol."]
    ]},
   {name:"Battery and speaker",sub:"1,000 mAh LiPo, 1 W speaker",draw:function(g){
      slab(g,[-44,-48,44,48],2,1.2,"#4A5352");
      slab(g,[-32,-2,22,32],3.2,7,"#B7BEC2",{top:"#C9CFD2"});
      var f=flat(g,10.2);A.text(f,-5,15,"1000 mAh",5,"#3B4644");A.text(f,-5,22,"3.7 V LiPo",3.6,"#55615F","middle",600);
      slab(g,[22,4,30,12],3.2,1.4,"#1C7A47");
      slab(g,[18,-46,42,-24],3.2,5,"#2A2F33",{top:"#33393D"});
      var s=flat(g,8.2);[10,7.5,5,2.4].forEach(function(r,k){A.circ(s,30,-35,r,k%2?"#444B50":"#1D2124");});
      slab(g,[-40,10,-34,16],3.2,3,"#F2F2F0");
      var w=flat(g,4.4);el("path",{d:"M22 8 C10 8,-20 12,-37 13",stroke:"#C0392B","stroke-width":.9,fill:"none"},w);el("path",{d:"M22 9.5 C10 9.5,-20 13.5,-37 14.5",stroke:"#222","stroke-width":.9,fill:"none"},w);
    },calls:[
      [-5,15,10.2,"LiPo cell","1,000 mAh, 3.7 V, 803450","One pouch cell gives 5–7 days with an e-paper screen (target, to be measured)."],
      [26,8,4.6,"Protection board","DW01 + 8205, cuts off at 2.5 V","Stops over-charge, over-discharge and short circuits. Required for BIS IS 16046-2."],
      [-37,13,6.2,"JST-PH 2-pin","battery connector","Keyed so it can’t be plugged in backwards."],
      [30,-35,8.2,"Speaker","28 mm, 8 Ω, 1 W","Loud enough to hear ‘₹40 mil gaye’ over a busy mandi. Faces the rear holes."],
      [20,-26,8.2,"Acoustic gasket","foam ring seals the chamber","Seals the speaker to the shell so the sound comes out loud instead of rattling inside."],
      [-38,-30,3.2,"Mid-frame","holds battery and speaker","A plastic tray that holds the heavy parts away from the circuit board."]
    ]},
   {name:"Main board",sub:"ESP32-C3, 2-layer, 88 × 96 mm",draw:function(g){
      slab(g,[-44,-48,44,48],9,1.6,"#146B45",{top:"#18784E"});
      var f=flat(g,10.6);
      for(var u=-40;u<=40;u+=8)el("path",{d:"M"+u+" -46V46",stroke:"#1C8457","stroke-width":.35},f);
      A.pads(f,KU,KV,GOLD);
      A.rect(f,-17,-41,34,32,"none",1,{stroke:"#1C8457","stroke-width":.8});
      A.rect(f,-40,6,6,14,"#0F5536",1);
      A.circ(f,-38,-44,1.5,GOLD);A.circ(f,-34,-44,1.5,GOLD);
      [-6,-2,2,6].forEach(function(u){A.circ(f,u+20,-12,1.1,GOLD);});
      slab(g,[30,-47,43,-31],10.6,2.4,SILVER,{top:"#C9D0D3"});
      var m=flat(g,13);A.rect(m,30,-47,13,4,"#1E6B48");el("path",{d:"M31 -45h2v-1.5h2v1.5h2v-1.5h2v1.5h2",stroke:GOLD,"stroke-width":.5,fill:"none"},m);A.text(m,36.5,-37,"C3",3.4,"#2C3634");
      slab(g,[-4.5,44,4.5,49],10.6,3.2,"#AEB6BA");
      slab(g,[10,36,15,41],10.6,1,CHIP);slab(g,[-15,36,-11,39],10.6,.9,CHIP);slab(g,[20,-30,24,-26],10.6,.9,CHIP);
      slab(g,[-12,0,12,4],10.6,1.2,BEIGE);
      slab(g,[34,-28,38,-24],10.6,1.4,WHITE);slab(g,[-26,-50,-22,-47],10.6,1.4,WHITE);slab(g,[22,-50,26,-47],10.6,1.4,WHITE);
      slab(g,[-42,-47,-37,-42],10.6,1.6,"#2B2B2B");slab(g,[-38,30,-31,35],10.6,4,"#F2F2F0");
      slab(g,[6,42,8,44],10.6,.7,CHIP);
    },calls:[
      [36.5,-37,13,"ESP32-C3-MINI-1","Wi-Fi off, Bluetooth LE 5, 4 MB flash","RISC-V chip with Bluetooth LE 5. Pre-certified module, so radio approval is simpler. Holds secure boot, flash encryption and an HMAC key in eFuse."],
      [36.5,-46,13,"PCB antenna","keep copper away from this end","The module’s antenna sits at the board corner, outside the screen, for 10 m+ Bluetooth range."],
      [0,46,13.8,"USB-C socket","charging + firmware updates","16-pin USB-C. Charges at up to 500 mA and also flashes firmware in the factory."],
      [12.5,38.5,11.6,"Charger IC","TP4056-class, 500 mA","Charges the LiPo from any 5 V phone charger. Charges while you keep selling."],
      [-13,37.5,11.5,"3.3 V regulator","ME6211, low quiescent current","Low standby current is what makes a week of battery possible."],
      [22,-28,11.5,"Audio amplifier","NS4168, I2S class-D","Turns digital voice clips into sound for the speaker. Voice clips live in flash."],
      [0,2,11.8,"E-paper connector","24-pin FPC, 0.5 mm","The screen’s ribbon cable clicks in here."],
      [-11,25,10.6,"Key contacts ×16","gold interleaved pads","When a rubber key is pressed, its carbon pill shorts these pads. No separate keypad part to buy."],
      [-37,13,10.6,"Key resistor ladder","16 keys read on 2 analog pins","Each key gives a different voltage, so 16 keys need only two chip pins."],
      [36,-26,12,"Status LED","RGB, behind light pipe","Blue waiting, green paid, amber checking, red failed. Readable from across the stall."],
      [-24,-48.5,12,"Night lamp LEDs ×2","light the screen after dark","E-paper has no backlight. Two white LEDs shine across the screen and keys for evening markets."],
      [-39.5,-44.5,12.2,"Boot and reset buttons","reached through a pinhole","For factory flashing and a hard reset. Not reachable without a pin."],
      [-34.5,32.5,14.6,"Battery socket","JST-PH","Matches the battery plug."],
      [20,-12,10.6,"Test pads","pogo-pin factory test","The test jig touches these pads to check power, keys and radio before the box is closed."]
    ]},
   {name:"E-paper screen",sub:"1.54 in, 200 × 200, black on white",draw:function(g){
      slab(g,[-18.6,-42,18.6,-8],13.4,1.2,"#D9DAD3",{top:"#E7E8E1"});
      var f=flat(g,14.6);A.rect(f,-14,-39,28,28,"#ECECE4");A.qr(f,-10,-35,20,"#151515","#ECECE4");
      A.rect(f,-6,-10,12,1.6,"#2B2B2B");
      slab(g,[-7,-8,7,1],12.2,.4,"#D8A84A",{op:.95});
    },calls:[
      [0,-25,14.6,"Active area","27.6 mm square, 200 × 200 px","Enough pixels for a UPI QR with amount and reference at about 5 px per module. Scans from 10–25 cm (to test)."],
      [-16,-40,14.6,"E-paper panel","reflective, readable in direct sun","Looks like printed paper. The brighter the sun, the easier it is to read, which is the opposite of phone screens."],
      [0,-9.2,14.6,"Driver chip on glass","SSD1681","Controls the panel. Partial refresh (about 0.3 s) for typing, full refresh for each new QR."],
      [0,-3,12.6,"Ribbon cable","folds down to the board","Bends under the screen into the 24-pin connector."],
      [15,-12,14.6,"Image holds without power","shows ‘Closed’ when off","When the battery runs out the last image stays. The firmware writes a ‘Closed’ screen before sleeping, so an old QR is never left showing."]
    ]},
   {name:"Rubber keypad",sub:"16 keys, silicone, light pipes",draw:function(g){
      slab(g,[-44,6,44,52],13.2,1,"#3D4544");
      KV.forEach(function(v,ri){KU.forEach(function(u,ci){
        var c=(ri===3&&ci===3)?"#23744A":(ri===0&&ci===3)?"#9C3A31":"#4A5352";
        slab(g,[u-9,v-4.4,u+9,v+4.4],14.2,3.2,c,{top:shade(c,1.12)});
        var f=flat(g,17.4);var L=legends[ri][ci];A.text(f,u,v,L==="🔊"?"VOL":L,L.length>1?3.6:5,"#F4F6F5");
        if(L==="5")A.circ(f,u,v+3,.7,"#F4F6F5");
      });});
      slab(g,[34,-46,38,-42],13.2,4,"#DDEFF6",{op:.7});
      slab(g,[-17,-47,17,-44],13.2,2.4,"#FFF6D6",{op:.75});
    },calls:[
      [33,47,17.4,"✓ Show QR","biggest, green, bottom right","The one key that matters most, where the right thumb rests. Pressing ✓ with no amount repeats the last amount after a second ✓."],
      [33,14,17.4,"✕ Cancel","red, top right","Clears the amount or cancels a QR. Always works."],
      [-11,25,17.4,"Tactile dot on 5","find keys without looking","Raised dot on the 5 key, like a phone keypad."],
      [33,36,17.4,"123 key","number mode for basic phones","Shows your mobile number and amount in big digits for customers paying with UPI 123PAY."],
      [-33,47,17.4,"VOL key","tap: repeat voice, hold: volume","Repeats the last ‘₹ received’ message for a customer who didn’t hear it."],
      [-44,30,14.2,"Silicone sheet","one piece, sealed, 60 Shore A","A single rubber sheet seals the keypad against rain and dust. Carbon pills under each key."],
      [36,-44,17.2,"Light pipe","carries the status LED","A clear plastic rod brings the LED colour to the front."],
      [0,-45.5,15.6,"Lamp diffuser","spreads the night lamp","Spreads the night-lamp LEDs evenly across the screen."]
    ]},
   {name:"Window lens",sub:"0.8 mm PC, hard-coated",draw:function(g){
      slab(g,[-20,-44,20,-6],16,.8,"#CFE6EE",{op:.32,stroke:"rgba(160,210,225,.8)"});
      var f=flat(g,16.8);el("path",{d:"M-16 -12 L2 -42 L8 -42 L-10 -12 Z",fill:"rgba(255,255,255,.35)"},f);
    },calls:[
      [0,-25,16.8,"Window lens","polycarbonate, anti-scratch coat","Protects the e-paper. Hard coating survives coins and keys on the counter. Replaceable."],
      [-18,-8,16.8,"Adhesive gasket","seals lens to shell","Double-sided waterproof tape around the edge."]
    ]},
   {name:"Front shell",sub:"marigold ABS, printed legends",draw:function(g){
      var z0=17,h=3,z=20;slab(g,[-48,-52,48,52],z0,h,"#E5A000",{noTop:true});
      var holes=[[-17,-41,17,-9]];KV.forEach(function(v){KU.forEach(function(u){holes.push([u-9.6,v-5,u+9.6,v+5]);});});
      var f=flat(g,z);el("path",{d:holePath([-48,-52,48,52],holes),"fill-rule":"evenodd",fill:"#EDB22A",stroke:"rgba(0,0,0,.25)","stroke-width":.6,"vector-effect":"non-scaling-stroke"},f);
      A.circ(f,36,-44,2.2,"#26302E");A.text(f,0,3,"SEALBOX MANDI",3.2,"#7A5400");A.circ(f,-40,-44,.9,"#7A5400");
      A.rect(f,-17,-47,34,2.6,"#26302E",1);
    },calls:[
      [-40,0,20,"Front shell","marigold ABS + PC, 2.2 mm","Snaps and screws onto the rear shell over the gasket."],
      [0,-25,20,"Screen window","32 × 32 mm","Slightly larger than the active area so nothing is cut off at an angle."],
      [0,3,20,"Model name","moulded, not printed","Moulded text doesn’t wear off."],
      [36,-44,20,"LED window","status colour","The light-pipe end. Visible from the customer’s side too."],
      [-40,-44,20,"Reset pinhole","for a paper clip","Hard reset without opening the box."],
      [0,-46,20,"Night lamp slot","shines down on the screen","The lamp sits above the screen like a porch light."]
    ]}
  ]};
})();

/* DUKAAN: 120 x 150 x 26 mm */
(function(){
  var KU=[-40,-13.3,13.3,40], KV=[-2,14,30,46,62];
  var leg=[["F1","F2","F3","F4"],["1","2","3","✕"],["4","5","6","⌫"],["7","8","9","."],["00","0","VOL","✓"]];
  MODELS.dukaan={name:"Dukaan",fp:[-60,-75,60,75],gap:34,lift:60,dims:"120 × 150 × 26 mm",
  layers:[
   {name:"Rear shell",sub:"warm-white ABS, stand and wall mount",draw:function(g){
      slab(g,[-60,-75,60,75],0,18,"#E2E7E5",{top:"#EDF1EF"});
      var f=flat(g,18);A.rect(f,-57,-72,114,144,"#C9D1CE",6);
      [[-52,-67],[52,-67],[-52,67],[52,67],[0,-67],[0,67]].forEach(function(p){A.circ(f,p[0],p[1],3.4,"#F2F5F4");A.circ(f,p[0],p[1],1.2,"#6E7B78");});
      A.rect(f,-30,-10,60,4,"#B9C3C0",2);A.rect(f,-12,40,24,22,"#BAC3C0",3);
      for(var i=0;i<6;i++)A.rect(f,22+i*4,20,1.6,14,"#8E9996",.8);
      var p=[P(-6,75,6),P(6,75,6),P(6,75,9.4),P(-6,75,9.4)];el("polygon",{points:pts(p),fill:"#2A2A2A"},g);
      [[-34,-22],[-16,-4]].forEach(function(r){el("polygon",{points:pts([P(60,r[0],10),P(60,r[1],10),P(60,r[1],13),P(60,r[0],13)]),fill:"#A7B1AE"},g);});
    },calls:[
      [-40,0,18,"Rear shell","ABS + PC, 2.4 mm","Warm white so it looks clean on a shop counter. Textured finish hides scratches."],
      [0,51,18,"Fold-out stand","tilts the box 20° to the customer","Folds flat for wall mounting."],
      [0,-8,18,"Wall-mount keyholes","two screws, 60 mm apart","Hang it beside the billing counter."],
      [32,27,18,"Speaker grille","rear, with mesh",""],
      [0,75,7.7,"USB-C (data)","charging + billing PC link","Also carries data: billing software on a PC sends the amount over USB."],
      [60,-13,11.5,"Volume buttons","side, + and −","Physical volume, so nobody hunts through menus during a rush."],
      [52,67,18,"Screw bosses ×6","M2.5, tamper seal",""]
    ]},
   {name:"Power and sound",sub:"18650 cell, 2 W speaker",draw:function(g){
      slab(g,[-56,-71,56,71],2,1.2,"#5B6664");
      slab(g,[-44,18,26,40],3.2,4,"#2B3133");slab(g,[-41,20,23,38],5.2,14,"#2F6FB5",{top:"#3A84D1"});
      var f=flat(g,19.2);A.text(f,-9,29,"18650  2600 mAh",4.4,"#EAF2FF");
      slab(g,[30,18,54,42],3.2,8,"#2A2F33",{top:"#33393D"});
      var s=flat(g,11.2);[11,8,5,2.4].forEach(function(r,k){A.circ(s,42,30,r,k%2?"#444B50":"#1D2124");});
      slab(g,[-50,-60,-30,-46],3.2,1.4,"#1C7A47");
    },calls:[
      [-9,29,19.2,"18650 Li-ion cell","2,600 mAh, replaceable","About three shop days per charge (target). Standard cell, replaceable at a service point."],
      [-44,40,7.2,"Cell holder","spring contacts, polarity marked",""],
      [42,30,11.2,"Speaker","36 mm, 2 W","Clear voice over a crowded shop."],
      [30,42,11.2,"Sealed speaker box","louder, less rattle",""],
      [-40,-53,4.6,"Protection board","over-charge, short, heat","IS 16046-2 battery safety."],
      [-50,10,3.2,"Mid-frame","steel-insert chassis","Stiffens the large box so the keys feel solid."]
    ]},
   {name:"Main board",sub:"ESP32-S3, 2-layer, 112 × 142 mm",draw:function(g){
      slab(g,[-56,-71,56,71],12,1.6,"#146B45",{top:"#18784E"});
      var f=flat(g,13.6);
      KV.forEach(function(v){KU.forEach(function(u){A.circ(f,u,v,3.6,GOLD);A.circ(f,u,v,1.8,"#146B45");});});
      for(var i=0;i<6;i++)A.rect(f,-30+i*12,-70,4,2,"#EEF0EF");
      A.rect(f,40,-30,10,1,"#1C8457");
      slab(g,[-54,-70,-36,-44],13.6,3,SILVER,{top:"#C9D0D3"});
      var m=flat(g,16.6);A.rect(m,-54,-70,18,6,"#1E6B48");A.text(m,-45,-55,"S3",4,"#2C3634");
      slab(g,[-5,68,5,72],13.6,3.2,"#AEB6BA");
      slab(g,[20,-50,28,-42],13.6,1,CHIP);slab(g,[30,-52,38,-44],13.6,3,"#3B3B3B");
      slab(g,[-30,-46,-24,-40],13.6,1,CHIP);slab(g,[-12,-16,12,-12],13.6,1.2,BEIGE);
      slab(g,[52,-34,56,-28],13.6,2,"#2B2B2B");slab(g,[52,-20,56,-14],13.6,2,"#2B2B2B");
      slab(g,[-54,50,-48,56],13.6,1.6,"#2B2B2B");slab(g,[44,60,52,66],13.6,3.6,"#F2F2F0");slab(g,[-50,60,-42,66],13.6,3.6,"#F2F2F0");
    },calls:[
      [-45,-55,16.6,"ESP32-S3-WROOM-1","8 MB flash, 2 MB PSRAM","Dual core, Bluetooth LE 5. Drives the colour screen, voice, printer link and USB at once."],
      [-45,-68,16.6,"Antenna end","top-left corner, clear of metal",""],
      [24,-46,14.6,"Power IC","IP5306: charge + 5 V boost","Charges the 18650 and powers the box from the same chip."],
      [34,-48,16.6,"Inductor","for the boost converter",""],
      [-27,-43,14.6,"Audio amplifier","NS4168, I2S",""],
      [0,-14,14.8,"Display connector","18-pin FPC",""],
      [-40,30,13.6,"Key contacts ×20","5 × 4 matrix","Key matrix read by 9 pins."],
      [0,-69,13.6,"Light bar LEDs ×6","WS2812, top edge","A strip of colour across the top: blue, green, amber, red."],
      [54,-24,15.6,"Side switches ×2","volume + and −",""],
      [0,70,16.8,"USB-C","USB 2.0 data + charge","Appears as a serial device to billing software (open protocol)."],
      [-51,53,15.2,"Boot and reset","pinhole access",""],
      [48,63,17.2,"Speaker socket","JST-PH",""],
      [-46,63,17.2,"Battery socket","JST-PH",""],
      [40,-29.5,13.6,"Printer link","Bluetooth Classic SPP","Pairs with standard 58 mm ESC/POS Bluetooth printers for receipts and day-close slips."]
    ]},
   {name:"Colour screen",sub:"3.2 in IPS, 320 × 240, white UI",draw:function(g){
      slab(g,[-38,-70,38,-12],15.6,3,"#2C3436",{top:"#E9EDEC"});
      var f=flat(g,18.6);A.rect(f,-32.5,-66,65,49,"#FFFFFF");A.qr(f,-28,-62,30,"#111","#fff");
      A.text(f,16,-52,"₹240",8,"#14201E");A.text(f,16,-42,"Bill #1042",3.6,"#55625F","middle",600);
      A.rect(f,-28,-27,57,7,"#E4F2F8",1.5);A.text(f,0,-23.5,"Waiting for payment",3.6,"#0B5A72");
      slab(g,[-7,-12,7,-6],14.2,.4,"#D8A84A");
    },calls:[
      [16,-52,18.6,"IPS panel","3.2 in, 320 × 240, ST7789","Wide viewing angle so the customer can scan from the side."],
      [-13,-47,18.6,"White UI","black on white, big digits","Looks like a paper bill. Colour only for status banners."],
      [0,-23.5,18.6,"Status banner","colour + words + icon","Never relies on colour alone."],
      [-38,-40,17,"LED backlight","400 nits, auto-dim",""],
      [0,-9,14.6,"Ribbon cable","18-pin",""]
    ]},
   {name:"Keypad",sub:"20 keys, double-shot legends",draw:function(g){
      slab(g,[-56,-10,56,70],16,1,"#C9D1CE");
      KV.forEach(function(v,ri){KU.forEach(function(u,ci){
        var c=ri===0?"#0B6E83":(ri===4&&ci===3)?"#23744A":(ri===1&&ci===3)?"#A63E34":"#F4F6F5";
        slab(g,[u-11,v-6,u+11,v+6],17,3,c,{top:shade(c,1.06)});
        var f=flat(g,20);A.text(f,u,v,leg[ri][ci],leg[ri][ci].length>1?4.2:5.6,(ri===0||(ri===4&&ci===3)||(ri===1&&ci===3))?"#FFFFFF":"#14201E");
      });});
      slab(g,[-30,-73,30,-70],16,2,"#DDEFF6",{op:.7});
    },calls:[
      [-40,-2,20,"F1 Bill number","next bill, or type one","The bill number goes inside every payment for automatic matching."],
      [-13.3,-2,20,"F2 Khata","tag a payment to a credit customer","Udhaar customers pay off their balance and the khata updates."],
      [13.3,-2,20,"F3 123 mode","for basic-phone customers",""],
      [40,-2,20,"F4 Print","receipt or day close",""],
      [40,62,20,"✓ Confirm","green, largest throw",""],
      [40,14,20,"✕ Cancel","red",""],
      [-13.3,46,20,"Double-shot keys","legends never wear off","Two plastics moulded together, so the number is part of the key, not paint."],
      [0,-71.5,18,"Light bar diffuser","frosted strip",""]
    ]},
   {name:"Cover glass",sub:"1.1 mm toughened, anti-glare",draw:function(g){
      slab(g,[-42,-73,42,-9],20.5,1.1,"#CFE6EE",{op:.3,stroke:"rgba(160,210,225,.8)"});
      var f=flat(g,21.6);el("path",{d:"M-36 -14 L-6 -70 L4 -70 L-26 -14 Z",fill:"rgba(255,255,255,.35)"},f);
    },calls:[
      [0,-40,21.6,"Toughened glass","1.1 mm, anti-glare etched",""],
      [-40,-12,21.6,"Waterproof tape","frames the glass",""]
    ]},
   {name:"Front shell",sub:"warm-white ABS",draw:function(g){
      var z0=21.6,h=3.4,z=25;slab(g,[-60,-75,60,75],z0,h,"#E2E7E5",{noTop:true});
      var holes=[[-35,-68,35,-14]];KV.forEach(function(v){KU.forEach(function(u){holes.push([u-11.6,v-6.6,u+11.6,v+6.6]);});});
      var f=flat(g,z);el("path",{d:holePath([-60,-75,60,75],holes),"fill-rule":"evenodd",fill:"#F2F5F4",stroke:"rgba(0,0,0,.2)","stroke-width":.6,"vector-effect":"non-scaling-stroke"},f);
      A.rect(f,-30,-73,60,2.4,"#B9C3C0",1);A.text(f,0,72,"SEALBOX DUKAAN",3.2,"#8E9996");
    },calls:[
      [-50,0,25,"Front shell","snaps over gasket",""],
      [0,-72,25,"Light bar window","visible from the queue",""],
      [0,72,25,"Model name","moulded",""]
    ]}
  ]};
})();

/* PRO: 140 x 170 x 30 mm */
(function(){
  MODELS.pro={name:"Pro",fp:[-70,-85,70,85],gap:38,lift:70,dims:"140 × 170 × 30 mm",
  layers:[
   {name:"Rear shell",sub:"graphite PC + ABS, VESA, lock slot",draw:function(g){
      slab(g,[-70,-85,70,85],0,22,"#2C3234",{top:"#363D40"});
      var f=flat(g,22);A.rect(f,-67,-82,134,164,"#1C2123",6);
      [[-37.5,-37.5],[37.5,-37.5],[-37.5,37.5],[37.5,37.5]].forEach(function(p){A.circ(f,p[0],p[1],2.8,"#5A6466");});
      [[-62,-77],[62,-77],[-62,77],[62,77]].forEach(function(p){A.circ(f,p[0],p[1],3.4,"#454D50");A.circ(f,p[0],p[1],1.2,"#111");});
      for(var i=0;i<5;i++)A.circ(f,-20+i*10,72,2,"#C9A54A");
      A.rect(f,-14,-10,28,16,"#262C2E",2);
      var rj=[P(-24,85,6),P(-8,85,6),P(-8,85,18),P(-24,85,18)];el("polygon",{points:pts(rj),fill:"#111"},g);
      var u=[P(4,85,9),P(14,85,9),P(14,85,12.4),P(4,85,12.4)];el("polygon",{points:pts(u),fill:"#111"},g);
      var k=[P(70,40,10),P(70,46,10),P(70,46,13),P(70,40,13)];el("polygon",{points:pts(k),fill:"#0A0C0D"},g);
    },calls:[
      [-50,0,22,"Rear shell","PC + ABS, 2.6 mm, graphite",""],
      [37.5,37.5,22,"VESA 75 mount","fits standard POS arms","Mounts on the same arms used for card machines and customer displays."],
      [70,43,11.5,"Lock slot","cable lock against theft",""],
      [-16,85,12,"Ethernet port","RJ45, store network","Confirms payments over the store network, no phone needed."],
      [9,85,10.7,"USB-C","power + POS link",""],
      [0,72,22,"Dock pogo pins ×5","charge and data from the dock","Drops into the optional printer dock without any cable."],
      [0,-2,22,"Tamper switch boss","opening wipes keys","A switch presses here when the case is closed. Opening the case erases the pairing keys."]
    ]},
   {name:"Power and sound",sub:"2 × 18650, fuel gauge, 3 W speaker",draw:function(g){
      slab(g,[-66,-81,66,81],2,1.2,"#4A5354");
      slab(g,[-56,20,14,38],3.2,16,"#2F6FB5",{top:"#3A84D1"});slab(g,[-56,42,14,60],3.2,16,"#2F6FB5",{top:"#3A84D1"});
      var f=flat(g,19.2);A.text(f,-21,29,"18650  2600 mAh",4.4,"#EAF2FF");A.text(f,-21,51,"18650  2600 mAh",4.4,"#EAF2FF");
      slab(g,[24,24,56,56],3.2,9,"#2A2F33",{top:"#33393D"});
      var s=flat(g,12.2);[14,10,6,3].forEach(function(r,k){A.circ(s,40,40,r,k%2?"#444B50":"#1D2124");});
      slab(g,[-58,-70,-30,-52],3.2,1.6,"#1C7A47");
    },calls:[
      [-21,29,19.2,"2 × 18650 cells","5,200 mAh, 2S1P? no: 1S2P","Two cells in parallel: a full day off the dock even with the screen bright (target)."],
      [-44,-61,4.8,"BMS + fuel gauge","MAX17048, exact % shown","Shows true battery percentage and warns the manager before it runs out."],
      [40,40,12.2,"Speaker","40 mm, 3 W",""],
      [-60,0,3.2,"Chassis","aluminium-reinforced",""]
    ]},
   {name:"Main board",sub:"ESP32-S3 + Ethernet, 4-layer, black",draw:function(g){
      slab(g,[-66,-81,66,81],18,1.6,"#1C2326",{top:"#22292C"});
      var f=flat(g,19.6);
      for(var i=0;i<8;i++)A.rect(f,-42+i*12,-80,4,2,"#EEF0EF");
      for(var x=-60;x<=60;x+=10)el("path",{d:"M"+x+" -76V76",stroke:"#2B3437","stroke-width":.35},f);
      slab(g,[-64,-80,-46,-54],19.6,3,SILVER,{top:"#C9D0D3"});
      var m=flat(g,22.6);A.rect(m,-64,-80,18,6,"#1E6B48");A.text(m,-55,-65,"S3",4,"#2C3634");
      slab(g,[-26,62,-6,80],19.6,12,"#C7CCCF",{top:"#D6DADC"});
      slab(g,[-24,40,-12,52],19.6,1.2,CHIP);slab(g,[-8,44,-4,48],19.6,1,"#B9C1C5");
      slab(g,[4,74,14,80],19.6,3.2,"#AEB6BA");
      slab(g,[20,-60,30,-50],19.6,1,CHIP);slab(g,[34,-62,44,-52],19.6,3,"#3B3B3B");
      slab(g,[-20,-30,20,-25],19.6,1.4,BEIGE);slab(g,[30,-30,42,-26],19.6,1.4,BEIGE);
      slab(g,[40,40,50,50],19.6,1,CHIP);
      var c=flat(g,19.6);A.rect(c,22,58,30,18,"none",3,{stroke:GOLD,"stroke-width":1});A.rect(c,25,61,24,12,"none",2,{stroke:GOLD,"stroke-width":.8});
      slab(g,[34,64,40,70],19.6,.8,CHIP);
      slab(g,[-6,-6,6,6],19.6,3,"#2B2B2B");
      slab(g,[48,-40,54,-34],19.6,1,CHIP);
    },calls:[
      [-55,-65,22.6,"ESP32-S3-WROOM-1","16 MB flash, 8 MB PSRAM","Runs the 480 × 480 touch UI, Ethernet, Bluetooth and the local API."],
      [-18,46,20.8,"Ethernet controller","W5500, hardware TCP/IP",""],
      [-16,71,31.6,"RJ45 MagJack","with built-in magnetics",""],
      [-6,46,20.6,"25 MHz crystal","for Ethernet",""],
      [9,77,22.8,"USB-C","power + USB device",""],
      [25,-55,20.6,"Power-path charger","runs from dock while charging",""],
      [-55,-77,22.6,"Antenna","clear corner",""],
      [0,-27.5,21,"Display connector","40-pin RGB FPC",""],
      [36,-28,21,"Touch connector","6-pin, I2C",""],
      [37,67,20.4,"NFC tag chip","NT3H2111, writes the UPI link","An NFC chip the processor rewrites for every sale. A customer taps an Android phone and their UPI app opens with the amount filled in (to test across apps)."],
      [45,45,20.6,"Audio amplifier","NS4168",""],
      [0,0,22.6,"Tamper switch","wipes keys on opening",""],
      [0,-79,19.6,"Light bar LEDs ×8","WS2812",""],
      [51,-37,20.6,"Fuel-gauge link","I2C",""]
    ]},
   {name:"Touch screen",sub:"4 in IPS, 480 × 480, ST7701S",draw:function(g){
      slab(g,[-40,-80,40,-4],21.6,3.4,"#1E2426",{top:"#F4F6F5"});
      var f=flat(g,25);A.rect(f,-36,-78,72,72,"#FFFFFF");
      [["Sale",1],["Tip",0],["Refund",0],["Shift",0]].forEach(function(t,i){A.rect(f,-33+i*16.8,-75,15.6,6,t[1]?"#14201E":"#EEF1F0",1.5);A.text(f,-25.2+i*16.8,-72,t[0],2.8,t[1]?"#fff":"#4B5755");});
      A.qr(f,-32,-64,34,"#111","#fff");A.text(f,20,-56,"₹1,280",7,"#14201E");A.text(f,20,-47,"Bill #20417",3.2,"#55625F","middle",600);
      A.rect(f,-32,-24,64,8,"#E4F2F8",1.5);A.text(f,0,-20,"Waiting for payment",3.6,"#0B5A72");
      slab(g,[-8,-4,8,2],20,.4,"#D8A84A");
    },calls:[
      [20,-56,25,"4 in square IPS","480 × 480, 500 nits","Big enough for QR, amount, bill, tip options and cashier name together."],
      [-25,-72,25,"Touch tabs","Sale, Tip, Refund, Shift",""],
      [-15,-47,25,"QR area","42 mm, scans from 50 cm",""],
      [0,-20,25,"Status banner","colour + text + icon",""],
      [0,-1,20.4,"Display FPC","40-pin RGB",""]
    ]},
   {name:"Touch film and NFC coil",sub:"GT911, 13.56 MHz antenna",draw:function(g){
      slab(g,[-40,-80,40,-4],25.4,.6,"#9FD3E0",{op:.3,stroke:"rgba(160,220,235,.6)"});
      var f=flat(g,26);for(var u=-36;u<=36;u+=8)el("path",{d:"M"+u+" -78V-6",stroke:"rgba(160,225,240,.5)","stroke-width":.35},f);
      slab(g,[-30,50,30,80],25.4,.4,"#2D2D2D");
      var c=flat(g,25.8);[0,3,6,9].forEach(function(d){A.rect(c,-28+d,52+d,56-2*d,26-2*d,"none",3,{stroke:"#C98A3C","stroke-width":.9});});
      slab(g,[-6,-4,6,2],24,.4,"#D8A84A");
    },calls:[
      [0,-42,26,"Capacitive touch","GT911, wet-finger mode",""],
      [0,65,25.8,"NFC antenna coil","13.56 MHz, under the TAP mark",""],
      [-30,65,25.8,"Ferrite sheet","shields the coil from the board",""],
      [0,-1,24.4,"Touch FPC","6-pin",""]
    ]},
   {name:"Cover glass",sub:"1.8 mm, anti-glare, printed mask",draw:function(g){
      slab(g,[-66,-82,66,82],26.4,1.8,"#1B2224",{op:.85,top:"#232B2E"});
      var f=flat(g,28.2);A.rect(f,-37,-79,74,74,"#F4F6F5");A.qr(f,-32,-64,34,"#111","#fff");
      el("path",{d:"M-40 -10 L0 -80 L12 -80 L-28 -10 Z",fill:"rgba(255,255,255,.12)"},f);
      A.text(f,0,64,"TAP",5,"#8A9597");A.rect(f,-14,-83.5,28,2,"#3FA9D6",1);
    },calls:[
      [-50,0,28.2,"Edge-to-edge glass","1.8 mm, anti-glare, oleophobic",""],
      [0,64,28.2,"TAP mark","printed over the NFC coil",""],
      [-50,-60,28.2,"Black mask","printed on the back of the glass",""]
    ]},
   {name:"Front frame",sub:"3 keys, light bar",draw:function(g){
      var z0=28.2,h=1.8,z=30;slab(g,[-70,-85,70,85],z0,h,"#2C3234",{noTop:true});
      var holes=[[-66,-82,66,82]];
      var f=flat(g,z);el("path",{d:holePath([-70,-85,70,85],holes),"fill-rule":"evenodd",fill:"#3A4244",stroke:"rgba(0,0,0,.3)","stroke-width":.6,"vector-effect":"non-scaling-stroke"},f);
      [[-38,"✕","#9C3A31"],[0,"⌂","#3A4244"],[38,"✓","#23744A"]].forEach(function(k){slab(g,[k[0]-15,22,k[0]+15,38],26,4.4,k[2],{top:shade(k[2],1.12)});var t=flat(g,30.4);A.text(t,k[0],30,k[1],6,"#F4F6F5");});
    },calls:[
      [-60,0,30,"Front frame","aluminium-look PC",""],
      [38,30,30.4,"✓ Confirm","hardware key",""],
      [-38,30,30.4,"✕ Cancel","hardware key",""],
      [0,30,30.4,"Home","back to the sale screen",""]
    ]}
  ]};
})();
/* fix one sub on Pro battery: keep text clean */
MODELS.pro.layers[1].calls[0][4]="5,200 mAh, two cells in parallel";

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
