/* SealBox teardown in 3D. Drag to turn the box any way; scroll to take it apart.
   World units are millimetres. Model coords: u right, v down the face (top edge is -v), z out of the face.
   three.js world: x=u, y=-v, z=z. */
(function(){
"use strict";
var SB=window.SB||(window.SB={});
if(!window.THREE){SB.TeardownModels={};SB.Teardown=function(){return {load:function(){},count:function(){return 0;}};};return;}
var T=window.THREE;
function shade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;r=Math.round(r*f);g=Math.round(g*f);b=Math.round(b*f);return "#"+((1<<24)+(Math.min(255,r)<<16)+(Math.min(255,g)<<8)+Math.min(255,b)).toString(16).slice(1);}

/* ---- 3D primitives (same signatures the part data was written against) ---- */
var LAYER=0, PENDING=[], CUR_R=0;
function rshape(u0,v0,u1,v1,r,s){r=Math.max(0,Math.min(r||0,(u1-u0)/2,(v1-v0)/2));s=s||new T.Shape();var x0=u0,x1=u1,y0=-v1,y1=-v0;
  s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);if(r)s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);if(r)s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);if(r)s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);if(r)s.quadraticCurveTo(x0,y0,x0+r,y0);return s;}
function mat(color,o){
  o=o||{};var m=new T.MeshLambertMaterial({color:color,side:o.side||T.FrontSide});
  if(o.op!=null&&o.op<1){m.transparent=true;m.opacity=o.op;m.depthWrite=false;}
  m.polygonOffset=true;m.polygonOffsetFactor=-LAYER;m.polygonOffsetUnits=-LAYER*2;
  m.userData.baseOp=m.opacity;return m;
}
var EDGE=new T.LineBasicMaterial({color:0x000000,transparent:true,opacity:.28});
function edges(g,geo,o){if(o&&o.op!=null&&o.op<1)return;var l=new T.LineSegments(new T.EdgesGeometry(geo,30),EDGE.clone());l.userData.baseOp=.28;g.add(l);return l;}
function slab(g,r,z,h,c,o){
  o=o||{};var w=r[2]-r[0],d=r[3]-r[1];
  if(o.r){var sh=rshape(r[0],r[1],r[2],r[3],o.r),eg=new T.ExtrudeGeometry(sh,{depth:Math.max(h,.05),bevelEnabled:false,curveSegments:10});
    var tp=mat(o.top||c,o),sd=mat(shade(c,.86),o);if(o.noTop)tp.visible=false;var em=new T.Mesh(eg,[tp,sd]);em.position.z=z;g.add(em);var ee=edges(g,eg,o);if(ee)ee.position.z=z;return em;}
  var geo=new T.BoxGeometry(w,d,Math.max(h,.05));
  var side=mat(shade(c,.86),o),top=mat(o.top||c,o),bot=mat(shade(c,.7),o);
  if(o.noTop)top.visible=false;
  var mesh=new T.Mesh(geo,[side,side,side,side,top,bot]);
  mesh.position.set((r[0]+r[2])/2,-(r[1]+r[3])/2,z+h/2);g.add(mesh);
  var e=edges(g,geo,o);if(e)e.position.copy(mesh.position);
  return mesh;
}
function rec(g,z,flip){var f={g:g,z:z,flip:!!flip,ops:[],layer:LAYER};PENDING.push(f);return f;}
function flat(g,z){return rec(g,z,false);}
function el(tag,attrs,parent){var op={tag:tag,a:attrs||{},textContent:""};if(parent&&parent.ops)parent.ops.push(op);return op;}
var A={
  rect:function(f,x,y,w,h,fill,rx,extra){var a={x:x,y:y,width:w,height:h,fill:fill};if(rx)a.rx=rx;for(var k in extra||{})a[k]=extra[k];return el("rect",a,f);},
  circ:function(f,x,y,r,fill,extra){var a={cx:x,cy:y,r:r,fill:fill};for(var k in extra||{})a[k]=extra[k];return el("circle",a,f);},
  text:function(f,x,y,s,size,fill,anchor,weight){var t=el("text",{x:x,y:y,"font-size":size,fill:fill,"text-anchor":anchor||"middle","font-weight":weight||700},f);t.textContent=s;return t;},
  qr:function(f,x,y,size,dark,light){var m=SB.qrMatrix("upi://pay?pa=demo@sealbox&pn=Demo&am=40.00&cu=INR&tr=SB7K2P9Q4M1X")||SB.fakeMatrix(29);A.rect(f,x-1,y-1,size+2,size+2,light||"#fff");el("path",{d:SB.qrPath(m,x,y,size),fill:dark||"#111"},f);},
  pads:function(f,cols,rows,gold){cols.forEach(function(u){rows.forEach(function(v){A.circ(f,u,v,3.2,gold||"#C9A54A");A.circ(f,u,v,1.6,"#146B45");});});}
};
var GOLD="#C9A54A",CHIP="#24292C",SILVER="#B9C1C5",BEIGE="#E3D4A2",WHITE="#EEF0EF";
var SHELL="#33322F",SHELL_TOP="#3B3A37",SHELL_IN="#1E1D1B";
function shellTray(g,fp,h,inset,bosses){
  slab(g,fp,0,h,SHELL,{top:SHELL_TOP,r:CUR_R});
  var f=flat(g,h);A.rect(f,fp[0]+inset,fp[1]+inset,fp[2]-fp[0]-2*inset,fp[3]-fp[1]-2*inset,SHELL_IN,Math.max(4,CUR_R-inset));
  bosses.forEach(function(p){A.circ(f,p[0],p[1],3.2,"#4A4844");A.circ(f,p[0],p[1],1.1,"#111");});
  A.rect(f,fp[0]+inset-1.4,fp[1]+inset-1.4,fp[2]-fp[0]-2*inset+2.8,fp[3]-fp[1]-2*inset+2.8,"none",Math.max(5,CUR_R-inset+1.4),{stroke:"#6A665F","stroke-width":.5,"stroke-dasharray":"2 1.5"});
  return f;
}
// A dark recess on an outer face. face.f: "front" (bottom edge, v=v1), "back" (top edge, v=v0), "right" (u=u1), "left" (u=u0).
function sideCut(g,face,a,b,z0,z1,fill){
  var c=fill||"#0E0E0D",t=.5,m;
  if(face.f==="front"||face.f==="back")m=slab(g,[a,face.v-t/2,b,face.v+t/2],z0,z1-z0,c);
  else m=slab(g,[face.u-t/2,a,face.u+t/2,b],z0,z1-z0,c);
  return m;
}
function frontShell(g,fp,z0,h,holes,extra){
  function rp(q,s){s.moveTo(q[0],-q[1]);s.lineTo(q[2],-q[1]);s.lineTo(q[2],-q[3]);s.lineTo(q[0],-q[3]);s.lineTo(q[0],-q[1]);return s;}
  var shape=CUR_R?rshape(fp[0],fp[1],fp[2],fp[3],CUR_R):rp(fp,new T.Shape());holes.forEach(function(q){shape.holes.push(q[4]?rshape(q[0],q[1],q[2],q[3],q[4],new T.Path()):rp([q[0],q[3],q[2],q[1]],new T.Path()));});
  var geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:10});
  var mesh=new T.Mesh(geo,[mat(SHELL_TOP),mat(SHELL)]);mesh.position.z=z0;g.add(mesh);
  var e=edges(g,geo);if(e)e.position.z=z0;
  var f=flat(g,z0+h);if(extra)extra(f);return f;
}

var MODELS={};

/* MANDI: 72 x 122 x 20 mm, Bluetooth only, 16 rubber keys */
(function(){
  var KU=[-24.3,-8.1,8.1,24.3], KV=[10.25], R=8.1;
  var leg=[["−","+","✕","✓"]];
  var fp=[-36,-61,36,61];
  // Assembled look: dark key wells and screen window, keycaps standing proud of the shell top (z 19).
  function closed(g){
    var f=flat(g,19),HOLE="#0E0E0D";
    A.rect(f,-29.4,-50.8,58.8,39.6,HOLE);
    A.rect(f,-28.65,-50.1,57.3,38.2,"#E8E7DF");A.qr(f,-18,-49.1,36,"#151515","#E8E7DF");
    el("path",{d:"M-24 -12 L-4 -50 L4 -50 L-16 -12 Z",fill:"rgba(255,255,255,.18)"},f);
    KV.forEach(function(v){KU.forEach(function(u){A.circ(f,u,v,7.9,HOLE);});});
    KV.forEach(function(v,ri){KU.forEach(function(u,ci){
      var c=ci===3?"#3E8E5A":ci===2?"#D9631B":"#CFCBC3";
      slab(g,[u-R*.86,v-R*.86,u+R*.86,v+R*.86],19,1.2,c,{top:shade(c,1.06),r:R*.86});
      var k=flat(g,20.2);A.circ(k,u,v,R*.8,shade(c,1.08));var L=leg[ri][ci];A.text(k,u,v,L,6,(c==="#CFCBC3")?"#262523":"#FFFFFF");
      if(L==="5")A.circ(k,u,v+2.7,.55,"#262523");
    });});
  }
  MODELS.mandi={name:"Mandi",fp:fp,round:24,gap:28,lift:40,closed:closed,dims:"72 × 122 × 20 mm",
  layers:[
   {name:"Rear shell",sub:"graphite PC + ABS, hook slot",draw:function(g){
      var f=shellTray(g,fp,15.6,3,[[-24,-47],[24,-47],[-24,47],[24,47]]);
      for(var i=0;i<5;i++)A.rect(f,7+i*4.4,-40,1.6,14,"#0E0E0D",.8);
      A.rect(f,-26,2,40,1.2,"#2A2926");A.rect(f,-26,36,40,1.2,"#2A2926");
      A.rect(f,-20,-24,30,12,"#2A2926",2);
      sideCut(g,{f:"front",v:61},-4.5,4.5,4.5,7.7);
      sideCut(g,{f:"right",u:36},-30,-22,7,10,"#141413");
    },calls:[
      [-20,10,13,"Rear shell","graphite PC + ABS, 2 mm walls","Matte graphite hides dirt and scratches on a cart. Fine texture, UV-stable."],
      [24,47,13,"Screw bosses ×4","M2 × 6, tamper seal on one","A paper seal over one screw shows if the box was opened."],
      [16,-33,13,"Speaker slots","rear-firing, mesh behind","Five slots with a dust and water mesh behind them."],
      [0,61,6,"USB-C opening","bottom edge, faces down","Faces down so rain doesn’t run in. Any phone charger works."],
      [36,-26,8.5,"Hook slot","hang it on the cart pole","A moulded slot for a string, hook or lanyard."],
      [-34.6,10,13,"Gasket groove","silicone cord, IPX4 target","A silicone cord in this groove seals the two halves against splashes."],
      [-6,19,13,"Battery ribs","stop the cell moving",""],
      [-5,-18,13,"Label recess","serial, 5V⎓0.5A, WPC and BIS numbers","Model, serial, input rating, radio approval number and the e-waste symbol."]
    ]},
   {name:"Battery and speaker",sub:"1,000 mAh LiPo, 23 mm speaker",draw:function(g){
      slab(g,[-33,-58,33,58],2,1.2,"#4A4844",{r:21});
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
      slab(g,[-33,-58,33,58],9,1.6,"#146B45",{top:"#18784E",r:21});
      var f=flat(g,10.6);
      for(var u=-28;u<=28;u+=8)el("path",{d:"M"+u+" -50V50",stroke:"#1C8457","stroke-width":.35},f);
      KU.forEach(function(u){KV.forEach(function(v){A.circ(f,u,v,3.6,GOLD);A.circ(f,u,v,1.8,"#146B45");A.circ(f,u,v,.8,GOLD);});});
      A.rect(f,-30,-52,60,42,"none",1,{stroke:"#1C8457","stroke-width":.8});
      [-6,-2,2,6].forEach(function(u){A.circ(f,u-20,-5,1,GOLD);});
      A.rect(f,16,-52,10,4,"#1E6B48");
      slab(g,[14,-50,27,-34],10.6,2.4,SILVER,{top:"#C9D0D3"});
      var m=flat(g,13);A.rect(m,14,-50,13,4,"#1E6B48");el("path",{d:"M15 -48h2v-1.4h2v1.4h2v-1.4h2v1.4h2",stroke:GOLD,"stroke-width":.5,fill:"none"},m);A.text(m,20.5,-40,"C3",3.4,"#2C3634");
      slab(g,[-4.5,53,4.5,58],10.6,3.2,"#AEB6BA");
      slab(g,[8,50,13,54],10.6,1,CHIP);slab(g,[-14,50,-10,53],10.6,.9,CHIP);slab(g,[22,-34,26,-30],10.6,.9,CHIP);
      slab(g,[-10,-10,10,-6],10.6,1.2,BEIGE);
      slab(g,[-24,-56,-20,-53],10.6,1.4,WHITE);slab(g,[-14,-57,-10,-54],10.6,1.4,WHITE);slab(g,[10,-57,14,-54],10.6,1.4,WHITE);
      slab(g,[-31,-50,-27,-46],10.6,1.6,"#2B2B2B");slab(g,[-31,40,-25,46],10.6,4,"#F2F2F0");
      slab(g,[-32,6,-28,18],10.6,.8,"#0F5536");
    },calls:[
      [20.5,-40,13,"ESP32-C3-MINI-1","Bluetooth LE 5 only, 4 MB flash","RISC-V chip, Bluetooth LE 5. Wi-Fi is never switched on in Mandi firmware. Pre-certified module. Secure boot, flash encryption and an eFuse HMAC key."],
      [20.5,-49,13,"PCB antenna","top-right corner, clear of the screen","Corner placement keeps the antenna away from the e-paper and the battery for 10 m+ range."],
      [0,55.5,13.8,"USB-C socket","charging + factory flashing",""],
      [10.5,52,11.6,"Charger IC","TP4056-class, 500 mA","Charges from any 5 V phone charger while you keep selling."],
      [-12,51.5,11.5,"3.3 V regulator","ME6211, tiny standby current","Low standby current is what makes a week of battery possible."],
      [24,-32,11.5,"Audio amplifier","NS4168, I2S class-D","Voice clips are stored in flash."],
      [0,-8,11.8,"E-paper connector","24-pin FPC",""],
      [8.1,10.25,10.6,"Key contacts ×4","gold rings under each key","A carbon pill on the rubber key shorts each gold pad. This is the cheapest reliable key there is: no switches to buy."],
      [-30,24,11.4,"Key resistor ladder","4 keys on 1 analog pin","Every key gives a different voltage, so all four keys share one chip pin."],
      [-22,-54.5,12,"Status LED","RGB, feeds the light bar",""],
      [0,-55.5,12,"Night lamp LEDs ×2","light the screen after dark","E-paper has no backlight, so two white LEDs shine down across it."],
      [-29,-48,12.2,"Boot and reset","reached through a pinhole",""],
      [-28,43,14.6,"Battery socket","JST-PH",""],
      [-20,-5,10.6,"Test pads","pogo-pin factory test",""]
    ]},
   {name:"E-paper screen",sub:"2.7 in, 264 × 176, black on white, landscape",draw:function(g){
      slab(g,[-30,-51,30,-10.5],12.4,1.2,"#D9DAD3",{top:"#E7E8E1"});
      var f=flat(g,13.6);A.rect(f,-28.65,-50.1,57.3,38.2,"#E8E7DF");A.qr(f,-18,-49.1,36,"#151515","#E8E7DF");
      A.rect(f,-6,-11.6,12,1,"#2B2B2B");
      slab(g,[-6,-10.5,6,-4],11.2,.4,"#D8A84A",{op:.95});
    },calls:[
      [0,-31,13.6,"Active area","57 × 38 mm, 264 × 176 px","While a QR is up it fills the full 38 mm height, about 5.5 px per module. Scans from 10–25 cm (to test)."],
      [-24,-46,13.6,"E-paper panel","readable in direct sun","Reflects light like paper, so the noon sun makes it clearer, not darker."],
      [0,-11.1,13.6,"Driver on glass","SSD1680",""],
      [0,-7,11.6,"Ribbon cable","folds down to the board",""],
      [22,-16,13.6,"Holds an image unpowered","shows ‘Closed’ when off","The firmware draws a ‘Closed’ screen before sleeping so an old QR is never left up."]
    ]},
   {name:"Rubber keypad",sub:"4 big round keys, one silicone sheet",draw:function(g){
      slab(g,[-34,-1,34,21.5],11.2,1,"#2E2D2B",{r:9});
      KV.forEach(function(v,ri){KU.forEach(function(u,ci){
        var c=ci===3?"#3E8E5A":ci===2?"#D9631B":"#CFCBC3";
        slab(g,[u-R*.86,v-R*.86,u+R*.86,v+R*.86],12.2,3,c,{top:shade(c,1.06),r:R*.86});
        var f=flat(g,15.2);A.circ(f,u,v,R*.8,shade(c,1.08));var L=leg[ri][ci];A.text(f,u,v,L,6,(c==="#CFCBC3")?"#262523":"#FFFFFF");
        if(L==="5")A.circ(f,u,v+2.7,.55,"#262523");
      });});
      slab(g,[-12,-58,12,-55],11.2,2.4,"#FFF6D6",{op:.75});
      slab(g,[-24,-56,-20,-53],11.2,4,"#DDEFF6",{op:.7});
    },calls:[
      [24.3,10.25,15.2,"✓ Show QR","green, far right","Where the right thumb rests. With no amount, ✓ offers the last amount again. Hold it to show your number for basic-phone customers."],
      [8.1,10.25,15.2,"✕ Cancel","orange","Cancels anything. With nothing to cancel, it repeats the last voice line."],
      [-16.2,10.25,15.2,"− and +","₹5 a tap","Step the amount up or down, or type it on your phone and it appears on the box."],
      [-33,14,12.2,"Silicone sheet","one piece, 60 Shore A, sealed","One rubber sheet is the cheapest keypad to make at volume and seals out rain. Laser-etched legends don’t wear off."],
      [-22,-54.5,15.2,"Light pipe","carries the status colour",""],
      [0,-56.5,13.6,"Lamp diffuser","spreads the night lamp",""]
    ]},
   {name:"Window lens",sub:"0.8 mm PC, hard-coated",draw:function(g){
      slab(g,[-30.5,-51.5,30.5,-10],14.6,.8,"#CFE6EE",{op:.3,stroke:"rgba(160,210,225,.8)"});
      var f=flat(g,15.4);el("path",{d:"M-24 -12 L-4 -50 L4 -50 L-16 -12 Z",fill:"rgba(255,255,255,.35)"},f);
    },calls:[
      [0,-31,15.4,"Window lens","polycarbonate, anti-scratch",""],
      [-30,-11,15.4,"Waterproof tape","seals lens to shell",""]
    ]},
   {name:"Front shell",sub:"graphite, light bar, 4 key holes",draw:function(g){
      var holes=[[-29.4,-50.8,29.4,-11.2]];KV.forEach(function(v){KU.forEach(function(u){holes.push([u-7.9,v-7.9,u+7.9,v+7.9,7.9]);});});
      frontShell(g,fp,15.6,3.4,holes,function(f){A.rect(f,-12,-57.2,24,1.4,"#E5A000",.7);A.text(f,0,36,"sealbox",3.2,"#77736C");A.rect(f,14,-56.4,6,1.2,"#1A1918",.6);});
    },calls:[
      [-33,-3,19,"Front shell","graphite PC + ABS",""],
      [0,-57,19,"Light bar","marigold at rest; blue, green, amber, red for payments","The one place Mandi’s marigold colour appears."],
      [0,-31,19,"Screen window","59 × 40 mm",""],
      [0,36,19,"Wordmark","debossed, not printed",""],
      [17,-55.8,19,"Reset pinhole","for a paper clip",""]
    ]}
  ]};
})();

/* DUKAAN: 78 x 134 x 22 mm, Bluetooth + Wi-Fi, 4" touch */
(function(){
  var fp=[-39,-67,39,67];
  // Assembled look: screen flush under the glass, keys proud of the shell top (z 22).
  function closed(g){
    var f=flat(g,22),HOLE="#0E0E0D";
    A.rect(f,-29.6,-61,59.2,87,HOLE);A.rect(f,-28.2,-60.2,56.4,84.5,"#FFFFFF");A.qr(f,-27,-45,54,"#111","#fff");
    el("path",{d:"M-27 22 L4 -60 L12 -60 L-19 22 Z",fill:"rgba(255,255,255,.18)"},f);
    A.rect(f,-29.6,29.4,23.2,14.2,HOLE,1.2);A.rect(f,-3.6,29.4,33.2,14.2,HOLE,1.2);
    slab(g,[-29,30,-7,43],22,1.2,"#D9631B",{top:"#E2722D"});slab(g,[-3,30,29,43],22,1.2,"#3E8E5A",{top:"#4A9C66"});
    var k=flat(g,23.2);A.text(k,-18,36.5,"✕",5,"#fff");A.text(k,13,36.5,"✓",5,"#fff");
  }
  MODELS.dukaan={name:"Dukaan",fp:fp,closed:closed,gap:32,lift:52,dims:"78 × 134 × 22 mm",
  layers:[
   {name:"Rear shell",sub:"graphite, stand, wall keyholes",draw:function(g){
      var f=shellTray(g,fp,19.9,3,[[-33,-61],[33,-61],[-33,61],[33,61]]);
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
   {name:"Touch screen",sub:"4 in IPS, 320 × 480, portrait",draw:function(g){
      slab(g,[-30.5,-62.5,30.5,26.5],16,2.8,"#1E2426",{top:"#F4F6F5"});
      var f=flat(g,18.8);A.rect(f,-28.2,-60.2,56.4,84.5,"#FFFFFF");A.qr(f,-27,-45,54,"#111","#fff");
      slab(g,[-8,26.5,8,29],14.6,.4,"#D8A84A");
    },calls:[
      [0,-30,18.8,"IPS panel","4 in, 320 × 480, 450 nits","Wide viewing angle for customers scanning from the side. While a QR is up it takes the full width of the panel."],
      [0,-17,18.8,"Full-screen QR","nothing else on screen while it’s up","The QR uses nearly the full 56 mm width. Amount, bill and status show before and after, and in the voice and light bar."],
      [-27,0,17.4,"LED backlight","auto-dims between sales",""],
      [0,27.5,15,"Display FPC","",""]
    ]},
   {name:"Touch glass",sub:"1.1 mm glass with touch sensor",draw:function(g){
      slab(g,[-31,-63,31,27],18.8,1.1,"#CFE6EE",{op:.3,stroke:"rgba(160,210,225,.8)"});
      var f=flat(g,19.9);for(var u=-28;u<=28;u+=6)el("path",{d:"M"+u+" -61V25",stroke:"rgba(170,230,245,.35)","stroke-width":.3},f);
      el("path",{d:"M-27 22 L4 -60 L12 -60 L-19 22 Z",fill:"rgba(255,255,255,.3)"},f);
      slab(g,[-6,27,6,29],18.2,.4,"#D8A84A");
    },calls:[
      [0,-20,19.9,"Capacitive touch glass","FT6336U, wet-finger mode","Keys on screen are 15 mm wide. Works with damp fingers; ✕ and ✓ are also physical for wet hands."],
      [0,-58,19.9,"Anti-glare etch","",""],
      [0,28,18.6,"Touch FPC","6-pin I2C",""]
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
      frontShell(g,fp,19.9,2.1,[[-29.6,-61,29.6,26],[-29.6,29.4,-6.4,43.6],[-3.6,29.4,29.6,43.6]],function(f){A.rect(f,-12,-63.4,24,1.3,"#0B6E83",.6);A.text(f,0,54,"sealbox",2.8,"#77736C");for(var i=0;i<5;i++)A.rect(f,-8+i*3.6,59.5,1.4,3.2,"#1A1918",.7);});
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
      var f=shellTray(g,fp,28.2,3,[[-51,-73],[51,-73],[-51,73],[51,73]]);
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
      A.qr(f,-35,-64,70,"#111","#fff");
      slab(g,[-8,10,8,16],20.6,.4,"#D8A84A");
    },calls:[
      [22,-48,25.8,"4 in square IPS","480 × 480, 500 nits",""],
      [-13,-37,25.8,"Full-screen QR","about 70 mm, scans from 60 cm (to test)","While a QR is up it fills the screen edge to edge. Tabs and status come back after payment."],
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
      var f=flat(g,28.2);A.rect(f,-37,-66,74,74,"#FFFFFF");A.qr(f,-35,-64,70,"#111","#fff");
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


/* ---------------- BACKS ----------------
   Drawn on the outer bottom face of each rear shell. Coordinates are as seen from behind,
   top edge up: x = -u, y = v. Only features the build guide already lists. */
function screw(f,x,y,seal){
  A.circ(f,x,y,2.6,"#2A2926");A.circ(f,x,y,2,"#55524D");
  el("path",{d:"M"+(x-1.1)+" "+y+"H"+(x+1.1)+"M"+x+" "+(y-1.1)+"V"+(y+1.1),stroke:"#1A1918","stroke-width":.5},f);
  if(seal){A.rect(f,x-3.6,y-2.4,7.2,4.8,"#E9E4D6",.6);A.text(f,x,y-.6,"VOID IF",1,"#B23A2E");A.text(f,x,y+.8,"REMOVED",1,"#B23A2E");}
}
function label(f,x,y,w,h,lines){
  A.rect(f,x,y,w,h,"#2A2926",2);A.rect(f,x+1.5,y+1.5,w-3,h-3,"#D9D7D0",1.2);
  lines.forEach(function(L,i){A.text(f,x+4,y+5.5+i*4.2,L[0],L[1]||2.3,"#2B2B2B","start",L[2]||600);});
  var bx=x+w-11,by=y+h-13; // e-waste bin
  el("path",{d:"M"+bx+" "+by+"h6l-.7 8h-4.6z",fill:"none",stroke:"#2B2B2B","stroke-width":.45},f);
  el("path",{d:"M"+(bx-.8)+" "+(by-.7)+"h7.6M"+(bx-1.2)+" "+(by-2)+"L"+(bx+7.2)+" "+(by+9)+"M"+(bx+7.2)+" "+(by-2)+"L"+(bx-1.2)+" "+(by+9),stroke:"#2B2B2B","stroke-width":.45},f);
}
MODELS.mandi.back=function(f){
  A.text(f,0,-8,"sealbox",4.2,"#4A4844");
  for(var i=0;i<5;i++)A.rect(f,-(7+i*4.4)-1.6,-40,1.6,14,"#0E0E0D",.8);
  label(f,-27,6,54,30,[["SealBox Mandi",3,800],["Model SB-M1 · Serial on box"],["Input 5 V ⎓ 0.5 A (USB-C)"],["1,000 mAh Li-ion · IPX4 target"],["BIS R-XXXXXXXX · WPC ETA"]]);
  screw(f,-24,-47);screw(f,24,-47);screw(f,-24,47,true);screw(f,24,47);
};
MODELS.dukaan.back=function(f){
  A.text(f,0,-46,"sealbox",4.4,"#4A4844");
  [-20,20].forEach(function(x){A.circ(f,x,-28.5,2.6,"#0E0E0D");A.rect(f,x-1.1,-28.5,2.2,6,"#0E0E0D",1);});
  A.rect(f,-14,20,28,30,"#2E2D2A",3,{stroke:"#1A1918","stroke-width":.6});
  A.rect(f,-14,20,28,2,"#262522");A.rect(f,-5,46,10,2.4,"#1A1918",1.2);A.text(f,0,35,"stand",2.4,"#55524D");
  label(f,-27,-16,54,30,[["SealBox Dukaan",3,800],["Model SB-D1 · Serial on box"],["Input 5 V ⎓ 2 A (USB-C)"],["3,000 mAh Li-ion"],["BIS R-XXXXXXXX · WPC ETA"]]);
  screw(f,-33,-61);screw(f,33,-61);screw(f,-33,61,true);screw(f,33,61);
};
MODELS.pro.back=function(f){
  A.text(f,0,-66,"sealbox",5,"#4A4844");
  A.rect(f,-45,-45,90,90,"none",3,{stroke:"#2A2926","stroke-width":.8});A.text(f,0,-40,"VESA 75",2.6,"#55524D");
  [[-37.5,-37.5],[37.5,-37.5],[-37.5,37.5],[37.5,37.5]].forEach(function(p){A.circ(f,p[0],p[1],3.2,"#55524D");A.circ(f,p[0],p[1],2,"#111");});
  for(var i=0;i<5;i++){A.rect(f,16-i*8-2.4,67.6,4.8,4.8,"#1A1918",1);A.circ(f,16-i*8,70,1.8,GOLD);}
  label(f,-28,-18,56,32,[["SealBox Pro",3,800],["Model SB-P1 · Serial on box"],["Input 5 V ⎓ 3 A (USB-C / dock)"],["2 × 18650 Li-ion, 5,200 mAh"],["BIS R-XXXXXXXX · WPC ETA"]]);
  screw(f,-51,-73);screw(f,51,-73);screw(f,-51,73,true);screw(f,51,73);
};

/* ---------------- ENGINE ---------------- */
var PXMM=12;
function bboxOps(f){
  var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;function add(x,y){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}
  f.ops.forEach(function(o){var a=o.a,p=+(a["stroke-width"]||0);
    if(o.tag==="rect"){add(+a.x-p,+a.y-p);add(+a.x+ +a.width+p,+a.y+ +a.height+p);}
    else if(o.tag==="circle"){add(+a.cx-a.r-p,+a.cy-a.r-p);add(+a.cx+ +a.r+p,+a.cy+ +a.r+p);}
    else if(o.tag==="text"){var s=+a["font-size"],w=String(o.textContent).length*s*.62;var an=a["text-anchor"],x=+a.x;var l=an==="start"?x:an==="end"?x-w:x-w/2;add(l,+a.y-s);add(l+w,+a.y+s);}
    else if(o.tag==="path"){var abs=String(a.d).match(/[MLC]\s*-?[\d.]+[ ,]-?[\d.]+/g)||[];abs.forEach(function(s){var n=s.slice(1).trim().split(/[ ,]+/);add(+n[0]-1,+n[1]-1);add(+n[0]+1,+n[1]+1);});
      var hv=String(a.d).match(/[HV]\s*-?[\d.]+/g)||[];hv.forEach(function(s){var n=+s.slice(1);if(s[0]==="H"){add(n,y0===1e9?0:y0);}else{add(x0===1e9?0:x0,n);}});
      if(/[hv]/.test(a.d)){x1+=12;y1+=12;}}
  });
  return [x0-.5,y0-.5,x1+.5,y1+.5];
}
function paint(ctx,f){
  f.ops.forEach(function(o){var a=o.a;ctx.save();
    var fill=a.fill==null?(o.tag==="path"&&a.stroke?"none":"#000"):a.fill, stroke=a.stroke, sw=+(a["stroke-width"]||1);
    if(a["fill-opacity"]!=null)ctx.globalAlpha=+a["fill-opacity"];
    ctx.beginPath();
    if(o.tag==="rect"){var r=Math.min(+(a.rx||0),a.width/2,a.height/2);if(ctx.roundRect&&r>0)ctx.roundRect(+a.x,+a.y,+a.width,+a.height,r);else ctx.rect(+a.x,+a.y,+a.width,+a.height);}
    else if(o.tag==="circle")ctx.arc(+a.cx,+a.cy,+a.r,0,Math.PI*2);
    if(o.tag==="path"){var p=new Path2D(a.d);if(fill!=="none"){ctx.fillStyle=fill;ctx.fill(p,a["fill-rule"]||"nonzero");}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke(p);}}
    else if(o.tag==="text"){ctx.fillStyle=fill;ctx.font=(a["font-weight"]||700)+" "+a["font-size"]+"px 'Instrument Sans', Arial, sans-serif";ctx.textAlign=a["text-anchor"]==="end"?"right":a["text-anchor"]==="start"?"left":"center";ctx.textBaseline="middle";ctx.fillText(o.textContent,+a.x,+a.y);}
    else{if(fill!=="none"){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;if(a["stroke-dasharray"])ctx.setLineDash(String(a["stroke-dasharray"]).split(/[ ,]+/).map(Number));ctx.stroke();}}
    ctx.restore();});
}
function flush(){
  PENDING.forEach(function(f){
    if(!f.ops.length)return;var b=bboxOps(f),w=b[2]-b[0],h=b[3]-b[1];if(!(w>0&&h>0))return;
    var s=Math.min(PXMM,2048/Math.max(w,h)),cv=document.createElement("canvas");cv.width=Math.ceil(w*s);cv.height=Math.ceil(h*s);
    var ctx=cv.getContext("2d");ctx.scale(s,s);ctx.translate(-b[0],-b[1]);paint(ctx,f);
    var tex=new T.CanvasTexture(cv);tex.anisotropy=4;
    var m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-f.layer-4,polygonOffsetUnits:-f.layer*2-8});
    m.userData.baseOp=1;
    var plane=new T.Mesh(new T.PlaneGeometry(w,h),m);plane.position.set((b[0]+b[2])/2,-(b[1]+b[3])/2,0);plane.renderOrder=1+f.layer;
    var holder=new T.Group();holder.position.z=f.flip?f.z-.02:f.z+.02;if(f.flip)holder.rotation.y=Math.PI;holder.add(plane);f.g.add(holder);
  });
  PENDING=[];
}

SB.Teardown=function(opt){
  var svg=opt.svg, stage=svg.parentNode, panel=opt.panel, section=opt.section, bar=opt.bar;
  var renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  var cv=renderer.domElement;cv.className="td-3d";stage.insertBefore(cv,svg);
  var scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,-5000,5000);
  scene.add(new T.AmbientLight(0xffffff,.62));var sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(.5,-.8,1.4);scene.add(sun);
  var fill=new T.DirectionalLight(0xffffff,.22);fill.position.set(-.6,.5,-1);scene.add(fill);
  cam.position.set(0,0,1000);cam.lookAt(0,0,0);
  var spin=new T.Group(), body=new T.Group();scene.add(spin);spin.add(body);
  var HOME=new T.Quaternion();
  HOME.setFromEuler(new T.Euler(-0.95,0,0.62,"XYZ"));
  spin.quaternion.copy(HOME);
  var closedG=null,model=null,layerG=[],callG=null,ovG=null,n=0,m=0,W=800,H=600,t=0,seg=-1,focus=-1,P=0;
  function NS(t,a,p){var e=document.createElementNS("http://www.w3.org/2000/svg",t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
  function build(name){
    model=MODELS[name];n=model.layers.length;m=n+3;CUR_R=model.round||0;
    while(body.children.length){var c=body.children[0];body.remove(c);c.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(function(mm){if(mm.map)mm.map.dispose();mm.dispose();});});}
    layerG=[];
    model.layers.forEach(function(L,i){LAYER=i;var g=new T.Group();L.draw(g);if(i===0&&model.back){var bf=rec(g,0,true);bf.layer=0;model.back(bf);}flush();body.add(g);layerG.push(g);});
    closedG=null;if(model.closed){LAYER=n;closedG=new T.Group();model.closed(closedG);flush();body.add(closedG);}
    // center the stack on its middle so it turns about itself
    var f=model.fp;body.position.set(-(f[0]+f[2])/2,(f[1]+f[3])/2,0);
    while(svg.firstChild)svg.removeChild(svg.firstChild);
    ovG=NS("g",{},svg);callG=NS("g",{},svg);liftCur=[];seg=-1;resize();update(true);
  }
  function resize(){var r=stage.getBoundingClientRect();W=Math.max(300,r.width);H=Math.max(260,r.height);svg.setAttribute("viewBox","0 0 "+W+" "+H);renderer.setSize(W,H,false);cv.style.width=W+"px";cv.style.height=H+"px";}
  var liftCur=[],liftAnim=false;
  function off(i,p){return i*model.gap*p+(liftCur[i]||0)*p;}
  function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;}
  var V3=new T.Vector3();
  function proj(u,v,z){V3.set(u,-v,z);body.localToWorld(V3);V3.project(cam);return [(V3.x+1)/2*W,(1-V3.y)/2*H];}
  function frame(p){
    // fit the whole stack (all layers at this explode amount) into the stage, leaving room for labels on wide screens
    var f=model.fp,zt=(model.layers[n-1].topZ||30)+off(n-1,p)+4,wide=W>=760,res=wide?Math.min(250,W*.25):12;
    scene.updateMatrixWorld();
    var xs=[],ys=[];[f[0],f[2]].forEach(function(u){[f[1],f[3]].forEach(function(v){[0,zt].forEach(function(z){V3.set(u,-v,z);body.localToWorld(V3);xs.push(V3.x);ys.push(V3.y);});});});
    var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);
    var s=Math.min((W-2*res-30)/(x1-x0),(H-70)/(y1-y0));
    var cx=(x0+x1)/2,cy=(y0+y1)/2,hw=W/2/s,hh=H/2/s,dy=12/s;
    cam.left=cx-hw;cam.right=cx+hw;cam.top=cy+hh+dy;cam.bottom=cy-hh+dy;cam.updateProjectionMatrix();
    return {wide:wide,dl:W/2-(x1-x0)*s/2,dr:W/2+(x1-x0)*s/2};
  }
  function setOp(g,op){g.traverse(function(o){if(!o.material)return;[].concat(o.material).forEach(function(mm){var b=mm.userData.baseOp==null?1:mm.userData.baseOp,v=b*op;if(v<1){mm.transparent=true;}else if(b>=1)mm.transparent=mm.map?true:false;mm.opacity=v;});});}
  function update(force){
    var p=ease(Math.min(1,Math.max(0,t*m))),s=Math.min(m-1,Math.floor(t*m));P=p;
    var f=(s>=2&&s<=n+1)?(n-1-(s-2)):-1,need=false;
    for(var j=0;j<n;j++){var tg=(f>=0&&j>f)?(model.lift||0):0;if(liftCur[j]==null)liftCur[j]=tg;var d=tg-liftCur[j];if(Math.abs(d)>.3){liftCur[j]+=SB.reduce?d:d*.18;need=true;}else liftCur[j]=tg;}
    if(need&&!liftAnim){liftAnim=true;requestAnimationFrame(function(){liftAnim=false;update();});}
    layerG.forEach(function(g,i){g.position.z=off(i,p);var op=(f>=0&&i!==f&&p>.6)?.13:1;if(g.userData.op!==op){setOp(g,op);g.userData.op=op;}});
    if(closedG)closedG.visible=p<.02;
    var V=frame(p);renderer.render(scene,cam);
    drawCallouts(V,p,f,s);
    if(bar)bar.style.width=(t*100).toFixed(1)+"%";
    if(s!==seg||force){seg=s;focus=f;renderPanel(s,f);}
  }
  function layout(items,top,bottom,gap){
    items.sort(function(a,b){return a.y-b.y;});
    for(var i=0;i<items.length;i++){items[i].ly=Math.max(items[i].y,i?items[i-1].ly+gap:top);}
    var over=items.length?items[items.length-1].ly-bottom:0;
    if(over>0){for(var j=items.length-1;j>=0;j--){items[j].ly-=over;if(j>0&&items[j-1].ly>items[j].ly-gap){over=items[j-1].ly-(items[j].ly-gap);}else break;}}
    for(var k=0;k<items.length;k++)items[k].ly=Math.max(top,items[k].ly);
  }
  function drawCallouts(V,p,f,s){
    while(callG.firstChild)callG.removeChild(callG.firstChild);
    while(ovG.firstChild)ovG.removeChild(ovG.firstChild);
    var dl=V.dl,dr=V.dr;
    if(f>=0&&p>.6){
      var L=model.layers[f],items=L.calls.map(function(c,k){var q=proj(c[0],c[1],c[2]+off(f,p));return {x:q[0],y:q[1],c:c,k:k+1};});
      if(V.wide){var cxm=(dl+dr)/2,R=items.filter(function(o){return o.x>=cxm;}),Lf=items.filter(function(o){return o.x<cxm;});
        layout(R,24,H-60,34);layout(Lf,24,H-60,34);R.forEach(function(o){draw(o,dr+22,"start");});Lf.forEach(function(o){draw(o,dl-22,"end");});}
      items.forEach(function(o){NS("circle",{cx:o.x,cy:o.y,r:9.5,class:"co-dot"},callG);var tx=NS("text",{x:o.x,y:o.y,class:"co-num"},callG);tx.textContent=o.k;});
    }else if(p>.6&&(s===1||s===n+2)){
      var its=model.layers.map(function(L,i){var c=model.fp;var q=proj(c[2],c[1],(L.topZ||0)+off(i,p));return {x:q[0],y:q[1],i:i,L:L};});
      if(V.wide){layout(its,24,H-60,40);its.forEach(function(o){
        var x2=dr+28;NS("path",{d:"M"+o.x.toFixed(1)+" "+o.y.toFixed(1)+"L"+(x2-6)+" "+o.ly.toFixed(1),class:"ly-lead"},ovG);
        var a=NS("text",{x:x2,y:o.ly-3,class:"ly-name"},ovG);a.textContent=(o.i+1)+". "+o.L.name;
        var b=NS("text",{x:x2,y:o.ly+13,class:"ly-sub"},ovG);b.textContent=o.L.sub;});}
      its.forEach(function(o){NS("circle",{cx:o.x,cy:o.y,r:9.5,class:"co-dot"},ovG);var tx=NS("text",{x:o.x,y:o.y,class:"co-num"},ovG);tx.textContent=o.i+1;});
    }
    function draw(o,x,anchor){
      var dir=anchor==="start"?-1:1;
      NS("path",{d:"M"+o.x.toFixed(1)+" "+o.y.toFixed(1)+"L"+(x+dir*14).toFixed(1)+" "+o.ly.toFixed(1)+"H"+(x+dir*4).toFixed(1),class:"co-lead"},callG);
      var a=NS("text",{x:x,y:o.ly-3,class:"co-txt","text-anchor":anchor},callG);a.textContent=o.k+"  "+o.c[3];
      if(o.c[4]){var b=NS("text",{x:x,y:o.ly+12,class:"co-txt2","text-anchor":anchor},callG);b.textContent=o.c[4];}
    }
  }
  function renderPanel(s,f){
    var h="";
    if(s===0){h='<p class="sub">'+model.dims+'</p><h2>SealBox '+model.name+', closed</h2><p class="muted">Drag the box to turn it and see the back and every side. Scroll down to take it apart, up to put it back together. Each layer, then every part on it, gets a numbered label.</p><p class="muted small">'+n+' layers, '+model.layers.reduce(function(a,L){return a+L.calls.length;},0)+' labelled parts.</p>';}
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
    var r=section.getBoundingClientRect(),top=r.top+scrollY,span=section.offsetHeight-innerHeight;
    var target=top+span*((k+.5)/m);if(k===0)target=top+2;
    scrollTo({top:target,behavior:SB.reduce?"auto":"smooth"});
  }
  function onScroll(){var r=section.getBoundingClientRect(),span=section.offsetHeight-innerHeight;t=Math.min(1,Math.max(0,-r.top/Math.max(1,span)));update();}

  /* drag to turn: free rotation about the screen axes, with a little glide after release */
  var drag=null,vel={x:0,y:0},glide=0,AX=new T.Vector3(),Q=new T.Quaternion();
  function turn(dx,dy){
    var k=Math.PI/Math.max(260,Math.min(W,H));
    Q.setFromAxisAngle(AX.set(0,1,0),dx*k);spin.quaternion.premultiply(Q);
    Q.setFromAxisAngle(AX.set(1,0,0),dy*k);spin.quaternion.premultiply(Q);
    update();
  }
  cv.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY,id:e.pointerId};vel.x=vel.y=0;cancelAnimationFrame(glide);cv.setPointerCapture(e.pointerId);cv.classList.add("grab");});
  cv.addEventListener("pointermove",function(e){if(!drag||e.pointerId!==drag.id)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;vel.x=dx;vel.y=dy;turn(dx,dy);});
  function end(e){if(!drag)return;drag=null;cv.classList.remove("grab");if(SB.reduce)return;(function go(){vel.x*=.9;vel.y*=.9;if(Math.abs(vel.x)+Math.abs(vel.y)<.15)return;turn(vel.x,vel.y);glide=requestAnimationFrame(go);})();}
  cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
  function reset(){cancelAnimationFrame(glide);var from=spin.quaternion.clone(),t0=performance.now();(function step(now){var k=SB.reduce?1:Math.min(1,(now-t0)/450);spin.quaternion.slerpQuaternions(from,HOME,ease(k));update();if(k<1)requestAnimationFrame(step);})(t0);}
  function view(name){cancelAnimationFrame(glide);
    // turn the box about its own axes from the home pose: long axis for back/sides, short axis for the top and bottom edges
    var r={front:[0,0],back:[0,Math.PI],left:[0,Math.PI/2],right:[0,-Math.PI/2],top:[Math.PI/2,0],bottom:[-Math.PI/2,0]}[name]||[0,0];
    var to=HOME.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(r[0],r[1],0,"XYZ"))),from=spin.quaternion.clone(),t0=performance.now();
    (function step(now){var k=SB.reduce?1:Math.min(1,(now-t0)/550);spin.quaternion.slerpQuaternions(from,to,ease(k));update();if(k<1)requestAnimationFrame(step);})(t0);}
  cv.addEventListener("dblclick",reset);
  if(opt.views)opt.views.querySelectorAll("[data-view]").forEach(function(b){b.addEventListener("click",function(){b.dataset.view==="reset"?reset():view(b.dataset.view);});});

  var ticking=false;
  addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll();});}},{passive:true});
  addEventListener("resize",function(){resize();update(true);});
  Object.keys(MODELS).forEach(function(k){MODELS[k].layers.forEach(function(L){L.topZ=Math.max.apply(null,L.calls.map(function(c){return c[2];}));});});
  return {load:function(name){build(name);onScroll();},sections:function(){return m;},count:function(name){var M=MODELS[name];return M.layers.reduce(function(a,L){return a+L.calls.length;},0);}};
};
SB.TeardownModels=MODELS;
})();
