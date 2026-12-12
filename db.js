/* Craft: общий слой базы данных (Supabase). Подключается ко всем трём сайтам.
   Ключ publishable публичный по задумке: таблицы закрыты, доступны только функции из craft-database.sql. */
(function(){
var URL='https://unpyqqsoiaffosgwyvce.supabase.co',KEY='sb_publishable_yszTrXFusbVFNAFpDFdGoA_QgqlN4WN';
function rpc(name,args){
 return fetch(URL+'/rest/v1/rpc/'+name,{method:'POST',headers:{'apikey':KEY,'Content-Type':'application/json'},body:JSON.stringify(args)}).then(function(r){
  return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}
   if(!r.ok){var e=new Error((j&&j.message)||t||'error');e.code=j&&j.code;e.status=r.status;throw e}
   return j})})}
var SITE=typeof plans=='function'?'owner':typeof startMv=='function'?'admin':'client';

if(SITE=='client'){
 var BS=[],sending=false;
 window.loadBS=function(){return rpc('busy_slots',{p_from:dk(0),p_to:dk(8)}).then(function(r){BS=r||[];render()}).catch(function(){})};
 busy=function(d,m,t){return BS.some(function(b){return b.d==d&&b.m==m&&b.t==t})};
 book=function(src){
  if(sending)return;
  if(!f.s||!f.m||!f.t){err='Выберите услугу, мастера и время';return render()}
  if(f.name.trim().length<2){err='Введите имя';return render()}
  if(f.ph.replace(/\D/g,'').length<10){err='Введите телефон полностью';return render()}
  if(busy(dk(f.o),f.m,f.t)){bt=f.t;f.t=null;err='Это время занято. Ниже свободные варианты.';return render()}
  var b={d:dk(f.o),t:f.t,m:f.m,s:f.s,name:f.name.trim(),ph:f.ph.trim(),st:'new',src:src};
  sending=true;err='Сохраняем запись…';render();
  rpc('create_booking',{p_d:b.d,p_t:b.t,p_m:b.m,p_s:b.s,p_name:b.name,p_ph:b.ph}).then(function(id){
   b.id=id;BS.push({d:b.d,t:b.t,m:b.m});done=b;showAdd=false;resetF();err='';
  }).catch(function(e){
   if(e.code=='23505'){bt=f.t;f.t=null;err='Это время только что заняли. Ниже свободные варианты.'}
   else err='Не удалось записаться. Проверьте интернет и попробуйте ещё раз.';
  }).then(function(){sending=false;render();loadBS()})};
 loadBS();setInterval(loadBS,20000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)loadBS()});
}else{
 var PIN='',known=false;
 function norm(r){r.src=r.src=='site'?'сайт':'админ';return r}
 load=function(){};save=function(){};
 var _login=login;login=function(){return _login().replace(/<p class="sub">Демо PIN: \d+<\/p>/,'')};
 function fetchAll(){return rpc('staff_bookings',{p_pin:PIN,p_from:dk(-60),p_to:dk(30)}).then(function(r){return r.map(norm)})}
 function refresh(force){
  if(!role||!PIN)return Promise.resolve();
  return fetchAll().then(function(nb){
   var old={};B.forEach(function(b){old[b.id]=1});
   var fresh=nb.filter(function(b){return !old[b.id]&&b.src=='сайт'&&b.st=='new'});
   B=nb;
   if(fresh.length&&known){var x=fresh[fresh.length-1];toast('🔔 Новая запись: '+x.name+', '+dl(dof(x.d))+' в '+x.t+', '+mn(x.m))}
   known=true;
   var a=document.activeElement;if(force||!(a&&a.tagName=='INPUT'))render();
  }).catch(function(){})}
 go=function(){
  var p=pin.trim();if(!p){err='Введите PIN';return render()}
  err='Проверяем…';render();
  var first=SITE=='owner'?rpc('owner_get_cfg',{p_pin:p}).then(function(cfg){C=Object.assign({},DC,cfg||{})}):Promise.resolve();
  first.then(function(){PIN=p;return fetchAll()}).then(function(nb){
   B=nb;known=true;role=SITE=='owner'?'o':'a';tab=SITE=='owner'?'o':'z';pin='';err='';
  }).catch(function(e){PIN='';err=/forbidden/.test(e.message||'')?'Неверный PIN':'Нет связи с базой. Проверьте интернет.'}).then(render)};
 setInterval(function(){refresh(false)},15000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)refresh(false)});

 var VAPID="BD7UOKXso8TVlWmr1qxqWmPpeeT3EBWNiRYrD-lIq0ksY6Iyx_DO2FgxqW3aT4DkwC4-uV1GwqyXRj-zbdrDcl0";
 function b64(x){var p='='.repeat((4-x.length%4)%4),r=atob((x+p).replace(/-/g,'+').replace(/_/g,'/')),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
 function pushOn(){try{return 'Notification' in window&&Notification.permission=='granted'&&localStorage.getItem('craft_push')=='1'}catch(e){return false}}
 window.enablePush=function(){
  if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){toast('Здесь уведомления недоступны. На iPhone сначала добавьте сайт «На экран Домой» и откройте с иконки.');return}
  Notification.requestPermission().then(function(p){if(p!='granted')throw new Error('denied');return navigator.serviceWorker.ready})
  .then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)})})})
  .then(function(sub){return rpc('staff_save_push',{p_pin:PIN,p_sub:sub.toJSON()})})
  .then(function(){try{localStorage.setItem('craft_push','1')}catch(e){}toast('✅ Уведомления включены');render()})
  .catch(function(e){toast(e.message=='denied'?'Уведомления запрещены в настройках браузера':'Не удалось включить уведомления')})};
 function pushCard(){return pushOn()?'<p class="sub" style="margin:14px 0 0">🔔 Уведомления о новых записях включены на этом устройстве</p>':'<div class="card" style="margin-top:14px"><b>🔔 Уведомления о новых записях</b><p class="sub" style="margin:4px 0 8px">Получайте сообщение на телефон или компьютер, даже когда сайт закрыт.</p><button class="btn sm" onclick="craftDb.enablePush()">Включить уведомления</button></div>'}
 var _mn=mvNote;mvNote=function(){return pushCard()+_mn()};
 if(SITE=='owner'){var _ov=overview;overview=function(){return pushCard()+_ov()}}
 setSt=function(id,st){
  B.forEach(function(b){if(b.id==id)b.st=st});render();
  rpc('staff_set_status',{p_pin:PIN,p_id:id,p_st:st}).catch(function(){toast('Не удалось сохранить, обновляю…')}).then(function(){return refresh(true)})};
 mvSave=function(){
  if(!mv.t){mv.e='Выберите новое время';return render()}
  if(mvBusy(mv.t)){mv.e='Это время занято. Выберите другое.';mv.t=null;return render()}
  var id=mv.id,d=dk(mv.o),t=mv.t,m=mv.m,bk=B.filter(function(b){return b.id==id})[0];
  mv.e='Сохраняем…';render();
  rpc('staff_move',{p_pin:PIN,p_id:id,p_d:d,p_t:t,p_m:m}).then(function(){
   mvDone={ph:bk.ph,name:bk.name,text:'Craft: ваша запись перенесена на '+dl(dof(d))+' в '+t+' ('+sv(bk.s).n+', мастер '+mn(m)+'). Улица Яссауи, 16. Вопросы: +7 706 408 8614'};mv=null;
  }).catch(function(e){
   if(!mv)return;
   if(e.code=='23505'){mv.e='Это время только что заняли. Выберите другое.';mv.t=null}else mv.e='Не удалось сохранить. Проверьте интернет.';
  }).then(function(){return refresh(true)})};
 if(SITE=='owner'){
  var cfgOnly=function(){var o={};['rent','util','adm','mkt','sup','pc1','pc2','pc3'].forEach(function(k){o[k]=C[k]});return o};
  setC=function(k,v){C[k]=Math.max(0,+v||0);render();rpc('owner_set_cfg',{p_pin:PIN,p_cfg:cfgOnly()}).catch(function(){toast('Не удалось сохранить настройки')})};
  savePins=function(){
   var ok=/^\d{4,6}$/,o=ac.o.trim(),a=ac.a.trim();ac.ok='';ac.e='';
   if(o&&!ok.test(o))ac.e='PIN владельца: 4–6 цифр';
   else if(a&&!ok.test(a))ac.e='PIN администратора: 4–6 цифр';
   else if(!o&&!a)ac.e='Введите новый PIN';
   else if(o&&o==a)ac.e='PIN владельца и администратора должны отличаться';
   if(ac.e)return render();
   rpc('owner_set_pins',{p_pin:PIN,p_new_owner:o,p_new_admin:a}).then(function(){if(o)PIN=o;ac={o:'',a:'',e:'',ok:'PIN-коды сохранены'}}).catch(function(){ac.e='Не удалось сохранить PIN. Он не должен совпадать с другим PIN.'}).then(render)};
 }
}
window.craftDb={site:SITE,rpc:rpc,enablePush:window.enablePush};
render();
})();
