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
  if(!acct){err='Сначала войдите в кабинет вверху страницы';return render()}
  if(!f.s||!f.m||!f.t){err='Выберите услугу, мастера и время';return render()}
  if(busy(dk(f.o),f.m,f.t)){bt=f.t;f.t=null;err='Это время занято. Ниже свободные варианты.';return render()}
  var b={d:dk(f.o),t:f.t,m:f.m,s:f.s,name:acct.name,ph:acct.phone,st:'new',src:'сайт'};
  sending=true;err='Сохраняем запись…';render();
  rpc('acct_book',{p_token:acct.token,p_d:b.d,p_t:b.t,p_m:b.m,p_s:b.s}).then(function(id){
   b.id=id;BS.push({d:b.d,t:b.t,m:b.m});done=b;showAdd=false;resetF();err='';
  }).catch(function(e){var m=e.message||'';
   if(e.code=='23505'){bt=f.t;f.t=null;err='Это время только что заняли. Ниже свободные варианты.'}
   else if(/unauthorized/.test(m)){acct=null;saveAcct();MYB=[];err='Сессия закончилась. Войдите в кабинет снова.'}
   else if(/shop_closed/.test(m)){err='В этот день барбершоп закрыт. Выберите другой день.';loadM()}
   else if(/day_off/.test(m)){err='У мастера в этот день выходной. Выберите другой день или мастера.';loadM()}
   else if(/master_unavailable/.test(m)){err='Этот мастер сейчас недоступен. Выберите другого.';loadM()}
   else if(/service_unavailable/.test(m)){err='Эта услуга сейчас недоступна. Выберите другую.';loadM()}
   else err='Не удалось записаться. Проверьте интернет и попробуйте ещё раз.';
  }).then(function(){sending=false;render();loadBS();refreshMy()})};
 var acct=null,cm=null,cmMsg='',cmAsk=-1,MYB=[],SALL=S.slice();
 window.au={name:'',ph:'',e:'',busy:false};
 sv=function(id){var x=SALL.filter(function(s){return s.id==id})[0]||S.filter(function(s){return s.id==id})[0];return x||{id:id,n:'Услуга',p:0,d:''}};
 function normPh(x){var d=String(x||'').replace(/\D/g,'');if(d.length==11&&d[0]=='8')d='7'+d.slice(1);else if(d.length==10)d='7'+d;return d}
 function fmtPh(p){var d=String(p||'');return d.length==11?'+7 '+d.slice(1,4)+' '+d.slice(4,7)+' '+d.slice(7,9)+' '+d.slice(9):d}
 function loadAcct(){try{acct=JSON.parse(localStorage.getItem('craft_acct')||'null')}catch(e){acct=null}}
 function saveAcct(){try{if(acct)localStorage.setItem('craft_acct',JSON.stringify(acct));else localStorage.removeItem('craft_acct')}catch(e){}}
 function doAuth(){
  var ph=normPh(au.ph);
  if(au.name.trim().length<2){au.e='Введите имя';render();return}
  if(!/^7\d{10}$/.test(ph)){au.e='Введите номер полностью, например 8 701 123 45 67';render();return}
  au.e='Проверяем…';au.busy=true;render();
  rpc('client_enter',{p_name:au.name.trim(),p_phone:ph}).then(function(r){
   if(r&&r.error){au.e=r.error=='locked'?'Слишком много попыток. Подождите 15 минут.':'Этот номер уже зарегистрирован на другое имя. Введите имя так, как при первой записи.';return false}
   acct={token:r.token,name:r.name,phone:r.phone};saveAcct();au.e='';return true;
  }).catch(function(e){var m=(e&&e.message)||'';au.e=/bad_name/.test(m)?'Введите имя (от 2 букв)':/bad_phone/.test(m)?'Введите номер полностью, например 8 701 123 45 67':'Не удалось. Проверьте интернет и попробуйте ещё раз.';return false}).then(function(ok){au.busy=false;render();if(ok)refreshMy()})}
 window.authGo=function(){doAuth()};

 window.logout=function(){var t=acct&&acct.token;acct=null;saveAcct();MYB=[];cm=null;cmMsg='';if(t)rpc('client_logout',{p_token:t}).catch(function(){});render()};
 window.refreshMy=function(){if(!acct)return Promise.resolve();return rpc('acct_me',{p_token:acct.token}).then(function(r){if(!r){acct=null;saveAcct();MYB=[]}else{acct.name=r.name;MYB=(r.bookings||[]).filter(function(b){return b.st=='new'&&b.d>=dk(0)})}render()}).catch(function(){})};
 function byId(id){return MYB.filter(function(b){return b.id==id})[0]}
 function authBox(){return '<div class="card" style="margin-top:14px"><b>Личный кабинет</b><p class="sub" style="margin:4px 0 8px">Введите имя и телефон: так вы запишетесь, а потом сможете перенести или отменить запись. Если вы у нас впервые, кабинет создастся сам.</p><input placeholder="Ваше имя" value="'+esc(au.name)+'" oninput="au.name=this.value"><input placeholder="Телефон, 8 701 123 45 67" inputmode="tel" value="'+esc(au.ph)+'" oninput="au.ph=this.value" onkeydown="if(event.key==\'Enter\')authGo()">'+(au.e?'<p class="err">'+au.e+'</p>':'')+'<button class="btn" onclick="authGo()">Войти</button><p class="sub" style="font-size:12px;margin:8px 0 0">В следующий раз введите то же имя и номер, и вы увидите свои записи.</p></div>'}
 function cmPanel(b0){var d=dk(cm.o);
  return '<div class="chips" style="margin-bottom:8px">'+M.map(function(m){return '<button class="chip'+(cm.m==m.id?' on':'')+'" onclick="cmPick(\'m\','+m.id+')">'+esc(m.n)+'</button>'}).join('')+'</div>'
  +'<div class="chips" style="margin-bottom:8px">'+[0,1,2,3,4,5,6].map(function(o){return '<button class="chip'+(cm.o==o?' on':'')+'" onclick="cmPick(\'o\','+o+')">'+dl(o)+'</button>'}).join('')+'</div>'
  +'<div class="chips">'+T.map(function(t){var own=(d==b0.d&&cm.m==b0.m&&t==b0.t),bz=!own&&busy(d,cm.m,t),p=past(d,t);return '<button class="chip'+(cm.t==t?' on':'')+(bz?' busy':'')+'"'+((p||bz||own)?' disabled':'')+' onclick="cmPick(\'t\',\''+t+'\')">'+t+'</button>'}).join('')+'</div>'
  +(cm.e?'<p class="err" style="margin-top:8px">'+cm.e+'</p>':'')+'<div style="margin-top:10px"><button class="btn sm" onclick="cmSave()">Сохранить перенос</button> <button class="btn sm gh" onclick="cmClose()">Закрыть</button></div>'}
 function acctTop(){if(done)return '';var h='';
  if(acct)h+='<div class="card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>👤 '+esc(acct.name)+'</b><div class="sub" style="margin:0">'+esc(fmtPh(acct.phone))+'</div></div><button class="btn sm gh" onclick="logout()">Выйти</button></div></div>';
  else h+=authBox();
  if(cmMsg)h+='<div class="card" style="margin-top:14px"><b>'+cmMsg+'</b></div>';
  MYB.forEach(function(b){
   var x='<div class="card" style="margin-top:14px;border-color:var(--ac)"><b>Ваша запись</b><p style="margin:6px 0">'+dl(dof(b.d))+' в '+b.t+'<br><span class="sub">'+esc(sv(b.s).n)+' · '+esc(mn(b.m))+' · '+money(b.price!=null?b.price:sv(b.s).p)+'</span></p>';
   if(cm&&cm.id==b.id)x+=cmPanel(b);
   else if(cmAsk==b.id)x+='<p class="sub" style="margin:0 0 8px">Отменить запись?</p><button class="btn sm" onclick="cmCancelDo('+b.id+')">Да, отменить</button> <button class="btn sm gh" onclick="cmAskSet(0)">Нет</button>';
   else x+='<button class="btn sm" onclick="cmOpen('+b.id+')">Перенести</button> <button class="btn sm gh" onclick="cmAskSet('+b.id+')">Отменить запись</button><p class="sub" style="font-size:12px;margin:8px 0 0">Перенос и отмена доступны не позже чем за 2 часа до визита.</p>';
   h+=x+'</div>'});
  return h}
 window.cmOpen=function(id){var b=byId(id);cm={id:id,o:Math.max(0,dof(b.d)),m:b.m,t:null,e:''};cmMsg='';cmAsk=0;render()};
 window.cmPick=function(k,v){cm[k]=v;if(k!='t')cm.t=null;cm.e='';render()};
 window.cmClose=function(){cm=null;render()};
 window.cmAskSet=function(id){cmAsk=id;cmMsg='';render()};
 window.cmSave=function(){if(!cm.t){cm.e='Выберите новое время';return render()}cm.e='Сохраняем…';render();
  rpc('acct_move',{p_token:acct.token,p_id:cm.id,p_d:dk(cm.o),p_t:cm.t,p_m:cm.m}).then(function(){cm=null;cmMsg='✅ Запись перенесена'}).catch(function(e){var m=e.message||'';
   cm.e=e.code=='23505'?'Это время только что заняли. Выберите другое.':/too_late/.test(m)?'Перенести можно не позже чем за 2 часа до визита. Позвоните: +7 706 408 8614':/day_off/.test(m)?'У мастера в этот день выходной.':/shop_closed/.test(m)?'В этот день барбершоп закрыт.':/master_unavailable/.test(m)?'Этот мастер сейчас недоступен.':'Не удалось перенести. Попробуйте ещё раз.'}).then(function(){return Promise.all([loadBS(),refreshMy()])})};
 window.cmCancelDo=function(id){rpc('acct_cancel',{p_token:acct.token,p_id:id}).then(function(){cmMsg='Запись отменена'}).catch(function(e){cmMsg=/too_late/.test(e.message||'')?'Отменить можно не позже чем за 2 часа до визита. Позвоните: +7 706 408 8614':'Не удалось отменить. Попробуйте ещё раз.'}).then(function(){cmAsk=0;return Promise.all([loadBS(),refreshMy()])})};
 var _form=form;form=function(src){var h=_form(src),i=h.indexOf('<h2>4. Контакты</h2>');if(i<0)return h;h=h.slice(0,i);
  if(!acct)return h+'<h2>4. Кабинет</h2><div class="card"><p class="sub" style="margin:0 0 8px">Чтобы записаться, войдите в личный кабинет или создайте его (вверху страницы).</p><button class="btn gh" onclick="window.scrollTo(0,0)">Войти или создать кабинет</button></div>'+(err?'<p class="err">'+err+'</p>':'');
  return h+'<h2>4. Ваши данные</h2><div class="card">👤 '+esc(acct.name)+' · '+esc(fmtPh(acct.phone))+'</div>'+(err?'<p class="err">'+err+'</p>':'')+'<button class="btn" onclick="book(\'сайт\')">Записаться</button>'};
 var _client=client;client=function(){return acctTop()+_client()};
 loadAcct();refreshMy();
 window.loadM=function(){return Promise.all([rpc('get_masters',{}),rpc('get_shop_off',{}).catch(function(){return[]}),rpc('get_services',{}).catch(function(){return null})]).then(function(res){var r=res[0];SHOP=res[1]||[];if(r&&r.length)M=r.filter(function(x){return x.on});if(res[2]&&res[2].length){SALL=res[2];S=res[2].filter(function(x){return x.on})}render()}).catch(function(){})};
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
 window.lph='';window.SE=null;var SV=[],seMsg='';
 login=function(){return '<div class="login"><h1>'+(SITE=='owner'?'Craft Владелец':'Craft Админ')+'</h1><p class="sub">'+(SITE=='owner'?'Кабинет владельца':'Кабинет администратора')+'</p><div class="card"><input type="tel" placeholder="Номер телефона" value="'+escS(window.lph)+'" oninput="lph=this.value"><input type="password" inputmode="numeric" placeholder="PIN-код" value="'+escS(pin)+'" oninput="pin=this.value" onkeydown="if(event.key==\'Enter\')go()">'+(err?'<p class="err">'+err+'</p>':'')+'<button class="btn" onclick="go()">Войти</button></div></div>'};
 function setSvc(arr){SV=arr;S=arr.map(function(x){return{id:x.id,n:x.n+(x.on?'':' (скрыта)'),p:x.p,d:x.d,on:x.on}})}
 sv=function(id){var x=S.filter(function(s){return s.id==id})[0];return x||{id:id,n:'Услуга',p:0,d:''}};
 var planInfo=null;
 function applyPlan(p){if(!p||typeof PL=='undefined')return;planInfo=p;plan=PL[p.plan]?p.plan:'s';['a','m','b'].forEach(function(k){if(p.prices&&p.prices[k])PL[k].p=p.prices[k]})}
 window.ab={open:false,s:0,m:0,o:0,t:null,name:'',ph:'',e:''};var abMsg='';
 function abBusy(d,m,t){return isOff(d,m)||B.some(function(b){return b.d==d&&b.m==m&&b.t==t&&b.st!='cancel'})}
 window.abOpen=function(){ab={open:true,s:0,m:0,o:Math.max(0,ad),t:null,name:'',ph:'',e:''};abMsg='';render()};
 window.abClose=function(){ab.open=false;render()};
 window.abPick=function(k,v){ab[k]=v;if(k!='t')ab.t=null;ab.e='';render()};
 function abPanel(){
  if(!ab.open)return (abMsg?'<p class="good" style="margin:14px 0 0">'+abMsg+'</p>':'')+'<div style="margin:14px 0 4px"><button class="btn" onclick="abOpen()">+ Записать клиента вручную</button></div>';
  var d=dk(ab.o);
  return '<div class="card" style="margin-top:14px"><b>Новая запись</b><input placeholder="Имя клиента" maxlength="40" value="'+escS(ab.name)+'" oninput="ab.name=this.value" style="margin-top:8px"><input placeholder="Телефон, 8 701 123 45 67" inputmode="tel" value="'+escS(ab.ph)+'" oninput="ab.ph=this.value">'
  +'<p class="sub" style="margin:8px 0 4px">Услуга</p><div class="chips">'+S.filter(function(x){return x.on!==false}).map(function(x){return '<button class="chip'+(ab.s==x.id?' on':'')+'" onclick="abPick(\'s\','+x.id+')">'+escS(x.n)+'</button>'}).join('')+'</div>'
  +'<p class="sub" style="margin:8px 0 4px">Мастер</p><div class="chips">'+M.filter(function(x){return x.on!==false}).map(function(x){return '<button class="chip'+(ab.m==x.id?' on':'')+'" onclick="abPick(\'m\','+x.id+')">'+escS(x.n)+'</button>'}).join('')+'</div>'
  +'<p class="sub" style="margin:8px 0 4px">День</p><div class="chips">'+[0,1,2,3,4,5,6].map(function(o){return '<button class="chip'+(ab.o==o?' on':'')+'" onclick="abPick(\'o\','+o+')">'+dl(o)+'</button>'}).join('')+'</div>'
  +(ab.m?'<p class="sub" style="margin:8px 0 4px">Время</p><div class="chips">'+T.map(function(t){var x=abBusy(d,ab.m,t),p=past(d,t);return '<button class="chip'+(ab.t==t?' on':'')+(x?' busy':'')+'"'+((x||p)?' disabled':'')+' onclick="abPick(\'t\',\''+t+'\')">'+t+'</button>'}).join('')+'</div><p class="sub" style="font-size:12px;margin:6px 0 0">Зачёркнутое время занято или у мастера выходной.</p>':'<p class="sub" style="margin:8px 0 0">Выберите мастера, чтобы увидеть свободное время</p>')
  +(ab.e?'<p class="err" style="margin-top:8px">'+ab.e+'</p>':'')+'<div style="margin-top:10px"><button class="btn sm" onclick="abSave()">Записать</button> <button class="btn sm gh" onclick="abClose()">Отмена</button></div></div>'}
 window.abSave=function(){
  if(!ab.s||!ab.m||!ab.t){ab.e='Выберите услугу, мастера и время';return render()}
  if(ab.name.trim().length<2){ab.e='Введите имя клиента';return render()}
  if(ab.ph.replace(/\D/g,'').length<10){ab.e='Введите телефон полностью';return render()}
  ab.e='Сохраняем…';render();
  rpc('staff_create',{p_pin:PIN,p_d:dk(ab.o),p_t:ab.t,p_m:ab.m,p_s:ab.s,p_name:ab.name.trim(),p_ph:ab.ph.trim()}).then(function(){ad=ab.o;abMsg='✅ Запись добавлена: '+ab.name.trim()+', '+dl(ab.o)+' в '+ab.t;ab.open=false}).catch(function(e){var m=e.message||'';ab.e=e.code=='23505'?'Это время только что заняли. Выберите другое.':/day_off/.test(m)?'У мастера в этот день выходной.':/shop_closed/.test(m)?'В этот день барбершоп закрыт.':/master_unavailable/.test(m)?'Этот мастер сейчас недоступен.':/service_unavailable/.test(m)?'Эта услуга недоступна.':'Не удалось сохранить. Проверьте интернет.';if(ab.e.indexOf('заняли')>-1)ab.t=null}).then(function(){return refresh(true)})};
 var _bkv=book;book=function(){return abPanel()+_bkv()};
 function fetchAll(){return rpc('staff_bookings',{p_pin:PIN,p_from:dk(-60),p_to:dk(30)}).then(function(r){return r.map(norm)})}
 function refresh(force){
  if(!role||!PIN)return Promise.resolve();
  return Promise.all([fetchAll(),rpc('get_masters',{}),rpc('get_shop_off',{}).catch(function(){return null}),rpc('get_services',{}).catch(function(){return null}),rpc('get_plan',{}).catch(function(){return null})]).then(function(res){var nb=res[0];if(res[1]&&!ME)M=res[1];if(res[2])SHOP=res[2];if(res[3]&&res[3].length&&!SE)setSvc(res[3]);if(res[4]&&SITE=='owner'){var op=plan;applyPlan(res[4]);if(plan!=op&&known)toast(plan=='s'?'Оплаченный срок закончился, действует «Старт»':'✅ Тариф «'+PL[plan].n+'» активен')}
   var old={};B.forEach(function(b){old[b.id]=1});
   var fresh=nb.filter(function(b){return !old[b.id]&&b.src=='сайт'&&b.st=='new'});
   B=nb;
   if(fresh.length&&known){var x=fresh[fresh.length-1];toast('🔔 Новая запись: '+x.name+', '+dl(dof(x.d))+' в '+x.t+', '+mn(x.m))}
   known=true;
   var a=document.activeElement;if(force||!(a&&a.tagName=='INPUT'))render();
  }).catch(function(){})}
 go=function(){
  var ph=String(window.lph||'').trim(),p=pin.trim();
  if(!ph||!p){err='Введите номер и PIN';return render()}
  err='Проверяем…';render();
  rpc('staff_login',{p_phone:ph,p_pin:p}).then(function(r){
   if(r&&r.error)throw new Error(r.error);
   if(r.role=='p')throw new Error('bad');
   if(SITE=='owner'&&r.role!='o')throw new Error('not_owner');
   PIN=r.token;
   return SITE=='owner'?rpc('owner_get_cfg',{p_pin:PIN}).then(function(cfg){C=Object.assign({},DC,cfg||{})}):null;
  }).then(function(){return Promise.all([fetchAll(),rpc('get_masters',{}),rpc('get_shop_off',{}).catch(function(){return null}),rpc('get_services',{}).catch(function(){return null}),rpc('get_plan',{}).catch(function(){return null})])}).then(function(res){
   B=res[0];if(res[1])M=res[1];SHOP=res[2]||[];if(res[3]&&res[3].length)setSvc(res[3]);applyPlan(res[4]);
   known=true;role=SITE=='owner'?'o':'a';tab=SITE=='owner'?'o':'z';pin='';err='';
  }).catch(function(e){PIN='';var m=e.message||'';err=m=='locked'?'Слишком много попыток. Подождите 15 минут.':m=='bad'?'Неверный номер или PIN':m=='not_owner'?'Этот вход только для владельца':e.status?'Ошибка базы: '+m.slice(0,150)+'. Скорее всего, не выполнен нужный SQL-файл.':'Нет связи с базой. Проверьте интернет.'}).then(render)};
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
  window.STFL=false;var STF=[],stfMsg='';
  function fmtPh(p){var d=String(p||'');return d.length==11?'+7 '+d.slice(1,4)+' '+d.slice(4,7)+' '+d.slice(7,9)+' '+d.slice(9):d}
  window.stfLoad=function(){rpc('owner_staff_list',{p_pin:PIN}).then(function(r){STF=(r||[]).map(function(x){x.pin='';x.phone=fmtPh(x.phone);return x});window.STFL=true;render()}).catch(function(){stfMsg='Не удалось загрузить список. Проверьте интернет.';window.STFL=true;render()})};
  window.stfSet=function(i,k,v){STF[i][k]=v};
  window.stfToggle=function(i){STF[i].active=!STF[i].active;stfMsg='';render()};
  window.stfAdd=function(){if(STF.some(function(x){return x.id==0}))return;STF.push({id:0,name:'',phone:'',role:'a',active:true,pin:''});stfMsg='';render()};
  window.stfSave=function(i){var x=STF[i];stfMsg='Сохраняем…';render();
   rpc('owner_staff_save',{p_pin:PIN,p_id:x.id,p_name:x.name,p_phone:x.phone,p_new_pin:x.pin,p_active:x.active}).then(function(){stfMsg='✅ Сохранено';window.STFL=false}).catch(function(e){var m=e.message||'';stfMsg=/phone_taken/.test(m)?'Этот номер уже используется другим сотрудником':/bad_phone/.test(m)?'Введите номер полностью, например 8 701 123 45 67':/bad_pin/.test(m)?'PIN должен состоять из 4–6 цифр (для нового сотрудника он обязателен)':/bad_name/.test(m)?'Введите имя (от 2 букв)':'Не удалось сохранить. Проверьте интернет.'}).then(render)};
  access=function(){
   var h='<h2>Доступ и PIN-коды</h2><p class="sub">Каждый сотрудник входит по своему номеру телефона и PIN. PIN можно сменить в любой момент. После пяти неверных попыток вход блокируется на 15 минут.</p>';
   if(!window.STFL){stfLoad();return h+'<p class="sub">Загружаем…</p>'}
   h+=STF.map(function(x,i){return '<div class="card"><b>'+(x.role=='o'?'Владелец':'Администратор')+'</b><input placeholder="Имя" maxlength="40" value="'+escS(x.name)+'" oninput="stfSet('+i+',\'name\',this.value)" style="margin-top:8px"><input placeholder="Телефон, 8 701 123 45 67" inputmode="tel" value="'+escS(x.phone)+'" oninput="stfSet('+i+',\'phone\',this.value)"><input type="password" inputmode="numeric" placeholder="'+(x.id?'Новый PIN (оставьте пустым, чтобы не менять)':'PIN, 4–6 цифр')+'" value="'+escS(x.pin)+'" oninput="stfSet('+i+',\'pin\',this.value)">'+(x.role=='a'?'<div class="chips" style="margin-bottom:8px"><button class="chip'+(x.active?' on':'')+'" onclick="stfToggle('+i+')">'+(x.active?'Работает':'Доступ отключён')+'</button></div>':'')+'<button class="btn sm" onclick="stfSave('+i+')">Сохранить</button></div>'}).join('');
   if(STF.filter(function(x){return x.role=='a'}).length<5)h+='<button class="btn gh" style="margin-bottom:10px" onclick="stfAdd()">+ Добавить администратора</button>';
   if(stfMsg)h+='<p class="'+(stfMsg.charAt(0)=='✅'?'good':'err')+'">'+stfMsg+'</p>';
   return h+'<p class="sub">Если вы меняете свой номер или PIN, запомните новые: вход будет только по ним.</p>'};
  NEED.v=1;
  var _view=view;view=function(){return tab=='v'?servicesTab():_view()};
  window.seSet=function(i,k,v){SE[i][k]=k=='p'?Math.max(0,Math.round(+v||0)):v};
  window.seToggle=function(i){SE[i].on=!SE[i].on;seMsg='';render()};
  window.seAdd=function(){var used={};SE.forEach(function(x){used[x.id]=1});for(var id=1;id<=12&&used[id];id++);if(id>12)return;SE.push({id:id,n:'Новая услуга',p:0,d:'',on:true});seMsg='';render()};
  window.seSave=function(){
   if(SE.some(function(x){return !String(x.n).trim()})){seMsg='Укажите название каждой услуги';return render()}
   if(!SE.some(function(x){return x.on})){seMsg='Должна быть включена хотя бы одна услуга';return render()}
   SE.forEach(function(x){x.n=String(x.n).trim();x.d=String(x.d||'').trim()});seMsg='Сохраняем…';render();
   rpc('owner_set_services',{p_pin:PIN,p_services:SE}).then(function(){setSvc(JSON.parse(JSON.stringify(SE)));SE=null;seMsg='✅ Сохранено. Клиенты увидят новые услуги и цены.'}).catch(function(){seMsg='Не удалось сохранить. Проверьте интернет.'}).then(render)};
  window.servicesTab=function(){
   if(!SE)SE=JSON.parse(JSON.stringify(SV));
   var h='<h2 style="margin-top:16px">Услуги и цены</h2><p class="sub">Название, цену и время видят клиенты при записи. Новая услуга появляется сразу после сохранения. «Не показывать» скрывает услугу от новых записей, история и прошлые цены сохраняются.</p>';
   h+=SE.map(function(x,i){return '<div class="card"><input placeholder="Название, например: Покраска волос" maxlength="40" value="'+escS(x.n)+'" oninput="seSet('+i+',\'n\',this.value)"><div class="fld"><label>Цена, ₸</label><input type="number" inputmode="numeric" min="0" value="'+x.p+'" oninput="seSet('+i+',\'p\',this.value)"></div><div class="fld"><label>Время</label><input placeholder="например: 60 мин" maxlength="20" value="'+escS(x.d||'')+'" oninput="seSet('+i+',\'d\',this.value)"></div><div class="chips"><button class="chip'+(x.on?' on':'')+'" onclick="seToggle('+i+')">'+(x.on?'Показывается клиентам':'Не показывать')+'</button></div></div>'}).join('');
   if(SE.length<12)h+='<button class="btn gh" style="margin-bottom:10px" onclick="seAdd()">+ Добавить услугу</button>';
   return h+(seMsg?'<p class="'+(seMsg.charAt(0)=='✅'?'good':'err')+'" style="margin:0 0 8px">'+seMsg+'</p>':'')+'<button class="btn" onclick="seSave()">Сохранить</button>'};

  var PAY=null,payMsg='',PAYL=[],payLoaded=false;
  function loadPayList(){return rpc('owner_pay_list',{p_pin:PIN}).then(function(r){PAYL=r.payments||[]}).catch(function(){})}
  var STL={pending:'ожидает оплаты',claimed:'проверяется',confirmed:'оплачено',rejected:'отклонено'};
  function payPanel(){var x=PAY;
   return '<div class="card" style="border-color:var(--ac)"><b>Оплата тарифа «'+PL[x.plan].n+'»</b><div class="chips" style="margin:8px 0">'+[1,3,6].map(function(m){return '<button class="chip'+(x.months==m?' on':'')+'" onclick="payStart(\''+x.plan+'\','+m+')">'+m+' мес.</button>'}).join('')+'</div><p style="margin:6px 0"><b>К оплате: '+money(x.amount)+'</b></p><p class="sub" style="white-space:pre-line;margin:0 0 6px">'+escS(x.info||'')+'</p><p style="margin:6px 0">В комментарии к платежу укажите код: <b>'+x.code+'</b></p>'+(payMsg?'<p class="'+(payMsg.charAt(0)=='✅'?'good':'err')+'">'+payMsg+'</p>':'')+(x.status=='claimed'?'<p class="sub">Оплата проверяется. Тариф включится сам, как только платёж подтвердят.</p>':'<button class="btn" onclick="payClaim()">Я оплатил(а)</button>')+'<button class="btn gh" style="margin-top:8px" onclick="payClose()">Закрыть</button></div>'}
  window.payStart=function(k,m){payMsg='';render();rpc('owner_pay_request',{p_pin:PIN,p_plan:k,p_months:m||1}).then(function(r){PAY=r;PAY.status='pending'}).catch(function(){PAY=null;payMsg='Не удалось. Проверьте интернет.'}).then(function(){loadPayList().then(render)})};
  window.payClaim=function(){payMsg='Отправляем…';render();rpc('owner_pay_claim',{p_pin:PIN,p_id:PAY.id}).then(function(){PAY.status='claimed';payMsg='✅ Мы получили ваше сообщение об оплате'}).catch(function(){payMsg='Не удалось отправить. Попробуйте ещё раз.'}).then(function(){loadPayList().then(render)})};
  window.payClose=function(){PAY=null;payMsg='';render()};
  plans=function(){
   if(!payLoaded){payLoaded=true;loadPayList().then(render)}
   var until=planInfo&&planInfo.until,h='<h2>Тарифы Craft</h2><p class="sub">Сейчас: <b>'+PL[plan].n+'</b>'+(plan!='s'&&until?' · оплачен до '+fmtD(until):'')+'</p>';
   if(PAY)h+=payPanel();else if(payMsg)h+='<p class="err">'+payMsg+'</p>';
   h+=['s','a','m','b'].map(function(k){var p=PL[k];return '<div class="card" style="'+(plan==k?'border-color:var(--ac)':'')+'"><div class="top" style="margin:0"><h2 style="margin:0">'+p.n+(plan==k?'<span class="pill">ваш</span>':'')+'</h2><b style="font:700 24px Cormorant Garamond,serif">'+(p.p?money(p.p)+' <small style="font:14px Jost,sans-serif;color:var(--mut)">/мес</small>':'Бесплатно')+'</b></div><ul>'+FE[k].map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'+(k=='s'?'':'<button class="btn'+(plan==k?' gh':'')+'" onclick="payStart(\''+k+'\',1)">'+(plan==k?'Продлить':'Оплатить')+'</button>')+'</div>'}).join('');
   if(PAYL.length)h+='<h2>Мои платежи</h2><div class="card">'+PAYL.map(function(x){return '<div class="ln"><span>'+x.code+' · '+PL[x.plan].n+' · '+x.months+' мес.</span><span>'+money(x.amount)+' · '+(STL[x.status]||x.status)+'</span></div>'}).join('')+'</div>';
   return h};
  var _ov2=overview;overview=function(){var u=planInfo&&planInfo.until,left=u?Math.ceil((new Date(u+'T12:00')-new Date(dk(0)+'T12:00'))/864e5):99;
   return (plan!='s'&&left<=3&&left>=0?'<div class="card" style="margin-top:14px;border-color:var(--ac)"><b>Тариф «'+PL[plan].n+'» заканчивается '+(left==0?'сегодня':'через '+left+' дн.')+'</b><br><button class="btn sm" style="margin-top:8px" onclick="tab=\'p\';render()">Продлить</button></div>':'')+_ov2()};
 }
}
window.craftDb={site:SITE,rpc:rpc,enablePush:window.enablePush};
render();
})();
