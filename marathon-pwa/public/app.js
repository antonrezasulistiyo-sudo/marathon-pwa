var KEY="mp_v2",S={dist:"M",race:"",goal:"",cp:0,csp:0,kg:0,runs:5,v:2,method:"pal",km:30,long:14,inj:[],sess:"A",sCat:"L",lvl:"p",start:"",startKey:"",snap:null,done:{}},ST=null,F=null,vw=0,GP=null,CV="plan";
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
if(S.v!==2){S.runs=5;S.v=2;try{save()}catch(e){}}
try{ST=JSON.parse(localStorage.getItem("mp_strava"))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var $=function(i){return document.getElementById(i)};
var DIST={
"5K":{n:"5K",km:5,wk:8,pk:55,lg:16,pc:.28,tp:1,fd:0,mb:12,rw:[1.05,1.1]},
"10K":{n:"10K",km:10,wk:10,pk:65,lg:20,pc:.28,tp:1,fd:.005,mb:18,rw:[1,1.05]},
"HM":{n:"Half Marathon",km:21.0975,wk:12,pk:80,lg:26,pc:.3,tp:2,fd:.012,mb:25,rw:[.92,.97]},
"M":{n:"Marathon",km:42.195,wk:16,pk:90,lg:32,pc:.3,tp:3,fd:.03,mb:35,rw:[.85,.9]},
"50K":{n:"Ultra 50K",km:50,wk:18,pk:100,lg:35,pc:.32,tp:3,fd:.06,mb:40,rw:[.72,.8]},
"100K":{n:"Ultra 100K",km:100,wk:22,pk:110,lg:40,pc:.32,tp:3,fd:.09,mb:50,rw:[.62,.7]}};
var DEF={"5K":"25:00","10K":"52:00","HM":"1:55:00","M":"4:15:00","50K":"6:30:00","100K":"14:00:00"};
function p2s(s){s=Math.round(s);return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function fmtT(s){s=Math.round(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;return h>0?h+":"+("0"+m).slice(-2)+":"+("0"+c).slice(-2):m+":"+("0"+c).slice(-2)}
function parseT(s,dk){var a=(s||"").trim().split(":").map(Number);if(!a.length||a.some(isNaN))return 0;if(a.length===3)return a[0]*3600+a[1]*60+a[2];if(a.length===2)return(dk==="5K"||dk==="10K")?a[0]*60+a[1]:a[0]*3600+a[1]*60;return 0}
function goalSec(){return parseT(S.goal,S.dist)||parseT(DEF[S.dist],S.dist)}
function paces(){var D=DIST[S.dist],g=goalSec(),u=D.km>43?1.1:1,f=(S.snap&&S.snap.f10)||fit10(),p10=S.csp>0?S.csp/1.04:(f?f/10:g*Math.pow(10/D.km,1.06)/10);return{r:g/D.km,t:p10*1.04,i:p10*.965,e1:p10*1.25*u,e2:p10*1.38*u,src:S.csp>0?"cs":f?"fit":"goal"}}
function pw(a,b){return S.cp>0?" · "+Math.round(S.cp*a)+"–"+Math.round(S.cp*b)+" W":""}
function wl(){if(!S.race)return null;return Math.ceil((new Date(S.race+"T00:00:00")-new Date())/6048e5)}

/* ---- Analisis data Strava ---- */
function day0(d){var x=new Date(d);x.setHours(0,0,0,0);return x.getTime()}
function fit(R){
 if(!R||!R.length)return null;
 var t0=day0(Date.now()),wk=[],mn=[],cn=[],dy={},i,lg=0,lgm=0,best=null,s4=[0,0],k4=[0,0];
 for(i=0;i<12;i++){wk.push(0);mn.push(0);cn.push(0)}
 R.forEach(function(r){
  var ago=Math.round((t0-day0(r.d+"T12:00:00"))/864e5);if(ago<0)return;
  var i=Math.floor(ago/7);
  if(i<12){wk[i]+=r.km;mn[i]+=r.s/60;cn[i]++}
  if(ago<7)dy[r.d]=1;
  if(ago<56&&r.km>lg)lg=r.km;if(ago<56&&r.s/60>lgm)lgm=r.s/60;
  if(i<4){s4[0]+=r.s;k4[0]+=r.km}else if(i<8){s4[1]+=r.s;k4[1]+=r.km}
  if(ago<84&&r.km>=4.5&&r.km<=11){var t10=r.s*Math.pow(10/r.km,1.06);if(!best||t10<best.t10)best={km:r.km,s:r.s,t10:t10}}
 });
 var sum=function(a,f,t){var x=0;for(var i=f;i<t;i++)x+=a[i];return x};
 var avg4=sum(wk,0,4)/4,chr=sum(mn,0,4)/4,prev=sum(wk,1,5)/4;
 return{wk:wk,mn4:chr,lgMin:lgm,avg4:avg4,acwr:chr>0?mn[0]/chr:null,ramp:prev>0?wk[0]/prev-1:null,longest:lg,best:best,rpw:sum(cn,0,4)/4,
  pA:k4[0]>0?s4[0]/k4[0]:0,pB:k4[1]>0?s4[1]/k4[1]:0,rest:7-Object.keys(dy).length,n:R.length}}
function recalc(){F=ST&&ST.auth?fit(ST.runs):null}
function cands(){var c=[];if(F&&F.best)c.push({n:"Lari terbaik "+F.best.km.toFixed(1)+" km",km:F.best.km,s:F.best.s});var b=(ST&&ST.pbs)||{};[["5K",5],["10K",10],["HM",21.0975],["M",42.195]].forEach(function(x){if(b[x[0]])c.push({n:"PB "+DIST[x[0]].n,km:x[1],s:b[x[0]].s,d:b[x[0]].d,rank:b[x[0]].rank})});return c}
function rg(c,km){var ex=km<=21.2?1.06:km<=42.3?1.07:1.12;return c.s*Math.pow(km/c.km,ex)}
function pred(km){var c=cands();return c.length?Math.min.apply(null,c.map(function(x){return rg(x,km)})):0}
function fit10(){return pred(10)}
function sync(){return fetch("/api/activities",{credentials:"same-origin"}).then(function(r){if(r.status===401){ST={auth:false};try{localStorage.removeItem("mp_strava")}catch(e){}return}if(!r.ok)throw 0;return r.json()}).then(function(d){if(!d||!d.auth)return;ST={auth:true,at:Date.now(),runs:d.runs,pbs:d.pbs||{}};try{localStorage.setItem("mp_strava",JSON.stringify(ST))}catch(e){}}).catch(function(){}).then(recalc)}
function resync(){sync().then(function(){show("set")})}

/* ---- Penyusun program ---- */
function qual(D,ph,left,inj,P){
 var T=p2s(P.t)+"/km",I=p2s(P.i)+"/km",R=p2s(P.r)+"/km";
 if(left===0)return"Shakeout 20 mnt + 4 strides";
 if(inj)return"Fartlek ringan 6×1 mnt agak cepat (RPE 6) atau tempo 15 mnt @ "+T+"; ganti easy bila nyeri";
 var q={
 "5K":{Base:"Strides 6×20 dtk + tempo 12 mnt @ "+T,Build:"6×800 m @ "+I+", jog 2 mnt",Peak:"4×1 km @ "+I+", jog 2 mnt",Taper:"3×400 m @ "+I+", jog 90 dtk"},
 "10K":{Base:"Tempo 15 mnt @ "+T,Build:"5×1 km @ "+R+", jog 2 mnt",Peak:"3×2 km @ "+R+", jog 2 mnt",Taper:"3×1 km @ "+R+", jog 2 mnt"},
 "HM":{Base:"Tempo 20 mnt @ "+T,Build:"4×2 km @ "+T+", jog 90 dtk",Peak:"2×5 km @ "+R+", jog 3 mnt",Taper:"3 km @ "+R+" + 2 km easy"},
 "M":{Base:"Tempo 20 mnt @ "+T,Build:"5 km @ "+T+" + 5 km @ "+R,Peak:"2×6 km @ "+R+", jog 3 mnt",Taper:"5 km @ "+R},
 "50K":{Base:"Hill repeats 6×60 dtk menanjak (RPE 7)",Build:"Tempo 30 mnt @ "+T+" atau bukit bergelombang",Peak:"2×20 mnt ritme lomba di medan mirip",Taper:"20 mnt ritme lomba"}};
 q["100K"]=q["50K"];
 return q[S.dist==="100K"?"100K":S.dist][ph]}
function plan(){
 if(NSP[S.dist]&&S.method!=="gen")return planNS();
 var D=DIST[S.dist],P=paces(),inj=S.inj.length>0,L=wl(),N=D.wk,warn=[];
 if(L!==null){if(L>=4&&L<=30)N=L;else if(L<4)warn.push("Waktu ke race kurang dari 4 minggu; program ini memakai durasi standar. Fokus taper dan pemulihan.");else warn.push("Race masih lebih dari 30 minggu lagi; program memakai durasi standar "+D.wk+" minggu.")}
 if(S.snap&&S.snap.N&&S.snap.d===S.dist)N=S.snap.N;
 var sa=S.snap&&S.snap.d===S.dist?(S.snap.acwr||0):((F&&F.acwr)||0);
 var base=Math.max((S.snap&&S.snap.avg4)||(F?F.avg4:(+S.km||20)),10),cap=D.pk*(inj?.85:1),km=base,peak=base,out=[];
 if(F&&base<D.mb)warn.push("Mileage 4 minggu terakhir ("+base.toFixed(0)+" km/mgg) di bawah minimum rekomendasi untuk "+D.n+" ("+D.mb+" km/mgg). Pertimbangkan jarak lebih pendek atau bangun base dulu.");
 var flag=inj||sa>1.3,rp=flag?3:4,TP={1:[.5],2:[.7,.45],3:[.75,.55,.35]}[D.tp],ult=D.km>43;
 for(var w=1;w<=N;w++){
  var left=N-w,ph=left<D.tp?"Taper":w<=N*.35?"Base":w<=N*.7?"Build":"Peak",tot,rec=false;
  if(left<D.tp)tot=peak*TP[D.tp-1-left];
  else if(w===1&&sa>1.3){tot=base*.85;rec=true}
  else if(w%rp===0){tot=km*.8;rec=true}
  else{km=Math.min(cap,km*1.08);tot=km;peak=Math.max(peak,km)}
  if(w===1&&sa>1.5)tot*=.75;
  var lr=Math.min(tot*D.pc,D.lg),q=tot*.2,rs=Math.max(tot-lr-q,0),ez=p2s(P.e1)+"–"+p2s(P.e2)+"/km",E=function(x,a){return x.toFixed(1)+" km easy @ "+ez+pw(.7,.8)+" · RPE 3–4"+(a||"")};
  var lt;
  if(left===0)lt="🏁 RACE DAY: "+D.n+" ("+D.km.toFixed(1)+" km), target "+fmtT(goalSec());
  else if(ult)lt=lr.toFixed(0)+" km easy (±"+(lr*(P.e1+P.e2)/2*1.1/3600).toFixed(1)+" jam)"+pw(.7,.8)+". Latih nutrisi 60–90 g karbo/jam dan hiking di tanjakan";
  else if(ph==="Peak"&&!inj&&D.km>=21)lt=lr.toFixed(0)+" km, "+Math.round(lr*.3)+" km terakhir @ "+p2s(P.r)+"/km"+pw(D.rw[0],D.rw[1]);
  else lt=E(lr);
  var sat=ult&&(ph==="Build"||ph==="Peak")&&left>0?"Back-to-back: "+E(lr*.5):E(rs*.25)+(left>0?" + 4 strides":" (shakeout)");
  out.push({w:w,ph:ph,tot:tot,rec:rec,left:left,note:genNote(ph,rec,left),days:[
   ["Sen","R","Istirahat atau mobilitas"],
   ["Sel",left===0?"E":"Q",left===0?qual(D,ph,0,inj,P):q.toFixed(1)+" km total · "+qual(D,ph,left,inj,P)+" · RPE 6–8"+(left>0?" + Strength A (opsional, setelah lari)":""),{k:left===0?5:q}],
   ["Rab","E",E(rs*.35),{k:rs*.35,e:1}],
   ["Kam","E",E(rs*.4)+" + Strength B (ringan, setelah lari)",{k:rs*.4,e:1}],
   ["Jum","R","Istirahat total atau mobilitas ringan"],
   ["Sab","E",sat,{k:ult&&(ph==="Build"||ph==="Peak")&&left>0?lr*.5:rs*.25,e:1}],
   ["Min","L",lt,left===0?{race:1}:{k:lr,e:1}]]})}
 return{w:out,warn:warn,peak:peak,lgMax:Math.max.apply(null,out.map(function(o){return Math.min(o.tot*D.pc,D.lg)}))}}

var TAG={E:["t-e","Easy"],Q:["t-q","Kualitas"],L:["t-l","Long run"],S:["t-s","Strength"],R:["t-r","Rest"]};
function feas(D){
 if(!F||!cands().length)return"<div class='card mu'>Hubungkan Strava agar prediksi waktu dan beban latihan dihitung dari data lari kamu.</div>";
 var pr=pred(D.km),g=goalSec(),d=g/pr-1,m,c;
 if(d>=0){m="Realistis";c=""}else if(d>-.05){m="Menantang tapi mungkin";c=""}else{m="Ambisius, pertimbangkan target lebih lambat";c="warn"}
 return"<div class='card'><b>Prediksi dari kebugaran sekarang: "+fmtT(pr)+"</b><div class='mu'>Diambil dari PB dan lari terbaik Strava yang paling cepat setelah dikonversi ke "+D.n+". Target "+fmtT(g)+": "+m+" ("+(d*100).toFixed(1)+"%). Pace latihan (easy, tempo, interval) dihitung dari kebugaran ini, sedangkan pace race dari target waktu. Perkiraan kasar; makin jauh jaraknya makin tidak pasti.</div></div>"}
function viewPlan(){
 var D=DIST[S.dist],P=paces(),pl=plan(),W=pl.w[vw]||pl.w[0],h="<h1>"+D.n+"</h1>";
 var acc=function(t,c){return"<details class='acc'><summary>"+t+"</summary>"+c+"</details>"};
 h+="<div class='mu'>Target "+fmtT(goalSec())+" · pace race "+p2s(P.r)+"/km · "+pl.w.length+" minggu"+(S.race?" · race "+S.race:"")+"</div>";
 h+="<div class='card' style='margin-top:14px'><div class='wk'><button onclick='mv(-1)' aria-label='Minggu sebelumnya'>‹</button><div style='text-align:center'><h3>Minggu "+W.w+" / "+pl.w.length+"</h3><div class='mu'>"+W.ph+(W.rec?" · pekan pemulihan":"")+"</div></div><button onclick='mv(1)' aria-label='Minggu berikutnya'>›</button></div><div class='bar' style='margin-top:12px'><div style='width:"+(W.w/pl.w.length*100)+"%'></div></div></div>";
 h+=wkInfo(W);
 pl.warn.forEach(function(x){h+="<div class='warn'>"+x+"</div>"});
 if(F&&F.acwr>1.3&&vw===0)h+="<div class='warn'>Beban 7 hari terakhir tinggi dibanding rata-rata 4 minggu (ACWR "+F.acwr.toFixed(2)+"). Minggu pertama sengaja diturunkan. Lihat tab Insight.</div>";
 if(W.ph.indexOf("minggu tes")>-1)h+="<div class='warn'>Minggu tes: istirahat dan makan yang cukup, jangan menambah latihan beban atau kegiatan melelahkan lain. Setelah tes, hitung CP baru di Profil agar target latihan ikut diperbarui.</div>";
 if(S.inj.length)h+="<div class='warn'>Mode cedera ("+S.inj.map(function(k){return INJ[k].n}).join(", ")+(pl.ns?"): durasi easy, interval, dan long run dikurangi 15%. Jika nyeri lebih dari 3/10, ganti sesi interval dengan easy atau istirahat. ":"): volume maksimum dikurangi 15%, sesi cepat diganti ringan, pemulihan tiap 3 minggu. ")+S.inj.map(function(k){return INJ[k].run}).join(" ")+"</div>";
 h+="<h2>Jadwal minggu ini</h2>";
 W.days.forEach(function(d,i){var t=TAG[d[1]],dt=wkMon(vw,pl.w.length);dt.setDate(dt.getDate()+i);var s=ds(dt),on=!!S.done[s],isT=s===ds(new Date());
  h+="<div class='card day d-"+d[1]+(isT?" today":"")+"'><div class='dn'><span class='dw'>"+d[0]+"</span><span class='dnum'>"+dt.getDate()+"</span><span class='dmo'>"+MON[dt.getMonth()]+"</span></div><div><span class='tag "+t[0]+"'>"+t[1]+"</span><div>"+d[2]+"</div>"+svLine(s,d)+"</div>"+(d[1]==="R"?"<div></div>":"<button class='chk"+(on?" on":"")+"' onclick=\"tk('"+s+"')\" aria-label='Tandai selesai'>✓</button>")+"</div>"});
 h+=acc("Prediksi dan kebugaran",feas(D));
 if(pl.ns)h+=acc("Metode dan kriteria masuk",nsCard(pl));
 h+=pl.ns?acc("Aturan main program",nsRules()):"<p class='mu'>Aturan keamanan di program: kenaikan volume maksimum 8% per minggu, pekan pemulihan berkala, maksimum 2 sesi berat per minggu (kualitas dan long run) dengan jeda 2 hari, taper sebelum race. Pace dan watt hanya panduan; sesi easy harus nyaman (bisa ngobrol).</p>";
 h+=acc("Ekspor ke Intervals.icu",icuCard());$("v-plan").innerHTML=h}

function mv(n){var l=plan().w.length;vw=Math.max(0,Math.min(l-1,vw+n));viewPlan();window.scrollTo(0,0)}

function pbCard(){
 var c=cands(),D=DIST[S.dist];if(!c.length)return"";
 var rows=c.map(function(x){return"<tr><td style='text-align:left'>"+x.n+(x.rank===1?" 🏅":"")+"</td><td>"+fmtT(x.s)+(x.d?"<br><span class='mu' style='font-size:12px'>"+x.d+"</span>":"")+"</td><td>"+fmtT(rg(x,D.km))+"</td></tr>"}).join("");
 return"<div class='card'><b>PB dan kecocokan dengan target</b><div class='scroll'><table><tr><th style='text-align:left'>Data Strava</th><th>Waktu</th><th>Setara "+D.n+"</th></tr>"+rows+"</table></div><div class='mu'>Target kamu: "+fmtT(goalSec())+". 🏅 = PR Strava. PB hanya dari aktivitas terbaru yang dibaca aplikasi, jadi PB lama di luar 12 minggu terakhir bisa belum muncul.</div></div>"}

/* ---- Marathon: gaya Norwegian Singles (Coach Steve Palladino), disusun ulang dengan kata sendiri ---- */
function r5(x){return Math.round(x/5)*5}
var NSP={
"M":{N:17,e:[35,50],w:[50,70],lr:[90,200],mt:[20,40],mb:[.80,.85],ml:"power marathon"},
"HM":{N:14,e:[35,50],w:[50,70],lr:[80,150],mt:[15,30],mb:[.90,.94],ml:"power half marathon"},
"10K":{N:12,e:[35,45],w:[50,65],lr:[70,110],mt:0},
"5K":{N:10,e:[35,45],w:[45,60],lr:[60,90],mt:0}};
function startWk(){var q=NSP[S.dist],ns=q&&S.method!=="gen",N=ns?q.N:((S.snap&&S.snap.d===S.dist&&S.snap.N)||DIST[S.dist].wk),L=wl(),i=0;
 if(L!==null)i=N-L;else if(S.start)i=Math.floor((day0(S.start+"T00:00:00")*-1+day0(Date.now()))/6048e5);
 return Math.max(0,Math.min(N-1,i))}
function levelTxt(){
 var wkg=S.cp>0&&S.kg>0?S.cp/S.kg:0,t;
 if(wkg){t=wkg<3.5?"di bawah Level 3 (sumber menyarankan General Build plan dulu)":wkg<=4.2?"Level 3":wkg<=4.6?"Level 3 atau 4":wkg<=4.9?"Level 4":wkg<=5.3?"Level 4 atau 5":"di atas Level 5 (tidak tersedia untuk gaya ini)";return"CP "+wkg.toFixed(2)+" W/kg: "+t}
 var m=pred(42.195)||goalSec()*Math.pow(42.195/DIST[S.dist].km,1.07),src=pred(42.195)?"prediksi Strava ":"target (dikonversi ke marathon) ";
 t=m>15300?"di bawah Level 3 (sumber menyarankan General Build plan dulu)":m>=12600?"Level 3":m>=10500?"Level 4":m>=9600?"Level 4 atau 5":"di atas Level 5 (tidak tersedia untuk gaya ini)";
 return src+fmtT(m)+": "+t+". Isi berat badan dan CP untuk penentuan yang lebih tepat."}
function planNS(){
 var q=NSP[S.dist],N=q.N,D=DIST[S.dist],out=[],P=paces(),Tp=P.t,runs=+S.runs||5,inj=S.inj.length>0,k=inj?.85:1,pe=Tp/.78,warn=[],L=wl();
 var pc=function(a,b){return S.cp>0?" · "+Math.round(S.cp*a)+"–"+Math.round(S.cp*b)+" W":""};
 var tg=function(b){return p2s(Tp/b[1])+"–"+p2s(Tp/b[0])+"/km"+pc(b[0],b[1])};
 var BA=[.94,.98],BB=[.90,.94],BC=[.87,.91];
 var easyT=function(m,acc){return m+" mnt (±"+(m*60/pe).toFixed(1)+" km) easy, rata-rata ≤ 80% CP ("+(S.cp>0?"≤ "+Math.round(S.cp*.8)+" W":"pace lebih lambat dari "+p2s(Tp/.8)+"/km")+"), masih bisa bicara kalimat panjang"+(acc?" + 4×10 dtk akselerasi halus":"")};
 var ezr=p2s(Tp/.8)+"-"+p2s(Tp/.65)+"/km Pace",pcr=function(b){return p2s(Tp/b[1])+"-"+p2s(Tp/b[0])+"/km Pace"};
 var ivl=function(n,l,rc,b){return"- 10m "+ezr+"\n\n"+(n-1)+"x\n- "+l+"m "+pcr(b)+"\n- "+rc+"m "+ezr+"\n\n- "+l+"m "+pcr(b)+"\n\n- 10m "+ezr};
 var easyI=function(m,acc){return acc?"- "+(m-4)+"m "+ezr+"\n\n4x\n- 10s "+p2s(Tp/1.05)+"-"+p2s(Tp/1.12)+"/km Pace\n- 40s "+ezr:"- "+m+"m "+ezr};
 var wkT=function(type,T){
  var c={A:{r:[8,12],l:T<60?3:4,rc:1,b:BA,n:"setara ±15K"},B:{r:[4,6],l:T<55?6:T<65?7:8,rc:2,b:BB,n:"setara ±HM"},C:{r:[3,3],l:T<55?10:T<65?11:12,rc:3,b:BC,n:"setara ±30K"}}[type];
  var n=Math.max(c.r[0],Math.min(c.r[1],Math.round((T-20+c.rc)/(c.l+c.rc)))),tot=20+n*c.l+(n-1)*c.rc;
  return{t:n+"×"+c.l+" mnt @ "+tg(c.b)+" ("+c.n+"), jeda "+c.rc+" mnt jog ringan · WU 10 + CD 10 mnt · ±"+tot+" mnt",m:tot,i:ivl(n,c.l,c.rc,c.b)}};
 var testW={};for(var x=4;x<=N-3;x+=4)testW[x]=(x/4)%2?"cp":"5k";testW[N-1]="cp";
 var TR=0;for(var y=1;y<=N-2;y++)if(!testW[y])TR++;
 var tr=0,le=q.e[0],lw=q.w[0],ll=q.lr[0],pk=0,pE=0,pW=0,pL=0,sa=S.snap?(S.snap.acwr||0):((F&&F.acwr)||0),nm=["Sen","Sel","Rab","Kam","Jum","Sab","Min"];
 var pat={4:"O W O W O E L",5:"O W E W O E L",6:"E W E W O E L",7:"E W E W E E L"}[runs]||"O W E W O E L";
 var lin=function(a,p){return a[0]+(a[1]-a[0])*p};
 for(var w=1;w<=N;w++){
  var tk=testW[w],e,Wt,lr,mt=0,s1,s2,ph=w<=Math.round(N*.25)?"Base":w<=N-5?"Build":w<=N-2?"Peak":"Taper";
  if(w===N){e=30;lr=0;Wt=30}
  else if(w===N-1){e=r5(q.e[1]*.8*k);Wt=lw;lr=r5(q.lr[1]*.5*k);mt=q.mt?r5(q.mt[1]*.5):0}
  else if(!tk){tr++;var p=TR>1?(tr-1)/(TR-1):1,f1=tr===1?(sa>1.5?.75:sa>1.3?.85:1):1;e=r5(lin(q.e,p)*k*f1);Wt=r5(lin(q.w,p)*k*f1);lr=r5(lin(q.lr,p)*k*f1);mt=q.mt?r5(lin(q.mt,p)):0;if(pE&&e>pE+5)e=pE+5;if(pW&&Wt>pW+5)Wt=pW+5;if(pL&&lr>pL+10)lr=pL+10;pE=e;pW=Wt;pL=lr;le=e;lw=Wt;ll=lr}
  else{e=r5(le*.85);Wt=lw;lr=r5(ll*.85);mt=0}
  if(w===N){s1={t:"4×3 mnt @ "+tg(BB)+", jeda 2 mnt · WU 10 + CD 10 mnt · ±30 mnt",m:30,i:ivl(4,3,2,BB)};s2=null}
  else if(tk==="cp"){s1={t:"TES CP 3 menit: WU 15 mnt + 3 akselerasi, lalu 3 mnt usaha maksimal (catat rata-rata watt atau pace), CD 10 mnt"+(w===N-1?" · tes pra-race":""),m:35};s2={t:"TES CP 12 menit: WU 15 mnt, lalu 12 mnt usaha maksimal dengan pacing rata (catat rata-rata watt atau pace), CD 10 mnt",m:40}}
  else if(tk==="5k"){s1={t:"TES 5K time trial atau 20 mnt usaha maksimal · WU 15 + CD 10 mnt",m:45};s2=null}
  else{s1=wkT(tr%2?"B":"C",Wt);s2=wkT("A",Wt)}
  var lrT=w===N?"🏁 RACE DAY: "+D.n+", target "+fmtT(goalSec()):lr+" mnt (±"+(lr*60/pe).toFixed(0)+" km) easy"+(mt>0?", dengan 3×"+Math.round(mt/3)+" mnt @ "+tg(q.mb)+" ("+q.ml+"), jeda 5 mnt easy":(q.mt?", tanpa blok tempo di minggu tes":", easy penuh tanpa blok tempo"));
  var lrI=null;if(w!==N){if(mt>0){var bb=Math.round(mt/3),RR=Math.max(lr-3*bb-10,10),bf=Math.round(RR*.6);lrI="- "+bf+"m "+ezr+"\n\n2x\n- "+bb+"m "+pcr(q.mb)+"\n- 5m "+ezr+"\n\n- "+bb+"m "+pcr(q.mb)+"\n- "+(RR-bf)+"m "+ezr}else lrI="- "+lr+"m "+ezr}
  var Dy=[],tot=0,fa=true,wi=0;
  if(w===N){Dy=[["Sen","R","Istirahat total atau mobilitas ringan"],["Sel","Q",s1.t,{i:s1.i,m:30}],["Rab","E",easyT(30,true),{i:easyI(30,true),m:30}],["Kam","E",easyT(25,false),{i:easyI(25,false),m:25}],["Jum","R","Istirahat, siapkan perlengkapan dan rencana power race"],["Sab","E","20 mnt shakeout + 4×10 dtk akselerasi halus",{i:easyI(20,true),m:20}],["Min","L",lrT,{race:1}]];tot=105}
  else pat.split(" ").forEach(function(c,i){var key,tx,xx=null;
   if(c==="E"){key="E";xx={i:easyI(e,fa),m:e};tx=easyT(e,fa);fa=false;tot+=e}
   else if(c==="W"){var s=wi===0?s1:s2;wi++;
    if(s){key="Q";xx={i:s.i||null,m:s.m};tx=s.t;tot+=s.m;if(!tk)tx+=wi===1?" + Strength A (opsional, setelah lari)":" + Strength B (opsional)"}
    else{key="E";xx={i:easyI(Math.min(e,30),false),m:Math.min(e,30)};tx=easyT(Math.min(e,30),false)+" (pengganti sesi tes)";tot+=Math.min(e,30)}}
   else if(c==="L"){key="L";xx={i:lrI,m:lr};tx=lrT;tot+=lr}
   else{key="R";tx="Istirahat total atau mobilitas ringan"}
   Dy.push([nm[i],key,tx,xx])});
  pk=Math.max(pk,tot);
  out.push({w:w,ph:ph+(tk?" · minggu tes "+(tk==="cp"?"CP 3'/12'":"5K/20'"):"")+(w===N?" · race week":""),tot:tot/6,mins:Math.round(tot),km:Dy.reduce(function(a,d){var x=d[3];return(!x||!x.m)?a:a+x.m*60/(d[1]==="Q"?Tp/.85:pe)},0),rec:false,left:N-w,note:nsNote(w,N,tk,ph),days:Dy})}
 var m0=out[0].mins,lr0=q.lr[0];
 if(L!==null){if(L>=N)warn.push("Race masih "+L+" minggu lagi. Program "+N+" minggu baru perlu dimulai "+(L-N)+" minggu dari sekarang; sampai itu jaga base easy dan lakukan tes CP.");else if(L>=1)warn.push("Waktu ke race "+L+" minggu, kurang dari "+N+". Program ditampilkan mulai minggu "+(N+1-L)+"; jangan mengejar minggu yang terlewat.")}
 if(!(S.cp>0)&&!(S.csp>0))warn.push("CP belum diisi. Sumber menekankan perlunya estimasi CP yang valid dan baru (maksimal ±6 minggu). Sementara target ditampilkan sebagai pace perkiraan dari Strava. Lakukan tes 3'/12' lalu hitung di Profil.");
 if(F){var low=[];if(F.mn4<m0*.9)low.push("volume "+Math.round(F.mn4)+" mnt/minggu (acuan awal "+m0+")");if(F.lgMin<lr0*.9)low.push("long run terpanjang "+Math.round(F.lgMin)+" mnt (acuan awal "+lr0+")");if(low.length)warn.push("Kapasitas kamu sekarang di bawah titik awal program: "+low.join(", ")+". Sumber menyarankan General Build plan dulu, bukan masuk di atas kapasitas.")}
 return{w:out,warn:warn,peak:pk*60/pe,lgMax:q.lr[1]*k*60/pe,ns:true,meta:{N:N,m0:m0,m1:pk,lr0:lr0,lr1:q.lr[1],e0:q.e[0],e1:q.e[1]}}}
function nsCard(pl){
 var ok=function(b){return b?"✅":"⚠️"},f=F,M=pl.meta,D=DIST[S.dist],hm=function(m){return Math.floor(m/60)+"j"+("0"+m%60).slice(-2)};
 var h="<div class='card'><b>Metode: Norwegian Singles (Coach Steve Palladino)</b><div class='mu'>"+M.N+" minggu, "+(S.runs||5)+" lari per minggu. Sesi keras hanya interval subthreshold dengan jeda pendek, sisanya easy aerobic. Threshold = CP. Semua sesi ditentukan durasi dan % CP, bukan jarak. Tes bergantian tiap 4 minggu (CP 3'/12' dan 5K/20 mnt) untuk memperbarui CP, dan target latihan ikut naik bila CP naik.</div>";
 if(S.dist!=="M")h+="<div class='warn' style='margin-top:8px'>Panduan Palladino hanya membahas marathon. Untuk "+D.n+", struktur yang sama saya adaptasi sendiri: lama program, durasi long run, dan blok tempo."+(S.dist==="HM"?"":" Tidak ada blok tempo di long run.")+" Gaya ini juga tidak memakai interval di atas CP, jadi tidak ada sesi pace race; rencanakan power race dari tes CP.</div>";
 h+="<div class='mu' style='margin-top:8px'><b>Level:</b> "+levelTxt()+"<br>Angka volume acuan program ini: easy "+M.e0+" ke "+M.e1+" mnt, long run "+hm(M.lr0)+" ke "+hm(M.lr1)+", total "+hm(M.m0)+" ke "+hm(M.m1)+" per minggu. Level 4 dan 5 memakai volume dan intensitas berbeda dari tabel Level yang tidak bisa saya akses.</div>";
 if(f)h+="<div class='mu' style='margin-top:8px'><b>Kriteria masuk (dari Strava):</b><br>"+ok(f.rpw>=(S.runs||5)*.8)+" "+f.rpw.toFixed(1)+" lari/minggu (target "+(S.runs||5)+")<br>"+ok(f.mn4>=M.m0*.9)+" "+Math.round(f.mn4)+" mnt lari/minggu (acuan awal "+M.m0+")<br>"+ok(f.lgMin>=M.lr0*.9)+" long run terpanjang "+Math.round(f.lgMin)+" mnt (acuan awal "+M.lr0+")</div>";
 h+="<div class='mu' style='margin-top:8px'>Estimasi saya, bukan dari tabel Level: persentase CP tiap jenis interval, bentuk repetisi per minggu, progres di minggu tes, dan taper di minggu-minggu terakhir.</div></div>";
 return h}
function nsRules(){return"<div class='card'><b>Aturan main program</b><ul class='mu' style='padding-left:18px;margin:8px 0 0'><li>Jangan melampaui target power. Mulai interval dari batas bawah, naik hanya bila terasa baik.</li><li>Easy berarti rata-rata ≤ 80% CP dan bisa bicara kalimat panjang. Durasi easy maksimal 60 menit.</li><li>Tidak ada dua hari berat berturut-turut. Selalu sisakan minimal satu hari easy atau libur antara interval dan long run.</li><li>Ragu-ragu, lewati saja. Sakit, sangat lelah, atau nyeri yang berkembang berarti libur, dan sesi yang terlewat tidak diganti.</li><li>Jangan ubah pengaturan berat badan di perangkat power selama program.</li><li>Bila suhu berubah ≥5°C atau ketinggian ≥600 m dari kondisi saat tes CP, koreksi target power.</li><li>Rencanakan power race setelah tes CP pra-race, 7–10 hari sebelum lomba. Jangan balapan half marathon di tengah program.</li></ul></div>"}

/* ---- Stabilitas program, checklist, kecocokan Strava ---- */
function ds(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function snap(){var D=DIST[S.dist],L=wl(),N=D.wk;if(L!==null&&L>=4&&L<=30)N=L;S.snap={f10:fit10()||0,avg4:F?F.avg4:0,acwr:F&&F.acwr?F.acwr:0,N:N,d:S.dist,at:Date.now()}}
function wkMon(idx,N){var b;
 if(S.race){b=new Date(S.race+"T00:00:00");b.setDate(b.getDate()-((b.getDay()+6)%7)-(N-1-idx)*7);return b}
 b=new Date((S.start||ds(new Date()))+"T00:00:00");b.setDate(b.getDate()-((b.getDay()+6)%7)+idx*7);return b}
function runsByDate(){var m={};if(ST&&ST.auth&&ST.runs)ST.runs.forEach(function(r){var o=m[r.d]||(m[r.d]={km:0,s:0,hr:0});o.km+=r.km;o.s+=r.s;o.hr=Math.max(o.hr,r.hr||0)});return m}
function planned(t){var o={},m=/\(±([\d.]+) km\)/.exec(t),n=/±(\d+) mnt/.exec(t),a=/^(\d+) mnt/.exec(t),k=/^([\d.]+) km/.exec(t);if(m)o.km=+m[1];if(k)o.km=+k[1];if(a)o.min=+a[1];else if(n)o.min=+n[1];return o}
function svLine(s,d){
 if(!ST||!ST.auth||(d[1]!=="E"&&d[1]!=="Q"&&d[1]!=="L")||s>ds(new Date()))return"";
 var r=runsByDate()[s];if(!r)return"<div class='mu'>Strava: tidak ada lari tercatat</div>";
 var p=planned(d[2]),pn=p.min?" (rencana "+p.min+" mnt)":p.km?" (rencana "+p.km.toFixed(0)+" km)":"",ra=p.min?r.s/60/p.min:p.km?r.km/p.km:0,tg=ra?(ra<.8?" · lebih pendek":ra>1.2?" · lebih panjang":" · sesuai"):"";
 return"<div class='mu'>Strava: "+r.km.toFixed(1)+" km · "+Math.round(r.s/60)+" mnt · "+p2s(r.s/r.km)+"/km"+(r.hr?" · HR "+r.hr:"")+pn+tg+"</div>"}
function tk(s){if(S.done[s])delete S.done[s];else S.done[s]=Date.now();save();viewPlan()}
function adh(){
 var pl=plan(),N=pl.w.length,today=ds(new Date()),pn=0,dn=0,lg=0,RD=runsByDate();
 pl.w.forEach(function(W,wi){var mon=wkMon(wi,N);W.days.forEach(function(d,i){
  if(d[1]!=="E"&&d[1]!=="Q"&&d[1]!=="L")return;
  var dt=new Date(mon);dt.setDate(mon.getDate()+i);var s=ds(dt),on=!!S.done[s];
  if(!on&&s>=today)return;
  pn++;if(on){dn++;if(d[1]==="L"){var r=RD[s],km=r?r.km:(planned(d[2]).km||0);if(km>lg)lg=km}}})});
 return{pn:pn,dn:dn,rate:pn?dn/pn:0,lgKm:lg,need:pl.lgMax*.9}}
function progCard(){var s=S.snap;return"<div class='card'><b>Status program</b><div class='mu'>Mulai: "+(S.start||"-")+(s&&s.f10?" · kebugaran acuan (setara 10K): "+fmtT(s.f10)+" · volume acuan "+s.avg4.toFixed(0)+" km/mgg · disimpan "+new Date(s.at).toLocaleDateString("id-ID"):" · kebugaran acuan belum tersimpan (menunggu data Strava)")+". Program tidak berubah saat data Strava bertambah; pace dan volume memakai acuan ini sampai kamu memperbaruinya.</div><div class='chips' style='margin-top:10px'><button class='chip' onclick='resnap()'>Perbarui kebugaran dari Strava</button><button class='chip' onclick='restart()'>Mulai ulang dari minggu 1</button></div></div>"}
function resnap(){rd();recalc();snap();save();viewSet()}
function restart(){rd();S.start=ds(new Date());S.startKey=S.dist+"|"+S.method+"|"+S.race;snap();vw=startWk();save();show("plan")}

/* ---- Ekspor ke Intervals.icu ---- */
var ICU={id:(S.icu&&S.icu.id)||"",key:(S.icu&&S.icu.key)||"",rem:!!(S.icu&&S.icu.key)};
function icuEvents(scope){
 var pl=plan(),N=pl.w.length,P=paces(),today=ds(new Date()),span=scope==="week"?7:scope==="four"?28:9999,end=new Date();end.setDate(end.getDate()+span);var es=ds(end),ev=[],ep=(P.e1+P.e2)/2;
 pl.w.forEach(function(W,wi){var mon=wkMon(wi,N);W.days.forEach(function(d,i){
  var dt=new Date(mon);dt.setDate(mon.getDate()+i);var s=ds(dt);if(s<today||s>=es||d[1]==="R"||d[1]==="S")return;
  var x=d[3]||{},e={category:"WORKOUT",start_date_local:s+"T00:00:00",type:"Run",name:DIST[S.dist].n+" minggu "+W.w+" "+d[0]+" · "+TAG[d[1]][1],external_id:"newbierunner-"+s};
  if(x.race){e.category="RACE_A";e.name=DIST[S.dist].n+" Race";e.description=d[2];e.moving_time=Math.round(goalSec());if(S.race)e.start_date_local=S.race+"T00:00:00";e.external_id="newbierunner-race"}
  else if(x.i){e.description=x.i;e.moving_time=Math.round(x.m*60)}
  else if(x.k&&x.e){e.description="- "+x.k.toFixed(1)+"km "+p2s(P.e1)+"-"+p2s(P.e2)+"/km Pace";e.moving_time=Math.round(x.k*ep)}
  else{e.description=d[2];e.moving_time=x.m?Math.round(x.m*60):x.k?Math.round(x.k*ep*.95):undefined}
  ev.push(e)})});
 return ev}
function icuCard(){
 var sc=function(v,t){return"<option value='"+v+"'>"+t+"</option>"};
 return"<div class='card'><b>Ekspor ke Intervals.icu</b><div class='mu'>Mengirim sesi lari ke kalender Intervals.icu (pace sebagai target; sesi tes dan strength dikirim sebagai catatan tanpa langkah). Kirim ulang aman: sesi yang sama diperbarui, bukan digandakan. Ambil Athlete ID dan API key di Intervals.icu: Settings, Developer Settings.</div>"+
 "<label>Athlete ID (mis. i123456)</label><input id='icu-id' value='"+ICU.id+"' oninput='ICU.id=this.value' autocomplete='off'>"+
 "<label>API key</label><input id='icu-key' type='password' value='"+ICU.key+"' oninput='ICU.key=this.value' autocomplete='off'>"+
 "<label>Cakupan</label><select id='icu-sc'>"+sc("week","7 hari ke depan")+sc("four","4 minggu ke depan")+sc("all","Seluruh program dari hari ini")+"</select>"+
 "<label style='display:flex;gap:8px;align-items:center;font-weight:500'><input type='checkbox' id='icu-rem' style='width:auto' "+(ICU.rem?"checked":"")+" onchange='ICU.rem=this.checked'> Simpan ID dan key di perangkat ini</label>"+
 "<button class='pri' onclick='icuSend()'>Kirim ke Intervals.icu</button><button class='chip' style='margin-top:10px' onclick='icuDl()'>Unduh JSON (tanpa kirim)</button><div id='icu-out' class='mu' style='margin-top:8px'></div></div>"}
function icuDl(){var ev=icuEvents($("icu-sc").value),a=document.createElement("a");a.href="data:application/json;charset=utf-8,"+encodeURIComponent(JSON.stringify(ev,null,1));a.download="newbierunner-intervals.json";document.body.appendChild(a);a.click();a.remove();$("icu-out").textContent=ev.length+" sesi diunduh."}
function icuSend(){
 var o=$("icu-out"),ev=icuEvents($("icu-sc").value);
 if(!ICU.id.trim()||!ICU.key.trim()){o.textContent="Isi Athlete ID dan API key.";return}
 if(!ev.length){o.textContent="Tidak ada sesi lari di cakupan itu.";return}
 S.icu=ICU.rem?{id:ICU.id.trim(),key:ICU.key.trim()}:{id:ICU.id.trim()};save();o.textContent="Mengirim "+ev.length+" sesi...";
 fetch("/api/intervals",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:ICU.id.trim(),key:ICU.key.trim(),events:ev})}).then(function(r){return r.json().catch(function(){return{ok:false,status:r.status}})}).then(function(d){
  if(d.ok)o.innerHTML="✅ "+d.count+" sesi terkirim. Buka kalender Intervals.icu untuk memeriksanya.";
  else o.textContent=(d.status===401||d.status===403?"Ditolak Intervals.icu: periksa Athlete ID dan API key. ":"Gagal ("+(d.status||"jaringan")+"). ")+(d.detail||d.error||"")}).catch(function(){o.textContent="Gagal terhubung. Coba lagi."})}

var CHK="Kurangi atau lewati sesi (jangan diganti) bila nyeri memburuk, tidur terganggu, denyut istirahat naik beberapa hari berturut-turut, atau pace easy terasa jauh lebih berat.";
function nsNote(w,N,tk,ph){
 if(w===N)return"Minggu race: volume rendah supaya segar. Dua lari easy pendek dengan akselerasi, satu sesi interval ringan, istirahat total Senin dan Jumat, lalu race hari Minggu sesuai rencana power race. Jangan mencoba hal baru.";
 if(w===N-1)return"Minggu taper dan tes pra-race: tes CP 3 mnt (Selasa) dan 12 mnt (Kamis) di hari terpisah, lalu susun power race dari CP baru. Easy dan long run dikurangi. "+CHK;
 if(tk==="cp")return"Minggu tes: easy dan long run diturunkan ±15% supaya segar untuk dua tes maksimal (3 mnt dan 12 mnt di hari terpisah). Setelah tes, hitung CP baru di Profil. Tanpa latihan beban tambahan. "+CHK;
 if(tk==="5k")return"Minggu tes: satu time trial 5K atau 20 menit maksimal; sesi interval kedua diganti easy. Easy dan long run diturunkan ±15%. "+CHK;
 return{Base:"Bangun rutinitas: easy konsisten dan dua sesi subthreshold dengan jeda pendek. Tetap di batas bawah rentang power dan selesaikan dengan merasa masih bisa menambah.",Build:"Durasi interval dan long run naik bertahap. Jaga easy benar-benar easy (≤ 80% CP); keras hanya di dua sesi interval.",Peak:"Puncak durasi long run dan blok tempo. Prioritaskan tidur dan makan; lewati sesi bila sangat lelah.",Taper:"Kurangi volume, pertahankan sedikit ketajaman."}[ph]+" "+CHK}
function genNote(ph,rec,left){
 if(left===0)return"Minggu race: istirahat cukup, lari easy pendek, satu sesi ringan, tanpa latihan baru. Siapkan perlengkapan dan strategi pace.";
 if(rec)return"Pekan pemulihan: volume turun ±20% supaya tubuh menyerap latihan. Jangan diisi lari ekstra. "+CHK;
 return{Base:"Bangun fondasi: mayoritas lari easy, satu sesi kualitas ringan. Selesaikan dengan merasa masih bisa menambah.",Build:"Volume dan kualitas naik bertahap. Jaga lari easy benar-benar easy.",Peak:"Puncak beban. Prioritaskan tidur dan makan; lewati sesi bila sangat lelah.",Taper:"Kurangi volume, pertahankan sedikit ketajaman."}[ph]+" "+CHK}
var MON=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function wkInfo(W){
 var gen=!W.mins,E=[],Q=[],L="",n=0;
 W.days.forEach(function(d){var x=d[3]||{},v=gen?(x.k?x.k.toFixed(0)+" km":""):(x.m?x.m+" mnt":"");if(d[1]==="E"){n++;if(v)E.push(v)}else if(d[1]==="Q"){n++;if(v)Q.push(v)}else if(d[1]==="L"){n++;L=v}});
 var dur=gen?"":Math.floor(W.mins/60)+"j"+("0"+W.mins%60).slice(-2)+"m",km=gen?"±"+W.tot.toFixed(0)+" km":(W.km?"±"+Math.round(W.km)+" km":"-");
 var T=gen?[["Jarak",km],["Lari",n],["Fase",W.ph.split(" ")[0]]]:[["Durasi","±"+dur],["Jarak",km],["Lari",n]];
 return"<div class='card'><b>Target minggu ini</b><div class='tiles'>"+T.map(function(t){return"<div class='tile'><span>"+t[0]+"</span><b>"+t[1]+"</b></div>"}).join("")+"</div><div class='mu'>"+(E.length?"Easy: "+E.join(" · ")+". ":"")+(Q.length?"Kualitas: "+Q.join(" · ")+". ":"")+(L?"Long run: "+L+".":"")+"</div><div class='mu' style='margin-top:8px'>"+(W.note||"")+"</div></div>"}
/* ---- Insight ---- */
function viewIns(){
 var h="<h1>Insight latihan</h1>";
 if(!F){$("v-ins").innerHTML=h+"<div class='card mu'>Belum ada data Strava. Masuk lewat tab Profil.</div>";return}
 var wk=F.wk.slice().reverse(),mx=Math.max.apply(null,wk)||1,I=[];
 h+=pbCard()+"<div class='card'><b>Km per minggu (12 minggu terakhir)</b><div class='bars' style='margin-top:10px'>"+wk.map(function(v){return"<div title='"+v.toFixed(0)+" km' style='height:"+Math.max(2,v/mx*100)+"%'></div>"}).join("")+"</div><div class='mu' style='display:flex;justify-content:space-between'><span>12 mgg lalu</span><span>7 hari terakhir: "+F.wk[0].toFixed(0)+" km</span></div></div>";
 var a=F.acwr;
 if(a===null)I.push(["ok","Belum cukup data 4 minggu untuk menghitung rasio beban."]);
 else if(a>1.5)I.push(["bad","Rasio beban akut:kronis "+a.toFixed(2)+": risiko cedera tinggi. Turunkan volume 20–30% minggu ini, hilangkan sesi cepat, tambah hari istirahat."]);
 else if(a>1.3)I.push(["warn","Rasio beban akut:kronis "+a.toFixed(2)+": waspada. Jangan menambah volume atau intensitas minggu ini."]);
 else if(a<.8)I.push(["warn","Rasio beban "+a.toFixed(2)+": beban turun dibanding biasanya. Naikkan bertahap, jangan langsung melompat."]);
 else I.push(["ok","Rasio beban akut:kronis "+a.toFixed(2)+": di zona aman (0,8–1,3)."]);
 if(F.ramp!==null){var r=F.ramp*100;if(r>15)I.push(["bad","Volume 7 hari naik "+r.toFixed(0)+"% dari rata-rata 4 minggu sebelumnya. Batas aman sekitar 10%."]);else if(r>10)I.push(["warn","Volume naik "+r.toFixed(0)+"% dibanding minggu-minggu sebelumnya, mendekati batas 10%."]);else if(r<-30)I.push(["warn","Volume turun "+Math.abs(r).toFixed(0)+"% minggu ini. Pastikan itu memang pemulihan, bukan terhenti."]);else I.push(["ok","Perubahan volume "+r.toFixed(0)+"%, terkendali."])}
 I.push(["ok","Durasi lari rata-rata "+Math.round(F.mn4)+" menit/minggu; long run terpanjang "+Math.round(F.lgMin)+" menit. Program gaya Palladino disusun per durasi."]);
 I.push([F.rpw>=3?"ok":"warn","Konsistensi: rata-rata "+F.rpw.toFixed(1)+" lari per minggu dalam 4 minggu terakhir."+(F.rpw<3?" Target 3–5 lari per minggu agar adaptasi stabil.":"")]);
 if(F.rest<=1)I.push(["warn","Hanya "+F.rest+" hari istirahat dari lari dalam 7 hari terakhir. Sisihkan minimal 1–2 hari."]);
 if(F.avg4>0&&F.longest/F.avg4>.45)I.push(["warn","Long run "+F.longest.toFixed(0)+" km terlalu dominan dibanding total mingguan ("+F.avg4.toFixed(0)+" km). Idealnya sekitar 25–35%; tambah lari easy lain."]);
 else I.push(["ok","Long run terpanjang 8 minggu: "+F.longest.toFixed(1)+" km."]);
 if(F.pA&&F.pB){var c=F.pA/F.pB-1;if(c<-.02)I.push(["ok","Pace rata-rata 4 minggu terakhir lebih cepat "+Math.abs(c*100).toFixed(1)+"% daripada 4 minggu sebelumnya."]);else if(c>.03)I.push(["warn","Pace melambat "+(c*100).toFixed(1)+"% dibanding 4 minggu sebelumnya. Jika volume naik, itu tanda kelelahan; cek tidur dan pemulihan."])}
 if(F.best)I.push(["ok","Lari terbaik 4,5–11 km: "+F.best.km.toFixed(1)+" km dalam "+fmtT(F.best.s)+" (setara 10K ±"+fmtT(F.best.t10)+")."]);
 I.forEach(function(x){h+="<div class='ins "+x[0]+"'>"+x[1]+"</div>"});
 h+="<p class='mu'>Beban dihitung dari durasi lari. Ini panduan umum, bukan diagnosis; nyeri yang menetap perlu diperiksa tenaga medis.</p>";
 $("v-ins").innerHTML=h}

/* ---- Simulasi race GPX ---- */
function gpxStats(P){
 var d=[0],i,R=6371,rad=Math.PI/180;
 for(i=1;i<P.length;i++){var a=P[i-1],b=P[i],dl=(b.la-a.la)*rad,dn=(b.lo-a.lo)*rad,h=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.la*rad)*Math.cos(b.la*rad)*Math.sin(dn/2)*Math.sin(dn/2);d.push(d[i-1]+2*R*Math.asin(Math.sqrt(h)))}
 var E=P.map(function(p,k){var s=0,c=0;for(var j=Math.max(0,k-5);j<=Math.min(P.length-1,k+5);j++){s+=P[j].el;c++}return s/c});
 var D=d[d.length-1],g=0,l=0;for(i=1;i<E.length;i++){var df=E[i]-E[i-1];if(df>0)g+=df;else l-=df}
 var j=0;function at(x){while(j<d.length-2&&d[j+1]<x)j++;var t=(x-d[j])/((d[j+1]-d[j])||1);t=Math.max(0,Math.min(1,t));return E[j]+(E[j+1]-E[j])*t}
 var sp=[],n=Math.ceil(D);for(i=0;i<n;i++){var s0=i,s1=Math.min(i+1,D);sp.push({k:s1-s0,a:at(s0),b:at(s1)})}
 return{D:D,gain:g,loss:l,sp:sp}}
function gf(g){return g>=0?1+.033*Math.min(g,15):Math.max(.84,1+.018*Math.max(g,-9))}
function nearest(km){var b="M",m=1e9;for(var k in DIST){var x=Math.abs(Math.log(km/DIST[k].km));if(x<m){m=x;b=k}}return b}
function simulate(G,mul){
 var key=nearest(G.D),Dd=DIST[key],n=G.sp.length,Sw=0,Sw2=0,cm=0,rows=[];
 G.sp.forEach(function(s){var gr=(s.b-s.a)/(s.k*1000)*100,fr=(cm+s.k/2)/G.D,fd=1+Dd.fd*Math.pow(Math.max(0,(fr-.5)/.5),2),f=gf(gr)*fd,fd2=1+Dd.fd*(mul||1)*Math.pow(Math.max(0,(fr-.5)/.5),2);rows.push({k:s.k,gr:gr,f:f});Sw+=s.k*f;Sw2+=s.k*gf(gr)*fd2;cm+=s.k});
 var gt=goalSec();if(Math.abs(G.D/DIST[S.dist].km-1)>.03)gt=gt*Math.pow(G.D/DIST[S.dist].km,1.06);
 var p0=gt/Sw,pr=pred(G.D),flat=pr?pr/G.D*Sw:0,c=0;
 rows.forEach(function(r){r.p=p0*r.f;c+=r.p*r.k;r.c=c});
 return{rows:rows,gt:gt,pr:flat,pr2:pr?pr/G.D*Sw2:0,key:key,p0:p0}}
function profSvg(G,R){
 var W=320,H=120,n=G.sp.length,mn=1e9,mx=-1e9,pm=1e9,px=-1e9;
 G.sp.forEach(function(s){mn=Math.min(mn,s.b);mx=Math.max(mx,s.b)});R.forEach(function(r){pm=Math.min(pm,r.p);px=Math.max(px,r.p)});
 if(mx-mn<10)mx=mn+10;if(px-pm<5)px=pm+5;
 var X=function(i){return(i/(n-1||1)*W).toFixed(1)};
 var e=G.sp.map(function(s,i){return X(i)+","+(H-8-(s.b-mn)/(mx-mn)*(H-20)).toFixed(1)}).join(" ");
 var p=R.map(function(r,i){return X(i)+","+(8+(r.p-pm)/(px-pm)*(H-20)).toFixed(1)}).join(" ");
 return"<svg viewBox='0 0 "+W+" "+H+"' style='width:100%'><polyline points='"+e+"' fill='none' stroke='var(--ac)' stroke-width='2'/><polyline points='"+p+"' fill='none' stroke='var(--q)' stroke-width='1.5' stroke-dasharray='4 3'/></svg><div class='mu'>Garis hijau: elevasi · putus-putus oranye: pace (atas = lebih cepat)</div>"}
function viewRace(){
 var h="<h1>Simulasi race</h1><div class='mu'>Unggah rute GPX. Pacing dihitung dari target waktu di program dan data Strava kamu.</div><div class='card'><label>File GPX</label><input type='file' id='gpx' accept='.gpx,application/gpx+xml' onchange='loadGpx(this.files[0])'></div>";
 if(GP&&GP.err)h+="<div class='warn'>GPX tidak bisa dibaca atau titiknya kurang dari 2.</div>";
 else if(GP){
  var A=adh(),ra=A.lgKm>0?Math.min(1,A.lgKm/A.need):(F&&A.need?Math.min(1,F.longest/A.need):1),mul=A.pn?1+(1-ra)*1.5+Math.max(0,.8-A.rate):1,R=simulate(GP,mul),D=DIST[S.dist],pl=plan();
  h+="<div class='card'><b>"+GP.D.toFixed(2)+" km · naik "+Math.round(GP.gain)+" m · turun "+Math.round(GP.loss)+" m</b>"+profSvg(GP,R.rows)+"</div>";
  if(Math.abs(GP.D/D.km-1)>.1)h+="<div class='warn'>Jarak GPX berbeda dari jarak race di Profil ("+D.n+"). Target waktu diskalakan ke "+GP.D.toFixed(1)+" km.</div>";
  h+="<div class='card'><div>Target program: <b>"+fmtT(R.gt)+"</b></div>"+(R.pr?"<div>Prediksi dari kebugaran Strava (disesuaikan medan): <b>"+fmtT(R.pr)+"</b></div><div class='mu'>"+(R.pr>R.gt*1.03?"Target lebih cepat "+((R.pr/R.gt-1)*100).toFixed(1)+"% dari prediksi. Perlu tambahan kebugaran atau target direvisi.":"Target selaras dengan prediksi kebugaran kamu.")+"</div>":"<div class='mu'>Hubungkan Strava untuk prediksi kebugaran.</div>")+"</div>";
  if(A.pn)h+="<div class='card'><b>Checklist latihan dan Strava</b><div class='mu'>Sesi lari selesai: "+A.dn+" dari "+A.pn+" ("+Math.round(A.rate*100)+"%). Long run terpanjang yang kamu ceklis: "+(A.lgKm?A.lgKm.toFixed(0)+" km":"belum ada")+" (target puncak program ±"+pl.lgMax.toFixed(0)+" km, kesiapan "+Math.round(ra*100)+"%).</div>"+(R.pr2&&R.pr?"<div style='margin-top:8px'>Prediksi dengan checklist: <b>"+fmtT(R.pr2)+"</b> ("+(R.pr2>=R.pr?"+":"-")+Math.round(Math.abs(R.pr2-R.pr)/60)+" mnt dibanding tanpa checklist)</div>":"")+"<div class='mu' style='margin-top:6px'>Kepatuhan di bawah 80% dan long run yang belum mencapai target menambah pelambatan di paruh akhir. Ini heuristik saya, bukan hasil studi; rencana pacing per km di bawah tetap menuju target waktumu.</div></div>";
  if(F)h+="<div class='card'><b>Kesiapan dari program</b><div class='mu'>Long run terpanjang kamu "+F.longest.toFixed(0)+" km, target puncak program "+pl.lgMax.toFixed(0)+" km ("+Math.min(100,Math.round(F.longest/pl.lgMax*100))+"%). Volume sekarang "+F.avg4.toFixed(0)+" km/mgg, puncak program "+pl.peak.toFixed(0)+" km/mgg.</div></div>";
  h+="<h2>Rencana pacing per km</h2><div class='card scroll'><table><tr><th>Km</th><th>Grade</th><th>Pace</th><th>Waktu</th></tr>"+R.rows.map(function(r,i){return"<tr><td>"+(i+1)+"</td><td>"+r.gr.toFixed(1)+"%</td><td>"+p2s(r.p)+"</td><td>"+fmtT(r.c)+"</td></tr>"}).join("")+"</table></div><p class='mu'>Model: tiap +1% tanjakan menambah ±3,3% waktu, turunan hingga −9% mempercepat ±1,8% per 1%, ditambah pelambatan di paruh akhir sesuai jarak. Ini perkiraan, bukan hasil pasti.</p>";
 }
 $("v-race").innerHTML=h}
function loadGpx(f){if(!f)return;var fr=new FileReader();fr.onload=function(){try{
 var x=new DOMParser().parseFromString(fr.result,"application/xml"),pts=[].slice.call(x.getElementsByTagName("trkpt"));
 if(pts.length<2)pts=[].slice.call(x.getElementsByTagName("rtept"));
 var P=pts.map(function(p){var e=p.getElementsByTagName("ele")[0];return{la:+p.getAttribute("lat"),lo:+p.getAttribute("lon"),el:e?+e.textContent:0}});
 if(P.length<2)throw 0;GP=gpxStats(P);if(!(GP.D>.3))throw 0}catch(e){GP={err:1}}viewRace()};fr.readAsText(f)}

/* ---- Strength + animasi ---- */
/* pose: [torso, thighA, shinA, thighB, shinB, upperArmA, foreA, upperArmB, foreB, foot, stepH] ; sudut dari arah bawah, searah ke kanan */
var POSE={
bridge:[[270,130,10,130,10,90,90,90,90,90,0],[305,125,5,125,5,90,90,90,90,90,0]],
split:[[180,15,355,345,330,0,0,0,0,90,0],[180,75,355,350,260,0,0,0,0,90,0]],
side:[[259,79,79,79,79,0,90,0,90,90,0],[259,79,79,79,79,0,90,0,90,90,0]],
dead:[[270,180,90,180,90,180,180,180,180,90,0],[270,100,100,180,90,180,180,270,270,90,0]],
rdl:[[180,0,0,0,0,0,0,0,0,90,0],[100,0,0,265,265,0,0,0,0,90,0]],
calf:[[180,0,0,0,0,0,0,0,0,90,0],[180,0,0,0,0,0,0,0,0,35,0]],
soleus:[[180,35,340,35,340,0,0,0,0,90,0],[180,35,340,35,340,0,0,0,0,35,0]],
tib:[[195,10,10,10,10,0,0,0,0,90,0],[195,10,10,10,10,0,0,0,0,135,0]],
abd:[[270,90,90,90,90,270,270,270,270,90,0],[270,125,125,90,90,270,270,270,270,90,0]],
step:[[180,0,0,0,0,0,0,0,0,90,20],[180,70,350,0,0,0,0,0,0,90,20]],
wall:[[180,0,0,0,0,0,0,0,0,90,0],[180,90,0,90,0,0,0,0,0,90,0]],
bal:[[180,0,0,0,0,0,0,0,0,90,0],[180,0,0,80,10,90,90,90,90,90,0]],
ankledf:[[180,5,0,350,345,0,0,0,0,90,0],[180,35,335,350,345,0,0,0,0,90,0]],
hipflex:[[180,80,5,355,270,0,0,0,0,90,0],[175,60,340,335,270,0,0,0,0,90,0]],
swing:[[180,0,0,40,40,0,0,0,0,90,0],[180,0,0,320,320,0,0,0,0,90,0]],
bird:[[90,0,270,0,270,0,0,0,0,90,0],[90,265,265,0,270,0,0,90,90,90,0]]};
function lerpA(a,b,e){var d=((b-a)%360+540)%360-180;return a+d*e}
function dv(a,L){var r=a*Math.PI/180;return[L*Math.sin(r),L*Math.cos(r)]}
function ad(p,q){return[p[0]+q[0],p[1]+q[1]]}
function skel(p){
 var h=[0,0],n=ad(h,dv(p[0],34)),hd=ad(n,dv(p[0],10)),kA=ad(h,dv(p[1],26)),aA=ad(kA,dv(p[2],26)),tA=ad(aA,dv(p[9],8)),kB=ad(h,dv(p[3],26)),aB=ad(kB,dv(p[4],26)),tB=ad(aB,dv(p[9],8)),eA=ad(n,dv(p[5],16)),wA=ad(eA,dv(p[6],15)),eB=ad(n,dv(p[7],16)),wB=ad(eB,dv(p[8],15));
 return{h:h,n:n,hd:hd,seg:[[h,n,0],[h,kB,1],[kB,aB,1],[aB,tB,1],[n,eB,1],[eB,wB,1],[h,kA,0],[kA,aA,0],[aA,tA,0],[n,eA,0],[eA,wA,0]],aA:aA,tA:tA,all:[h,n,hd,kA,aA,tA,kB,aB,tB,eA,wA,eB,wB]}}
var ANIM=[];
function mkAnim(svg){
 var NS="http://www.w3.org/2000/svg",k=svg.getAttribute("data-k"),box=document.createElementNS(NS,"rect"),L=[],i,mk=function(t){var e=document.createElementNS(NS,t);svg.appendChild(e);return e};
 box.setAttribute("fill","var(--bd)");svg.appendChild(box);
 var fl=mk("line");fl.setAttribute("x1",4);fl.setAttribute("x2",136);fl.setAttribute("y1",108);fl.setAttribute("y2",108);fl.setAttribute("stroke","var(--bd)");fl.setAttribute("stroke-width",2);
 for(i=0;i<11;i++){var l=mk("line");l.setAttribute("stroke-width",4);l.setAttribute("stroke-linecap","round");L.push(l)}
 var c=mk("circle");c.setAttribute("r",6);c.setAttribute("fill","none");c.setAttribute("stroke-width",3);
 ANIM.push({k:k,L:L,c:c,box:box})}
function frame(a,e){
 var A=POSE[a.k][0],B=POSE[a.k][1],p=A.map(function(x,i){return i===10?x:lerpA(x,B[i],e)}),s=skel(p),H=p[10],dy,mnx=1e9,mxx=-1e9,FL=108;
 s.all.forEach(function(q){mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0])});
 var dx=70-(mnx+mxx)/2;
 if(H>0)dy=(FL-H)-Math.max(s.aA[1],s.tA[1]);else{dy=FL-Math.max.apply(null,s.all.map(function(q){return q[1]}));dy=Math.min(dy,FL-(s.hd[1]+6))}
 s.seg.forEach(function(g,i){var l=a.L[i];l.setAttribute("x1",g[0][0]+dx);l.setAttribute("y1",g[0][1]+dy);l.setAttribute("x2",g[1][0]+dx);l.setAttribute("y2",g[1][1]+dy);l.setAttribute("stroke",g[2]?"var(--mu)":"var(--ac)");l.setAttribute("opacity",g[2]?.6:1)});
 a.c.setAttribute("cx",s.hd[0]+dx);a.c.setAttribute("cy",s.hd[1]+dy);a.c.setAttribute("stroke","var(--ac)");
 if(H>0){a.box.setAttribute("x",s.aA[0]+dx-22);a.box.setAttribute("y",FL-H);a.box.setAttribute("width",44);a.box.setAttribute("height",H)}else a.box.setAttribute("width",0)}
var RAF=0,still=false;try{still=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
function loop(t){if(CV!=="str"){RAF=0;return}var e=still?1:(1-Math.cos(t/1300*Math.PI))/2;ANIM.forEach(function(a){frame(a,e)});RAF=requestAnimationFrame(loop)}
/* ---- Strength: Lower body, Core, Mobilitas ---- */
var IG={
plantar:{ev:"Latihan beban tinggi (heel raise berbeban) terbukti lebih baik daripada peregangan saja untuk fungsi tumit dalam 3 bulan, meski studinya kecil.",how:"Heel raise jari terangkat tiap 2 hari dengan beban yang ditambah bertahap, sambil mengurangi lari cepat dan tanjakan sementara. Hasil butuh ±12 minggu.",red:"Nyeri tumit hebat mendadak, bengkak, memar, mati rasa, atau nyeri malam: periksa ke dokter."},
achilles:{ev:"Pembebanan bertahap pada betis dan tendon (isometrik, lalu berat-lambat) adalah pendekatan utama untuk tendinopati Achilles midportion.",how:"Mulai isometrik bila nyeri tinggi, lanjut heel raise lambat bertahap minimal 2×/minggu dalam batas nyeri. Nyeri di tempelan tendon (insertional): jangan turun di bawah level tangga. Tunda plyometric dan sprint.",red:"Bunyi pletak mendadak, tidak bisa berjinjit, atau bengkak berat: segera ke dokter (curiga ruptur)."},
itbs:{ev:"Penguatan otot penstabil panggul (gluteus medius) adalah komponen utama rehab ITBS pada pelari; kualitas bukti beragam.",how:"Fokus gluteus medius dan stabilitas panggul sekitar 3×/minggu, kurangi lari turunan dan jalur miring, lalu bangun volume lari kembali bertahap.",red:"Nyeri menjalar, sendi bengkak, atau lutut terkunci: periksa."},
knee:{ev:"Latihan yang menggabungkan penguatan pinggul dan lutut direkomendasikan untuk nyeri patellofemoral.",how:"Penguatan kuadriseps (isometrik dan step rendah) bersama glute dan rotator eksternal pinggul. Kurangi tangga, squat dalam, dan turunan sampai gejala mereda.",red:"Lutut bengkak, terkunci, atau terasa lepas: periksa."},
shin:{ev:"Bukti latihan spesifik untuk shin splints terbatas; ini praktik klinis umum.",how:"Kelola beban lari dulu (kurangi frekuensi dan volume, hindari lonjakan dan permukaan keras), lalu perkuat betis, soleus, tibialis, dan pinggul.",red:"Nyeri titik di tulang, nyeri malam atau saat istirahat: curiga stress fracture, periksa."}};
var H=function(l,p){if(l==="p")return p==="Taper"?"2×8 ringan":"3×10–12 · RPE 6–7 (kuasai teknik dulu; 4 minggu pertama tanpa beban berat)";return{Base:"3×6–8 · RPE 7",Build:"3–4×3–6 · beban berat (≥80% 1RM), RPE 8, istirahat 2–3 mnt",Peak:"2×3–5 · pertahankan beban, sisakan 2 repetisi",Taper:"1–2×3–5 ringan; selesai ≥7 hari sebelum race"}[p]||"3×6–8"};
var PLY=function(l,p){if(l==="p")return"Tunda: bangun kekuatan dasar 6–8 minggu dulu, lalu 2×10 kontak";return{Base:"2×15–20 kontak",Build:"3×15–20 kontak",Peak:"2×15 kontak",Taper:"1×10 kontak (aktivasi saja)"}[p]||"2×15 kontak"};
var AVP=["shin","achilles","plantar","knee"];
var SL=[
{n:"Split squat berbeban",c:"L",k:"split",dz:H,cu:"Badan tegak, lutut depan searah jari kaki, turun 3 detik, dorong dengan tumit depan.",fx:"Quadriceps, glute, dan stabilisator panggul pada satu kaki; meniru fase tumpuan saat lari.",md:{knee:"Batasi kedalaman hingga bebas nyeri dan naikkan bertahap.",itbs:"Jaga lutut sejajar jari kaki; hentikan bila nyeri di sisi luar lutut."}},
{n:"Step-up berbeban",c:"L",k:"step",dz:H,cu:"Tumit menumpu penuh pada step, naik tanpa menolak dengan kaki belakang.",fx:"Quadriceps dan glute menghasilkan tenaga naik, mirip dorongan saat lari.",md:{knee:"Pakai step rendah (±15–20 cm)."}},
{n:"Single-leg RDL (hip hinge)",c:"L",k:"rdl",dz:H,cu:"Panggul rata, punggung netral, engsel dari pinggul bukan dari punggung.",fx:"Hamstring dan glute pada satu kaki, plus keseimbangan; hamstring bekerja keras saat kaki mengayun ke belakang."},
{n:"Hip thrust / glute bridge berbeban",c:"L",k:"bridge",dz:H,cu:"Dagu sedikit ditarik, dorong dengan tumit, tahan 2 detik di atas tanpa melengkungkan punggung bawah.",fx:"Gluteus maximus dan hamstring; sumber tenaga dorong dan penstabil panggul."},
{n:"Heel raise lutut lurus (betis)",c:"L",k:"calf",dz:"3×8–12 lambat (3 dtk naik, 3 dtk turun), tambah beban bertahap",av:["plantar","achilles"],fx:"Gastrocnemius; menahan beban besar saat mendorong tubuh ke depan dan melindungi tendon Achilles dan tulang kering."},
{n:"Heel raise lutut ditekuk (soleus)",c:"L",k:"soleus",dz:"3×12–15 lambat",rh:["achilles","plantar","shin"],fx:"Soleus, otot betis dalam yang menanggung beban terbesar saat lari dan ikut melindungi Achilles dan tibia."},
{n:"Tibialis raise",c:"L",k:"tib",dz:"3×15–20",rh:["shin"],cu:"Punggung bersandar dinding, tumit di lantai, angkat ujung kaki setinggi mungkin.",fx:"Tibialis anterior di depan tulang kering; mengontrol kaki saat mendarat."},
{n:"Pogo hop (lompat kecil kaku)",c:"L",k:0,dz:PLY,av:AVP,cu:"Lutut hampir lurus, kontak singkat, tumit tidak menyentuh lantai.",fx:"Melatih kekakuan pergelangan dan tendon (elastisitas) agar langkah lebih efisien, terutama di kecepatan rendah."},
{n:"A-skip (skipping tinggi)",c:"L",k:0,dz:PLY,av:AVP,cu:"Lutut naik setinggi pinggul, kaki mendarat di bawah pusat massa, irama ringan.",fx:"Koordinasi dan kekuatan elastis pinggul serta pergelangan."},
{n:"Keseimbangan satu kaki",c:"L",k:"bal",dz:"3×30–45 dtk per kaki; progres: mata tertutup atau permukaan empuk",rh:["achilles"],fx:"Stabilitas pergelangan dan pinggul (propriosepsi) untuk mendarat lebih terkontrol."},
{n:"Heel raise jari terangkat (protokol plantar)",c:"L",k:"calf",rh:["plantar"],dz:"3 set mulai di beban 12RM (12 repetisi sudah berat), tempo ±3 dtk naik, 2 dtk tahan, 3 dtk turun; tiap 2 hari; tambah beban bertahap (mis. ransel berisi buku) selama ±12 minggu",cu:"Handuk digulung di bawah jari kaki agar jempol tertekuk ke atas. Mulai dua kaki bila belum kuat. Bila nyeri hebat, kurangi beban atau repetisi.",fx:"Memberi beban tarik tinggi pada fascia plantar (lewat mekanisme windlass) dan kompleks betis-Achilles sehingga toleransi jaringan naik."},
{n:"Isometric calf hold",c:"L",k:"calf",rh:["achilles"],dz:"3–5×30–45 dtk, tahan di posisi jinjit; 1–2×/hari bila nyeri sedang tinggi",cu:"Nyeri boleh ringan dan harus reda keesokan harinya.",fx:"Beban pada betis dan tendon Achilles tanpa gerakan; dapat meredakan nyeri sementara dan menjaga kekuatan."},
{n:"Heel raise lambat bertahap (Achilles)",c:"L",k:"calf",rh:["achilles"],dz:"3×8, naik ke 3×10–15 bila nyeri aman; lambat; minimal 2×/minggu",cu:"Naik dengan dua kaki, turun dengan satu kaki. Nyeri di tempelan tendon: jangan turun di bawah level tangga.",fx:"Menguatkan kompleks betis dan Achilles lewat beban berat-lambat, pendekatan yang didukung pedoman klinis."},
{n:"Single-leg calf raise lambat",c:"L",k:"calf",rh:["shin"],dz:"3×10–12, 3 dtk naik dan 3 dtk turun",fx:"Menguatkan gastrocnemius dan soleus satu sisi agar tulang kering tidak menanggung beban sendirian."},
{n:"Hip abduction berbaring miring",c:"L",k:"abd",rh:["itbs","knee","shin"],dz:"3×12–15 lambat, ±3×/minggu; naikkan dengan band atau beban ankle",cu:"Panggul tetap tegak, jangan memutar badan.",fx:"Gluteus medius dan minimus penstabil panggul yang mencegah lutut jatuh ke dalam."},
{n:"Single-leg glute bridge",c:"L",k:"bridge",rh:["itbs","knee"],dz:"3×10–12, tahan 2 dtk",fx:"Glute dan hamstring satu sisi serta penanda kesimetrian kiri-kanan."},
{n:"Step-down eksentrik",c:"L",k:"step",rh:["itbs","knee"],dz:"3×8, turun 3–4 dtk",cu:"Lutut tetap sejajar jari kaki, panggul tidak turun ke samping.",fx:"Kontrol eksentrik quadriceps dan glute medius saat menahan tubuh turun."},
{n:"Clamshell dengan band",c:"L",k:0,rh:["itbs","knee"],dz:"3×15 per sisi",cu:"Panggul stabil, buka lutut atas tanpa memutar badan.",fx:"Mengaktifkan gluteus medius dan rotator eksternal pinggul."},
{n:"Spanish squat / wall sit",c:"L",k:"wall",rh:["knee"],dz:"4–5×30–45 dtk (isometrik)",cu:"Sudut lutut sedang, bukan squat dalam.",fx:"Isometrik quadriceps; dapat membantu mengurangi nyeri di sekitar tempurung lutut."},
{n:"Terminal knee extension (band)",c:"L",k:0,rh:["knee"],dz:"3×15",fx:"Aktivasi quadriceps (termasuk vastus medialis) dan kontrol lutut saat meluruskan."},
{n:"Hip external rotation (band)",c:"L",k:0,rh:["knee","itbs"],dz:"3×12–15",fx:"Rotator eksternal pinggul yang membantu menjaga posisi lutut."},
{n:"Dead bug",c:"C",k:"dead",dz:"3×8–10 per sisi, lambat",cu:"Punggung bawah tetap menempel lantai, napas keluar saat meluruskan.",fx:"Core dalam (transversus abdominis) menjaga tulang belakang netral saat tungkai bergerak."},
{n:"Bird-dog",c:"C",k:"bird",dz:"3×8 per sisi, tahan 2 dtk",cu:"Punggung rata seperti meja, jangan memutar pinggul.",fx:"Stabilitas lumbopelvik, glute, dan otot punggung saat lengan dan tungkai berlawanan bergerak, mirip pola lari."},
{n:"Side plank",c:"C",k:"side",dz:"3×20–40 dtk per sisi",rh:["itbs"],cu:"Tubuh satu garis; untuk ITBS, tambahkan angkat kaki atas.",fx:"Obliques, quadratus lumborum, dan gluteus medius agar panggul tidak jatuh saat tumpuan satu kaki."},
{n:"Pallof press",c:"C",k:0,dz:"3×10 per sisi, tahan 2 dtk",cu:"Berdiri menyamping pada band atau kabel, dorong lurus ke depan tanpa terputar.",fx:"Anti-rotasi: melatih core menahan putaran badan saat berlari."},
{n:"Suitcase carry",c:"C",k:0,dz:"3×30 m per sisi",cu:"Beban satu sisi, badan tetap tegak tanpa miring.",fx:"Core lateral dan penstabil panggul untuk postur tegak saat lelah."},
{n:"Ankle rock (lutut ke dinding)",c:"M",k:"ankledf",dz:"2×10 per sisi, tahan 2 dtk",cu:"Tumit tetap menempel lantai, lutut mengarah ke jari kaki kedua.",md:{achilles:"Berhenti bila nyeri di tendon; pada nyeri di tempelan tendon, jangan memaksa dorsifleksi.",shin:"Ringan saja, jangan sampai nyeri tulang kering."},fx:"Mobilitas dorsifleksi pergelangan kaki yang dibutuhkan untuk mendarat dan mendorong dengan bebas."},
{n:"Hip flexor stretch (half-kneeling)",c:"M",k:"hipflex",dz:"2×30–45 dtk per sisi",cu:"Kencangkan glute sisi belakang, geser panggul ke depan tanpa melengkungkan punggung bawah.",fx:"Memanjangkan fleksor pinggul agar ekstensi pinggul saat dorong lebih leluasa."},
{n:"Leg swing depan-belakang dan samping",c:"M",k:"swing",dz:"2×10–15 per arah per kaki; sebelum lari",cu:"Berpegangan, ayun terkontrol tanpa menghentak.",fx:"Pemanasan dinamis rentang gerak pinggul; aman dilakukan sebelum lari."},
{n:"Thoracic open book",c:"M",k:0,dz:"2×8 per sisi",cu:"Berbaring miring, lutut ditekuk, buka lengan atas memutar dada.",fx:"Rotasi punggung atas agar ayunan lengan dan postur lebih efisien."},
{n:"Short foot",c:"M",k:0,rh:["plantar"],dz:"2×10 × tahan 5 dtk",cu:"Tarik pangkal jempol ke arah tumit tanpa menekuk jari.",fx:"Otot kecil telapak kaki yang menopang lengkung kaki sehingga tekanan pada fascia lebih tersebar."},
{n:"Gulung bola di telapak kaki",c:"M",k:0,rh:["plantar"],dz:"2 menit per kaki, tekanan ringan",fx:"Pelepasan ketegangan jaringan telapak kaki sementara; bukan penguatan."}];
var CATN={L:"Lower body",C:"Core",M:"Mobilitas"};
function curPhase(){try{var p=plan(),w=p.w[Math.min(startWk(),p.w.length-1)];return(w.ph||"Base").split(" ")[0]}catch(e){return"Base"}}
function exCard(e,ph){
 var dz=typeof e.dz==="function"?e.dz(S.lvl||"p",ph):e.dz,sel=function(k){return S.inj.indexOf(k)>-1};
 var rh=(e.rh||[]).filter(sel).map(function(k){return INJ[k].n});
 var md=Object.keys(e.md||{}).filter(sel).map(function(k){return"<div class='mu'><b>Modifikasi ("+INJ[k].n+"):</b> "+e.md[k]+"</div>"}).join("");
 return"<div class='ex2"+(e.k?"":" nk")+"'>"+(e.k?"<svg viewBox='0 -10 140 130' data-k='"+e.k+"' role='img' aria-label='Animasi "+e.n+"'></svg>":"")+"<div><b>"+e.n+"</b>"+(rh.length?" <span class='tag t-q'>Rehab: "+rh.join(", ")+"</span>":"")+"<div class='mu'>"+dz+"</div>"+(e.cu?"<div class='mu'>"+e.cu+"</div>":"")+md+"<p class='fx'><b>Fungsi:</b> "+e.fx+"</p></div></div>"}
function strHtml(){
 var ph=curPhase(),cat=S.sCat||"L",inj=S.inj,sel=function(k){return inj.indexOf(k)>-1},h="";
 h+="<h1>Strength untuk pelari</h1><div class='mu'>Tiga bagian: lower body, core, dan mobilitas. Isi menyesuaikan cedera di Profil dan fase program ("+ph+").</div>";
 h+="<div class='chips' style='margin-top:12px'>"+["p","b"].map(function(x){return"<button class='chip"+((S.lvl||"p")===x?" on":"")+"' onclick=\"S.lvl='"+x+"';save();viewStr()\">"+(x==="p"?"Pemula":"Berpengalaman")+"</button>"}).join("")+"</div>";
 h+="<div class='chips' style='margin-top:10px'>"+Object.keys(CATN).map(function(x){return"<button class='chip"+(cat===x?" on":"")+"' onclick=\"S.sCat='"+x+"';save();viewStr()\">"+CATN[x]+"</button>"}).join("")+"</div>";
 h+="<details class='acc'><summary>Aturan dasar latihan beban</summary><div class='card mu'>Dua sesi per minggu (±30–40 menit) di hari lari keras, bukan di hari easy. Sesi A: lower body kuat dan core. Sesi B: satu kaki, plyometric bila diizinkan, dan core. Mobilitas dinamis 5–8 menit sebelum lari. Bukti pada pelari: beban berat plus plyometric 2–3×/minggu selama 8–12 minggu atau lebih memperbaiki running economy. Pemula mulai dengan teknik dan beban sedang dulu; beban berat hanya untuk yang tekniknya mapan dan bebas cedera.</div></details>";
 inj.forEach(function(k){var g=IG[k];if(!g)return;h+="<div class='card'><b>Cedera: "+INJ[k].n+"</b><div class='mu'>"+g.ev+"</div><div class='mu' style='margin-top:6px'><b>Cara kerja:</b> "+g.how+"</div><div class='warn' style='margin-top:8px'>"+g.red+"</div>"+"</div>"});
 var all=SL.filter(function(e){return e.c===cat}),skip=[],show=all.filter(function(e){if(e.av&&e.av.some(sel)){skip.push(e.n);return false}return true});
 var pri=show.filter(function(e){return(e.rh||[]).some(sel)}),rest=show.filter(function(e){return!(e.rh||[]).some(sel)});
 if(pri.length)h+="<h2>Prioritas rehab</h2><div class='card'>"+pri.map(function(e){return exCard(e,ph)}).join("")+"</div>";
 h+="<h2>"+CATN[cat]+(inj.length?" (umum)":"")+"</h2><div class='card'>"+rest.map(function(e){return exCard(e,ph)}).join("")+"</div>";
 if(skip.length)h+="<div class='warn'>Ditunda karena cedera: "+skip.join(", ")+".</div>";
 if(!inj.length)h+="<div class='card mu'>Tidak ada cedera dipilih. Jika ada, pilih di tab Profil agar latihan rehab dan penyesuaian muncul di sini.</div>";
 h+="<div class='warn'>Nyeri saat latihan boleh sampai 3/10 dan harus reda dalam 24 jam. Hentikan bila nyeri tajam. Jika tidak membaik dalam 1–2 minggu atau ada tanda bahaya di atas, periksa ke dokter atau fisioterapis. Isi menu ini panduan umum berbasis literatur, bukan diagnosis maupun pengganti pemeriksaan langsung.</div>";
  return h}
function viewStr(){
 $("v-str").innerHTML=strHtml();ANIM=[];[].forEach.call($("v-str").querySelectorAll("svg[data-k]"),mkAnim);if(!RAF)RAF=requestAnimationFrame(loop)}

/* ---- Profil ---- */
function stravaCard(){
 if(!ST||!ST.auth)return"<div class='card'><div class='mu'>Masuk dengan Strava agar program dan insight dihitung dari data lari kamu.</div><a href='/api/auth/login' style='display:block;text-align:center;text-decoration:none;margin-top:12px;padding:13px;border-radius:12px;background:linear-gradient(90deg,#4fe0c8,#6aa8ff);color:#06202b;font-weight:700'>Masuk dengan Strava</a></div>";
 return"<div class='card'><b>Terhubung ke Strava</b><div class='mu'>"+(F?F.n+" lari dalam 12 minggu · "+F.avg4.toFixed(0)+" km/minggu (4 minggu) · long run "+F.longest.toFixed(0)+" km":"")+"<br>Sinkron terakhir: "+new Date(ST.at).toLocaleString("id-ID")+"</div><button class='pri' onclick='resync()'>Sinkron ulang</button><p class='mu'><a href='/api/auth/logout'>Keluar dari Strava</a></p></div>"}
function viewSet(){
 var h="<h1>Profil</h1><div class='mu'>Data tersimpan di perangkat ini.</div>";
 h+="<div class='card'><b>Target race</b><label>Jenis race</label><select id='f-dist' onchange='rd();save();viewSet()'>"+Object.keys(DIST).map(function(k){return"<option value='"+k+"'"+(S.dist===k?" selected":"")+">"+DIST[k].n+"</option>"}).join("")+"</select>";
 h+="<label>Tanggal race (opsional)</label><input type='date' id='f-race' value='"+S.race+"'>";
 h+="<label>Target waktu (5K/10K: mm:ss · lainnya: j:mm:ss)</label><input id='f-goal' value='"+S.goal+"' placeholder='"+DEF[S.dist]+"'>";
 h+="</div><div class='card'><b>Kebugaran dan metode</b><label>Km per minggu (dipakai bila Strava belum terhubung)</label><input type='number' id='f-km' value='"+S.km+"'>";
 h+="<label>Critical Power / FTP lari (watt, opsional)</label><input type='number' id='f-cp' value='"+(S.cp||"")+"' placeholder='mis. 250'>";
 if(NSP[S.dist])h+="<label>Metode latihan</label><select id='f-method'><option value='pal'"+(S.method!=="gen"?" selected":"")+">Norwegian Singles (Palladino, "+NSP[S.dist].N+" minggu)</option><option value='gen'"+(S.method==="gen"?" selected":"")+">Pola umum</option></select><label>Lari per minggu</label><select id='f-runs'>"+[4,5,6,7].map(function(n){return"<option value='"+n+"'"+((+S.runs||5)===n?" selected":"")+">"+n+(n===5?" (istirahat Senin dan Jumat)":n===4?" (istirahat 3 hari)":n===6?" (istirahat Jumat)":"")+"</option>"}).join("")+"</select>";
 h+="<label>Berat badan (kg, untuk W/kg dan Level)</label><input type='number' id='f-kg' value='"+(S.kg||"")+"' placeholder='mis. 65'></div>";
 h+="<details class='acc'><summary>Kalkulator CP / Critical Speed (tes 3 mnt dan 12 mnt)</summary><div class='card'><label>Basis tes</label><select id='c-mode' onchange='cpMode()'><option value='w'>Watt (power meter)</option><option value='p'>Pace (tanpa power meter)</option></select><label id='c-l3'>Rata-rata watt 3 menit</label><input id='c-3' inputmode='decimal' placeholder='mis. 360'><label id='c-l12'>Rata-rata watt 12 menit</label><input id='c-12' inputmode='decimal' placeholder='mis. 280'><button class='pri' onclick='calcCP()'>Hitung</button><div id='cpout' class='mu' style='margin-top:8px'></div>"+(S.csp>0?"<div class='mu' style='margin-top:8px'>Critical Speed aktif: <b>"+p2s(S.csp)+"/km</b> <button class='chip' onclick='clearCS()'>Hapus</button></div>":"")+"</div></details>";
 h+="<div class='card'><b>Cedera / area bermasalah</b><div class='chips' style='margin-top:10px'>"+Object.keys(INJ).map(function(k){return"<button class='chip"+(S.inj.indexOf(k)>-1?" on":"")+"' onclick=\"tg('"+k+"')\">"+INJ[k].n+"</button>"}).join("")+"</div></div>";
 h+="<button class='pri' onclick='sv()'>Simpan dan buat program</button>"+progCard()+"<h2>Strava</h2>"+stravaCard();
 h+="<details class='acc'><summary>Sumber metode</summary><div class='card'><div class='mu'>Mengacu pada <a href='https://docs.google.com/document/d/e/2PACX-1vSQDZhOryRnWpzfaXsxcvLXoSpPAkz53EdDrz-OngwNUVc5M2SQgaOWYvYhTL0QOlkYnXzq727CRi3N/pub' target='_blank' rel='noopener'>Final Surge Training Plan Guide (Gen3 Marathon, Norwegian Singles) oleh Steve Palladino</a>. Struktur, aturan, dan angka acuan diringkas dengan kata sendiri. Tabel Level dan persentase CP per sesi tidak bisa saya akses, jadi bagian itu estimasi. Sumber hanya membahas marathon. 5K, 10K, dan half marathon adalah adaptasi saya dengan struktur yang sama; ultra memakai pola umum.</div></div></details>";
 h+="<div class='foot'>Dibuat oleh : <b>@tr1yon0</b></div>";
 $("v-set").innerHTML=h}
function tg(k){rd();var i=S.inj.indexOf(k);i>-1?S.inj.splice(i,1):S.inj.push(k);save();viewSet()}
function cpMode(){var p=$("c-mode").value==="p";$("c-l3").textContent=p?"Pace rata-rata 3 menit (mnt:dtk per km)":"Rata-rata watt 3 menit";$("c-l12").textContent=p?"Pace rata-rata 12 menit (mnt:dtk per km)":"Rata-rata watt 12 menit";$("c-3").placeholder=p?"mis. 3:50":"mis. 360";$("c-12").placeholder=p?"mis. 4:20":"mis. 280";$("cpout").textContent=""}
function pp(s){var a=String(s).trim().split(":").map(Number);return a.length===2&&!a.some(isNaN)?a[0]*60+a[1]:0}
function calcCP(){var o=$("cpout");
 if($("c-mode").value==="p"){
  var p3=pp($("c-3").value),p12=pp($("c-12").value);
  if(!(p3>0&&p12>0&&p3<p12)){o.textContent="Isi pace dengan format m:ss. Pace 3 menit harus lebih cepat (angka lebih kecil) dari pace 12 menit.";return}
  var d3=1000/p3*180,d12=1000/p12*720,cs=(d12-d3)/540;
  if(!(cs>0)){o.textContent="Hasil tidak valid; periksa angka pace.";return}
  var ps=1000/cs,dp=d3-cs*180;
  o.innerHTML="Critical Speed ≈ <b>"+p2s(ps)+"/km</b> ("+cs.toFixed(2)+" m/s), D′ ≈ "+Math.round(dp)+" m. Model dua parameter sederhana. Tes pace sensitif pada medan datar, angin, dan akurasi GPS; sebaiknya di lintasan atau jalan datar. <button class=\'chip\' onclick=\'useCS("+Math.round(ps)+")\'>Pakai pace ini</button>";return}
 var a=+$("c-3").value,b=+$("c-12").value;
 if(!(a>0&&b>0&&a>b)){o.textContent="Isi kedua watt; watt 3 menit harus lebih tinggi dari 12 menit.";return}
 var cp=(b*720-a*180)/540,w=(a*180-cp*180)/1000;
 o.innerHTML="CP ≈ <b>"+Math.round(cp)+" W</b>, W′ ≈ "+w.toFixed(1)+" kJ (model 2 parameter sederhana; hasil Stryd atau WKO bisa berbeda). <button class=\'chip\' onclick=\'useCP("+Math.round(cp)+")\'>Pakai CP ini</button>"}
function useCS(v){rd();S.csp=v;save();viewSet()}
function clearCS(){rd();S.csp=0;save();viewSet()}
function useCP(v){rd();S.cp=v;save();viewSet()}
function rd(){var g=function(i){return $(i).value};if($("f-method"))S.method=$("f-method").value;if($("f-runs"))S.runs=+$("f-runs").value;S.kg=+(($("f-kg")||{}).value)||0;S.dist=g("f-dist");S.race=g("f-race");S.goal=g("f-goal");S.km=+g("f-km")||25;S.cp=+g("f-cp")||0}
function sv(){rd();var key=S.dist+"|"+S.method+"|"+S.race;if(!S.start||S.startKey!==key){S.start=ds(new Date());S.startKey=key;snap()}else if(!S.snap)snap();vw=startWk();save();show("plan")}
var VIEWS={plan:viewPlan,ins:viewIns,race:viewRace,str:viewStr,set:viewSet};
function show(v){if(CV==="set"&&v!=="set"&&$("f-dist")){try{rd();save()}catch(e){}}
 CV=v;Object.keys(VIEWS).forEach(function(x){$("v-"+x).classList.toggle("hide",x!==v)});
 [].forEach.call(document.querySelectorAll("nav button"),function(b){b.classList.toggle("on",b.dataset.v===v)});VIEWS[v]();window.scrollTo(0,0)}
function init(){
 [].forEach.call(document.querySelectorAll("nav button"),function(b){b.onclick=function(){show(b.dataset.v)}});
 recalc();if(!S.start){S.start=ds(new Date());S.startKey=S.dist+"|"+S.method+"|"+S.race;save()}vw=startWk();show("plan");
 sync().then(function(){if(F&&(!S.snap||!S.snap.f10)){snap();save()}vw=startWk();if(CV!=="set")show(CV)});
 if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(function(){})}
if(typeof document!=="undefined"&&document.getElementById("v-plan"))init();
