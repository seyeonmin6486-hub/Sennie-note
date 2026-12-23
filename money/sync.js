/* 센니&쿵야 기획재정부 · 💑 부부 실시간 공유
   Firebase Realtime Database(무료 Spark)에 두 폰이 같은 방(room)으로 붙어서
   지출·고정지출·카드·예산을 1초 안에 맞춘다.

   · 부부 코드(passcode)는 index.html에도 이 파일에도 없다. 이 폰의 localStorage에만 있다.
   · roomKey = SHA-256("senni-kungya-v1:" + 부부 코드) → 64자. 서버 규칙은 24자 이상만 허용하고
     방 목록(루트)은 아예 읽을 수 없다.
   · 인터넷이 없거나 Firebase를 못 불러오면 이 폰 저장(localStorage)만으로 그대로 동작한다.
   · 지운 항목은 deleted:true 무덤(tombstone)으로 남겨서 두 폰에서 같이 지워진다. */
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
var SALT = "senni-kungya-v1:";
var LS = "sennieMoney.sync.v2";
var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
var PHOTO_MAX = 1500 * 1024;   /* 사진 1장이 1.5MB(base64)를 넘으면 방에 안 올리고 이 폰에만 둔다 */
var WHO = { me:{label:"센니", emoji:"👩"}, husband:{label:"쿵야", emoji:"👨"} };

var S = {
  code: "", room: "", uid: "", who: "me",
  ts: {exp:{}, fixed:{}, card:{}, meta:0},
  pushed: {exp:{}, fixed:{}, card:{}, meta:""},
  dead: {exp:{}, fixed:{}, card:{}},
  photoTs: {}, photoPushed: {}, photoDirty: {},
  members: {},
  status: "local"   /* local | connecting | online | offline | error */
};

var db = null, roomRef = null, attached = false, ready = false, applying = false, connecting = false;
var emptyRoom = true, firstFlush = true;
/* REST(fetch) 폴백 상태 */
var wsUp = false;            /* Firebase WebSocket(.info/connected)이 붙어 있는가 */
var booted = false;          /* 방 데이터를 한 번이라도 받았는가 — 못 받았으면 절대 올리지 않는다 */
var restBusy = false, restPoll = null, REST_POLL_MS = 12000;
var lastRenegotiate = 0, lastRestAnnounce = 0;

function $(s){ return document.querySelector(s); }
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function randId(){
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/* ================= 이 폰에 저장 ================= */
function loadStore(){
  var d = null;
  try{ d = JSON.parse(localStorage.getItem(LS) || "null"); }catch(e){ d = null; }
  if(!d || typeof d !== "object") return;
  S.code = typeof d.code === "string" ? d.code : "";
  S.room = typeof d.room === "string" ? d.room : "";
  S.uid  = typeof d.uid  === "string" ? d.uid  : "";
  S.who  = d.who === "husband" ? "husband" : "me";
  ["exp","fixed","card"].forEach(function(k){
    if(d.ts && d.ts[k] && typeof d.ts[k] === "object") S.ts[k] = d.ts[k];
    if(d.pushed && d.pushed[k] && typeof d.pushed[k] === "object") S.pushed[k] = d.pushed[k];
    if(d.dead && d.dead[k] && typeof d.dead[k] === "object") S.dead[k] = d.dead[k];
  });
  if(d.ts && typeof d.ts.meta === "number") S.ts.meta = d.ts.meta;
  if(d.pushed && typeof d.pushed.meta === "string") S.pushed.meta = d.pushed.meta;
  /* 2026-12-23 달별 예산(monthBudgets)이 생기기 전 형식의 meta 기록은 버리고,
     다음 pull에서 서버 meta를 통째로(달별 예산까지) 다시 받게 한다 */
  if(S.pushed.meta && S.pushed.meta.indexOf('"monthBudgets"') < 0){
    S.ts.meta = 0;
    S.pushed.meta = "";
  }
  if(d.photoTs && typeof d.photoTs === "object") S.photoTs = d.photoTs;
  if(d.photoPushed && typeof d.photoPushed === "object") S.photoPushed = d.photoPushed;
  if(d.photoDirty && typeof d.photoDirty === "object") S.photoDirty = d.photoDirty;
}
function saveStore(){
  try{
    localStorage.setItem(LS, JSON.stringify({
      code: S.code, room: S.room, uid: S.uid, who: S.who,
      ts: S.ts, pushed: S.pushed, dead: S.dead,
      photoTs: S.photoTs, photoPushed: S.photoPushed, photoDirty: S.photoDirty
    }));
  }catch(e){}
}

/* ================= 부부 코드 → 방 열쇠 ================= */
function sha256hex(str){
  if(!(window.crypto && window.crypto.subtle && window.TextEncoder)){
    return Promise.reject(new Error("no-crypto"));
  }
  return window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function(buf){
    var b = new Uint8Array(buf), out = "";
    for(var i = 0; i < b.length; i++) out += ("0" + b[i].toString(16)).slice(-2);
    return out;
  });
}
function joinURL(who){
  var base = location.origin + location.pathname;
  return base + "#join=" + encodeURIComponent(S.code) + "&who=" + (who || "husband");
}

/* ================= 상태 표시 ================= */
function renderPill(){
  window.SM_WHO = S.who;
  var pill = $("#syncPill"), txt = $("#syncPillText"), banner = $("#coupleBanner");
  if(pill && txt){
    var on = !!S.code && S.status === "online";
    var wait = !!S.code && (S.status === "connecting" || S.status === "offline");
    pill.classList.toggle("on", on);
    pill.classList.toggle("wait", wait);
    txt.textContent = !S.code ? "내 폰만"
      : (S.status === "online" ? "부부 공유 중"
      : (S.status === "connecting" ? "연결 중…"
      : (S.status === "offline" ? "오프라인" : "공유 오류")));
  }
  if(banner) banner.hidden = !!S.code;
}

/* ================= 연결 ================= */
/* Firebase SDK는 index.html 쪽(프로필 사진 SH)도 같이 불러온다.
   같은 URL의 <script>를 두 번 넣으면 SDK가 처음부터 다시 초기화돼서 이미 잡아둔 연결이
   끊긴 채로 굳는다(.info/connected 가 영영 안 돌아온다).
   그래서 URL마다 약속 하나를 window.__fbSdkPromise 에 두고 같이 쓴다. */
function loadJS(src){
  var reg = window.__fbSdkPromise = window.__fbSdkPromise || {};
  if(reg[src]) return reg[src];
  return (reg[src] = new Promise(function(res, rej){
    var s = document.createElement("script");
    s.src = src; s.async = true;
    s.onload = function(){ res(); };
    s.onerror = function(){ delete reg[src]; rej(new Error("load " + src)); };
    document.head.appendChild(s);
  }));
}
function ensureSDK(){
  if(window.firebase && window.firebase.database) return Promise.resolve();
  return loadJS(SDK + "firebase-app-compat.js").then(function(){
    return loadJS(SDK + "firebase-database-compat.js");
  });
}

/* ================= Firebase REST(fetch) 동기화 =================
   iOS 홈 화면 앱(PWA)에서는 WebSocket(wss://)이 늦게 붙거나 아예 막히는 일이 있는데,
   같은 방의 일반 HTTPS 읽기·쓰기는 그대로 된다. 그래서 SDK·WebSocket을 기다리지 않고
   REST 로 먼저 받고(pullREST) 먼저 올린다(restPush).

   읽기  : GET   /rooms/<방>/<노드>.json?t=<ms>   (cache:no-store)
   쓰기  : PATCH /rooms/<방>.json  ← roomRef.update()와 같은 "tx/<id>" 평면 키를 그대로 넣는다.
           Firebase RTDB REST 는 슬래시가 든 키를 멀티-path 업데이트로 처리한다.
           (실제 확인: {"tx/a1":{…}} PATCH 후 형제 a2 가 그대로 남았다 = 다른 내역 안 지워짐)
           ※ {tx:{<id>:…}} 처럼 중첩 객체로 보내면 /tx 노드가 통째로 교체돼 형제가 지워진다 — 절대 금지. */
function restRoot(){ return String(CFG.databaseURL).replace(/\/+$/, "") + "/rooms/" + S.room; }

function restGet(path){
  if(!S.room || !window.fetch) return Promise.resolve({ ok:false, net:true });
  return fetch(restRoot() + "/" + path + ".json?t=" + Date.now(), { cache:"no-store", credentials:"omit" })
    .then(function(r){
      if(!r.ok) return { ok:false, http:r.status };            /* 서버는 응답함(규칙 등 거부) */
      return r.json().then(function(v){ return { ok:true, v:v }; },
                           function(){ return { ok:false, http:-1 }; });
    }, function(){ return { ok:false, net:true }; });          /* 네트워크 자체가 죽음 */
}

function restPush(upd, done){
  if(!S.room || !window.fetch){ if(done) done(new Error("no-rest")); return; }
  if(!Object.keys(upd).length){ if(done) done(null); return; }
  var body = null;
  try{ body = JSON.stringify(upd); }catch(e){ if(done) done(e); return; }
  fetch(restRoot() + ".json", {
    method: "PATCH", cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: body
  }).then(function(r){
    if(!r.ok) throw new Error("rest-patch " + r.status);
    if(done) done(null);
  }, function(e){ if(done) done(e || new Error("rest-patch")); });
}

/* 받은 뒤 화면 상태 */
function linkUp(){
  if(S.status !== "online"){ S.status = "online"; renderPill(); drawSheet(); }
  startPoll();
}
function linkDown(){
  if(S.status !== "offline"){ S.status = "offline"; renderPill(); drawSheet(); }
}
/* 서버가 응답이라도 했으면(http 오류 포함) 인터넷은 살아 있는 것 → online */
function linkResult(res){
  var reach = false;
  for(var i = 0; i < res.length; i++){ if(res[i].ok || res[i].http) { reach = true; break; } }
  if(reach) linkUp(); else linkDown();
}

/* WebSocket이 안 붙어 있는 동안 12초마다 가볍게 최신 상태를 확인한다(화면이 보일 때만) */
function startPoll(){
  if(restPoll || !S.room) return;
  restPoll = setInterval(function(){
    if(!S.code || !S.room){ stopPoll(); return; }
    if(wsUp){ stopPoll(); return; }              /* WebSocket 이 붙으면 폴링은 멈춘다 */
    if(document.hidden) return;
    pullREST();
  }, REST_POLL_MS);
}
function stopPoll(){ if(restPoll){ clearInterval(restPoll); restPoll = null; } }

/* 방 데이터를 REST 로 즉시 내려받아 화면·이 폰 저장에 반영한다.
   성공하면 WebSocket 이 아직 안 붙었어도 S.status="online" 으로 둔다(실제로 인터넷·서버가 살아 있으므로). */
function pullREST(){
  if(!S.room || restBusy) return Promise.resolve(false);
  restBusy = true;
  var nodes = ["tx", "fixed", "cards", "meta", "members"];
  return Promise.all(nodes.map(function(n){
    return restGet(n).then(function(r){ r.n = n; return r; });
  })).then(function(res){
    restBusy = false;
    var good = res.filter(function(r){ return r.ok; });
    if(!good.length){ linkResult(res); return false; }
    var wasBooted = booted;
    good.forEach(function(r){
      if(r.n === "tx") applyList("exp", r.v);
      else if(r.n === "fixed") applyList("fixed", r.v);
      else if(r.n === "cards") applyList("card", r.v);
      else if(r.n === "meta") applyMeta(r.v);
      else if(r.n === "members"){
        S.members = (r.v && typeof r.v === "object") ? r.v : {};
        renderPill(); drawSheet();
      }
    });
    good.forEach(function(r){
      if(r.v && typeof r.v === "object" && Object.keys(r.v).length) emptyRoom = false;
    });
    booted = true;
    linkResult(res);
    if(!wasBooted) pullPhotos();      /* 사진은 한 번만(폴링에서는 안 받는다 — 용량 큼) */
    restAnnounce();
    flush();                          /* 받은 값보다 이 폰 기록이 최신이면 이때 올린다 */
    return true;
  });
}

/* 사진 노드는 한 번만 REST 로 받아 둔다(이후에는 WebSocket 이 붙으면 그쪽으로) */
function pullPhotos(){
  if(!S.room) return;
  restGet("photos").then(function(r){
    if(!r.ok) return;
    photoSeen = true;
    applyPhotos(r.v);
    photoFlush();
  });
}

/* WebSocket 이 없을 때 "이 폰 접속 중"을 REST 로 남긴다(1분에 한 번) */
function restAnnounce(){
  if(!S.room || wsUp) return;
  var now = Date.now();
  if(now - lastRestAnnounce < 60000) return;
  lastRestAnnounce = now;
  var upd = {};
  upd["members/" + S.uid] = { who: S.who, at: now };
  restPush(upd);
}

function connect(){
  if(!S.code || connecting) return;
  connecting = true;
  S.status = "connecting";
  renderPill();
  sha256hex(SALT + S.code).then(function(key){
    S.room = key;
    saveStore();
    pullREST();            /* SDK·WebSocket 을 기다리지 않고 바로 REST 로 최신 내역 */
    return ensureSDK();
  }).then(function(){
    if(!window.firebase || !window.firebase.database) throw new Error("sdk");
    if(!window.firebase.apps || !window.firebase.apps.length) window.firebase.initializeApp(CFG);
    db = window.firebase.database();
    attach();
  }).catch(function(e){
    if(booted) return;     /* REST 로는 받고 올리고 있으니 SDK 실패는 치명적이지 않다 */
    S.status = "error";
    renderPill();
    try{ window.SM.toast(localStorage.getItem(LS) ? "공유 연결 실패 · 이 폰에만 저장할게요" : "공유 연결 실패"); }catch(_){}
  }).then(function(){ connecting = false; });
}

/* ================= 연결 상태 (🟠 오프라인 표시 유예) =================
   Firebase의 .info/connected 는 처음 붙는 순간이나 잠깐 재협상할 때도 false 를 보낸다.
   false 가 왔다고 바로 "offline"으로 바꾸면 인터넷은 멀쩡한데도 🟠 인터넷 끊김으로 굳어 보인다.
   게다가 false 때마다 goOffline→goOnline 을 때리면, 막 연결을 맺으려던 WebSocket 을 스스로
   끊어버려(iOS 홈 화면 앱에서 특히) 영영 offline 으로 굳는다 — 그 자폭을 없앴다.
   이제 false 는 4초 뒤 REST 로 실제 인터넷·서버를 확인해서 판단한다. */
var connTimer = null;

function connUp(){
  clearTimeout(connTimer); connTimer = null;
  wsUp = true;
  booted = true;
  stopPoll();                          /* WebSocket 이 붙었으니 REST 폴링은 멈춘다 */
  if(S.status !== "online"){
    S.status = "online";
    renderPill();
    drawSheet();
  }
  announce();
  if(ready) flush();                   /* 끊긴 동안 못 올린 기록을 다시 올린다 */
}
function connDown(){
  wsUp = false;
  clearTimeout(connTimer);
  connTimer = setTimeout(function(){
    connTimer = null;
    if(wsUp) return;
    pullREST();                        /* 정말 인터넷이 죽었는지는 REST 로 확인해서 판단(성공하면 online 유지) */
  }, 4000);
  startPoll();                         /* WebSocket 이 없는 동안은 12초마다 REST 로 맞춘다 */
}

function attach(){
  if(attached || !db) return;
  attached = true;
  roomRef = db.ref("rooms/" + S.room);
  var need = 4;
  ready = false;
  emptyRoom = true;
  firstFlush = true;
  function saw(v){ if(v && typeof v === "object" && Object.keys(v).length) emptyRoom = false; }
  function one(){
    if(ready) return;
    need--;
    if(need <= 0){ ready = true; booted = true; flush(); }
  }
  roomRef.child("tx").on("value", function(sn){ saw(sn.val()); applyList("exp", sn.val()); one(); });
  roomRef.child("fixed").on("value", function(sn){ saw(sn.val()); applyList("fixed", sn.val()); one(); });
  roomRef.child("cards").on("value", function(sn){ saw(sn.val()); applyList("card", sn.val()); one(); });
  roomRef.child("meta").on("value", function(sn){ saw(sn.val()); applyMeta(sn.val()); one(); });
  roomRef.child("photos").on("value", function(sn){
    photoSeen = true;
    applyPhotos(sn.val());
    photoFlush();
  });
  roomRef.child("members").on("value", function(sn){
    S.members = sn.val() || {};
    renderPill();
    drawSheet();
  });
  db.ref(".info/connected").on("value", function(sn){
    if(sn.val()) connUp(); else connDown();
  });
}

function announce(){
  if(!roomRef || !window.firebase) return;
  var ref = roomRef.child("members/" + S.uid);
  ref.onDisconnect().remove();
  ref.set({ who: S.who, at: window.firebase.database.ServerValue.TIMESTAMP });
}

/* 다른 앱에 갔다 돌아왔을 때 스스로 다시 붙는다 (홈 화면 앱에서 오프라인으로 굳는 문제)
   force=true 는 "정말 오프라인일 때 + 10초 쿨다운"일 때만 껐다 켜서 새로 협상시킨다.
   (연결 중일 때 마구 껐다 켜면 스스로 연결을 끊어버린다 — 그게 오프라인으로 굳던 원인이었다.) */
function renegotiate(){
  if(!db) return;
  var now = Date.now();
  if(now - lastRenegotiate < 10000) return;     /* 10초에 한 번만 */
  lastRenegotiate = now;
  try{ db.goOffline(); }catch(e){}
  setTimeout(function(){ try{ db.goOnline(); }catch(e){} }, 150);
}
function wakeUp(force){
  if(!S.code) return;
  if(!attached && !connecting) connect();
  if(db){
    try{ db.goOnline(); }catch(e){}
    if(force && S.status === "offline") renegotiate();
  }
  if(roomRef && wsUp) announce();
  if(!wsUp) pullREST();            /* 돌아올 때 바로 최신으로 맞춘다 */
}

/* ================= 올리기 ================= */
function scheduleFlush(){
  if(applying) return;
  clearTimeout(scheduleFlush.t);
  scheduleFlush.t = setTimeout(flush, 350);
}
function flush(){
  if(!S.room) return;
  /* 방 데이터를 아직 한 번도 못 받았으면(빈 폰·새로 설치) 올리지 않는다 —
     상대 폰의 기록·카드·예산을 기본값으로 덮어쓰는 사고를 막기 위해서. 받은 뒤 flush 가 다시 불린다. */
  if(!booted) return;
  photoFlush();
  var st = window.SM.state();
  var upd = {}, now = Date.now();
  var touched = { exp:[], fixed:[], card:[], meta:false };
  function stamp(prev){ return Math.max(now, (Number(prev) || 0) + 1); }

  function pushList(kind, arr, path){
    var live = {};
    (arr || []).forEach(function(o){
      if(!o || typeof o.id !== "string") return;
      live[o.id] = 1;
      var p = {}, k;
      for(k in o) p[k] = o[k];
      delete p.u;
      if(kind === "exp" && !p.bw) p.bw = S.who;
      var str = JSON.stringify(p);
      if(S.pushed[kind][o.id] === str) return;
      var u = stamp(S.ts[kind][o.id]);
      p.id = o.id;
      p.u = u;
      upd[path + "/" + o.id] = p;
      S.pushed[kind][o.id] = str;
      S.ts[kind][o.id] = u;
      delete S.dead[kind][o.id];
      touched[kind].push(o.id);
    });
    Object.keys(S.pushed[kind]).forEach(function(id){
      if(live[id] || S.dead[kind][id]) return;
      var u = stamp(S.ts[kind][id]);
      upd[path + "/" + id] = { id:id, deleted:true, u:u };
      S.dead[kind][id] = u;
      delete S.pushed[kind][id];
      delete S.ts[kind][id];
      touched[kind].push(id);
    });
  }

  /* 방이 비어 있는데 이 폰에도 기록이 하나도 없으면(막 연결한 빈 폰),
     기본 카드·예산으로 방을 채우지 않는다. 먼저 기록이 있는 폰이 올린다. */
  var skipCardsMeta = firstFlush && emptyRoom && (st.expenses || []).length === 0;
  firstFlush = false;

  pushList("exp", st.expenses, "tx");
  pushList("fixed", st.fixed, "fixed");
  if(!skipCardsMeta) pushList("card", st.methods, "cards");

  var mb = normMonthBudgets(st.monthBudgets);
  var m = { budget: st.budget, goal: (st.dining && st.dining.goal) || 8, monthBudgets: mb };
  var mstr = JSON.stringify(m);
  if(!skipCardsMeta && S.pushed.meta !== mstr){
    var u2 = stamp(S.ts.meta);
    upd["meta"] = { budget:m.budget, goal:m.goal, monthBudgets:mb, u:u2 };
    S.pushed.meta = mstr;
    S.ts.meta = u2;
    touched.meta = true;
  }

  if(!Object.keys(upd).length){ saveStore(); return; }
  var onDone = function(err){
    if(!err) return;
    /* 실패하면 다음 저장 때 다시 올릴 수 있게 되돌린다 */
    S.pushed.meta = "";
    touched.meta = false;
    ["exp","fixed","card"].forEach(function(k){
      touched[k].forEach(function(id){ delete S.pushed[k][id]; });
    });
    saveStore();
  };
  /* WebSocket 이 붙어 있으면 SDK 로, 아니면 REST(fetch)로 바로 올린다.
     둘 다 roomRef.update() 와 같은 "tx/<id>" 평면 키를 쓰므로 서버에 들어가는 모양은 같다. */
  if(roomRef && wsUp) roomRef.update(upd, onDone);
  else restPush(upd, onDone);
  saveStore();
}

/* ================= 내려받기 ================= */
function arrOf(kind){
  var st = window.SM.state();
  return kind === "exp" ? st.expenses : (kind === "fixed" ? st.fixed : st.methods);
}
function applyList(kind, val){
  if(!val || typeof val !== "object") return;
  var arr = arrOf(kind);
  if(!Array.isArray(arr)) return;
  var changed = false;

  Object.keys(val).forEach(function(id){
    var c = val[id];
    if(!c || typeof c !== "object") return;
    var cu = Number(c.u) || 0;
    var lu = Number(S.ts[kind][id]) || 0;
    var idx = -1;
    for(var i = 0; i < arr.length; i++){ if(arr[i] && arr[i].id === id){ idx = i; break; } }

    if(c.deleted){
      if(idx >= 0){
        if(lu > cu) return;                 /* 이 폰 기록이 더 최신이면 flush가 되살린다 */
        arr.splice(idx, 1);
        delete S.ts[kind][id];
        delete S.pushed[kind][id];
        S.dead[kind][id] = cu;
        changed = true;
      }else{
        S.dead[kind][id] = cu;
        delete S.ts[kind][id];
        delete S.pushed[kind][id];
      }
      return;
    }

    var p = {}, k;
    for(k in c) if(k !== "u") p[k] = c[k];
    if(kind === "card" && !(typeof p.id === "string" && typeof p.name === "string")) return;
    if(kind === "exp" && !(typeof p.id === "string" && typeof p.amount === "number")) return;
    if(kind === "fixed" && !(typeof p.id === "string" && typeof p.name === "string")) return;
    var str = JSON.stringify(p);

    if(idx < 0){
      arr.push(p);
      S.ts[kind][id] = cu; S.pushed[kind][id] = str; delete S.dead[kind][id];
      changed = true;
    }else if(cu > lu){
      arr[idx] = p;
      S.ts[kind][id] = cu; S.pushed[kind][id] = str; delete S.dead[kind][id];
      changed = true;
    }else if(cu === lu){
      S.pushed[kind][id] = str; delete S.dead[kind][id];
    }
  });

  if(!changed) return;
  if(kind === "card"){
    var st = window.SM.state();
    var vis = (st.methods || []).filter(function(m){ return m && !m.hidden; });
    if(vis.length && !vis.some(function(m){ return m.id === st.lastPay; })) st.lastPay = vis[0].id;
  }
  applying = true;
  try{ window.SM.save(); }catch(e){}
  applying = false;
  window.SM.render();
  saveStore();
}

/* 달별 예산 { "2026-12": 2000000 } — meta 하나로 같이 동기화한다 */
function normMonthBudgets(mb){
  var out = {};
  if(mb && typeof mb === "object" && !Array.isArray(mb)){
    Object.keys(mb).forEach(function(k){
      var v = mb[k];
      if(/^\d{4}-\d{2}$/.test(k) && typeof v === "number" && v > 0 && v <= 100000000) out[k] = Math.round(v);
    });
  }
  return out;
}
function metaSig(budget, goal, mb){
  return JSON.stringify({ budget: budget, goal: goal, monthBudgets: normMonthBudgets(mb) });
}
function applyMeta(v){
  if(!v || typeof v !== "object") return;
  var cu = Number(v.u) || 0;
  if(cu <= (Number(S.ts.meta) || 0)) return;
  var st = window.SM.state();
  if(typeof v.budget === "number" && v.budget > 0) st.budget = v.budget;
  if(typeof v.goal === "number" && v.goal >= 1){
    if(!st.dining || typeof st.dining !== "object") st.dining = { goal:8, days:[], notes:{} };
    st.dining.goal = Math.min(31, Math.round(v.goal));
  }
  /* 달별 예산: 서버 meta에 있으면 그대로 반영. 없는 구버전 meta면 이 폰 값을 유지하고 flush가 다시 올리게 둔다 */
  var hasMB = !!(v.monthBudgets && typeof v.monthBudgets === "object" && !Array.isArray(v.monthBudgets));
  var remoteMB = normMonthBudgets(v.monthBudgets);
  if(hasMB) st.monthBudgets = remoteMB;
  var goalNow = (st.dining && st.dining.goal) || 8;
  S.ts.meta = cu;
  S.pushed.meta = metaSig(st.budget, goalNow, hasMB ? remoteMB : {});
  applying = true;
  try{ window.SM.save(); }catch(e){}
  applying = false;
  window.SM.render();
  saveStore();
  if(!hasMB && Object.keys(normMonthBudgets(st.monthBudgets)).length) flush();   /* 이 폰의 달별 예산을 서버로 올린다 */
}

/* ================= 사진 공유 (rooms/<방>/photos) =================
   슬롯 하나 = { d: 사진 dataURL, u: 올린 시각 } / 지운 슬롯 = { deleted:true, u }
   지출·고정지출·카드·예산(tx·fixed·cards·meta)과 다른 노드라서 서로 섞이지 않는다.
   화면 쪽(사진 슬롯 스크립트)이 window.PHOTO_SYNC.attach({get,set,toast})로 붙는다. */
var photoOpts = null, photoSeen = false, photoLast = null, photoTimer = null;

/* RTDB 키에는 . # $ [ ] / 를 못 쓴다 — 슬롯 이름을 ~xx 로 바꿔 넣는다 */
function pk(k){
  return String(k).replace(/[~.#$\[\]\/%]/g, function(c){ return "~" + ("0" + c.charCodeAt(0).toString(16)).slice(-2); });
}
function unPk(k){
  return String(k).replace(/~([0-9a-f]{2})/gi, function(_, h){ return String.fromCharCode(parseInt(h, 16)); });
}
/* 올린 사진을 알아보는 짧은 지문 — 사진 원본을 또 저장하지 않으려고 */
function sig(u){
  if(typeof u !== "string" || !u) return "";
  return u.length + "|" + u.slice(-40);
}
/* 슬롯별 시각 — 같은 순간에 두 번 써도 서로 다른 값이 되게 */
function pstamp(prev){ return Math.max(Date.now(), (Number(prev) || 0) + 1); }
function photoToast(msg){
  try{ if(photoOpts && photoOpts.toast) photoOpts.toast(msg); else window.SM.toast(msg); }catch(e){}
}
function applyPhotos(val){
  photoLast = val;
  if(!photoOpts) return;
  var store = (photoOpts.get && photoOpts.get()) || {};
  var v = (val && typeof val === "object") ? val : {};
  Object.keys(v).forEach(function(raw){
    var k = unPk(raw);
    var c = v[raw];
    if(!c || typeof c !== "object") return;
    var cu = Number(c.u) || 0, lu = Number(S.photoTs[k]) || 0;
    if(cu < lu) return;                    /* 이 폰이 더 최신 → 이 폰 사진을 올린다 */
    if(S.photoDirty[k]) return;            /* 아직 못 올린 이 폰 변경이 있으면 그게 우선 */
    if(c.deleted){
      S.photoTs[k] = cu; S.photoPushed[k] = "";
      if(store[k] !== undefined) photoOpts.set(k, null);
      return;
    }
    if(typeof c.d !== "string" || !c.d) return;
    S.photoTs[k] = cu; S.photoPushed[k] = sig(c.d);
    if(store[k] !== c.d) photoOpts.set(k, c.d);   /* 상대 폰 사진을 이 폰에도 */
  });
  saveStore();
}
function schedulePhotoFlush(){
  clearTimeout(photoTimer);
  photoTimer = setTimeout(photoFlush, 300);
}
function photoFlush(){
  if(!S.room || !photoOpts || !photoSeen) return;
  var store = (photoOpts.get && photoOpts.get()) || {};
  var slots = Object.keys(store);
  Object.keys(S.photoDirty).forEach(function(k){ if(!(k in store)) slots.push(k); });
  var upd = {}, n = 0, sent = [];
  slots.forEach(function(k){
    var url = store[k];
    var has = typeof url === "string" && !!url;
    if(!S.photoDirty[k]){
      /* 처음 붙는 폰: 이 폰에만 있던 사진은 방으로 올린다 */
      if(!has || S.photoPushed[k] === sig(url)) return;
      if(S.photoTs[k]) return;             /* 이미 상대와 맞춘 슬롯은 건드리지 않는다 */
    }
    if(has && url.length > PHOTO_MAX){
      /* 너무 큰 GIF 등 — 방에 못 올리고 이 폰에만 둔다 */
      delete S.photoDirty[k];
      S.photoTs[k] = pstamp(S.photoTs[k]); S.photoPushed[k] = sig(url);
      photoToast("사진이 커서 이 폰에만 저장할게요 😿");
      return;
    }
    var u = pstamp(S.photoTs[k]);
    if(has) upd["photos/" + pk(k)] = { d: url, u: u };
    else    upd["photos/" + pk(k)] = { deleted: true, u: u };
    S.photoTs[k] = u; S.photoPushed[k] = has ? sig(url) : "";
    delete S.photoDirty[k];
    sent.push(k);
    n++;
  });
  if(!n){ saveStore(); return; }
  saveStore();
  var onDone = function(err){
    if(!err) return;
    sent.forEach(function(k){ S.photoDirty[k] = 1; });   /* 다음에 다시 올린다 */
    saveStore();
    photoToast("사진 공유가 안 됐어 · 이 폰에는 저장돼 있어");
  };
  try{
    if(roomRef && wsUp) roomRef.update(upd, onDone);
    else restPush(upd, onDone);
  }catch(e){
    onDone(e || new Error("photo"));
  }
}

/* 화면 쪽 사진 슬롯 스크립트가 쓰는 손잡이 */
window.PHOTO_SYNC = {
  attach: function(opts){
    photoOpts = opts || null;
    if(photoSeen){ applyPhotos(photoLast); photoFlush(); }
    else schedulePhotoFlush();
  },
  changed: function(slot){
    if(!slot) return;
    S.photoDirty[slot] = 1;
    saveStore();
    schedulePhotoFlush();
  },
  on: function(){ return !!S.code; }
};

/* ================= 시트 ================= */
var showCode = false, showLink = "";

function openSyncSheet(){
  window.SM.sheetOpen('<div id="syncWrap"></div>');
  drawSheet();
  wakeUp(true);        /* 시트를 열면 한 번 최신으로 맞춰 본다(진짜 끊김일 때만 재협상) */
}
function closeSyncSheet(){
  showCode = false; showLink = "";
  window.SM.sheetClose();
}
function partner(){
  var ids = Object.keys(S.members || {});
  for(var i = 0; i < ids.length; i++){
    if(ids[i] !== S.uid){
      var m = S.members[ids[i]] || {};
      return { uid:ids[i], who: m.who === "husband" ? "husband" : "me", at: Number(m.at) || 0 };
    }
  }
  return null;
}
function agoText(at){
  if(!at) return "";
  var d = new Date(at);
  return (d.getMonth() + 1) + "/" + d.getDate() + " " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
}
function statusText(){
  if(!S.code) return "이 폰에만 저장 중";
  if(S.status === "online") return "🟢 연결됨";
  if(S.status === "connecting") return "🟡 연결 중…";
  if(S.status === "offline") return "🟠 인터넷 끊김";
  return "🔴 연결 실패";
}
function buildSheet(){
  var st = window.SM.state();
  if(!S.code){
    return '<div id="syncWrap">' +
      '<h3>💑 쿵야와 같이 쓰기</h3>' +
      '<p class="sub">한 번 연결하면 두 폰의 지출이 1초 안에 같이 맞춰져요. 부부 코드는 두 폰에만 저장되고 서버 목록에는 안 남아요.</p>' +
      '<label class="field"><span>부부 코드</span><input id="syncCodeInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="센니에게 온 코드"></label>' +
      '<button class="primary" type="button" id="syncConnect">연결하기</button>' +
      '<p class="synctip">초대 링크를 받았다면 링크를 그냥 눌러주세요 — 코드 입력 없이 바로 연결돼요.</p>' +
      '</div>';
  }
  var p = partner();
  var pText = p ? (WHO[p.who].emoji + " " + WHO[p.who].label + " · " + agoText(p.at) + " 접속")
                : (S.status === "online" ? "아직 안 들어왔어" : "—");
  var html = '<div id="syncWrap">' +
    '<h3>💑 부부 공유</h3>' +
    '<p class="sub">두 폰이 같은 가계부를 써요 · 지출·고정지출·카드·예산이 1초 안에 맞춰져요</p>' +
    '<div class="synccard">' +
      '<div class="syncrow"><span>연결 상태</span><b class="' + (S.status === "online" ? "ok" : "") + '">' + statusText() + '</b></div>' +
      '<div class="syncrow"><span>이 폰</span><b>' + WHO[S.who].emoji + " " + WHO[S.who].label + '</b></div>' +
      '<div class="syncrow"><span>같이 쓰는 폰</span><b>' + esc(pText) + '</b></div>' +
      '<div class="syncrow"><span>함께 쓰는 기록</span><b>' + st.expenses.length + '건 · 고정 ' + st.fixed.length + '건 · 카드 ' + st.methods.filter(function(m){ return !m.hidden; }).length + '장</b></div>' +
    '</div>' +
    '<div class="swho">' +
      '<button type="button" data-who="me" class="' + (S.who === "me" ? "on" : "") + '">👩 내가 센니</button>' +
      '<button type="button" data-who="husband" class="' + (S.who === "husband" ? "on" : "") + '">👨 내가 쿵야</button>' +
    '</div>' +
    '<button class="primary" type="button" id="syncInvite">💑 남편 공유 링크 복사</button>' +
    '<button class="ghost" type="button" id="syncCodeBtn">' + (showCode ? "부부 코드 숨기기" : "부부 코드 보기") + '</button>' +
    (showCode ? '<div class="synclink">' + esc(S.code) + '</div>' : '') +
    (showLink ? '<div class="synclink">' + esc(showLink) + '</div>' : '') +
    '<button class="ghost dangerbtn" type="button" id="syncOff">연결 해제</button>' +
    '<p class="syncnote">링크를 쿵야에게 카톡으로 보내면, 누르는 순간 그 폰도 같이 쓰게 돼요. 기록은 두 폰 모두 그대로 남아요.</p>' +
    '</div>';
  return html;
}
function drawSheet(){
  var wrap = document.getElementById("syncWrap");
  if(!wrap) return;
  $("#sheetBody").innerHTML = buildSheet();
  bindSheet();
}
function bindSheet(){
  var el;
  if((el = $("#syncConnect"))){
    el.addEventListener("click", function(){
      var inp = $("#syncCodeInput");
      var code = (inp && inp.value || "").trim();
      if(code.length < 6){ if(inp) inp.focus(); window.SM.toast("코드를 조금 더 길게 넣어줘"); return; }
      S.code = code;
      saveStore();
      closeSyncSheet();
      window.SM.toast("부부 공유 연결 중… 🐾");
      connect();
      renderPill();
    });
  }
  document.querySelectorAll("#syncWrap [data-who]").forEach(function(b){
    b.addEventListener("click", function(){
      S.who = b.getAttribute("data-who") === "husband" ? "husband" : "me";
      window.SM_WHO = S.who;
      saveStore();
      announce();
      drawSheet();
      renderPill();
    });
  });
  if((el = $("#syncInvite"))){
    el.addEventListener("click", function(){
      var url = joinURL("husband");
      copyText(url, "남편 공유 링크 복사했어 🐾", function(){ showLink = url; drawSheet(); });
    });
  }
  if((el = $("#syncCodeBtn"))){
    el.addEventListener("click", function(){ showCode = !showCode; drawSheet(); });
  }
  if((el = $("#syncOff"))){
    el.addEventListener("click", function(){
      S.code = ""; S.room = "";
      S.photoTs = {}; S.photoPushed = {}; S.photoDirty = {};
      saveStore();
      detachAll();
      S.members = {};
      S.status = "local";
      renderPill();
      closeSyncSheet();
      window.SM.toast("공유 끊었어 · 기록은 이 폰에 그대로 있어");
    });
  }
}
function copyText(text, okMsg, failCb){
  function fallback(){
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.opacity = "0"; ta.style.top = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try{ ok = document.execCommand("copy"); }catch(e){ ok = false; }
    document.body.removeChild(ta);
    if(ok){ window.SM.toast(okMsg); }
    else if(failCb){ failCb(); }
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){ window.SM.toast(okMsg); }, fallback);
  }else{
    fallback();
  }
}
function detachAll(){
  attached = false;
  ready = false;
  booted = false;
  wsUp = false;
  restBusy = false;
  clearTimeout(connTimer); connTimer = null;
  stopPoll();
  photoSeen = false;
  photoLast = null;
  clearTimeout(photoTimer);
  if(roomRef){
    try{ roomRef.child("tx").off(); roomRef.child("fixed").off(); roomRef.child("cards").off(); roomRef.child("meta").off(); roomRef.child("photos").off(); roomRef.child("members").off(); }catch(e){}
    try{ roomRef.child("members/" + S.uid).remove(); }catch(e){}
  }
  roomRef = null;
}

/* ================= 초대 링크(#join=…) ================= */
function joinFromHash(){
  var h = location.hash || "";
  if(h.length < 2) return false;
  var obj = {};
  h.slice(1).split("&").forEach(function(p){
    var i = p.indexOf("=");
    if(i < 0) return;
    try{ obj[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); }catch(e){}
  });
  var code = obj.join || obj.room || obj.code || "";
  code = String(code).trim();
  if(!code) return false;
  var same = (S.code === code);          /* 이미 같은 방이면 조용히 넘어간다 */
  S.code = code;
  S.room = "";
  if(obj.who === "husband" || obj.who === "me") S.who = obj.who;
  saveStore();
  try{ window.SM_WHO = S.who; }catch(e){}
  try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
  return same ? "same" : "new";
}

/* ================= 시작 ================= */
function init(){
  loadStore();
  if(!S.uid){ S.uid = randId(); saveStore(); }
  var joined = joinFromHash();
  if(!S.code) S.room = "";
  window.SMNotify = scheduleFlush;
  renderPill();

  var pill = $("#syncPill");
  if(pill) pill.addEventListener("click", openSyncSheet);
  var banner = $("#coupleBanner");
  if(banner) banner.addEventListener("click", openSyncSheet);
  var back = $("#backdrop");
  if(back) back.addEventListener("click", function(){ showCode = false; showLink = ""; });

  if(S.code) connect();
  if(joined === "new") setTimeout(function(){ window.SM.toast("부부 공유 연결 중… 🐾"); }, 700);

  document.addEventListener("visibilitychange", function(){
    if(!document.hidden) wakeUp(true);
  });
  window.addEventListener("pageshow", function(){ wakeUp(true); });
  window.addEventListener("online", function(){ wakeUp(true); });
}

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

/* 테스트·확인용 (읽기 전용) */
window.SMSYNC = {
  info: function(){ return { code:S.code, room:S.room, who:S.who, status:S.status, members:S.members, uid:S.uid, wsUp:wsUp, booted:booted }; },
  pull: function(){ return pullREST(); }
};
})();
