/* Yönetim ve usta panelinin ortak kodu. Yetkiyi asıl Google kodu denetler. */
{const ROL=document.body.dataset.rol==='usta',SK=ROL?'sifre-usta':'sifre-yonetim',BASLIK=ROL?'Usta Paneli':'Yönetim Paneli';let ben={sube:'',usta:''};
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,tar=x=>new Date(x+'T00:00');
const uz=x=>tar(x).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'}),kay=(x,n)=>{const d=tar(x);d.setDate(d.getDate()+n);return iso(d)};
const bas=x=>x.replace(/(^|\s)(\p{Ll})/gu,(m,a,b)=>a+b.toLocaleUpperCase('tr-TR'));
const ss=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const DEN={'Efebey':{'Mithatpaşa':['1. usta','2. usta'],'Necati Doğanoğlu':['3. usta','4. usta'],'Cumhuriyet':['5. usta','6. usta']},'Şehrazat Beauty':{'Şehrazat Beauty':['1. uzman','2. uzman']}};
let gruplu=!ROL&&matchMedia('(min-width:1000px)').matches;try{const g=localStorage.getItem('panel-gorunum');if(!ROL&&g)gruplu=g==='1'}catch{}
let veri=null,sifre='',kim='',subeler={},saatler=null,kapaliGunler=[],liste=[],gun=iso(new Date()),bugunku=gun,sira=0,agKoptu=false,bekliyor=false,surum=0,tas=null,hafta=''; // tas: taşınan randevu, hafta: haftalık görünüm açıksa o haftanın pazartesisi
const HATA={sifre:ROL?'Giriş yapılamadı. Şifre yanlış olabilir, şuben değişmiş olabilir ya da yöneticin henüz şifre vermemiştir.':'Şifre yanlış.',kilit:'Çok fazla yanlış deneme oldu. Daha önce giriş yaptığın cihazdan girebilirsin ya da 15 dakika sonra yeniden dene.',erken:'Randevu saati gelmeden bu işaret konamaz.',dolu:'O saat dolu.',kapaligun:'Bu gün kapalı. Kapalı güne yalnızca yönetim randevu ekleyebilir.',zatenkapali:'Bu günler zaten kapalı.',yetki:'Ustalar yalnızca bugünün molasını değiştirebilir.',sonusta:'Bu şubenin tek ustası. Önce buraya başka bir usta ekle ya da geçir.',ayniad:'Bu adda bir kayıt zaten var.',cokfazla:'Liste dolu, daha fazla eklenemiyor.',sigmadi:'Bilgiler çok uzun, kaydedilemedi. Adları ya da açıklamaları kısalt.',sonhizmet:'Listede en az bir hizmet kalmalı.',gecersiz:'Bilgileri kontrol et.',ayni:'Randevu zaten o gün ve saatte.',gecmis:'Geçmiş bir saate taşınamaz.',izinli:ROL?'O gün izinlisin. İzni yalnızca yönetim kaldırır.':'Çalışan o gün izinli. Önce o günün listesinden izni kaldır.',eskikayit:'Geçmiş günün randevusu ve gelmedi işaretli randevu taşınamaz.',yok:'Bu kayıt değişmiş. Liste yenilendi.',mesgul:'Sistem yoğun, yeniden dene.'};
const mesaj=(x,h)=>{$('m').replaceChildren();if(!x)return;const k=el('button','×');k.type='button';k.ariaLabel='Mesajı Kapat';k.onclick=()=>mesaj();const d=el('div',null,'m'+(h?' h':''));d.append(el('span',x),k);$('m').append(d)};
/* Hatalı alanı işaretler, yazmaya başlayınca işaret kalkar */
const yanlis=(i,x)=>{const e=$(i);mesaj(x,1);e.setAttribute('aria-invalid','true');e.setAttribute('aria-describedby','m');e.focus();e.addEventListener('input',()=>{e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby')},{once:true})};
const harf=x=>/\p{L}/u.test(x);
function sahte(v){
 const s=ROL?{[ben.sube]:[ben.usta]}:deneme.kadro(DEN[kim]),l=deneme.al(),im=x=>JSON.stringify(x);
 const not=(ne,x)=>deneme.gunluk(kim,ROL?ben.usta:'Yönetim',ne,typeof x==='string'?x:deneme.ayrinti(x)),gelmeme=t=>l.filter(x=>x.durum==='Gelmedi'&&x.telefon===t&&s[x.sube]).length;
 if(ROL&&!deneme.kadro(DEN[kim])[ben.sube]?.includes(ben.usta))return{hata:'sifre'};
 if(v.is==='liste')return{tamam:true,surum:11,isletme:kim,subeler:s,saatler:deneme.saatler(Object.keys(s)),kapaliGunler:deneme.kapaliGunler(kim).filter(x=>x.bas<=v.tarih&&v.tarih<=x.bit&&(!x.sube||s[x.sube])),girisler:JSON.parse(localStorage.getItem('usta-deneme')||'[]'),liste:l.filter(x=>x.tarih===v.tarih&&s[x.sube]&&(!ROL||x.usta===ben.usta)).sort((a,b)=>a.bas-b.bas).map(x=>({satir:0,imza:im(x),saat:ss(x.bas),sure:x.sure,sube:x.sube,usta:x.usta,hizmet:x.hizmet,ad:x.ad,telefon:x.telefon,kapali:x.hizmet==='KAPALI',mola:x.hizmet==='MOLA',gelmedi:x.durum==='Gelmedi',...(ROL||!x.telefon?{}:{gelmeme:gelmeme(x.telefon),engelli:deneme.engelli(kim).some(y=>y.telefon===x.telefon)})}))};
 if(v.is==='ustasifre'){const a=v.sube+'|'+v.usta,g=JSON.parse(localStorage.getItem('usta-deneme')||'[]').filter(x=>x!==a);localStorage.setItem('usta-deneme',JSON.stringify(v.yeni?[...g,a]:g));not(v.yeni?'Usta şifresi verdi':'Usta girişini kapattı',v.usta+', '+v.sube);return{tamam:true}}
 if(v.is==='tasi'){const t=deneme.tasinan(),b=iso(new Date()),ilk=Object.keys(DEN[kim]).find(x=>DEN[kim][x].includes(v.usta)&&(t[x+'|'+v.usta]||x)===v.sube);if(s[v.yeni].includes(v.usta))return{hata:'ayniad'};if(s[v.sube].length===1)return{hata:'sonusta'};
  const n=new Date(),dk=n.getHours()*60+n.getMinutes(),g=l.filter(x=>x.sube===v.sube&&x.usta===v.usta&&(x.tarih>b||x.tarih===b&&x.bas+x.sure>dk));
  if(g.some(x=>deneme.dolu({...x,sube:v.yeni})))return{hata:'dolu'};g.forEach(x=>x.sube=v.yeni);deneme.koy(l);t[ilk+'|'+v.usta]=v.yeni;localStorage.setItem('tasinan-deneme',JSON.stringify(t));
  localStorage.setItem('usta-deneme',localStorage.getItem('usta-deneme')?.replace(JSON.stringify(v.sube+'|'+v.usta),JSON.stringify(v.yeni+'|'+v.usta))||'[]');not('Ustanın şubesini değiştirdi',`${v.usta}, ${v.sube} yerine ${v.yeni}`);
  return{tamam:true,haber:g.filter(x=>!['KAPALI','MOLA'].includes(x.hizmet)).sort((a,b)=>a.tarih<b.tarih?-1:a.tarih>b.tarih?1:a.bas-b.bas).map(x=>({tarih:x.tarih,saat:ss(x.bas),ad:x.ad,telefon:x.telefon}))}}
 if(v.is==='ekle'){if(ROL&&kapaliBul(deneme.kapaliGunler(kim),v.sube,v.tarih))return{hata:'kapaligun'};const c=deneme.ekle({...v,telefon:cep(v.telefon||'')},true);if(c.tamam)not('Randevu ekledi',deneme.al().at(-1));return c}
 const kapaliGunu=(sube,t)=>deneme.saat[kim].kapali.includes(tar(t).getDay())||!!kapaliBul(deneme.kapaliGunler(kim),sube,t);
 if(v.is==='hafta'){const g=[...Array(7)].map((_,i)=>kay(v.tarih,i)),k={},al=(sube,usta)=>k[sube+'|'+usta]??={sube,usta,randevu:g.map(()=>0),izin:g.map(()=>false)};for(const x in s)for(const u of s[x])al(x,u);
  for(const x of l){const i=g.indexOf(x.tarih);if(i<0||!s[x.sube]||x.hizmet==='MOLA')continue;if(x.hizmet==='KAPALI')al(x.sube,x.usta).izin[i]=true;else al(x.sube,x.usta).randevu[i]++}
  return{tamam:true,gunler:g,kisiler:Object.values(k),kapali:Object.fromEntries(Object.keys(s).map(x=>[x,g.map(t=>kapaliGunu(x,t))]))}}
 if(v.is==='randevutasi'){if(ROL)return{hata:'gecersiz'};const i=l.findIndex(x=>im(x)===v.imza&&s[x.sube]),x=l[i];if(!x)return{hata:'yok'};if(x.tarih<deneme.simdi().slice(0,10)||x.durum)return{hata:'eskikayit'};
  const y={...x,tarih:v.tarih,bas:deneme.bas(v.saat),sube:v.sube,usta:v.usta};if(!s[y.sube]?.includes(y.usta))return{hata:'gecersiz'};if(['tarih','bas','sube','usta'].every(a=>x[a]===y[a]))return{hata:'ayni'};
  if(y.tarih+' '+v.saat<=deneme.simdi())return{hata:'gecmis'};if(kapaliGunu(y.sube,y.tarih))return{hata:'kapaligun'};if(deneme.dolu(y,x))return{hata:l.some(z=>z.hizmet==='KAPALI'&&z.tarih===y.tarih&&z.sube===y.sube&&z.usta===y.usta)?'izinli':'dolu'};
  l[i]=y;deneme.koy(l);not('Randevuyu taşıdı',deneme.tasima(x,y));return{tamam:true}}
 if(v.is==='mola'){const dolu=[];let eklenen=0;for(let i=0;i<v.gun;i++){const y={tarih:kay(v.tarih,i),bas:deneme.bas(v.saat),sure:v.sure,sube:v.sube,usta:v.usta,hizmet:'MOLA',ad:'',telefon:'',kod:''};
  if(deneme.dolu(y))dolu.push(y.tarih);else{deneme.koy([...deneme.al(),y]);eklenen++}}if(eklenen)not('Mola ekledi',deneme.ayrinti({...v,bas:deneme.bas(v.saat)})+`, ${eklenen} gün`);return{tamam:true,eklenen,dolu}}
 if(v.is==='molasil'){const k=l.filter(x=>!(x.hizmet==='MOLA'&&x.tarih>=v.tarih&&x.bas===deneme.bas(v.saat)&&x.sube===v.sube&&x.usta===v.usta));deneme.koy(k);const n=l.length-k.length;if(n)not('Molaları kaldırdı',deneme.ayrinti({...v,bas:deneme.bas(v.saat)})+`, ${n} gün`);return{tamam:true,silinen:n}}
 if(v.is==='sil'||v.is==='gelmedi'){const x=l.find(x=>im(x)===v.imza&&s[x.sube]&&(!ROL||x.usta===ben.usta));if(!x)return{hata:'yok'};
  if(v.is==='sil'){deneme.koy(l.filter(y=>y!==x));not(x.hizmet==='KAPALI'?'İzni kaldırdı':x.hizmet==='MOLA'?'Molayı kaldırdı':'Randevuyu sildi',x);return{tamam:true}}
  if(x.tarih+' '+ss(x.bas)>deneme.simdi())return{hata:'erken'};if(v.gelmedi)x.durum='Gelmedi';else delete x.durum;deneme.koy(l);not(v.gelmedi?'Gelmedi işaretledi':'Gelmedi işaretini kaldırdı',x);return{tamam:true}}
 if(v.is==='engelliler')return{tamam:true,liste:deneme.engelli(kim).reverse().map(x=>({telefon:x.telefon,zaman:x.zaman,gelmeme:gelmeme(x.telefon)}))};
 if(v.is==='engel'){const t=cep(v.telefon),h=deneme.oku('engelli-deneme'),k=h.filter(x=>x.isletme!==kim||x.telefon!==t),vardi=k.length<h.length;if(!t)return{hata:'gecersiz'};
  if(vardi!==v.engelle){localStorage.setItem('engelli-deneme',JSON.stringify(v.engelle?[...h,{isletme:kim,telefon:t,zaman:deneme.simdi()}]:k));not(v.engelle?'Numara engelledi':'Numaranın engelini kaldırdı',deneme.son4(t))}
  return{tamam:true,randevu:l.filter(x=>x.telefon===t&&s[x.sube]&&x.tarih+' '+ss(x.bas)>deneme.simdi()).length}}
 if(v.is.startsWith('kapaligun')){const h=deneme.oku('kapaligun-deneme'),b=deneme.simdi().slice(0,10),koy=l=>localStorage.setItem('kapaligun-deneme',JSON.stringify(l)),ayr=k=>[k.bas.split('-').reverse().join('.')+(k.bit>k.bas?' ile '+k.bit.split('-').reverse().join('.')+' arası':''),k.sube||'bütün işletme',k.neden].filter(Boolean).join(', '),
   duran=k=>l.filter(x=>!['KAPALI','MOLA'].includes(x.hizmet)&&s[x.sube]&&x.tarih+' '+ss(x.bas)>deneme.simdi()&&kapaliBul([k],x.sube,x.tarih)).sort((x,y)=>x.tarih<y.tarih?-1:x.tarih>y.tarih?1:x.bas-y.bas);
  if(v.is==='kapaligunler')return{tamam:true,liste:h.filter(x=>x.isletme===kim&&x.bit>=b).sort((x,y)=>x.bas<y.bas?-1:1).map(k=>({...k,satir:0,imza:im(k),randevular:duran(k).map(x=>({tarih:x.tarih,saat:ss(x.bas),sube:x.sube,usta:x.usta,ad:x.ad,telefon:x.telefon}))}))};
  if(v.is==='kapaligunac'){const k=h.find(x=>x.isletme===kim&&im(x)===v.imza);if(!k)return{hata:'yok'};koy(h.filter(x=>x!==k));not('Kapalı günleri açtı',ayr(k));return{tamam:true}}
  const k={isletme:kim,sube:v.sube,bas:v.bas,bit:v.bit,neden:v.neden.slice(0,60)};if(!k.bas||k.bas<b||k.bit<k.bas||k.bit>=kay(k.bas,366))return{hata:'gecersiz'};
  if(h.some(x=>x.isletme===kim&&x.sube===k.sube&&x.bas<=k.bas&&x.bit>=k.bit))return{hata:'zatenkapali'};
  const n=duran(k).length;koy([...h,k]);not('Günleri kapattı',ayr(k)+(n?`, ${n} randevu duruyor`:''));return{tamam:true,randevu:n}}
 if(v.is==='rapor'){const o={};for(const x of l){if(x.tarih<v.bas||x.tarih>v.bit||['KAPALI','MOLA'].includes(x.hizmet)||!s[x.sube])continue;const r=o[JSON.stringify([x.sube,x.usta,x.hizmet])]??={sube:x.sube,usta:x.usta,hizmet:x.hizmet,adet:0,gelmedi:0,bekleyen:0};r[x.durum?'gelmedi':x.tarih+' '+ss(x.bas)<=deneme.simdi()?'adet':'bekleyen']++}return{tamam:true,satirlar:Object.values(o)}}
 if(v.is==='gunluk')return{tamam:true,liste:deneme.oku('gunluk-deneme').filter(x=>x.isletme===kim).reverse()};
 const r=l.filter(x=>x.tarih===v.tarih&&x.sube===v.sube&&x.usta===v.usta);if(r.some(x=>x.hizmet==='KAPALI'))return{tamam:true,randevu:0};
 const iz={tarih:v.tarih,bas:0,sure:1440,sube:v.sube,usta:v.usta,hizmet:'KAPALI',ad:'',telefon:'',kod:''};deneme.koy([...l,iz]);not('İzin verdi',iz);return{tamam:true,randevu:r.filter(x=>x.hizmet!=='MOLA').length};
}
/* Doğru şifreyle girilen cihazın numarası. Başkasının yanlış denemeleri bu cihazı kilitlemesin diye saklanır, tek başına giriş sağlamaz. */
const cihazAdi=()=>ROL?`cihaz|${ben.sube}|${ben.usta}`:'cihaz-yonetim',cihaz=()=>{try{return localStorage.getItem(cihazAdi())||''}catch{return''}};
async function iste(is,v={}){try{return KAYIT?await gonder({...v,islem:'panel',sifre,cihaz:cihaz(),is,...(ROL?{rol:'usta',sube_giris:ben.sube,usta_giris:ben.usta}:{})}):sahte({is,...v})}catch{return{hata:'ag'}}}
const GECMIS='Geçmiş bir gün seçili. Önce üstten bugünü ya da sonraki bir günü seç.';
const hata=c=>mesaj(HATA[c.hata]||'Bağlantı kurulamadı. İnterneti kontrol edip yeniden dene.',1);
const doldur=(s,l,ilk)=>{const e=s.value;s.replaceChildren(...(ilk?[new Option(ilk,'')]:[]),...l.map(x=>new Option(bas(x),x)));if([...s.options].some(o=>o.value===e))s.value=e};
const calisan=(s,u,ilk)=>doldur($(u),$(s).value?subeler[$(s).value]:[...new Set(Object.values(subeler).flat())],ilk);
/* Yönetim ekranları: usta, hizmet, şube bilgisi, kampanya. Yalnızca Google'daki kod 12. sürüm ve üstüyse görünür. */
async function veriGonder(b,is,v,tamam){b.disabled=true;const c=await iste(is,v);b.disabled=false;await yukle();if($('ic').hidden)return c;if(c.tamam)mesaj(tamam);else if(c.hata!=='randevuvar')hata(c);return c}
const satirDugme=(ad,alt,...d)=>{const li=el('li',null,'s'),m=el('div');m.append(el('b',ad));if(alt)m.append(el('small',alt));li.append(m,...d);return li};
const dug=(yazi,ad,is)=>{const d=el('button',yazi);d.type='button';d.ariaLabel=`${yazi}: ${ad}`;d.onclick=()=>is(d);return d};
const fiyatYaz=x=>x?x.toLocaleString('tr-TR')+' TL':'Fiyat Sorun';
function veriCiz(){
 $('ustalar').replaceChildren(...Object.entries(subeler).flatMap(([sube,us])=>us.map(u=>satirDugme(bas(u),sube===kim?'':sube,dug('Sil',bas(u),async d=>{if(!emin(d))return;$('ustaengel').replaceChildren();
  const c=await veriGonder(d,'ustasil',{sube,usta:u},`${bas(u)} silindi. Sitede artık görünmez.`);
  if(c.hata==='randevuvar'){mesaj(`${bas(u)} silinmedi: ${c.liste.length} randevusu bekliyor. Önce listeden o günlere gidip randevuları Taşı ya da Sil.`,1);
   $('ustaengel').replaceChildren(...c.liste.slice(0,30).map(x=>satirDugme(`${uz(x.tarih)} ${x.saat}`,[x.ad||'Adsız',x.telefon,bas(u)].filter(Boolean).join(', '),dug('O Güne Git',x.saat,()=>git(x.tarih)))))}})))));
 $('hizmetler').replaceChildren(...veri.hizmetler.map(h=>satirDugme(h[0],[fiyatYaz(h[1]),h[2]+' dk',h[3]].filter(Boolean).join(', '),
  dug('Düzenle',h[0],()=>hizmetForm(h)),dug('Sil',h[0],async d=>{if(!emin(d))return;const c=await veriGonder(d,'hizmetsil',{ad:h[0]},`${h[0]} silindi. Alınmış randevular duruyor.`);if(c.tamam&&$('heski').value===h[0])hizmetForm()}))));
 if(!$('subek').open)subeForm();if(!$('kampk').open)kampForm();
}
function hizmetForm(h){$('heski').value=h?h[0]:'';$('had').value=h?h[0]:'';$('hfiyat').value=h?h[1]:'';$('hsure').value=h?h[2]:30;$('hgrup').value=h?.[3]||'';
 $('hbaslik').textContent=h?`Düzenleniyor: ${h[0]}`:'Yeni Hizmet';$('hkaydet').textContent=h?'Değişikliği Kaydet':'Hizmeti Ekle';$('hvaz').hidden=!h;if(h)$('had').focus()}
const GUNLER=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
function subeForm(){const x=veri?.bilgi[$('bsube').value];if(!x)return;$('badres').value=x.adres||'';$('btel').value=x.telefon||'';$('bwp').value=x.whatsapp?x.whatsapp.replace(/^90/,'0'):'';$('bac').value=x.ac;$('bkapa').value=x.kapa;
 for(const i of document.querySelectorAll('#bkapali input'))i.checked=x.kapali.includes(+i.value)}
function kampForm(){if(!veri)return;$('kmetin').value=veri.kampanya.metin;$('kbitis').value=veri.kampanya.bitis}
if(!ROL){
 $('bkapali').append(...GUNLER.map((g,i)=>{const l=el('label'),c=el('input');c.type='checkbox';c.value=(i+1)%7;l.append(c,' '+g);return l}));
 $('ustaekle').onsubmit=async e=>{e.preventDefault();const usta=$('yad').value.trim();if(!harf(usta))return yanlis('yad','Adını yaz.');$('ustaengel').replaceChildren();
  const c=await veriGonder(e.submitter,'ustaekle',{sube:$('ysube').value,usta},`${usta} eklendi, sitede görünüyor. Panele girebilmesi için Usta Girişleri'nden şifre ver.`);if(c.tamam)$('yad').value=''};
 $('hizmetform').onsubmit=async e=>{e.preventDefault();const ad=$('had').value.trim(),fiyat=Number($('hfiyat').value||0);if(!ad)return yanlis('had','Hizmetin adını yaz.');if(!Number.isInteger(fiyat)||fiyat<0)return yanlis('hfiyat','Fiyatı kuruşsuz yaz. Yazmak istemezsen boş bırak.');
  const c=await veriGonder(e.submitter,'hizmetkaydet',{eski:$('heski').value,ad,fiyat,sure:+$('hsure').value,grup:$('hgrup').value.trim()},`${ad} kaydedildi, sitede güncellendi.`);if(c.tamam)hizmetForm()};
 $('hvaz').onclick=()=>hizmetForm();
 $('bsube').onchange=subeForm;$('subek').ontoggle=subeForm;$('kampk').ontoggle=kampForm;
 $('subeform').onsubmit=async e=>{e.preventDefault();const wp=$('bwp').value.trim();if(wp&&!cep(wp))return yanlis('bwp','WhatsApp numarası 05 ile başlamalı ve 11 haneli olmalı.');if($('bkapa').value<=$('bac').value)return yanlis('bkapa','Kapanış saati açılıştan sonra olmalı.');
  const c=await veriGonder(e.submitter,'subebilgi',{sube:$('bsube').value,adres:$('badres').value.trim(),telefon:$('btel').value.trim(),whatsapp:wp,ac:$('bac').value,kapa:$('bkapa').value,kapali:[...document.querySelectorAll('#bkapali input:checked')].map(x=>+x.value)},'Şube bilgisi kaydedildi, sitede güncellendi.');if(c.tamam)subeForm()};
 $('kampform').onsubmit=async e=>{e.preventDefault();const metin=e.submitter.value==='kaldir'?'':$('kmetin').value.trim();const c=await veriGonder(e.submitter,'kampanya',{metin,bitis:metin?$('kbitis').value:''},metin?'Kampanya sitede yayında.':'Kampanya kaldırıldı.');if(c.tamam)kampForm()};
}
function kur(){if(!ROL){doldur($('ysube'),Object.keys(subeler));doldur($('bsube'),Object.keys(subeler));for(const i of['ysube','bsube'])$(i).parentNode.hidden=Object.keys(subeler).length<2}$('ic').classList.toggle('usta',ROL);for(const i of['es','ks','ms','gs','ts','rs'])if($(i))doldur($(i),Object.keys(subeler));doldur($('fs'),Object.keys(subeler),'Tüm Şubeler');calisan('fs','fu','Tüm Çalışanlar');calisan('es','eu');calisan('ms','mu');hizmetler();if(!ROL){calisan('rs','ru');calisan('ks','ku');calisan('gs','gu');calisan('ts','tu');hedef();$('tasik').hidden=Object.keys(subeler).length<2;doldur($('qs'),Object.keys(subeler),'Bütün Şubeler');$('qs').parentNode.hidden=Object.keys(subeler).length<2}}
/* Hizmet listesi baglanti.js'ten gelir. "Başka" seçilince ad elle yazılır */
const BASKA='başka';
function hizmetler(){const e=$('eh2').value;$('eh2').replaceChildren(new Option('Hizmet Seç',''),...(HIZMETLER[kim]||[]).map(x=>new Option(`${x[0]} (${x[2]} dk)`,x[0])),new Option('Başka (Elle Yaz)',BASKA));$('eh2').value=e;if($('eh2').selectedIndex<0)$('eh2').value='';hizmetSec()}
function hizmetSec(){const h=HIZMETLER[kim]?.find(x=>x[0]===$('eh2').value),b=$('eh2').value===BASKA;$('ehl').hidden=!b;if(!b)$('eh').value='';if(!h)return;
 if(![...$('ed').options].some(o=>+o.value===h[2]))$('ed').append(new Option(h[2]+' dk',h[2]));$('ed').value=h[2]}
$('eh2').onchange=()=>{hizmetSec();if($('eh2').value===BASKA)$('eh').focus()};
const hedef=()=>doldur($('ty'),Object.keys(subeler).filter(x=>x!==$('ts').value));
const simdi=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()},son=x=>deneme.bas(x.saat)+x.sure,anahtar=x=>x.sube+'|'+x.usta;
const bitti=x=>{const b=iso(new Date());return gun<b||gun===b&&!x.kapali&&son(x)<=simdi()},randevu=x=>!x.kapali&&!x.mola;
/* Arama büyük küçük harfe ve Türkçe harf farkına takılmaz */
const sade=x=>x.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').trim();
const bulunan=(x,q)=>{const t=/^[\d\s()+.\-]+$/.test(q)&&q.replace(/^\s*(\+|00)\s*90/,'').replace(/\D/g,'');return randevu(x)&&(sade(x.ad).includes(sade(q))||!!t&&x.telefon.includes(t))};
/* Bugün için sıradaki randevunun başlangıcı, yoksa undefined */
const siradaki=l=>gun===iso(new Date())?l.filter(randevu).map(x=>deneme.bas(x.saat)).filter(x=>x>simdi()).sort((a,b)=>a-b)[0]:undefined;
/* Listenin yerine geçen açıklama ve varsa tek düğmesi */
function durum(x,alt,yazi,is){const li=el('li',null,'bosgun');li.append(el('b',x));if(alt)li.append(el('span',alt));if(yazi){const d=el('button',yazi);d.type='button';d.onclick=is;li.append(d)}$('liste').className='';$('liste').replaceChildren(li)}
/* İlk dokunuşta sorar, 5 saniye içindeki ikinci dokunuşta true döner */
const emin=d=>{if(d.dataset.e)return true;const y=d.textContent,c=d.className,a=d.ariaLabel;d.dataset.e=1;d.textContent='Emin misin? '+y;if(a)d.ariaLabel='Emin misin? '+a;d.className='k';setTimeout(()=>{delete d.dataset.e;d.textContent=y;d.className=c;if(a)d.ariaLabel=a},5000);return false};
/* Aynı ustanın o saatteki satırı */
const satirBul=x=>{const y=liste.find(y=>y.saat===x.saat&&y.sube===x.sube&&y.usta===x.usta);return y&&[...document.querySelectorAll('#liste [data-i]')].find(z=>z.dataset.i===y.imza)},odakla=x=>satirBul(x)?.focus({preventScroll:true});
/* Hazır mesajı açar, göndermez */
const waAc=(tel,m)=>{const w=el('a',"WhatsApp'tan Haber Ver",'b');w.target='_blank';w.rel='noopener noreferrer';w.href=`https://wa.me/9${tel}?text=${encodeURIComponent(m)}`;w.onclick=()=>{w.textContent='WhatsApp Açıldı ✓'};return w};
/* Hatırlatması açılan kayıtlar bu cihazda günüyle saklanır, geçen günler atılır. Ad ve telefon yazılmaz, yalnızca kısa bir özet durur. */
const ACK='hatirlatma-acilan',acilanlar=()=>{try{return JSON.parse(localStorage.getItem(ACK))||{}}catch{return{}}},ozetNo=x=>{let h=5381;for(const c of kim+x.imza)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)},acildi=x=>ozetNo(x) in acilanlar();
const acildiYaz=(x,t)=>{const b=iso(new Date());try{localStorage.setItem(ACK,JSON.stringify({...Object.fromEntries(Object.entries(acilanlar()).filter(y=>y[1]>=b)),[ozetNo(x)]:t}))}catch{}};
/* Hazır hatırlatma mesajı. Adres dokununca yeniden kurulur: sayfa gece açık kaldıysa "yarın" sözü eskimesin. t: randevunun günü */
const waHatirlat=(x,t,sonra)=>{const w=el('a',null,'b'),yaz=y=>{w.textContent=y;w.ariaLabel=`${y}: ${x.ad||'Adsız'}, ${x.saat}`},kur=()=>{const b=iso(new Date()),ne=t===b?'bugün':t===kay(b,1)?'yarın':uz(t);w.href=`https://wa.me/9${x.telefon}?text=${encodeURIComponent(`Merhaba ${x.ad}, ${ne} saat ${x.saat} randevunuzu hatırlatmak isteriz. ${yerAdi(x.sube)}. Gelemeyecekseniz lütfen bize haber verin.`)}`};
 w.target='_blank';w.rel='noopener noreferrer';yaz(acildi(x)?'WhatsApp Açıldı ✓':'WhatsApp Hatırlat');kur();w.onclick=()=>{kur();acildiYaz(x,t);yaz('WhatsApp Açıldı ✓');sonra()};return w};
const yerAdi=sube=>sube===kim?kim:`${kim} ${sube} Şubesi`;
function satir(x,grup,sira){
  const b=iso(new Date()),gecti=bitti(x),bs=deneme.bas(x.saat),su=gun===b&&!x.kapali&&bs<=simdi()&&!gecti,sirada=randevu(x)&&bs===sira;
  const li=el('li');li.dataset.i=x.imza;li.tabIndex=-1;const k=el('div'),s=el('div',null,'s');li.append(el('time',x.kapali?'Kapalı':x.saat));
  li.className=[gecti&&'gecti',sirada&&'sirada',su&&'simdi',!randevu(x)&&'ara'].filter(Boolean).join(' ');
  if(su||sirada)k.append(el('span',su?'Şu An':'Sıradaki','rozet'));
  k.append(el('b',x.kapali?bas(x.usta)+' izinli':x.mola?bas(x.usta)+' yemek molasında':x.ad||'Adsız'),el('small',x.kapali?x.sube:[x.mola?'':x.hizmet,x.sure+' dk',x.mola||grup||ROL?'':bas(x.usta),grup||ROL?'':x.sube].filter(Boolean).join(', ')));
  if(randevu(x)&&x.telefon)k.append(el('small',x.telefon));
  if(x.gelmedi)k.append(el('span','Gelmedi','rozet uyari'));if(x.engelli)k.append(el('span','Engellenen Numara','rozet uyari'));
  if(x.gelmeme)k.append(el('small',`Bu numara toplam ${x.gelmeme} kez gelmedi.`));
  if(!x.kapali&&x.telefon){
   const a=el('a','Ara','b');a.href='tel:'+x.telefon;a.ariaLabel=`Ara: ${x.ad||'Adsız'}, ${x.telefon}`;s.append(a);
   if(gun>=b&&!gecti&&!x.gelmedi)s.append(waHatirlat(x,gun,()=>yarinCiz()))}
  if(ROL&&x.kapali){k.append(el('small','İzin gününü yalnızca yönetim değiştirir.'));li.append(k);return li}
  if(ROL&&x.mola&&gun!==b){k.append(el('small','Sonraki günlerin molasını yalnızca yönetim değiştirir.'));li.append(k);return li}
  const tek=x.kapali||x.mola,d=el('button',x.kapali?'Yeniden Aç':x.mola?'Bu Günkünü Kaldır':'Sil');d.onclick=async()=>{
   if(!tek&&!emin(d))return;
   d.disabled=true;const c=await iste('sil',{satir:x.satir,imza:x.imza});await yukle();c.tamam?mesaj(x.kapali?'Gün yeniden açıldı.':x.mola?'Bu günkü mola kaldırıldı, saat yeniden açıldı.':'Randevu silindi, saat yeniden açıldı. Müşteriye kendiliğinden haber gitmez.'+(ROL?' Yönetime e-posta gider.':'')):hata(c)};
  if(randevu(x)&&(gun<b||gun===b&&bs<=simdi())){const e=el('button',x.gelmedi?'Geri Al':'Gelmedi');e.ariaLabel=`${x.gelmedi?'Gelmedi İşaretini Geri Al':'Gelmedi'}: ${x.ad||'Adsız'}`;e.onclick=async()=>{e.disabled=true;const c=await iste('gelmedi',{satir:x.satir,imza:x.imza,gelmedi:!x.gelmedi});await yukle();if(!c.tamam)return hata(c);
    mesaj(x.gelmedi?'Gelmedi işareti kaldırıldı.':'Gelmedi olarak işaretlendi. Yanlışsa aynı satırdan geri alabilirsin.');odakla(x)};s.append(e)}
  if(!ROL&&surum>=8&&randevu(x)&&gun>=b&&!x.gelmedi){const e=el('button','Taşı');e.ariaLabel=`Taşı: ${x.ad||'Adsız'}, ${x.saat}`;e.onclick=()=>tasiAc(x);s.append(e)}
  s.append(d);
  if(!ROL&&randevu(x)&&x.telefon&&!x.engelli){const e=el('button','Engelle','ince');e.ariaLabel=`Numarayı Engelle: ${x.ad||'Adsız'}, ${x.telefon}`;e.onclick=async()=>{if(!emin(e))return;e.disabled=true;await engelle(x.telefon,true);odakla(x)};s.append(e)}
  if(x.mola&&!ROL){const h=el('button','Sonrakileri de Kaldır');h.onclick=async()=>{h.disabled=true;const c=await iste('molasil',{tarih:gun,saat:x.saat,sube:x.sube,usta:x.usta});await yukle();c.tamam?mesaj(`Bu günden sonraki ${x.saat} molaları kaldırıldı (${c.silinen} gün).`):hata(c)};s.append(h)}
  if(x.kapali&&gun>=b){const h=el('button','Sonraki İzinleri de Kaldır');h.onclick=()=>{h.disabled=true;izinleriSil(x,gun)};s.append(h)}
  li.append(k,s);return li}
/* Bu günden başlayıp arka arkaya gelen izin günlerini kaldırır */
async function izinleriSil(x,ilk){let n=0,c;
 for(;n<60;n++){mesaj(`İzin kaldırılıyor: ${n+1}. gün`);c=await iste('liste',{tarih:kay(ilk,n)});if(!c.tamam)break;const y=c.liste.find(z=>z.kapali&&anahtar(z)===anahtar(x));if(!y)break;c=await iste('sil',{satir:y.satir,imza:y.imza});if(!c.tamam)break}
 await yukle();if($('ic').hidden)return;c.tamam?mesaj(`${bas(x.usta)} için ${n} izin günü kaldırıldı.`):mesaj(`${n} izin günü kaldırıldı, sonra hata oldu. Yeniden dene.`,1)}
/* Bugün: önce sıradakiler, sonra izinliler, en altta geçenler. Başka günlerde saat sırası. */
function satirlar(l,grup){const sira=siradaki(l),g=l.filter(bitti),k=l.filter(x=>!bitti(x)),y=x=>satir(x,grup,sira);
 if(gun<iso(new Date()))return l.map(y);
 return[...k.filter(x=>!x.kapali),...k.filter(x=>x.kapali)].map(y).concat(g.length?[el('li',`Geçen ${g.length} Kayıt`,'ayrac'),...g.map(y)]:[])}
/* O gün o şube neden kapalı: kapalı gün kaydı, haftalık kapalı gün ya da undefined */
const kapaliMi=(sube,t=gun,kg=kapaliGunler)=>kapaliBul(kg,sube,t)||(saatler?.[sube]?.kapali.includes(tar(t).getDay())?{neden:'haftalık kapalı gün'}:undefined);
/* Ustanın en az 30 dakikalık boş aralıkları, açılıştan kapanışa kadar. Google'daki kod eskiyse saat bilinmez, yalnızca iki kaydın arası gösterilir. */
function bosluklar(l){const b=iso(new Date()),c=[];if(gun<b)return c;
 for(const[sube,us]of Object.entries(subeler))for(const usta of kapaliMi(sube)?[]:us){if($('fs').value&&$('fs').value!==sube||$('fu').value&&$('fu').value!==usta)continue;const k=l.filter(x=>x.sube===sube&&x.usta===usta),y=saatler?.[sube];if(k.some(x=>x.kapali))continue;
  let bit=y?deneme.bas(y.ac):null;const son_=y&&deneme.bas(y.kapa);
  for(const x of y?[...k,{saat:y.kapa,sure:0}]:k){const a=y?Math.min(deneme.bas(x.saat),son_):deneme.bas(x.saat);if(bit!==null){const ilk=gun===b?Math.max(bit,Math.ceil(simdi()/5)*5):bit;if(a-ilk>=30)c.push({sube,usta,ilk,son:a})}bit=Math.max(bit??0,son(x))}}
 return c.sort((x,y)=>x.ilk-y.ilk)}
function ozetle(l){
 const b=iso(new Date()),r=l.filter(randevu),kalan=r.filter(x=>!bitti(x)),p=el('p'),say=(n,x)=>p.append(el('b',n),x);
 say(r.length,' randevu');if(gun===b&&r.length){p.append(', ');say(kalan.length,' kaldı')}
 const iz=l.filter(x=>x.kapali);if(iz.length&&!ROL)p.append(`, ${iz.length} izinli`);
 const s=siradaki(l),i=gun===b?r.find(x=>deneme.bas(x.saat)===s):gun>b?r[0]:null,q=el('p',null,'sonraki');
 if(i){const f=s-simdi();q.append(el('span',gun===b?'Sıradaki':'İlk Randevu','rozet'),el('b',`${i.saat} ${i.ad||'Adsız'}`),el('span',[ROL?i.hizmet:bas(i.usta),gun===b?(f>=60?(f/60|0)+' sa ':'')+(f%60?f%60+' dk ':'')+'sonra':''].filter(Boolean).join(', ')))}
 else if(gun===b&&r.length)q.append(kalan.length?'Sırada bekleyen yok.':'Bugünün randevuları bitti.');
 const kp=Object.keys(subeler).filter(x=>!$('fs').value||x===$('fs').value).map(x=>[x,kapaliMi(x)]).filter(x=>x[1]),kpt=el('p',null,'sonraki');
 if(kp.length)kpt.append(el('span','Kapalı Gün','rozet uyari'),el('span',(kp.length===Object.keys(subeler).length&&new Set(kp.map(x=>x[1].neden)).size===1?[['',kp[0][1]]]:kp).map(([a,k])=>[ROL?'':a,k.neden].filter(Boolean).join(': ')).filter(Boolean).join(', ')||(ROL?'':'Bütün şubeler')));
 $('ozet').replaceChildren(...(kp.length?[kpt]:[]),p,...(q.childNodes.length?[q]:[]));
 const c=bosluklar(l),iz2=JSON.stringify(c);$('bosluk').hidden=!c.length;if($('bosluk').childNodes.length&&$('bosluk').dataset.v===iz2)return;$('bosluk').dataset.v=iz2; // değişmediyse odak ve kaydırma yerinde kalır
 $('bosluk').ariaLabel=saatler?'Boş saatler':'İki kayıt arasındaki boş saatler';$('bosluk').replaceChildren(el('span',saatler?'Boş':'Arada Boş'),...c.map(x=>{const d=el('button',`${ROL?'':bas(x.usta)+' '}${ss(x.ilk)}-${ss(x.son)}`);d.title='Bu saate randevu ekle';d.onclick=()=>ac('ekle',{...x,saat:ss(x.ilk)});return d}));
}
/* Süzgece uyan çalışanlar, şube sırasıyla. Listede olup kadroda olmayan da eklenir. */
const gruplar=l=>{const fs=$('fs').value,fu=$('fu').value,g=new Set(Object.entries(subeler).flatMap(([sube,us])=>us.filter(u=>(!fs||sube===fs)&&(!fu||u===fu)).map(usta=>anahtar({sube,usta}))));l.forEach(x=>g.add(anahtar(x)));return[...g]};
/* Yazdırılan tablo. Aramadan etkilenmez, şube ve çalışan süzgecine uyar. */
function baskiHazirla(l){
 const t=$('baski'),bir=(...h)=>{const s=el('tr');s.append(...h);return s},ayri=!ROL&&gruplu,cap=el('caption',`${ROL?bas(ben.usta):kim}, ${uz(gun)} ${gun.slice(0,4)}`+(!ROL&&$('fs').value&&$('fs').value!==kim?', '+$('fs').value:'')+(!ROL&&$('fu').value?', '+bas($('fu').value):''));
 const kol=['Saat','Müşteri','Telefon','Hizmet','Süre',...(ROL||ayri?[]:['Çalışan','Şube'])],h=el('thead');h.append(bir(...kol.map(x=>{const e=el('th',x);e.scope='col';return e})));
 const govde=(b,l)=>{const g=el('tbody');if(b){const e=el('th',b);e.colSpan=kol.length;g.append(bir(e))}g.append(...l.map(x=>bir(...[x.kapali?'Bütün gün':x.saat,x.kapali?'İzinli':x.mola?'Yemek molası':(x.ad||'Adsız')+(x.gelmedi?' (gelmedi)':''),x.telefon,randevu(x)?x.hizmet:'',x.kapali?'':x.sure+' dk',...(ROL||ayri?[]:[bas(x.usta),x.sube])].map(y=>el('td',y)))));return g};
 const bos=el('tbody');bos.append(bir(Object.assign(el('td','Bu gün için kayıt yok.'),{colSpan:kol.length})));
 t.replaceChildren(cap,h,...(!l.length?[bos]:ayri?gruplar(l).filter(a=>l.some(x=>anahtar(x)===a)).map(a=>govde(`${bas(a.split('|')[1])}, ${a.split('|')[0]}`,l.filter(x=>anahtar(x)===a))):[govde('',l)]));
}
const gunYaz=()=>{const b=iso(new Date());$('bugun').setAttribute('aria-pressed',gun===b);$('yarin').setAttribute('aria-pressed',gun===kay(b,1));$('gun').value=gun;$('guny').textContent=tar(gun).toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'})};
const bekle=x=>{bekliyor=x;$('liste').setAttribute('aria-busy',x)};
function ciz(){
 if(bekliyor)return; // liste gelmeden arama ya da süzgeç "randevu yok" demesin
 gunYaz();const b=iso(new Date());for(const e of document.querySelectorAll('.gunu'))e.textContent=`Gün: ${uz(gun)}${gun<b?' (Dikkat: geçmiş bir gün)':''}. Değiştirmek için üstteki gün satırını kullan.`;
 const od=document.activeElement,oi=od?.closest('#liste [data-i]')?.dataset.i,on=oi&&[...od.closest('li').querySelectorAll('a,button')].indexOf(od);
 const fs=$('fs').value,fu=$('fu').value,q=$('ara').value.trim(),hep=liste.filter(x=>(!fs||x.sube===fs)&&(!fu||x.usta===fu)),l=q?hep.filter(x=>bulunan(x,q)):hep;
 if(!hafta)$('bas').textContent=uz(gun);ozetle(hep);baskiHazirla(hep);
 if(!ROL){const n=!!fs+!!fu;$('suzb').textContent=n?`Filtre (${n})`:'Filtre';$('gorunum').setAttribute('aria-pressed',gruplu);$('fs').hidden=Object.keys(subeler).length<2;$('yarinb').hidden=gun!==kay(b,1)||!liste.some(x=>randevu(x)&&x.telefon)}
 $('liste').className=!ROL&&gruplu?'gruplu':'';
 if(!l.length){
  if(q)durum(`"${q}" bu günün listesinde yok.`,'Arama yalnızca seçili güne bakar. Başka güne geçersen arama açık kalır.','Aramayı Temizle',()=>{$('ara').value='';ciz();$('ara').focus()});
  else if(fs||fu)durum('Bu seçimde kayıt yok.','Başka şube veya çalışanların kaydı olabilir.','Tümünü Göster',()=>{$('fs').value='';calisan('fs','fu','Tüm Çalışanlar');$('fu').value='';ciz()});
  else if(gun<b)durum('Bu gün için kayıt yok.','Geçmiş bir güne bakıyorsun.','Bugüne Dön',()=>git(b));
  else durum('Bu gün için randevu yok.','Siteden alınan randevular burada kendiliğinden görünür. Arayan veya gelen müşteriyi sen ekleyebilirsin.','Randevu Ekle',()=>ac('ekle'));
 }else if(!ROL&&gruplu){
  const g=gruplar(l);
  $('liste').replaceChildren(...g.map(a=>[a,l.filter(x=>anahtar(x)===a)]).filter(([,k])=>k.length||!q).map(([a,k])=>{const[sube,usta]=a.split('|'),li=el('li',null,'grup'),h=el('h3',bas(usta)),u=el('ul');
   h.append(el('small',[sube===kim?'':sube,k.filter(randevu).length+' randevu'].filter(Boolean).join(', ')));u.append(...(k.length?satirlar(k,true):[el('li','Kayıt yok','kayityok')]));li.append(h,u);return li}));
 }else $('liste').replaceChildren(...satirlar(l,false));
 if(oi){const y=[...document.querySelectorAll('#liste [data-i]')].find(x=>x.dataset.i===oi);(y?.querySelectorAll('a,button')[on]||y)?.focus({preventScroll:true})}
}
/* İşlemi açar, ötekileri kapatır. o: boş aralıktan gelen şube, usta ve saat */
function ac(i,o){
 if(!i){$('is').scrollIntoView();$('isb').focus({preventScroll:true});return}
 const d=$(i).closest('details');for(const x of document.querySelectorAll('#is details'))x.open=x===d;
 const fu=$('fu').value,y=o||{sube:$('fs').value||fu&&Object.keys(subeler).find(s=>subeler[s].includes(fu)),usta:fu},[s,u]=i==='ekle'?['es','eu']:['ms','mu'];
 if(y.sube){$(s).value=y.sube;calisan(s,u);if(y.usta)$(u).value=y.usta}if(o)$('et').value=o.saat;
 d.scrollIntoView();$(i==='mola'?'mt':o?'ea':'et').focus({preventScroll:true});
}
const disarida=(sube,saat,sure)=>{const s=saatler?.[sube],m=deneme.bas(saat);return s&&(m<deneme.bas(s.ac)||m+sure>deneme.bas(s.kapa))?' Dikkat: çalışma saatleri dışında.':''};
/* Randevu taşıma. Bilgi tas içinde durur, liste kendiliğinden yenilense de form bozulmaz */
/* Randevu taşıma yalnızca yönetimdedir, usta panelinde formu da yoktur. */
function tasiKapat(){if(ROL)return;tas=null;$('tasirk').hidden=true;$('tasirk').open=false;$('tasirh').replaceChildren()}
function tasiAc(x){tas={...x,tarih:gun};$('tasirh').replaceChildren();$('tasir').hidden=false;$('tasirk').hidden=false;for(const d of document.querySelectorAll('#is details'))d.open=d===$('tasirk');
 $('tasiro').textContent=`${x.ad||'Adsız'}: ${uz(gun)} saat ${x.saat}, ${x.sure} dk, ${bas(x.usta)}`;$('rg').min=iso(new Date());$('rg').value=gun;$('rt').value=x.saat;$('rs').value=x.sube;calisan('rs','ru');$('ru').value=x.usta;tasiSaat();
 $('tasirk').scrollIntoView();$('rg').focus({preventScroll:true})}
if(!ROL)$('rv').onclick=()=>{const x=tas;tasiKapat();const y=x&&satirBul(x);if(y){y.scrollIntoView({block:'center'});y.focus({preventScroll:true})}};
/* Seçilen günde o çalışanın boş saatleri. Taşınan randevunun kendi yeri dolu sayılmaz */
let saatSira=0;const saatIsaret=()=>{for(const d of $('rb').children)d.setAttribute('aria-pressed',d.textContent===$('rt').value)};
async function tasiSaat(){const x=tas,no=++saatSira,tarih=$('rg').value,sube=$('rs').value,usta=$('ru').value,b=iso(new Date());$('rb').replaceChildren();$('rn').textContent='';
 if(!x||!/^20[2-9]\d-/.test(tarih)||tarih<b)return;$('rn').textContent='Boş saatler getiriliyor…';
 const c=await iste('liste',{tarih});if(no!==saatSira||x!==tas)return;const s=c.saatler?.[sube];
 if(!c.tamam||!s)return $('rn').textContent='Boş saatler getirilemedi. Saati elle yazabilirsin.';
 const l=c.liste.filter(y=>y.sube===sube&&y.usta===usta&&!(tarih===x.tarih&&y.imza===x.imza)),dolu=m=>l.some(y=>m<son(y)&&deneme.bas(y.saat)<m+x.sure);
 if(kapaliBul(c.kapaliGunler,sube,tarih)||s.kapali.includes(tar(tarih).getDay()))return $('rn').textContent='O gün kapalı. Başka bir gün seç.';
 if(l.some(y=>y.kapali))return $('rn').textContent=`${bas(usta)} o gün izinli. Başka bir gün ya da çalışan seç.`;
 if($('rt').value&&dolu(deneme.bas($('rt').value)))$('rt').value='';
 for(let m=deneme.bas(s.ac);m+x.sure<=deneme.bas(s.kapa);m+=deneme.sinir.adim){if(tarih===b&&m<=simdi()||dolu(m)||tarih===x.tarih&&ss(m)===x.saat&&anahtar(x)===sube+'|'+usta)continue;
  const d=el('button',ss(m));d.type='button';d.onclick=()=>{$('rt').value=ss(m);saatIsaret()};$('rb').append(d)}
 $('rn').textContent=$('rb').childNodes.length?`${bas(usta)} için boş saatler (${x.sure} dk). Birine dokun ya da saati elle yaz.`:'O gün boş saat yok. Başka bir gün ya da çalışan seç.';saatIsaret()}
if(!ROL){$('rg').onchange=$('ru').onchange=tasiSaat;$('rt').oninput=saatIsaret;$('rs').onchange=()=>{calisan('rs','ru');tasiSaat()}}
if(!ROL)$('tasir').onsubmit=async e=>{e.preventDefault();const b=e.submitter,x=tas,y={tarih:$('rg').value,saat:$('rt').value,sube:$('rs').value,usta:$('ru').value};if(!x)return;
 if(y.tarih+' '+y.saat<=deneme.simdi())return yanlis(y.tarih<iso(new Date())?'rg':'rt',HATA.gecmis);
 b.disabled=true;const c=await iste('randevutasi',{satir:x.satir,imza:x.imza,...y});b.disabled=false;await yukle();if($('ic').hidden)return;
 if(!c.tamam){if(c.hata==='yok')tasiKapat();else tasiSaat();return c.hata==='kapaligun'?mesaj('O gün kapalı. Başka bir gün seç.',1):c.hata==='dolu'?mesaj('O saat dolu, randevu yerinde duruyor. Başka bir saat seç.',1):hata(c)}
 const yeni=`${uz(y.tarih)} saat ${y.saat}`;
 mesaj(`Randevu taşındı: ${yeni}.`+disarida(y.sube,y.saat,x.sure));tas=null;$('tasir').hidden=true;
 const h=$('tasirh'),g=el('button','O Güne Git');g.type='button';g.onclick=()=>{tasiKapat();git(y.tarih)};const d=el('div',null,'s');
 if(x.telefon)d.append(waAc(x.telefon,`Merhaba ${x.ad}, ${uz(x.tarih)} saat ${x.saat} randevunuz ${yeni} olarak değiştirildi. ${yerAdi(y.sube)}${y.usta?', '+bas(y.usta):''}. Size uymazsa lütfen bize yazın.`));d.append(g);
 h.replaceChildren(el('p',`${x.ad||'Adsız'}: ${yeni}, ${bas(y.usta)}${y.sube===kim?'':', '+y.sube}. `+(x.telefon?'Müşteriye haber vermeyi unutma.':'Telefonu yok, haber verilemez.')),d);h.scrollIntoView({block:'center'});d.firstChild.focus({preventScroll:true})};
/* Hafta görünümü. Yedi gün tek istekle gelir, güne dokununca o gün açılır */
const pazartesi=x=>kay(x,-((tar(x).getDay()+6)%7));
function haftaKapat(){hafta='';$('hafta')?.replaceChildren();if(ROL)return;$('hafta').hidden=true;$('sol').classList.remove('haftada');$('haftab').textContent='Hafta'}
function haftaAc(x,odak){hafta=x;$('hafta').hidden=false;$('sol').classList.add('haftada');$('haftab').textContent='Güne Dön';$('bas').textContent=aralik(x,kay(x,6));haftaGetir(odak)}
async function haftaGetir(odak){const x=hafta,kimlik=sifre+'|'+kim;if(!$('hafta').childNodes.length)$('hafta').replaceChildren(el('p','Hafta getiriliyor…'));const c=await iste('hafta',{tarih:x});if(x!==hafta||kimlik!==sifre+'|'+kim)return;
 if(!c.tamam){if(c.hata==='sifre'||c.hata==='kilit')cikis();else if($('hafta').dataset.g!==x||!$('hafta').querySelector('table')){const d=el('button','Yeniden Dene');d.onclick=()=>haftaGetir();$('hafta').replaceChildren(el('p','Hafta yüklenemedi.'),d)}return hata(c)}
 const od=$('hafta').contains(document.activeElement)&&document.activeElement.dataset.g,b=iso(new Date()),nav=el('div',null,'s'),dg=(m,n)=>{const e=el('button',m);e.dataset.g=m;e.onclick=()=>haftaAc(kay(x,n),m);nav.append(e)};dg('‹ Önceki Hafta',-7);dg('Sonraki Hafta ›',7);
 const t=el('table'),h=el('thead'),hr=el('tr'),top=c.gunler.map((_,i)=>c.kisiler.reduce((a,k)=>a+k.randevu[i],0));t.append(el('caption',`Toplam ${top.reduce((a,n)=>a+n,0)} randevu. Bir güne dokun, o gün açılsın.`),h);h.append(hr);
 c.gunler.forEach((g,i)=>{const th=el('th'),e=el('button',null);th.scope='col';e.dataset.g=g;e.ariaLabel=`${uz(g)}, ${top[i]} randevu`;if(g===b)e.setAttribute('aria-current','date');e.append(el('span',tar(g).toLocaleDateString('tr-TR',{weekday:'short'})),el('span',+g.slice(8)));th.append(e);hr.append(th)});
 for(const k of c.kisiler){const y=el('tbody'),a=el('tr'),ad=el('th',bas(k.usta||k.sube)),s=el('tr');ad.colSpan=7;ad.scope='rowgroup';if(k.usta&&k.sube!==kim)ad.append(el('small',', '+k.sube));a.append(ad);y.append(a,s);t.append(y);
  c.gunler.forEach((g,i)=>{const n=k.randevu[i],yok=c.kapali[k.sube]?.[i]?'Kapalı':k.izin[i]?'İzinli':'',d=el('td',yok||n,yok?'kp':n?'':'bos');d.dataset.g=g;if(yok&&n)d.append(el('b',n+' rnd.'));s.append(d)})}
 $('hafta').dataset.g=x;$('hafta').replaceChildren(nav,t);const o=odak||od;if(o)[...$('hafta').querySelectorAll('button')].find(e=>e.dataset.g===o)?.focus({preventScroll:true})}
if(!ROL){$('haftab').onclick=()=>hafta?git(gun):haftaAc(pazartesi(gun));$('hafta').onclick=e=>{const g=e.target.closest('thead [data-g],td[data-g]')?.dataset.g;if(g){git(g);$('gun').focus({preventScroll:true})}}}
async function yukle(){const n=++sira,c=await iste('liste',{tarih:gun});if(n!==sira)return c;
 if(!c.tamam){if(c.hata==='sifre'||c.hata==='kilit')cikis();else if(bekliyor){$('bas').textContent=uz(gun)+': yüklenemedi';durum('Liste yüklenemedi.','İnternet gelince kendiliğinden de yeniden denenir.','Yeniden Dene',()=>git(gun))}hata(c);agKoptu=c.hata==='ag';return c}
 if(agKoptu){agKoptu=false;mesaj()}if(c.cihaz)try{localStorage.setItem(cihazAdi(),c.cihaz)}catch{}
 kim=c.isletme;surum=c.surum||0;liste=c.liste;saatler=c.saatler||null;kapaliGunler=c.kapaliGunler||[];if(!ROL){$('kapalik').hidden=!saatler;$('haftab').hidden=surum<8;$('gelirb').hidden=$('gelirk').hidden=surum<11}$('ad').textContent=ROL?`${bas(ben.usta)}, ${ben.sube}`:kim+' Yönetim Paneli';document.title=$('ad').textContent;document.body.dataset.isletme=kim==='Efebey'?'efebey':'sehrazat';if(!ROL){const g=new Set(c.girisler);$('girisler').replaceChildren(...Object.entries(c.subeler).flatMap(([s,u])=>u.map(x=>el('li',`${bas(x)}, ${s}: ${g.has(s+'|'+x)?'girişi açık':'şifre verilmedi'}`))))}const yeni=JSON.stringify(c.subeler)!==JSON.stringify(subeler);subeler=c.subeler;const veriYeni=!!c.veri&&JSON.stringify(c.veri)!==JSON.stringify(veri);veri=c.veri||null;if(veri)HIZMETLER[kim]=veri.hizmetler;if(yeni)kur();else if(veriYeni)hizmetler();if(!ROL){for(const i of['ustak','hizmetk','subek','kampk'])$(i).hidden=!veri||surum<12;if(veri&&(yeni||veriYeni))veriCiz()}$('gir').hidden=true;$('ic').hidden=$('cik').hidden=false;bekle(false);ciz();if(hafta)haftaGetir();if(gun===yarinGun)yarinCiz(c);return c}
function cikis(){sira++;delete document.body.dataset.isletme;tasiKapat();haftaKapat();bekle(false);$('ara').value='';for(const i of['ozet','bosluk','baski'])$(i).replaceChildren();sifre='';liste=[];subeler={};veri=null;if(!KAYIT)kim='';try{sessionStorage.removeItem(SK)}catch{}if($('sifre'))$('sifre').value='';$('liste').replaceChildren();$('gir').hidden=false;$('ic').hidden=$('cik').hidden=true;$('ad').textContent=document.title=BASLIK;for(const i of['haber','engelli','gunluk','kapali','gsonuc','yarinl','ustalar','ustaengel','hizmetler'])$(i)?.replaceChildren();for(const i of['engellik','gunlukk','kapalik','gelirk','yarink','ustak','hizmetk','subek','kampk'])if($(i))$(i).open=false;mesaj();if(ROL)ustaListesi()}
$('gir').onsubmit=async e=>{e.preventDefault();mesaj('Giriş yapılıyor…');sifre=$('sifre')?.value||'';if(ROL)ben={sube:$('bs').value,usta:$('bu').value};if(ROL&&!KAYIT)kim=DEN.Efebey[ben.sube]?'Efebey':'Şehrazat Beauty';const g=e.submitter;if(g)g.disabled=true;const c=await yukle();if(g)g.disabled=false;if(c.tamam){mesaj();try{sessionStorage.setItem(SK,sifre);if(ROL)localStorage.setItem('usta-ben',JSON.stringify(ben))}catch{}}};
if(!ROL)$('sec').onclick=e=>{if(e.target.dataset.d){kim=e.target.dataset.d;yukle()}};
$('cik').onclick=cikis;
const git=x=>{if(!ROL)haftaKapat();gun=x;mesaj();liste=[];gunYaz();$('bas').textContent='Yükleniyor…';for(const i of['ozet','bosluk','baski'])$(i).replaceChildren();$('bosluk').hidden=true;durum('Randevular getiriliyor…',uz(x));bekle(true);yukle()};
$('bugun').onclick=()=>git(iso(new Date()));$('yarin').onclick=()=>git(kay(iso(new Date()),1));$('once').onclick=()=>git(kay(gun,-1));$('sonra').onclick=()=>git(kay(gun,1));
$('gun').onchange=e=>{if(/^20[2-9]\d-/.test(e.target.value))git(e.target.value)};$('gun').onblur=e=>{e.target.value=gun};$('gun').onclick=e=>{if(getComputedStyle(e.target).opacity==='0')try{e.target.showPicker()}catch{}};$('yenile').onclick=()=>hafta?haftaGetir():git(gun);
$('ara').oninput=()=>{mesaj();ciz()};$('yazdir').onclick=()=>print();
if(!ROL){$('gorunum').onclick=()=>{gruplu=!gruplu;try{localStorage.setItem('panel-gorunum',gruplu?'1':'0')}catch{}ciz()};$('suzb').onclick=()=>$('suzb').setAttribute('aria-expanded',$('suzler').classList.toggle('acik'))}
if(matchMedia('(min-width:1000px)').matches)$('ekle').parentNode.open=true;
$('alt').onclick=e=>{const i=e.target.dataset.ac;if(i!=null)ac(i)};
for(const y of document.querySelectorAll('#is summary'))y.onclick=()=>{const d=y.parentNode;if(d.open)return;mesaj();for(const x of document.querySelectorAll('#is details'))if(x!==d)x.open=false;requestAnimationFrame(()=>d.scrollIntoView({block:'nearest'}))};
$('fs').onchange=()=>{calisan('fs','fu','Tüm Çalışanlar');ciz()};$('fu').onchange=ciz;$('es').onchange=()=>calisan('es','eu');if(!ROL){$('ks').onchange=()=>calisan('ks','ku');$('gs').onchange=()=>calisan('gs','gu');$('ts').onchange=()=>{calisan('ts','tu');hedef()}}$('ms').onchange=()=>calisan('ms','mu');
/* Engellenen Numaralar ve Son İşlemler açılınca okunur. Arada çıkış yapılmışsa gelen cevap atılır. */
const zaman=x=>{const[t,s]=x.split(' ');return tar(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+' '+s};
async function kutu(is,i,bos,yaz){if(!$(i+'k').open)return;const o=sifre+'|'+kim;if(!$(i).childNodes.length)$(i).replaceChildren(el('li','Getiriliyor…'));const c=await iste(is);if($('ic').hidden||o!==sifre+'|'+kim)return;
 $(i).replaceChildren(...(c.tamam?c.liste.length?c.liste.map(yaz):[el('li',bos)]:[el('li','Liste alınamadı. Kapatıp yeniden aç.')]))}
const engelliler=()=>kutu('engelliler','engelli','Engellenen numara yok.',x=>{const li=el('li',null,'s'),d=el('div'),k=el('button','Engeli Kaldır');k.type='button';k.ariaLabel=`Engeli Kaldır: ${x.telefon}`;k.onclick=async()=>{k.disabled=true;await engelle(x.telefon,false);$('ep2').focus({preventScroll:true})};
 d.append(el('b',x.telefon),el('small',zaman(x.zaman)+(x.gelmeme?`, ${x.gelmeme} kez gelmedi`:'')));li.append(d,k);return li});
const gunluk=()=>kutu('gunluk','gunluk','Henüz işlem yok.',x=>{const li=el('li');li.append(el('b',`${bas(x.kim)}: ${x.ne}`),el('small',zaman(x.zaman)),el('small',x.ayrinti));return li});
async function engelle(telefon,koy){const c=await iste('engel',{telefon,engelle:koy});await Promise.all([yukle(),engelliler(),gunluk()]);if(!c.tamam){hata(c);return false}
 mesaj(koy?`${telefon} engellendi. Siteden yeni randevu alamaz, senin eklemen açık.`+(c.randevu?` İleri tarihli ${c.randevu} randevusu duruyor, istersen listeden sil.`:''):`${telefon} için engel kaldırıldı.`);return true}
const waHaber=(x,k)=>waAc(x.telefon,`Merhaba ${x.ad}, ${uz(x.tarih)} saat ${x.saat} randevunuz için yazıyoruz. O gün ${yerAdi(x.sube)} kapalı olacak${k.neden?` (${k.neden})`:''}. Size uygun başka bir günü bize yazar mısınız?`);
/* Kapalı günler ve o günlerde duran randevular */
const kapalilar=()=>kutu('kapaligunler','kapali','Kapatılmış gün yok.',k=>{const li=el('li'),s=el('div',null,'s'),d=el('div'),a=el('button','Yeniden Aç');a.type='button';a.ariaLabel=`Yeniden Aç: ${aralik(k.bas,k.bit)}, ${k.sube||'Bütün Şubeler'}`;
 a.onclick=async()=>{a.disabled=true;const c=await iste('kapaligunac',{satir:k.satir,imza:k.imza});await Promise.all([yukle(),kapalilar(),gunluk()]);c.tamam?mesaj(`${aralik(k.bas,k.bit)} yeniden açıldı.`):hata(c);$('qb').focus({preventScroll:true})};
 d.append(el('b',aralik(k.bas,k.bit)),el('small',[Object.keys(subeler).length>1?k.sube||'Bütün Şubeler':'',k.neden].filter(Boolean).join(', ')));s.append(d,a);li.append(s);
 if(k.randevular.length){const u=el('ul',null,'duran');u.append(...k.randevular.map(x=>{const y=el('li');y.append(el('span',[`${uz(x.tarih)} ${x.saat}`,x.ad||'Adsız',bas(x.usta),x.sube===kim?'':x.sube].filter(Boolean).join(', ')));
   if(x.telefon){const z=el('div',null,'s'),t=el('a','Ara','b');t.href='tel:'+x.telefon;t.ariaLabel=`Ara: ${x.ad||'Adsız'}, ${x.telefon}`;z.append(t,waHaber(x,k));y.append(z)}else y.append(el('small','Telefonu yok'));return y}));
  li.append(el('p',`Bu günlerde ${k.randevular.length} randevu duruyor, silinmedi:`,'duranb'),u)}
 return li});
if(!ROL){$('kapalik').ontoggle=()=>{$('qb').min=$('qs2').min=iso(new Date());kapalilar()};$('qb').onchange=()=>{$('qs2').min=$('qb').value;if($('qs2').value<$('qb').value)$('qs2').value=$('qb').value};
 $('kapaligun').onsubmit=async e=>{e.preventDefault();const b=e.submitter,v={sube:$('qs').value,bas:$('qb').value,bit:$('qs2').value||$('qb').value,neden:$('qn').value.trim()};
  if(!v.bas||v.bas<iso(new Date()))return yanlis('qb','İlk gün bugün ya da sonraki bir gün olmalı.');if(v.bit<v.bas)return yanlis('qs2','Son gün, ilk günden önce olamaz.');if(v.bit>=kay(v.bas,366))return yanlis('qs2','Bir seferde en çok 366 gün kapatılabilir.');
  b.disabled=true;const c=await iste('kapaligun',v);b.disabled=false;await Promise.all([yukle(),kapalilar(),gunluk()]);if(!c.tamam)return hata(c);
  for(const i of['qb','qs2','qn'])$(i).value='';mesaj(`${aralik(v.bas,v.bit)} sitede kapatıldı.`+(c.randevu?` Dikkat: önceden alınmış ${c.randevu} randevu var, silinmedi. Aşağıdaki listeden müşterilere haber ver.`:''),!!c.randevu)};
 $('engellik').ontoggle=engelliler;$('gunlukk').ontoggle=gunluk;$('gyenile').onclick=gunluk;
 $('engel').onsubmit=async e=>{e.preventDefault();const b=e.submitter,t=cep($('ep2').value.trim());if(!t)return yanlis('ep2','Telefon 05 ile başlamalı ve 11 haneli olmalı.');b.disabled=true;if(await engelle(t,true))$('ep2').value='';b.disabled=false}}
$('ekle').onsubmit=async e=>{e.preventDefault();const b=e.submitter,tel=$('ep').value.trim(),saat=$('et').value;if(!harf($('ea').value))return yanlis('ea','Müşterinin adını yaz.');if(tel&&!cep(tel))return yanlis('ep','Telefon 05 ile başlamalı ve 11 haneli olmalı. Bilmiyorsan boş bırak.');
 b.disabled=true;const sube=$('es').value,usta=$('eu').value,sure=+$('ed').value,c=await iste('ekle',{tarih:gun,sube,usta,saat,sure,ad:$('ea').value.trim(),telefon:tel,hizmet:$('eh2').value===BASKA?$('eh').value.trim():$('eh2').value});b.disabled=false;
 if(c.hata==='dolu'){const m=deneme.bas(saat),z=liste.find(y=>y.sube===sube&&y.usta===usta&&m<son(y)&&deneme.bas(y.saat)<m+sure);if(z)return mesaj(z.kapali?HATA.izinli:`O saat dolu: ${z.saat}-${ss(son(z))} ${z.mola?'yemek molası':z.ad||'Adsız'}.`,1)}
 if(!c.tamam)return hata(c);for(const i of['et','ea','ep','eh2'])$(i).value='';hizmetSec();await yukle();mesaj(`Randevu eklendi: ${uz(gun)}, saat ${saat}. O saat sitede kapandı.`+disarida(sube,saat,sure)+(kapaliMi(sube)?' Dikkat: bu gün kapalı gün.':''));
 const li=satirBul({saat,sube,usta});if(li){li.classList.add('yeni');li.scrollIntoView({block:'center'});li.focus({preventScroll:true})}};
$('mola').onsubmit=async e=>{e.preventDefault();const b=e.submitter;if(!ROL&&gun<iso(new Date()))return mesaj(GECMIS,1);b.disabled=true;mesaj('Mola ekleniyor…');if(ROL)gun=iso(new Date());
 const c=await iste('mola',{tarih:gun,gun:ROL?1:+$('mg').value,saat:$('mt').value,sure:+$('md').value,sube:$('ms').value,usta:$('mu').value});b.disabled=false;await yukle();if(!c.tamam)return hata(c);
 mesaj((c.eklenen?ROL?'Bugünkü molan eklendi, o saat sitede kapandı.':`Mola ${c.eklenen} güne eklendi, o saat sitede kapandı.`:'Mola eklenmedi.')+(c.dolu.length?' Bu günlerde o saat zaten dolu, mola konmadı: '+c.dolu.map(uz).join(', ')+'.':''),!!c.dolu.length)};
if(!ROL)$('tasi').onsubmit=async e=>{e.preventDefault();const b=e.submitter,u=$('tu').value,yeni=$('ty').value;if(!u)return mesaj('Bu şubede çalışan yok.',1);
 b.disabled=true;mesaj('Şube değiştiriliyor…');const c=await iste('tasi',{sube:$('ts').value,usta:u,yeni});b.disabled=false;await yukle();if(c.hata==='dolu')return mesaj(`${yeni} Şubesinde ${bas(u)} adına aynı saatte başka bir kayıt var. Önce onu düzelt.`,1);if(!c.tamam)return hata(c);
 const n=c.haber.length;mesaj(`${bas(u)} artık ${yeni} Şubesinde.`+(n?` ${n} randevusu da oraya geçti. Müşterilere aşağıdan haber ver.`:' Taşınan randevu yok.'));
 $('haber').replaceChildren(...(n?[el('h2','Haber Verilecek Müşteriler')]:[]),...c.haber.map(x=>{const d=el('div',null,'s');d.append(el('span',`${uz(x.tarih)} ${x.saat}, ${x.ad}`));
  if(x.telefon)d.append(waAc(x.telefon,`Merhaba ${x.ad}, ${uz(x.tarih)} saat ${x.saat} randevunuz geçerli, ancak ${bas(u)} artık ${kim} ${yeni} Şubemizde çalışıyor. Sizi orada bekliyoruz. Size uymazsa lütfen bize yazın.`));else d.append(el('small','Telefonu yok'));return d}));
 if(n)$('haber').scrollIntoView({block:'center'})};
if(!ROL)$('girisver').onsubmit=async e=>{e.preventDefault();const b=e.submitter,kaldir=b.value==='kaldir',yeni=$('gy').value,u=$('gu').value;
 if(!kaldir&&yeni.length<8)return yanlis('gy','Usta şifresi en az 8 karakter olmalı.');
 b.disabled=true;const c=await iste('ustasifre',{sube:$('gs').value,usta:u,yeni:kaldir?'':yeni});b.disabled=false;if(!c.tamam)return hata(c);$('gy').value='';await yukle();mesaj(kaldir?bas(u)+' artık usta paneline giremez.':bas(u)+' için şifre kaydedildi. Şifreyi kendisine sen ver.')};
if(!ROL)$('kapat').onsubmit=async e=>{e.preventDefault();const b=e.submitter,g=Math.min(30,Math.max(1,+$('kg').value|0)),ilk=gun,sube=$('ks').value,usta=$('ku').value;let r=0;if(gun<iso(new Date()))return mesaj(GECMIS,1);b.disabled=true;
 for(let i=0;i<g;i++){mesaj(`İzin yazılıyor: ${i+1}/${g}`);const c=await iste('kapat',{tarih:kay(ilk,i),sube,usta});if(!c.tamam){b.disabled=false;await yukle();return mesaj(`${i} gün izin yazıldı, sonra hata oldu. Yeniden dene.`,1)}r+=c.randevu}
 b.disabled=false;await yukle();mesaj(`${bas(usta)} ${g===1?uz(ilk)+' günü':uz(ilk)+' gününden başlayarak '+g+' gün'} izinli.`+(r?` Dikkat: bu günlerde önceden alınmış ${r} randevu var, silinmedi. Müşterileri ara.`:''),!!r)};
setInterval(()=>{const b=iso(new Date());if(b!==bugunku){if(gun===bugunku)gun=b;bugunku=b;yarin()} // gece yarısı yeni güne geçer
 if(!document.hidden&&!$('ic').hidden&&!document.querySelector('#liste .k'))hafta?haftaGetir():yukle()},60000);
if(!KAYIT){$('den').hidden=false;$('den').textContent='Deneme modu: kayıtlar bu tarayıcıda kalır.';if(!ROL)$('sec').hidden=false;$('sf').remove()}
else if(!ROL){try{sifre=sessionStorage.getItem(SK)||''}catch{}if(sifre)yukle()}
async function ustaListesi(){let s;try{s=KAYIT?(await(await fetch(KAYIT+'?ne=ustalar',{signal:AbortSignal.timeout(20000)})).json()).subeler:deneme.kadro(Object.assign({},...Object.values(DEN)))}catch{}
 if(!s)return mesaj('Usta listesi alınamadı. İnterneti kontrol edip sayfayı yenile.',1);
 if(!ben.usta)try{ben=JSON.parse(localStorage.getItem('usta-ben'))||ben}catch{}
 const u=()=>doldur($('bu'),s[$('bs').value]);doldur($('bs'),Object.keys(s));if(s[ben.sube])$('bs').value=ben.sube;u();if(s[$('bs').value].includes(ben.usta))$('bu').value=ben.usta;$('bs').onchange=u;$('girb').disabled=false;
 if(KAYIT){try{sifre=sessionStorage.getItem(SK)||''}catch{}if(sifre&&ben.usta)yukle()}}
if(ROL)ustaListesi();
/* Yarınkileri Hatırlat: yarının müşterileri saat sırasıyla, her birinde hazır mesaj. Süzgeçten etkilenmez, mesajı göndermez. */
let yarinGun='',yarinC=null;
async function yarin(){if(ROL||!$('yarink').open)return;const t=yarinGun=kay(iso(new Date()),1),kimlik=sifre+'|'+kim;yarinC=null;$('yarinl').replaceChildren(el('p','Yarının listesi getiriliyor…'));const c=await iste('liste',{tarih:t});if(t!==yarinGun||kimlik!==sifre+'|'+kim||!$('yarink').open)return;
 if(!c.tamam){if(c.hata==='sifre'||c.hata==='kilit')cikis();else{const d=el('button','Yeniden Dene');d.type='button';d.onclick=yarin;$('yarinl').replaceChildren(el('p','Yarının listesi yüklenemedi.'),d)}return hata(c)}
 yarinCiz(c)}
function yarinCiz(c=yarinC){if(ROL||!c||!$('yarink').open)return;yarinC=c;const t=yarinGun,r=c.liste.filter(randevu),v=r.filter(x=>x.telefon),yok=r.filter(x=>!x.telefon),n=v.filter(acildi).length,ilk=v.find(x=>!acildi(x)),u=el('ul');
 const od=$('yarinl').contains(document.activeElement)&&document.activeElement.closest('li')?.dataset.y;
 u.append(...v.map(x=>{const li=el('li',null,acildi(x)?'acildi':''),d=el('div'),w=waHatirlat(x,t,()=>{yarinCiz();if(gun===t)ciz()}),kp=kapaliMi(x.sube,t,c.kapaliGunler||[]),iz=c.liste.some(y=>y.kapali&&anahtar(y)===anahtar(x));li.dataset.y=x.imza;if(x===ilk)w.classList.add('g');
  d.append(el('b',`${x.saat} ${x.ad||'Adsız'}`),el('small',[x.hizmet,bas(x.usta),x.sube===kim?'':x.sube].filter(Boolean).join(', ')));if(kp||iz)d.append(el('span',kp?'O Gün Kapalı':'Çalışan İzinli','rozet uyari'));li.append(d,w);return li}));
 const p=[el('p',uz(t),'gunad')];if(v.length)p.push(el('p',n===v.length?`Hepsinin mesajı açıldı (${n}).`:`Mesajı açılan: ${n} / ${v.length}`,'say'),u);else p.push(el('p',r.length?'Telefonu yazılı müşteri yok.':'Yarın için randevu yok.'));
 if(yok.length)p.push(el('p','Telefonu yazılmamış: '+yok.map(x=>`${x.saat} ${x.ad||'Adsız'}`).join(', ')+'.'));$('yarinl').replaceChildren(...p);
 if(od)[...u.children].find(x=>x.dataset.y===od)?.querySelector('a').focus({preventScroll:true})}
if(!ROL){$('yarink').ontoggle=yarin;$('yarinb').onclick=()=>{const k=$('yarink');for(const x of document.querySelectorAll('#is details'))x.open=x===k;k.scrollIntoView();k.querySelector('summary').focus({preventScroll:true})}}
/* Gelir raporu. Adetler kayıttan gelir, fiyat HIZMETLER listesinden. Fiyatı 0 ya da listede olmayan hizmet tutara girmez, ayrıca yazılır. */
if(!ROL){let tur='gun',gt=gun,no=0;const tl=x=>x.toLocaleString('tr-TR')+' TL',ucret=h=>HIZMETLER[kim]?.find(x=>x[0]===h)?.[1]??veri?.eskiHizmetler[h]??0,ayBas=x=>x.slice(0,8)+'01',aySon=x=>{const d=tar(ayBas(x));d.setMonth(d.getMonth()+1,0);return iso(d)};
 const sinirlar=()=>tur==='gun'?[gt,gt]:tur==='hafta'?[pazartesi(gt),kay(pazartesi(gt),6)]:[ayBas(gt),aySon(gt)];
 const tablo=(ad,l,al)=>{const o={};for(const x of l){if(!x.adet)continue;const k=al(x),r=o[k]??={ad:k,adet:0,tl:0};r.adet+=x.adet;r.tl+=x.adet*ucret(x.hizmet)}
  const t=el('table'),c=el('caption',ad);t.append(c);for(const r of Object.values(o).sort((a,b)=>b.tl-a.tl||b.adet-a.adet)){const s=el('tr'),h=el('th',r.ad);h.scope='row';s.append(h,el('td',r.adet+' randevu'),el('td',r.tl?tl(r.tl):'-'));t.append(s)}return t};
 async function gelir(){if(!$('gelirk').open)return;const[a,b]=sinirlar(),bu=++no,kimlik=sifre+'|'+kim;for(const d of document.querySelectorAll('#gelir [data-t]'))d.setAttribute('aria-pressed',d.dataset.t===tur);
  $('gad').textContent=tur==='gun'?uz(gt):tur==='hafta'?aralik(a,b):tar(a).toLocaleDateString('tr-TR',{month:'long',year:'numeric'});$('gsonuc').replaceChildren(el('p','Rapor getiriliyor…'));
  const c=await iste('rapor',{bas:a,bit:b});if(bu!==no||kimlik!==sifre+'|'+kim)return;
  if(!c.tamam){if(c.hata==='sifre'||c.hata==='kilit')cikis();else{const d=el('button','Yeniden Dene');d.type='button';d.onclick=gelir;$('gsonuc').replaceChildren(el('p','Rapor yüklenemedi.'),d)}return hata(c)}
  const l=c.satirlar,top=k=>l.reduce((t,x)=>[t[0]+x[k],t[1]+x[k]*ucret(x.hizmet)],[0,0]),dl=el('dl');if(!l.length)return $('gsonuc').replaceChildren(el('p','Bu tarihte randevu yok.'));
  for(const[ad,k]of[['Kazanç','adet'],['Bekleyen','bekleyen'],['Gelmeyenlerin Kaybı','gelmedi']]){const[n,t]=top(k);if(!n&&k!=='adet')continue;const d=el('div',null,k);d.append(el('dt',ad),el('dd',tl(t)),el('dd',n+' randevu'));dl.append(d)}
  const yok=l.filter(x=>!ucret(x.hizmet)).reduce((t,x)=>t+x.adet+x.bekleyen+x.gelmedi,0),p=[dl];if(yok)p.push(el('p',`${yok} randevunun fiyatı listede yok, tutarlara girmedi.`,'fiyatsiz'));
  if(l.some(x=>x.adet)){if(Object.keys(subeler).length>1)p.push(tablo('Şubeler',l,x=>x.sube));p.push(tablo('Çalışanlar',l,x=>bas(x.usta||'-')),tablo('Hizmetler',l,x=>x.hizmet||'Yazılmamış'))}$('gsonuc').replaceChildren(...p)}
 const git2=n=>{const d=tar(gt);if(tur==='ay'){d.setDate(1);d.setMonth(d.getMonth()+n)}else d.setDate(d.getDate()+n*(tur==='gun'?1:7));gt=iso(d);gelir()};
 $('gonce').onclick=()=>git2(-1);$('gsonra').onclick=()=>git2(1);for(const d of document.querySelectorAll('#gelir [data-t]'))d.onclick=()=>{tur=d.dataset.t;gelir()};
 $('gelirk').ontoggle=()=>{if($('gelirk').open){gt=gun;gelir()}};
 $('gelirb').onclick=()=>{const k=$('gelirk');for(const x of document.querySelectorAll('#is details'))x.open=x===k;k.scrollIntoView();k.querySelector('summary').focus({preventScroll:true})}}
/* Ana Ekrana Ekle. Android izin verirse kendi penceresi açılır, iPhone'da ve öteki tarayıcılarda yolu yazar. Ana ekrandan açılınca görünmez. */
let kurIste=null;const uygulama=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const ekran=()=>{$('ekran').hidden=uygulama()||!(kurIste||ios||/Android/.test(navigator.userAgent))};ekran();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();kurIste=e;ekran()});
addEventListener('appinstalled',()=>{kurIste=null;$('ekranb').hidden=true;$('ekrany').textContent='Eklendi. Artık ana ekrandaki simgesinden açabilirsin.'});
$('ekranb').onclick=async()=>{const e=kurIste;if(e){kurIste=null;return e.prompt()}
 $('ekrany').textContent=ios?'Paylaş düğmesine (yukarı oklu kare) dokun, sonra "Ana Ekrana Ekle" seç. Göremiyorsan sayfayı Safari\'de aç.':'Tarayıcının üç nokta menüsüne dokun, sonra "Ana ekrana ekle" seç. Göremiyorsan sayfayı Chrome\'da aç.'};
}
