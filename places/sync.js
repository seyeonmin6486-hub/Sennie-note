/* 센니&쿵야 위시맵 · 💑 부부 실시간 공유
   Firebase Realtime Database(무료 Spark, sennie-money)에 두 폰이 같은 방(room)으로 붙어서
   가고 싶은 곳·다녀온 곳 목록을 1초 안에 맞춘다.

   · 방 열쇠 = SHA-256("senni-places-v1:" + 방 코드) → 64자.
     가계부(senni-kungya-v1:)·여행수첩(senni-trip-v1:)과 다른 열쇠라서 서로 절대 섞이지 않는다.
   · 서버 규칙은 rooms 아래 24자 이상 열쇠만 허용하고 방 목록은 못 읽는다.
   · 인터넷이 없거나 Firebase를 못 불러오면 이 폰 저장(localStorage)만으로 그대로 동작한다.
   · 지운 장소는 deleted 무덤(tombstone)으로 남겨서 두 폰에서 같이 지워진다. */
(function(){
"use strict";

var CFG = {
  apiKey: "AIzaSyCqH1RfUzt1MQdm78oMQl6lgjgMx-qzYw4",
  authDomain: "sennie-money.firebaseapp.com",
  databaseURL: "https://sennie-money-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sennie-money",
  storageBucket: "sennie-money.firebasestorage.app",
  messagingSenderId: "688361231451",
  appId: "1:688361231451:web:9bcaeb2e96215701971b7e"
};
var SALT = "senni-places-v1:";
var LSKEY = "senniePlaces.sync.v1";
var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
/* 위시맵 기본 방 코드 — 두 폰이 따로 초대하지 않아도 같은 방을 본다.
   (상단 전환 바 링크에도 같은 코드가 붙어 있어 새로 코드를 숨길 수는 없는 값이다) */
var DEFAULT_CODE = "smp-w8k3p5v2";
var WHO = { me:{label:"센니", emoji:"👩"}, husband:{label:"쿵야", emoji:"👨"} };
var PAGE = "https://seyeonmin6486-hub.github.io/Sennie-note/places/";

var S = {
  code:"", room:"", uid:"", who:"me", synced:false,
  ts:{}, pushed:{}, del:{}, members:{},
  status:"local"            /* local | connecting | online | offline | error */
};

var db=null, roomRef=null, connRef=null, ready=false, connecting=false, bootBuf=[];
var notifyTimer=null;
/* REST(fetch) 폴백 상태 */
var wsUp=false;
var restBusy=false, restPoll=null, REST_POLL_MS=12000;
var lastRenegotiate=0, lastRestAnnounce=0;

function LS(){ return window.localStorage; }
function esc(s){
  return String(s==null?"":s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function randId(){ return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); }
function pad2(n){ return ("0"+n).slice(-2); }

/* ================= 이 폰에 저장 ================= */
function loadStore(){
  var d=null;
  try{ d=JSON.parse(LS().getItem(LSKEY)||"null"); }catch(e){ d=null; }
  if(!d||typeof d!=="object") return;
  S.code = typeof d.code==="string"?d.code:"";
  S.room = typeof d.room==="string"?d.room:"";
  S.uid  = typeof d.uid ==="string"?d.uid :"";
  S.who  = d.who==="husband"?"husband":"me";
  S.synced = !!d.synced;
  if(d.ts && typeof d.ts==="object") S.ts=d.ts;
  if(d.pushed && typeof d.pushed==="object") S.pushed=d.pushed;
  if(d.del && typeof d.del==="object") S.del=d.del;
}
function saveStore(){
  try{
    LS().setItem(LSKEY, JSON.stringify({
      code:S.code, room:S.room, uid:S.uid, who:S.who, synced:S.synced,
      ts:S.ts, pushed:S.pushed, del:S.del
    }));
  }catch(e){}
}

/* ================= 열쇠·이름 ================= */
function sha256hex(str){
  if(!(window.crypto&&window.crypto.subtle&&window.TextEncoder)) return Promise.reject(new Error("no-crypto"));
  return window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function(buf){
    var b=new Uint8Array(buf), out="";
    for(var i=0;i<b.length;i++) out+=("0"+b[i].toString(16)).slice(-2);
    return out;
  });
}
/* RTDB 키에는 . # $ [ ] / 를 못 쓴다 — ~xx 로 바꿔 넣는다 */
function ek(k){
  return String(k).replace(/[~.#$\[\]\/%]/g, function(c){ return "~"+("0"+c.charCodeAt(0).toString(16)).slice(-2); });
}
/* 이 앱이 공유하는 열쇠 = 장소 한 건(wish_p_…), 시드 표시(wish_seeded), 방문 기록(visit_<장소id>) */
function isSyncKey(k){
  if(typeof k!=="string") return false;
  return k==="wish_seeded" || k.indexOf("wish_p_")===0 || k.indexOf("visit_")===0;
}
function allKeys(){
  var out=[];
  try{ for(var i=0;i<LS().length;i++){ var k=LS().key(i); if(k) out.push(k); } }catch(e){}
  return out;
}
function localGet(k){ try{ return LS().getItem(k); }catch(e){ return null; } }
function localSet(k,v){ try{ LS().setItem(k,v); }catch(e){} }
function localDel(k){ try{ LS().removeItem(k); }catch(e){} }

/* ================= 화면 쪽 연결 ================= */
function app(){ return window.PLACEAPP||{}; }
function who(){ return window.PLACE_WHO || "me"; }
function partner(){
  var ids=Object.keys(S.members||{});
  for(var i=0;i<ids.length;i++){
    if(ids[i]===S.uid) continue;
    var m=S.members[ids[i]]||{};
    return { uid:ids[i], who:m.who==="husband"?"husband":"me", at:Number(m.at)||0 };
  }
  return null;
}
function partnerLive(){
  var p=partner();
  if(!p) return null;
  return (Date.now()-p.at < 10*60*1000) ? p : null;
}
function statusLabel(){
  if(!S.code) return "내 폰만";
  if(S.status==="online"){
    var p=partnerLive();
    return p ? (WHO[p.who].label+" 접속") : "공유 중";
  }
  if(S.status==="connecting") return "연결 중…";
  if(S.status==="offline") return "오프라인";
  return "공유 오류";
}
function statusLong(){
  if(!S.code) return "이 폰에만 저장 중";
  if(S.status==="online") return "🟢 연결됨";
  if(S.status==="connecting") return "🟡 연결 중…";
  if(S.status==="offline") return "🟠 인터넷 끊김";
  return "🔴 연결 실패";
}
function paint(){
  window.PLACE_WHO = S.who;
  var on = !!S.code && S.status==="online";
  var wait = !!S.code && (S.status==="connecting"||S.status==="offline");
  var i, list=document.querySelectorAll(".js-synctext");
  for(i=0;i<list.length;i++) list[i].textContent = statusLabel();
  list=document.querySelectorAll(".js-syncpill");
  for(i=0;i<list.length;i++){ list[i].classList.toggle("on",on); list[i].classList.toggle("wait",wait); }
  list=document.querySelectorAll(".js-whoemo");
  for(i=0;i<list.length;i++) list[i].textContent = WHO[S.who].emoji;
  if(app().syncDrawn) { try{ app().syncDrawn(); }catch(e){} }
}
window.PLACESyncPaint = paint;

/* ================= 연결 ================= */
function loadJS(src){
  var reg=window.__fbSdkPromise=window.__fbSdkPromise||{};
  if(reg[src]) return reg[src];
  return (reg[src]=new Promise(function(res,rej){
    var s=document.createElement("script");
    s.src=src; s.async=true;
    s.onload=function(){ res(); };
    s.onerror=function(){ delete reg[src]; rej(new Error("load "+src)); };
    document.head.appendChild(s);
  }));
}
function ensureSDK(){
  if(window.firebase&&window.firebase.database) return Promise.resolve();
  return loadJS(SDK+"firebase-app-compat.js").then(function(){
    return loadJS(SDK+"firebase-database-compat.js");
  });
}

/* ================= Firebase REST(fetch) 동기화 =================
   iOS 홈 화면 앱(PWA)에서는 WebSocket(wss://)이 늦게 붙거나 아예 막히는 일이 있어서
   REST 로 먼저 받고(pullREST) 먼저 올린다(restPush).
   쓰기는 PATCH /rooms/<방>.json 에 "k/<열쇠>" 평면 키로 — 중첩 객체로 보내면 형제가 지워진다. */
function restRoot(){ return String(CFG.databaseURL).replace(/\/+$/,"")+"/rooms/"+S.room; }

function restGet(path){
  if(!S.room||!window.fetch) return Promise.resolve({ ok:false, net:true });
  return fetch(restRoot()+"/"+path+".json?t="+Date.now(), { cache:"no-store", credentials:"omit" })
    .then(function(r){
      if(!r.ok) return { ok:false, http:r.status };
      return r.json().then(function(v){ return { ok:true, v:v }; },
                           function(){ return { ok:false, http:-1 }; });
    }, function(){ return { ok:false, net:true }; });
}

function restPush(upd, done){
  if(!S.room||!window.fetch){ if(done) done(new Error("no-rest")); return; }
  if(!Object.keys(upd).length){ if(done) done(null); return; }
  var body=null;
  try{ body=JSON.stringify(upd); }catch(e){ if(done) done(e); return; }
  fetch(restRoot()+".json", {
    method:"PATCH", cache:"no-store",
    headers:{ "Content-Type":"application/json" },
    body:body
  }).then(function(r){
    if(!r.ok) throw new Error("rest-patch "+r.status);
    if(done) done(null);
  }, function(e){ if(done) done(e||new Error("rest-patch")); });
}

function linkUp(){
  if(S.status!=="online"){ S.status="online"; paint(); }
  startPoll();
}
function linkDown(){
  if(S.status!=="offline"){ S.status="offline"; paint(); }
}
function linkResult(res){
  var reach=false;
  for(var i=0;i<res.length;i++){ if(res[i].ok||res[i].http){ reach=true; break; } }
  if(reach) linkUp(); else linkDown();
}

function startPoll(){
  if(restPoll||!S.room) return;
  restPoll=setInterval(function(){
    if(!S.code||!S.room){ stopPoll(); return; }
    if(wsUp){ stopPoll(); return; }
    if(document.hidden) return;
    pullREST();
  }, REST_POLL_MS);
}
function stopPoll(){ if(restPoll){ clearInterval(restPoll); restPoll=null; } }

function pullREST(){
  if(!S.room||restBusy) return Promise.resolve(false);
  restBusy=true;
  var nodes=["k","members"];
  return Promise.all(nodes.map(function(n){
    return restGet(n).then(function(r){ r.n=n; return r; });
  })).then(function(res){
    restBusy=false;
    var good=res.filter(function(r){ return r.ok; });
    if(!good.length){ linkResult(res); return false; }
    var wasReady=ready;
    good.forEach(function(r){
      if(r.n==="k") mergeRemote(kMap(r.v));
      else if(r.n==="members"){
        S.members=(r.v&&typeof r.v==="object")?r.v:{};
        paint();
      }
    });
    linkResult(res);
    if(!wasReady){
      ready=true;
      bootBuf.forEach(function(b){ handleEvent(b[0],b[1]); });
      bootBuf=[];
    }
    restAnnounce();
    flush();
    paint();
    return true;
  });
}

function restAnnounce(){
  if(!S.room||wsUp) return;
  var now=Date.now();
  if(now-lastRestAnnounce<60000) return;
  lastRestAnnounce=now;
  var upd={};
  upd["members/"+S.uid]={ who:S.who, at:now };
  restPush(upd);
}

function toast(msg){ try{ if(app().toast) app().toast(msg); }catch(e){} }

function connect(){
  if(!S.code||connecting||roomRef) return;
  connecting=true;
  S.status="connecting"; paint();
  sha256hex(SALT+S.code).then(function(key){
    S.room=key; saveStore();
    pullREST();
    return ensureSDK();
  }).then(function(){
    if(!window.firebase||!window.firebase.database) throw new Error("sdk");
    if(!window.firebase.apps||!window.firebase.apps.length) window.firebase.initializeApp(CFG);
    db=window.firebase.database();
    attach();
  }).catch(function(){
    if(ready) return;
    S.status="error"; paint();
    toast("공유 연결 실패 · 이 폰에만 저장할게");
  }).then(function(){ connecting=false; });
}

/* 연결 상태 — .info/connected 는 붙는 순간에도 false 를 보내므로 4초 유예 */
var connTimer=null;

function connUp(){
  clearTimeout(connTimer); connTimer=null;
  wsUp=true;
  stopPoll();
  if(S.status!=="online"){ S.status="online"; paint(); }
  announce();
  flush();
}
function connDown(){
  wsUp=false;
  clearTimeout(connTimer);
  connTimer=setTimeout(function(){
    connTimer=null;
    if(wsUp) return;
    pullREST();
  },4000);
  startPoll();
}

function kMap(v){
  var remote={}, any=false;
  v=(v&&typeof v==="object")?v:{};
  Object.keys(v).forEach(function(ekey){
    var rec=v[ekey];
    if(!rec||typeof rec!=="object") return;
    var k=unEkey(ekey, rec);
    if(!isSyncKey(k)) return;
    remote[k]=rec; any=true;
  });
  return { remote:remote, any:any };
}
function mergeRemote(map){
  var remote=(map&&map.remote)||{}, any=!!(map&&map.any);
  if(!S.synced && any){ adopt(remote); return; }
  var changed=false;
  Object.keys(remote).forEach(function(k){ if(applyRecord(k,remote[k])) changed=true; });
  S.synced=true; saveStore();
  if(changed) rerender();
}

function attach(){
  if(!db||roomRef) return;
  roomRef=db.ref("rooms/"+S.room);

  function ev(snap){ handleEvent(snap.key, snap.val()); }
  roomRef.child("k").on("child_added", ev);
  roomRef.child("k").on("child_changed", ev);
  roomRef.child("k").on("child_removed", function(snap){ handleEvent(snap.key, null); });

  roomRef.child("members").on("value", function(snap){
    S.members=snap.val()||{};
    paint();
  });

  connRef=db.ref(".info/connected");
  connRef.on("value", function(snap){
    if(snap.val()) connUp(); else connDown();
  });

  roomRef.child("k").once("value").then(function(snap){
    mergeRemote(kMap(snap.val()));
    ready=true;
    bootBuf.forEach(function(b){ handleEvent(b[0],b[1]); });
    bootBuf=[];
    flush();
    paint();
    stopPoll();
  });
}
function unEkey(ekey, rec){
  if(rec && typeof rec.k==="string") return rec.k;
  return String(ekey).replace(/~([0-9a-f]{2})/gi, function(_,h){ return String.fromCharCode(parseInt(h,16)); });
}

function announce(){
  if(!roomRef||!window.firebase) return;
  var ref=roomRef.child("members/"+S.uid);
  ref.onDisconnect().remove();
  ref.set({ who:S.who, at:window.firebase.database.ServerValue.TIMESTAMP });
}

function renegotiate(){
  if(!db) return;
  var now=Date.now();
  if(now-lastRenegotiate<10000) return;
  lastRenegotiate=now;
  try{ db.goOffline(); }catch(e){}
  setTimeout(function(){ try{ db.goOnline(); }catch(e){} },150);
}
function wakeUp(force){
  if(!S.code) return;
  if(!roomRef && !connecting) connect();
  if(db){
    try{ db.goOnline(); }catch(e){}
    if(force && S.status==="offline") renegotiate();
  }
  if(roomRef && wsUp) announce();
  if(!wsUp) pullREST();
}

/* ================= 올리기 ================= */
function notify(){
  if(!S.room) return;
  clearTimeout(notifyTimer);
  notifyTimer=setTimeout(flush, 300);
}
window.PLACENotify=notify;

function stamp(prev){ return Math.max(Date.now(), (Number(prev)||0)+1); }

function flush(){
  if(!S.room||!ready) return;
  var upd={}, sets={}, dels={};
  var live={};

  allKeys().forEach(function(k){
    if(!isSyncKey(k)) return;
    live[k]=1;
    var v=localGet(k);
    if(v===null) return;
    if(S.pushed[k]===v) return;
    var u=stamp(S.ts[k]);
    upd["k/"+ek(k)]={k:k,v:v,u:u};
    sets[k]=u;
    S.ts[k]=u; S.pushed[k]=v;
    delete S.del[k];
  });

  Object.keys(S.pushed).forEach(function(k){
    if(live[k]||S.del[k]) return;
    var u=stamp(S.ts[k]);
    delete S.pushed[k]; delete S.ts[k];
    S.del[k]=u;
  });
  Object.keys(S.del).forEach(function(k){
    if(live[k]){ delete S.del[k]; return; }
    upd["k/"+ek(k)]={k:k,d:1,u:S.del[k]};
    dels[k]=S.del[k];
  });

  if(!Object.keys(upd).length){ saveStore(); return; }
  var done=function(err){
    if(err){
      Object.keys(sets).forEach(function(k){ delete S.pushed[k]; });
      Object.keys(dels).forEach(function(k){ S.del[k]=dels[k]; });
      saveStore();
      return;
    }
    Object.keys(dels).forEach(function(k){ delete S.del[k]; });
    saveStore();
  };
  if(roomRef && wsUp) roomRef.update(upd, done);
  else restPush(upd, done);
  saveStore();
}

/* ================= 내려받기 ================= */
function applyRecord(k, rec){
  if(!isSyncKey(k)||!rec||typeof rec!=="object") return false;
  var u=Number(rec.u)||0, lu=Number(S.ts[k])||0;
  var has=localGet(k)!==null;

  if(rec.d){
    if(has&&lu>u){ S.pushed[k]=""; return false; }
    if(has) localDel(k);
    delete S.pushed[k]; delete S.del[k];
    S.ts[k]=u;
    return has;
  }

  var v=typeof rec.v==="string"?rec.v:JSON.stringify(rec.v);
  if(u>lu){
    if(localGet(k)!==v) localSet(k,v);
    S.ts[k]=u; S.pushed[k]=v; delete S.del[k];
    return true;
  }
  if(u===lu){ S.pushed[k]=v; return false; }
  S.pushed[k]="";
  return false;
}
function handleEvent(k, rec){
  if(!rec){ return; }
  if(!ready){ bootBuf.push([k,rec]); return; }
  if(applyRecord(k, rec)){ saveStore(); rerender(); paint(); }
}
function rerender(){ try{ if(app().render) app().render(); }catch(e){} }

/* 방에 이미 누가 쌓아둔 장소가 있으면, 처음 붙는 폰은 그 방을 그대로 따라간다 */
function adopt(remote){
  window.PLACEApplying=true;
  try{
    allKeys().forEach(function(k){ if(isSyncKey(k)) localDel(k); });
    Object.keys(remote).forEach(function(k){
      var rec=remote[k], u=Number(rec.u)||0;
      if(rec.d){
        localDel(k); delete S.pushed[k]; delete S.del[k]; S.ts[k]=u;
      }else{
        var v=typeof rec.v==="string"?rec.v:JSON.stringify(rec.v);
        localSet(k,v); S.ts[k]=u; S.pushed[k]=v; delete S.del[k];
      }
    });
  }finally{
    window.PLACEApplying=false;
  }
  S.synced=true;
  saveStore();
  rerender();
  try{ if(window.RESEED_AFTER_ADOPT) window.RESEED_AFTER_ADOPT(); }catch(e){}
}

/* ================= 초대 링크 ================= */
function linkURL(w){
  return PAGE+"#join="+encodeURIComponent(S.code)+"&who="+(w||"husband");
}
function joinFromHash(){
  var h=location.hash||"";
  if(h.length<3) return false;
  var obj={};
  h.slice(1).split("&").forEach(function(p){
    var i=p.indexOf("=");
    if(i<0) return;
    try{ obj[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1)); }catch(e){}
  });
  var code=String(obj.join||obj.room||obj.code||"").trim();
  if(!code) return false;
  var same=(S.code===code);
  S.code=code;
  S.room="";
  if(obj.who==="husband"||obj.who==="me") S.who=obj.who;
  saveStore();
  try{ history.replaceState(null,"",location.pathname+location.search); }catch(e){}
  return same?"same":"new";
}

/* ================= 시트 ================= */
var showCode=false, showLink="";
function openSheet(){
  if(!app().sheet) return;
  app().sheet('<div id="syncWrap"></div>', "sync");
  drawSheet();
  wakeUp(true);
}
window.PLACESyncOpen=openSheet;

function agoText(at){
  if(!at) return "";
  var d=new Date(at);
  return pad2(d.getHours())+":"+pad2(d.getMinutes());
}
function countText(){
  var c={n:0,done:0};
  try{ if(app().counts) c=app().counts(); }catch(e){}
  return "장소 "+c.n+"곳 · 다녀옴 "+c.done+"곳";
}
function buildSheet(){
  if(!S.code){
    return '<div class="sheet-head"><h2>💑 쿵야와 같이 쓰기</h2><button class="x" data-act="close" aria-label="닫기">✕</button></div>'+
      '<p class="synctip">한 번 연결하면 두 폰의 위시맵이 1초 안에 같이 맞춰져요. 방 코드는 두 폰에만 저장되고 서버 목록에는 안 남아요.</p>'+
      '<label class="f"><span>방 코드</span><input id="syncCodeInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="센니에게 온 코드"></label>'+
      '<button class="btn" data-sync="connect">연결하기</button>'+
      '<button class="btn ghost" data-sync="newroom">새 공유방 만들기</button>'+
      '<p class="syncnote">초대 링크를 받았다면 링크를 그냥 눌러줘 — 코드 입력 없이 바로 연결돼요.</p>'+
      '</div>';
  }
  var p=partner(), pl=partnerLive();
  var pText = p ? (WHO[p.who].emoji+" "+WHO[p.who].label+" · "+agoText(p.at)+(pl?" 접속":" 나감")) : (S.status==="online"?"아직 안 들어왔어":"—");
  return '<div class="sheet-head"><h2>💑 부부 공유</h2><button class="x" data-act="close" aria-label="닫기">✕</button></div>'+
    '<p class="synctip">가고 싶은 곳·다녀온 곳이 두 폰에서 1초 안에 맞춰져요.</p>'+
    '<div class="synccard">'+
      '<div class="syncrow"><span>연결 상태</span><b class="'+(S.status==="online"?"ok":"")+'">'+statusLong()+'</b></div>'+
      '<div class="syncrow"><span>이 폰</span><b>'+WHO[S.who].emoji+" "+WHO[S.who].label+'</b></div>'+
      '<div class="syncrow"><span>같이 쓰는 폰</span><b>'+esc(pText)+'</b></div>'+
      '<div class="syncrow"><span>함께 쓰는 곳</span><b>'+countText()+'</b></div>'+
    '</div>'+
    '<div class="swho">'+
      '<button type="button" data-sync="who" data-who="me" class="'+(S.who==="me"?"on":"")+'">👩 내가 센니</button>'+
      '<button type="button" data-sync="who" data-who="husband" class="'+(S.who==="husband"?"on":"")+'">👨 내가 쿵야</button>'+
    '</div>'+
    '<button class="btn" type="button" data-sync="share">📤 쿵야에게 공유 링크 보내기</button>'+
    '<button class="btn ghost" type="button" data-sync="copy-hus">🔗 쿵야 링크 복사</button>'+
    '<button class="btn ghost" type="button" data-sync="copy-me">🔗 내 링크 복사</button>'+
    '<button class="btn ghost" type="button" data-sync="code">'+(showCode?"방 코드 숨기기":"방 코드 보기")+'</button>'+
    (showCode?'<div class="synclink">'+esc(S.code)+'</div>':'')+
    (showLink?'<div class="synclink">'+esc(showLink)+'</div>':'')+
    '<button class="btn ghost" type="button" data-sync="off">공유 끊기</button>'+
    '<p class="syncnote">링크를 쿵야에게 카톡으로 보내면, 누르는 순간 그 폰도 같이 쓰게 돼요. 장소는 두 폰 모두 그대로 남아요.</p>'+
    '</div>';
}
function drawSheet(){
  var el=document.getElementById("syncWrap");
  if(!el) return;
  el.outerHTML=buildSheet();
}
function copyText(text, okMsg){
  function fallback(){
    showLink=text; drawSheet();
    toast("링크를 길게 눌러 복사해줘");
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){ toast(okMsg); }, fallback);
  }else{
    fallback();
  }
}
function shareLink(){
  var url=linkURL("husband");
  if(navigator.share){
    navigator.share({title:"센니&쿵야 위시맵", text:"우리 가고 싶은 곳 지도 같이 쓰자 🗺️", url:url})
      .catch(function(){});
  }else{
    copyText(url,"공유 링크 복사했어 🗺️");
  }
}
function newRoom(){
  var abc="abcdefghijkmnpqrstuvwxyz23456789", s="smp-";
  for(var i=0;i<8;i++) s+=abc.charAt(Math.floor(Math.random()*abc.length));
  S.code=s; S.room=""; saveStore();
  drawSheet();
  connect();
  toast("공유방을 만들었어 · 쿵야에게 링크를 보내줘");
}
function disconnect(){
  S.code=""; S.room=""; S.synced=false; S.ts={}; S.pushed={}; S.del={};
  saveStore();
  if(roomRef){
    try{
      roomRef.child("k").off(); roomRef.child("members").off();
      roomRef.child("members/"+S.uid).remove();
    }catch(e){}
  }
  if(connRef){ try{ connRef.off(); }catch(e){} connRef=null; }
  roomRef=null; ready=false; bootBuf=[];
  wsUp=false; restBusy=false; clearTimeout(connTimer); connTimer=null; stopPoll();
  S.members={}; S.status="local";
  paint();
  if(app().sheetClose) app().sheetClose();
  toast("공유 끊었어 · 장소는 이 폰에 그대로 있어");
}

document.addEventListener("click", function(e){
  var t=e.target.closest?e.target.closest("[data-sync]"):null;
  if(!t) return;
  var a=t.getAttribute("data-sync");
  if(a==="connect"){
    var inp=document.getElementById("syncCodeInput");
    var code=inp?String(inp.value||"").trim():"";
    if(code.length<6){ if(inp) inp.focus(); toast("코드를 조금 더 길게 넣어줘"); return; }
    S.code=code; S.room=""; saveStore();
    if(app().sheetClose) app().sheetClose();
    toast("부부 공유 연결 중… 🗺️");
    connect(); paint();
  }else if(a==="newroom"){
    newRoom();
  }else if(a==="who"){
    S.who=t.getAttribute("data-who")==="husband"?"husband":"me";
    saveStore(); announce(); drawSheet(); paint(); rerender();
  }else if(a==="copy-hus"){
    copyText(linkURL("husband"),"쿵야 링크 복사했어 🗺️");
  }else if(a==="copy-me"){
    copyText(linkURL("me"),"내 링크 복사했어 🗺️");
  }else if(a==="share"){
    shareLink();
  }else if(a==="code"){
    showCode=!showCode; drawSheet();
  }else if(a==="off"){
    disconnect();
  }
});

/* ================= 시작 ================= */
function init(){
  loadStore();
  if(!S.uid){ S.uid=randId(); saveStore(); }
  var joined=joinFromHash();
  if(!S.code) S.code=DEFAULT_CODE;      /* 위시맵은 부부 기본 방으로 바로 붙는다 */
  if(!S.code){ S.room=""; S.synced=false; }
  paint();
  if(S.code) connect();
  if(joined==="new") setTimeout(function(){ toast("부부 공유 연결 중… 🗺️"); }, 600);

  document.addEventListener("visibilitychange", function(){
    if(!document.hidden) wakeUp(true);
  });
  window.addEventListener("pageshow", function(){ wakeUp(true); });
  window.addEventListener("online", function(){ wakeUp(true); });
}

if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
else init();

/* 테스트·확인용 (읽기 전용) */
window.PLACESYNC={
  info:function(){
    return {code:S.code, room:S.room, who:S.who, status:S.status, synced:S.synced,
      members:S.members, uid:S.uid, keys:Object.keys(S.ts).length, wsUp:wsUp, ready:ready};
  },
  flush:function(){ flush(); },
  pull:function(){ return pullREST(); },
  setWho:function(w){ S.who=w==="husband"?"husband":"me"; saveStore(); paint(); rerender(); }
};
})();
