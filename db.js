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
var SHOP=[];

if(SITE=='client'){
 var BS=[],sending=false;
 window.isOff=function(d,m){if(SHOP.indexOf(d)>-1)return true;var mm=null;M.forEach(function(x){if(x.id==m)mm=x});if(!mm)return false;var dw=new Date(d+'T12:00').getDay();return (mm.w||[]).indexOf(dw)>-1||(mm.x||[]).indexOf(d)>-1};
 mn=function(id){var x=M.filter(function(m){return m.id==id})[0];return x?x.n:'мастер'};
 var _alts=alts;
 alts=function(){var d=dk(f.o);
  if(SHOP.indexOf(d)>-1)return '<div class="card" style="margin-top:10px"><b>В этот день барбершоп закрыт</b><p class="sub" style="margin:6px 0 0">Выберите другой день.</p></div>';
  if(f.m&&isOff(d,f.m)){var oth=M.filter(function(m){return m.id!=f.m&&!isOff(d,m.id)});
   return '<div class="card" style="margin-top:10px"><b>У мастера '+mn(f.m)+' в этот день выходной</b>'+(oth.length?'<p class="sub" style="margin:8px 0 6px">В этот день работают:</p><div class="chips">'+oth.map(function(m){return '<button class="chip" onclick="pick(\'m\','+m.id+')">'+esc(m.n)+'<small>'+esc(m.r||'')+'</small></button>'}).join('')+'</div>':'<p class="sub" style="margin:8px 0 0">В этот день барбершоп не работает. Выберите другой день.</p>')+'</div>'}
  return _alts()};
 window.loadBS=function(){return rpc('busy_slots',{p_from:dk(0),p_to:dk(8)}).then(function(r){BS=r||[];render()}).catch(function(){})};
 busy=function(d,m,t){return isOff(d,m)||BS.some(function(b){return b.d==d&&b.m==m&&b.t==t})};
 book=function(src){
  if(sending)return;
  if(!f.s||!f.m||!f.t){err='Выберите услугу, мастера и время';return render()}
  if(f.name.trim().length<2){err='Введите имя';return render()}
  if(f.ph.replace(/\D/g,'').length<10){err='Введите телефон полностью';return render()}
  if(busy(dk(f.o),f.m,f.t)){bt=f.t;f.t=null;err='Это время занято. Ниже свободные варианты.';return render()}
  var b={d:dk(f.o),t:f.t,m:f.m,s:f.s,name:f.name.trim(),ph:f.ph.trim(),st:'new',src:src};
  sending=true;err='Сохраняем запись…';render();
  bookRpc(b).then(function(r){
   b.id=r.id;if(r.token)saveMy(r.id,r.token);refreshMy();BS.push({d:b.d,t:b.t,m:b.m});done=b;showAdd=false;resetF();err='';
  }).catch(function(e){
   if(e.code=='23505'){bt=f.t;f.t=null;err='Это время только что заняли. Ниже свободные варианты.'}
   else if(/shop_closed/.test(e.message||'')){err='В этот день барбершоп закрыт. Выберите другой день.';loadM()}
   else if(/day_off/.test(e.message||'')){err='У мастера в этот день выходной. Выберите другой день или мастера.';loadM()}
   else if(/master_unavailable/.test(e.message||'')){err='Этот мастер сейчас недоступен. Выберите другого.';loadM()}
   else err='Не удалось записаться. Проверьте интернет и попробуйте ещё раз.';
  }).then(function(){sending=false;render();loadBS()})};
 var MY=[],cm=null,cmMsg='',cmAsk=-1;
 function bookRpc(b){var a={p_d:b.d,p_t:b.t,p_m:b.m,p_s:b.s,p_name:b.name,p_ph:b.ph};return rpc('book_with_token',a).catch(function(e){if(e.status==404)return rpc('create_booking',a).then(function(id){return{id:id,token:null}});throw e})}
 function loadMy(){try{MY=(JSON.parse(localStorage.getItem('craft_my')||'[]')||[]).map(function(x){return{id:x.id,token:x.token,det:null}})}catch(e){MY=[]}}
 function saveMyList(){try{localStorage.setItem('craft_my',JSON.stringify(MY.map(function(x){return{id:x.id,token:x.token}})))}catch(e){}}
 function saveMy(id,token){MY.unshift({id:id,token:token,det:null});MY=MY.slice(0,5);saveMyList()}
 window.refreshMy=function(){if(!MY.length)return Promise.resolve();return Promise.all(MY.map(function(x){return rpc('client_my',{p_id:x.id,p_token:x.token}).then(function(d){x.det=d;x.ok=true}).catch(function(){x.ok=false})})).then(function(){MY=MY.filter(function(x){return x.ok===false||(x.det&&x.det.st=='new'&&x.det.d>=dk(0))});saveMyList();render()})};
 function cmPanel(x){var d=dk(cm.o),b0=x.det;
  return '<div class="chips" style="margin-bottom:8px">'+M.map(function(m){return '<button class="chip'+(cm.m==m.id?' on':'')+'" onclick="cmPick(\'m\','+m.id+')">'+esc(m.n)+'</button>'}).join('')+'</div>'
  +'<div class="chips" style="margin-bottom:8px">'+[0,1,2,3,4,5,6].map(function(o){return '<button class="chip'+(cm.o==o?' on':'')+'" onclick="cmPick(\'o\','+o+')">'+dl(o)+'</button>'}).join('')+'</div>'
  +'<div class="chips">'+T.map(function(t){var own=(d==b0.d&&cm.m==b0.m&&t==b0.t),bz=!own&&busy(d,cm.m,t),p=past(d,t);return '<button class="chip'+(cm.t==t?' on':'')+(bz?' busy':'')+'"'+((p||bz||own)?' disabled':'')+' onclick="cmPick(\'t\',\''+t+'\')">'+t+'</button>'}).join('')+'</div>'
  +(cm.e?'<p class="err" style="margin-top:8px">'+cm.e+'</p>':'')+'<div style="margin-top:10px"><button class="btn sm" onclick="cmSave()">Сохранить перенос</button> <button class="btn sm gh" onclick="cmClose()">Закрыть</button></div>'}
 function myBox(){if(done)return '';var out=(cmMsg?'<div class="card" style="margin-top:14px"><b>'+cmMsg+'</b></div>':'');
  MY.forEach(function(x,idx){if(!x.det)return;var b=x.det;
   var h='<div class="card" style="margin-top:14px;border-color:var(--ac)"><b>Ваша запись</b><p style="margin:6px 0">'+dl(dof(b.d))+' в '+b.t+'<br><span class="sub">'+esc(sv(b.s).n)+' · '+esc(mn(b.m))+'</span></p>';
   if(cm&&cm.i==idx)h+=cmPanel(x);
   else if(cmAsk==idx)h+='<p class="sub" style="margin:0 0 8px">Отменить запись?</p><button class="btn sm" onclick="cmCancelDo('+idx+')">Да, отменить</button> <button class="btn sm gh" onclick="cmAskSet(-1)">Нет</button>';
   else h+='<button class="btn sm" onclick="cmOpen('+idx+')">Перенести</button> <button class="btn sm gh" onclick="cmAskSet('+idx+')">Отменить запись</button><p class="sub" style="font-size:12px;margin:8px 0 0">Перенос и отмена доступны не позже чем за 2 часа до визита.</p>';
   out+=h+'</div>'});
  return out}
 window.cmOpen=function(i){var b=MY[i].det;cm={i:i,o:Math.max(0,dof(b.d)),m:b.m,t:null,e:''};cmMsg='';cmAsk=-1;render()};
 window.cmPick=function(k,v){cm[k]=v;if(k!='t')cm.t=null;cm.e='';render()};
 window.cmClose=function(){cm=null;render()};
 window.cmAskSet=function(i){cmAsk=i;cmMsg='';render()};
 window.cmSave=function(){var x=MY[cm.i];if(!cm.t){cm.e='Выберите новое время';return render()}cm.e='Сохраняем…';render();
  rpc('client_move',{p_id:x.id,p_token:x.token,p_d:dk(cm.o),p_t:cm.t,p_m:cm.m}).then(function(){cm=null;cmMsg='✅ Запись перенесена'}).catch(function(e){var m=e.message||'';
   cm.e=e.code=='23505'?'Это время только что заняли. Выберите другое.':/too_late/.test(m)?'Перенести можно не позже чем за 2 часа до визита. Позвоните: +7 706 408 8614':/day_off/.test(m)?'У мастера в этот день выходной.':/shop_closed/.test(m)?'В этот день барбершоп закрыт.':/master_unavailable/.test(m)?'Этот мастер сейчас недоступен.':'Не удалось перенести. Попробуйте ещё раз.'}).then(function(){return Promise.all([loadBS(),refreshMy()])})};
 window.cmCancelDo=function(i){var x=MY[i];rpc('client_cancel',{p_id:x.id,p_token:x.token}).then(function(){cmMsg='Запись отменена'}).catch(function(e){cmMsg=/too_late/.test(e.message||'')?'Отменить можно не позже чем за 2 часа до визита. Позвоните: +7 706 408 8614':'Не удалось отменить. Попробуйте ещё раз.'}).then(function(){cmAsk=-1;return Promise.all([loadBS(),refreshMy()])})};
 var _client=client;client=function(){return myBox()+_client()};
 loadMy();refreshMy();
 window.loadM=function(){return Promise.all([rpc('get_masters',{}),rpc('get_shop_off',{}).catch(function(){return[]})]).then(function(res){var r=res[0];SHOP=res[1]||[];if(r&&r.length)M=r.filter(function(x){return x.on});render()}).catch(function(){})};
 loadM();setInterval(loadM,60000);
 loadBS();setInterval(loadBS,20000);setInterval(refreshMy,60000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)loadBS()});
}else{
 var PIN='',known=false,ME=null,meMsg='';
 function escS(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function norm(r){r.src=r.src=='site'?'сайт':'админ';return r}
 load=function(){};save=function(){};
 window.isOff=function(d,m){if(SHOP.indexOf(d)>-1)return true;var mm=null;M.forEach(function(x){if(x.id==m)mm=x});if(!mm)return false;var dw=new Date(d+'T12:00').getDay();return (mm.w||[]).indexOf(dw)>-1||(mm.x||[]).indexOf(d)>-1};
 var _mb=mvBusy;mvBusy=function(t){return isOff(dk(mv.o),mv.m)||_mb(t)};
 var _mt=mvTap;mvTap=function(t){if(isOff(dk(mv.o),mv.m)){mv.t=null;mv.e='У мастера в этот день выходной';render()}else _mt(t)};
 var _login=login;login=function(){return _login().replace(/<p class="sub">Демо PIN: \d+<\/p>/,'')};
 function fetchAll(){return rpc('staff_bookings',{p_pin:PIN,p_from:dk(-60),p_to:dk(30)}).then(function(r){return r.map(norm)})}
 function refresh(force){
  if(!role||!PIN)return Promise.resolve();
  return Promise.all([fetchAll(),rpc('get_masters',{}),rpc('get_shop_off',{}).catch(function(){return null})]).then(function(res){var nb=res[0];if(res[1]&&!ME)M=res[1];if(res[2])SHOP=res[2];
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
  first.then(function(){PIN=p;return Promise.all([fetchAll(),rpc('get_masters',{}),rpc('get_shop_off',{}).catch(function(){return null})])}).then(function(res){
   B=res[0];if(res[1])M=res[1];SHOP=res[2]||[];known=true;role=SITE=='owner'?'o':'a';tab=SITE=='owner'?'o':'z';pin='';err='';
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
   if(e.code=='23505'){mv.e='Это время только что заняли. Выберите другое.';mv.t=null}
   else if(/shop_closed/.test(e.message||'')){mv.e='Барбершоп в этот день закрыт. Выберите другой день.';mv.t=null}
   else if(/day_off/.test(e.message||'')){mv.e='У мастера в этот день выходной. Выберите другой день.';mv.t=null}
   else if(/master_unavailable/.test(e.message||'')){mv.e='Этот мастер сейчас не работает. Выберите другого.'}
   else mv.e='Не удалось сохранить. Проверьте интернет.';
  }).then(function(){return refresh(true)})};
 if(SITE=='owner'){
  var cfgOnly=function(){var o={};['rent','util','adm','mkt','sup','pc1','pc2','pc3','pc4','pc5','pc6'].forEach(function(k){o[k]=C[k]});return o};
  setC=function(k,v){C[k]=Math.max(0,+v||0);render();rpc('owner_set_cfg',{p_pin:PIN,p_cfg:cfgOnly()}).catch(function(){toast('Не удалось сохранить настройки')})};

  var DN=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];window.meDay={};
  function fmtD(x){return new Date(x+'T12:00').toLocaleDateString('ru',{day:'numeric',month:'short'})}
  window.meDow=function(i,d){var w=ME[i].w=ME[i].w||[],k=w.indexOf(d);if(k>-1)w.splice(k,1);else w.push(d);meMsg='';render()};
  window.meDateAdd=function(i){var v=meDay[i];if(!v||v<dk(0)){meMsg='Выберите дату выходного, не раньше сегодня';return render()}var x=ME[i].x=ME[i].x||[];if(x.indexOf(v)<0)x.push(v);x.sort();meDay[i]='';meMsg='';render()};
  window.meDateDel=function(i,d){var x=ME[i].x||[],k=x.indexOf(d);if(k>-1)x.splice(k,1);meMsg='';render()};
  function dayoffUI(m,i){var up=(m.x||[]).filter(function(x){return x>=dk(0)});
   return '<p class="sub" style="margin:12px 0 4px">Постоянные выходные:</p><div class="chips">'+[1,2,3,4,5,6,0].map(function(d){return '<button class="chip'+((m.w||[]).indexOf(d)>-1?' on':'')+'" onclick="meDow('+i+','+d+')">'+DN[d]+'</button>'}).join('')+'</div>'
   +'<p class="sub" style="margin:12px 0 4px">Выходные по датам (отпуск, праздник):</p>'+(up.length?'<div class="chips">'+up.map(function(x){return '<button class="chip on" onclick="meDateDel('+i+',\''+x+'\')">'+fmtD(x)+' ✕</button>'}).join('')+'</div>':'')
   +'<div class="fld" style="margin-top:8px"><input type="date" min="'+dk(0)+'" value="'+escS(meDay[i]||'')+'" oninput="meDay['+i+']=this.value" style="width:auto;flex:1"><button class="btn sm" onclick="meDateAdd('+i+')">Добавить</button></div>'}
  window.shopDay='';
  function saveShop(l){meMsg='Сохраняем…';render();rpc('owner_set_shop_off',{p_pin:PIN,p_dates:l}).then(function(){SHOP=l;window.shopDay='';meMsg='✅ Сохранено. Дни закрытия видны клиентам.'}).catch(function(){meMsg='Не удалось сохранить. Проверьте интернет.'}).then(render)}
  window.shopAdd=function(){var v=window.shopDay;if(!v||v<dk(0)){meMsg='Выберите дату закрытия, не раньше сегодня';return render()}var l=SHOP.filter(function(x){return x>=dk(0)});if(l.indexOf(v)<0)l.push(v);l.sort();saveShop(l)};
  window.shopDel=function(d){saveShop(SHOP.filter(function(x){return x!=d&&x>=dk(0)}))};
  function shopCard(){var up=SHOP.filter(function(x){return x>=dk(0)});
   return '<div class="card"><b>Барбершоп закрыт</b><p class="sub" style="margin:4px 0 8px">Праздник, ремонт: запись ко всем барберам в эти даты закрывается.</p>'+(up.length?'<div class="chips">'+up.map(function(x){return '<button class="chip on" onclick="shopDel(\''+x+'\')">'+fmtD(x)+' ✕</button>'}).join('')+'</div>':'')+'<div class="fld" style="margin-top:8px"><input type="date" min="'+dk(0)+'" value="'+escS(window.shopDay||'')+'" oninput="shopDay=this.value" style="width:auto;flex:1"><button class="btn sm" onclick="shopAdd()">Добавить</button></div></div>'}
  window.meSet=function(i,k,v){ME[i][k]=v};
  window.meToggle=function(i){ME[i].on=!ME[i].on;meMsg='';render()};
  window.meAdd=function(){var used={};ME.forEach(function(m){used[m.id]=1});for(var id=1;id<=6&&used[id];id++);if(id>6)return;ME.push({id:id,n:'Новый барбер',r:'Барбер',on:true,w:[],x:[]});meMsg='';render()};
  window.meSave=function(){
   var bad=ME.some(function(m){return !m.n.trim()}),act=ME.some(function(m){return m.on});
   if(bad){meMsg='Укажите имя каждого барбера';return render()}
   if(!act){meMsg='Должен работать хотя бы один барбер';return render()}
   ME.forEach(function(m){m.n=m.n.trim();m.r=m.r.trim();m.w=m.w||[];m.x=(m.x||[]).filter(function(x){return x>=dk(0)})});
   meMsg='Сохраняем…';render();
   rpc('owner_set_masters',{p_pin:PIN,p_masters:ME}).then(function(){M=JSON.parse(JSON.stringify(ME));ME=null;meMsg='✅ Сохранено. Клиенты увидят изменения на сайте.'}).catch(function(){meMsg='Не удалось сохранить. Проверьте интернет.'}).then(render)};
  window.mastersTab=function(){
   if(!ME)ME=JSON.parse(JSON.stringify(M));
   var h='<h2 style="margin-top:16px">Барберы</h2><p class="sub">Имя и должность видят клиенты на сайте. Отметьте постоянные выходные (например, понедельник) и отдельные даты: на эти дни запись к барберу закрывается. «Не работает» скрывает барбера от новых записей, история сохраняется.</p>';
   h+=shopCard();
   h+=ME.map(function(m,i){return '<div class="card"><input placeholder="Имя" maxlength="30" value="'+escS(m.n)+'" oninput="meSet('+i+',\'n\',this.value)"><input placeholder="Должность, например: Топ-барбер" maxlength="30" value="'+escS(m.r)+'" oninput="meSet('+i+',\'r\',this.value)"><div class="chips"><button class="chip'+(m.on?' on':'')+'" onclick="meToggle('+i+')">'+(m.on?'Работает':'Не работает')+'</button></div>'+dayoffUI(m,i)+'</div>'}).join('');
   if(ME.length<6)h+='<button class="btn gh" style="margin-bottom:10px" onclick="meAdd()">+ Добавить барбера</button>';
   h+=(meMsg?'<p class="'+(meMsg.charAt(0)=='✅'?'good':'err')+'" style="margin:0 0 8px">'+meMsg+'</p>':'')+'<button class="btn" onclick="meSave()">Сохранить</button>';
   return h};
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
