self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(){});
self.addEventListener('push',function(e){
 var d={};try{d=e.data.json()}catch(x){}
 e.waitUntil(self.registration.showNotification(d.title||'Craft',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'admin.html'}}))});
self.addEventListener('notificationclick',function(e){
 e.notification.close();var u=e.notification.data&&e.notification.data.url||'admin.html';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
  for(var i=0;i<l.length;i++){if(l[i].url.indexOf(u)>-1&&'focus' in l[i])return l[i].focus()}
  return self.clients.openWindow(u)}))});
