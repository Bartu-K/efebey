/* Google Apps Script web uygulamasının /exec adresi. Bütün sayfalar buradan okur.
   Boşken deneme modu: randevular yalnızca bu tarayıcıda tutulur. */
const KAYIT='https://script.google.com/macros/s/AKfycbzCQdHtG95ZLwS4SGNx667XsJ6k55EiVygjB2La5nvgakZ1bpAnoitIB2fx2_RiyKE6/exec';
/* Hizmetlerin tek listesi. Site ve paneller buradan okur. [hizmet, fiyat, dakika, grup]
   Fiyat yazmak istemezseniz 0 bırakın. Grup isteğe bağlıdır, aynı grubun hizmetleri sitede birlikte görünür. */
const HIZMETLER={
 'Efebey':[['Saç Kesimi',400,30],['Sakal Tıraşı',250,30],['Saç ve Sakal',600,60],['Çocuk Tıraşı',300,30],['Cilt Bakımı',500,30],['Damat Tıraşı',2500,90],['Perma',0,90]],
 'Şehrazat Beauty':[['Lazer Epilasyon',0,60,'Lazer ve Vücut'],['Cilt Bakımı',0,60,'Cilt ve Saç'],['Aquapeel',0,60,'Cilt ve Saç'],['Dermapen',0,60,'Cilt ve Saç'],['Leke ve Akne İzi Bakımı',0,60,'Cilt ve Saç'],['Bölgesel İncelme',0,60,'Lazer ve Vücut'],['G8 Masajı',0,30,'Lazer ve Vücut'],['İğnesiz Saç Mezoterapisi',0,30,'Cilt ve Saç'],['İpek Kirpik',0,90,'Kaş ve Kirpik'],['Kirpik Lifting',0,60,'Kaş ve Kirpik'],['Kaş Laminasyonu',0,60,'Kaş ve Kirpik'],['Altın Oran Kaş',0,30,'Kaş ve Kirpik'],['Manikür Pedikür',0,90,'Tırnak'],['Protez Tırnak',0,120,'Tırnak']]
};
/* Yukarıdaki liste yalnızca yedektir: gerçek liste yönetim panelinden değiştirilir ve Google'dan gelir. Son gelen liste bu cihazda saklanır. */
const sonVeri=isletme=>{try{return KAYIT&&JSON.parse(localStorage.getItem('veri|'+isletme))||null}catch{return null}},veriSakla=(isletme,v)=>{try{localStorage.setItem('veri|'+isletme,JSON.stringify(v))}catch{}};
/* Deneme modunun kayıtları. Google'daki kodla aynı cevapları verir. Saatler ve sınırlar Code.gs AYARLAR ile aynı olmalı, gerçek kayıtta Code.gs geçerlidir. */
const deneme={
 sinir:{gun:60,sure:120,telefon:3,gunluk:200,adim:30,oneri:6},saat:{'Efebey':{ac:'10:00',kapa:'21:00',kapali:[]},'Şehrazat Beauty':{ac:'10:00',kapa:'20:00',kapali:[]}},
 isletme:sube=>sube==='Şehrazat Beauty'?sube:'Efebey',
 saatler(subeler){return Object.fromEntries(subeler.map(s=>[s,this.saat[this.isletme(s)]]))},
 kapaliGunler(i){return this.oku('kapaligun-deneme').filter(x=>x.isletme===i)},
 oku(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}},
 engelli(i){return this.oku('engelli-deneme').filter(x=>x.isletme===i)},
 /* Son İşlemler: ad yazılmaz, telefonun son 4 hanesi yazılır */
 gunluk(isletme,kim,ne,ayrinti){const l=this.oku('gunluk-deneme'),b=l.filter(x=>x.isletme===isletme);b.push({isletme,zaman:this.simdi(),kim,ne,ayrinti});
  localStorage.setItem('gunluk-deneme',JSON.stringify([...l.filter(x=>x.isletme!==isletme),...b.slice(-this.sinir.gunluk)]))},
 son4:x=>x?'telefon sonu '+x.slice(-4):'',
 ayrinti(x){return[x.tarih.split('-').reverse().join('.')+(x.hizmet==='KAPALI'?'':' '+this.ss(x.bas)),x.sube,x.usta,this.son4(x.telefon)].filter(Boolean).join(', ')},
 ss:m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),
 al(){try{return JSON.parse(localStorage.getItem('randevu-deneme'))||[]}catch{return[]}},
 koy(l){localStorage.setItem('randevu-deneme',JSON.stringify(l))},
 bas:x=>{const[a,b]=x.split(':');return a*60+ +b},
 /* haric: taşınan randevunun kendisi */
 dolu(y,haric){return this.al().some(x=>x.kod!==(haric?.kod||'-')&&x.tarih===y.tarih&&x.sube===y.sube&&x.usta===y.usta&&y.bas<x.bas+x.sure&&x.bas<y.bas+y.sure)},
 tasinan(){try{return JSON.parse(localStorage.getItem('tasinan-deneme'))||{}}catch{return{}}},
 /* Asıl usta listesine şube değişikliklerini uygular */
 kadro(asil){const t=this.tasinan(),k={};for(const s in asil)k[s]=[];for(const s in asil)for(const u of asil[s]){const y=t[s+'|'+u];k[y in k?y:s].push(u)}return k},
 gun:d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
 simdi(){const d=new Date();return`${this.gun(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`},
 /* elle: panelden ekleniyor. Geçmiş saat, çalışma saati, ileri tarih, engel ve 3 randevu sınırı yalnızca sitede geçerlidir */
 ekle(v,elle){if(!v.ad||!elle&&!v.telefon||['KAPALI','MOLA'].includes(v.hizmet))return{hata:'gecersiz'};
  if(!elle&&v.tarih+' '+v.saat<=this.simdi())return{hata:'gecmis'};
  const y={tarih:v.tarih,bas:this.bas(v.saat),sure:v.sure,sube:v.sube,usta:v.usta,hizmet:v.hizmet,ad:v.ad,telefon:v.telefon,kod:[...crypto.getRandomValues(new Uint8Array(4))].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()};
  if(!elle){if(v.sure>this.sinir.sure)return{hata:'gecersiz'};const h=this.siteEngeli(y);if(h)return h}
  if(this.dolu(y))return{hata:'dolu'};
  if(!elle&&this.al().filter(x=>x.telefon===v.telefon&&x.tarih>=this.simdi().slice(0,10)).length>=this.sinir.telefon)return{hata:'cok'};this.koy([...this.al(),y]);if(!elle)this.gunluk(this.isletme(v.sube),'Müşteri','Randevu aldı',this.ayrinti(y));return{tamam:true,kod:y.kod}},
 /* Siteden seçilemeyen zaman ya da engelli numara: hata, uygunsa undefined */
 siteEngeli(y){const i=this.isletme(y.sube),{ac,kapa,kapali}=this.saat[i],kg=kapaliBul(this.kapaliGunler(i),y.sube,y.tarih),e=new Date();e.setHours(12,0,0,0);e.setDate(e.getDate()+this.sinir.gun);
  if(y.tarih+' '+this.ss(y.bas)<=this.simdi())return{hata:'gecmis'};if(new Date(y.tarih+'T12:00')>e)return{hata:'ileri'};if(y.bas<this.bas(ac)||y.bas+y.sure>this.bas(kapa)||kapali.includes(new Date(y.tarih+'T12:00').getDay()))return{hata:'kapali'};if(kg)return{hata:'kapali',kapaliGun:true,neden:kg.neden};
  if(this.engelli(i).some(x=>x.telefon===y.telefon))return{hata:'ara'}},
 /* Sitenin okuduğu cevap. asil: sayfadaki { şube: [ustalar] } */
 bak(q,asil){const i=this.isletme(q.sube),bugun=this.simdi().slice(0,10),k=this.kadro(asil)[q.sube],ortak={surum:8,ustalar:k,saatler:this.saatler(Object.keys(asil)),
   kapaliGunler:this.kapaliGunler(i).filter(x=>x.bit>=bugun).map(({sube,bas,bit,neden})=>({sube,bas,bit,neden}))};
  if(q.ne!=='yakin')return{...ortak,dolu:this.al().filter(x=>x.sube===q.sube&&x.tarih===q.tarih).map(({usta,bas,sure})=>({usta,bas,sure}))};
  if(!(q.sure>=15&&q.sure<=this.sinir.sure))return{...ortak,hata:'gecersiz'};if(q.usta&&!k.includes(q.usta))return{...ortak,hata:'tasindi'};
  const a=this.saat[i],l=this.al().filter(x=>x.sube===q.sube),liste=[],ilk=q.tarih>bugun?q.tarih:bugun;
  for(let n=0;n<=this.sinir.gun&&liste.length<this.sinir.oneri;n++){const d=new Date(bugun+'T12:00');d.setDate(d.getDate()+n);const t=this.gun(d);if(t<ilk||a.kapali.includes(d.getDay())||kapaliBul(ortak.kapaliGunler,q.sube,t))continue;
   for(let b=this.bas(a.ac);b+q.sure<=this.bas(a.kapa);b+=this.sinir.adim){const saat=this.ss(b);if(t+' '+saat<=this.simdi())continue;
    for(const usta of q.usta?[q.usta]:k.length?k:[''])if(liste.length<this.sinir.oneri&&!l.some(x=>x.tarih===t&&x.usta===usta&&b<x.bas+x.sure&&x.bas<b+q.sure))liste.push({tarih:t,saat,usta})}}
  return{...ortak,liste}},
 kodla(l,v){return l.find(x=>x.kod&&x.kod===v.kod.trim().toUpperCase()&&x.telefon===v.telefon)},
 bul(v){const x=this.kodla(this.al(),v);if(!x)return{hata:'yok'};const saat=this.ss(x.bas);if(x.tarih+' '+saat<=this.simdi())return{hata:'gecmis'};return{tamam:true,tarih:x.tarih,saat,sure:x.sure,sube:x.sube,usta:x.usta,hizmet:x.hizmet}},
 degistir(v){const l=this.al(),x=this.kodla(l,v);if(!x)return{hata:'yok'};if(x.tarih+' '+this.ss(x.bas)<=this.simdi())return{hata:'basladi'};
  const y={...x,tarih:v.tarih,bas:this.bas(v.saat)};if(y.tarih===x.tarih&&y.bas===x.bas)return{hata:'ayni'};const h=this.siteEngeli(y);if(h)return h;if(this.dolu(y,x))return{hata:'dolu'};
  l[l.indexOf(x)]=y;this.koy(l);this.gunluk(this.isletme(y.sube),'Müşteri','Randevusunu taşıdı',this.tasima(x,y));return{tamam:true,tarih:y.tarih,saat:v.saat}},
 tasima(x,y){return this.ayrinti({...x,telefon:''})+' yerine '+this.ayrinti(y)},
 iptal(v){const l=this.al(),i=l.findIndex(x=>x.kod===v.kod.trim().toUpperCase()&&x.telefon===v.telefon);if(i<0)return{hata:'yok'};
  const[x]=l.splice(i,1),saat=this.ss(x.bas);if(x.tarih+' '+saat<=this.simdi())return{hata:'gecmis'};
  this.koy(l);this.gunluk(this.isletme(x.sube),'Müşteri','Randevusunu iptal etti',this.ayrinti(x));return{tamam:true,tarih:x.tarih,saat}}
};
/* O gün o şubeyi kapatan kayıt. sube boşsa bütün işletme kapalıdır */
const kapaliBul=(l,sube,t)=>l.find(x=>(!x.sube||x.sube===sube)&&x.bas<=t&&t<=x.bit);
/* "20 Mart", "20-22 Mart" ya da "30 Mart - 2 Nisan" */
const aralik=(a,b)=>{const y=(t,o)=>new Date(t+'T00:00').toLocaleDateString('tr-TR',o),u={day:'numeric',month:'long',...(b.slice(0,4)!==String(new Date().getFullYear())?{year:'numeric'}:{})};return a===b?y(a,u):a.slice(0,7)===b.slice(0,7)?+a.slice(8)+'-'+y(b,u):y(a,u)+' - '+y(b,u)};
async function gonder(v){const c=await fetch(KAYIT,{method:'POST',body:JSON.stringify(v),signal:AbortSignal.timeout(30000)});return c.json()}
/* innerHTML'e konan yazıdaki özel işaretleri zararsız yapar */
const kac=x=>String(x).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
/* 05xx..., 5xx... ve +90 5xx... yazımlarını 05xxxxxxxxx yapar, gerisini reddeder */
const cep=x=>{const m=/^[\d\s()+.\-]+$/.test(x)&&x.replace(/\D/g,'').match(/^(?:0090|90|0)?(5\d{9})$/);return m?'0'+m[1]:''};
