/* 센니&쿵야 여행수첩 · 💑 부부 실시간 공유
   Firebase Realtime Database(무료 Spark, sennie-money)에 두 폰이 같은 방(room)으로 붙어서
   여행·일정·예산·숙소·맛집·준비물·메모를 1초 안에 맞춘다.

   · 부부 코드는 index.html에도 이 파일에도 없다. 초대 링크(#join=…)나 이 폰의 localStorage에만 있다.
   · 방 열쇠 = SHA-256("senni-trip-v1:" + 부부 코드) → 64자.
     가계부(senni-kungya-v1:)와 다른 열쇠라서 /money/ 데이터와 절대 섞이지 않는다.
   · 서버 규칙은 rooms 아래 24자 이상 열쇠만 허용하고 방 목록은 못 읽는다.
   · 인터넷이 없거나 Firebase를 못 불러오면 이 폰 저장(localStorage)만으로 그대로 동작한다.
   · 지운 항목은 deleted 무덤(tombstone)으로 남겨서 두 폰에서 같이 지워진다. */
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
var SALT = "senni-trip-v1:";
var LSKEY = "sennieTrip.sync.v1";
var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
var PHOTO_MAX = 1500 * 1024;   /* 사진 1장이 1.5MB(base64)를 넘으면 방에 안 올리고 이 폰에만 둔다 */
var WHO = { me:{label:"센니", emoji:"👩", short:"센니"}, husband:{label:"쿵야", emoji:"👨", short:"쿵야"} };
var PAGE = "https://seyeonmin6486-hub.github.io/Sennie-note/trip/";

var S = {
  code:"", room:"", uid:"", who:"me", synced:false,
  ts:{}, pushed:{}, del:{}, members:{},
  photoTs:{}, photoPushed:{}, photoDirty:{},
  status:"local"            /* local | connecting | online | offline | error */
};

var db=null, roomRef=null, connRef=null, ready=false, connecting=false, bootBuf=[];
var notifyTimer=null;

function LS(){ return window.localStorage; }
function $(s,r){ return (r||document).querySelector(s); }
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
  if(d.photoTs && typeof d.photoTs==="object") S.photoTs=d.photoTs;
  if(d.photoPushed && typeof d.photoPushed==="object") S.photoPushed=d.photoPushed;
  if(d.photoDirty && typeof d.photoDirty==="object") S.photoDirty=d.photoDirty;
}
function saveStore(){
  try{
    LS().setItem(LSKEY, JSON.stringify({
      code:S.code, room:S.room, uid:S.uid, who:S.who, synced:S.synced,
      ts:S.ts, pushed:S.pushed, del:S.del,
      photoTs:S.photoTs, photoPushed:S.photoPushed, photoDirty:S.photoDirty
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
function isSyncKey(k){
  if(typeof k!=="string") return false;
  if(k==="trip_ids") return true;
  if(k==="trip_current") return false;          /* 어느 여행을 보고 있는지는 폰마다 다르다 */
  if(k.indexOf("trip_meta_")===0) return true;
  return /^(sch|chk|exp|plc|ben|memo)_/.test(k);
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
function who(){ return window.TRIP_WHO || "me"; }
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
    return p ? (WHO[p.who].emoji+" 접속") : "공유 중";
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
  window.TRIP_WHO = S.who;
  var on = !!S.code && S.status==="online";
  var wait = !!S.code && (S.status==="connecting"||S.status==="offline");
  var i, list=document.querySelectorAll(".js-synctext");
  for(i=0;i<list.length;i++) list[i].textContent = statusLabel();
  list=document.querySelectorAll(".js-syncpill");
  for(i=0;i<list.length;i++){ list[i].classList.toggle("on",on); list[i].classList.toggle("wait",wait); }
  list=document.querySelectorAll(".js-syncmini");
  for(i=0;i<list.length;i++){ list[i].classList.toggle("on",on); list[i].classList.toggle("wait",wait); }
  list=document.querySelectorAll(".js-whoemo");
  for(i=0;i<list.length;i++) list[i].textContent = WHO[S.who].emoji;
  var bar=document.getElementById("coupleBar");
  if(bar) bar.hidden = !!S.code;
}
window.TRIPSyncPaint = paint;

/* ================= 연결 ================= */
/* Firebase SDK는 index.html 쪽(프로필 사진 SH)도 같이 불러온다.
   같은 URL의 <script>를 두 번 넣으면 SDK가 처음부터 다시 초기화돼서 이미 잡아둔 연결이
   끊긴 채로 굳는다(.info/connected 가 영영 안 돌아온다).
   그래서 URL마다 약속 하나를 window.__fbSdkPromise 에 두고 같이 쓴다. */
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
function toast(msg){
  try{ if(window.TRIPAPP) window.TRIPAPP.toast(msg); }catch(e){}
}
function connect(){
  if(!S.code||connecting||roomRef) return;
  connecting=true;
  S.status="connecting"; paint();
  sha256hex(SALT+S.code).then(function(key){
    S.room=key; saveStore();
    return ensureSDK();
  }).then(function(){
    if(!window.firebase||!window.firebase.database) throw new Error("sdk");
    if(!window.firebase.apps||!window.firebase.apps.length) window.firebase.initializeApp(CFG);
    db=window.firebase.database();
    attach();
  }).catch(function(){
    S.status="error"; paint();
    toast("공유 연결 실패 · 이 폰에만 저장할게");
  }).then(function(){ connecting=false; });
}

/* ================= 연결 상태 (🟠 오프라인 표시 유예) =================
   Firebase의 .info/connected 는 처음 붙는 순간이나 잠깐 재협상할 때도 false 를 보낸다.
   false 가 왔다고 바로 "offline"으로 바꾸면 인터넷은 멀쩡한데도 🟠 인터넷 끊김으로 굳어 보인다.
   그래서 false 는 4초 유예를 두고(그동안 '연결 중…'), 그 사이 인터넷은 살아 있는데 WebSocket만
   반쯤 죽었으면(iOS 홈 화면 앱에서 백그라운드 복귀 등) goOffline→goOnline 으로 강제 재협상한다.
   4초가 지나도 안 붙으면 그때 "offline". */
var connTimer=null, connTry=0;

function connUp(){
  clearTimeout(connTimer); connTimer=null;
  connTry=0;                                   /* 다시 붙었으니 재시도 횟수는 처음부터 */
  if(S.status!=="online"){
    S.status="online";
    paint();
    if(document.getElementById("syncWrap")) drawSheet();
  }
  announce();
  photoFlush();
  flush();                                     /* 끊긴 동안 못 올린 기록을 다시 올린다 */
}
function connDown(){
  clearTimeout(connTimer);
  connTimer=setTimeout(function(){
    connTimer=null;
    if(S.status==="online"||S.status==="connecting"){
      S.status="offline";
      paint();
      if(document.getElementById("syncWrap")) drawSheet();
    }
  },4000);
  if(navigator && navigator.onLine!==false && connTry<3){
    connTry++;
    wakeUp(true);                              /* 반쯤 죽은 WebSocket 강제 재협상 */
  }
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
    if(document.getElementById("syncWrap")) drawSheet();
  });

  /* 사진 슬롯 — 여행 기록(k/)과 다른 photos 노드에 슬롯별로 올린다 */
  roomRef.child("photos").on("value", function(snap){
    photoSeen=true;
    applyPhotos(snap.val());
    photoFlush();
    rerender();
  });

  connRef=db.ref(".info/connected");
  connRef.on("value", function(snap){
    if(snap.val()) connUp(); else connDown();
  });

  /* 처음 한 번: 방 전체를 받아서 이 폰과 맞춘다 */
  roomRef.child("k").once("value").then(function(snap){
    var remote={}, v=snap.val()||{}, any=false;
    Object.keys(v).forEach(function(ekey){
      var rec=v[ekey];
      if(!rec||typeof rec!=="object") return;
      var k=unEkey(ekey, rec);
      if(!isSyncKey(k)) return;
      remote[k]=rec; any=true;
    });
    if(!S.synced && any){
      adopt(remote);
    }else{
      var changed=false;
      Object.keys(remote).forEach(function(k){ if(applyRecord(k,remote[k])) changed=true; });
      S.synced=true; saveStore();
      if(changed) rerender();
    }
    ready=true;
    bootBuf.forEach(function(b){ handleEvent(b[0],b[1]); });
    bootBuf=[];
    flush();
    paint();
  });
}
/* 키를 ~xx 형태에서 되돌린다. (이스케이프가 없던 옛 키도 그대로 살린다) */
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

/* 다른 앱에 갔다 돌아왔을 때 스스로 다시 붙는다 (홈 화면 앱에서 오프라인으로 굳는 문제)
   force=true 면 껐다 켜서 새로 협상시킨다 — 반쯤 죽은 WebSocket은 goOnline 만으로 안 살아난다. */
function wakeUp(force){
  if(!S.code) return;
  if(!roomRef && !connecting) connect();
  if(db){
    if(force){
      try{ db.goOffline(); }catch(e){}
      setTimeout(function(){ try{ db.goOnline(); }catch(e){} },150);
    }else{
      try{ db.goOnline(); }catch(e){}
    }
  }
  if(S.status==="online") announce();
}

/* ================= 올리기 ================= */
function notify(){                       /* index.html의 저장이 일어날 때마다 */
  if(!roomRef) return;
  clearTimeout(notifyTimer);
  notifyTimer=setTimeout(flush, 300);
}
window.TRIPNotify=notify;

function stamp(prev){ return Math.max(Date.now(), (Number(prev)||0)+1); }

function flush(){
  if(!roomRef||!ready) return;
  photoFlush();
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
  roomRef.update(upd, function(err){
    if(err){
      /* 실패하면 다음 저장 때 다시 올릴 수 있게 되돌린다 */
      Object.keys(sets).forEach(function(k){ delete S.pushed[k]; });
      Object.keys(dels).forEach(function(k){ S.del[k]=dels[k]; });
      saveStore();
      return;
    }
    Object.keys(dels).forEach(function(k){ delete S.del[k]; });
    saveStore();
  });
  saveStore();
}

/* ================= 내려받기 ================= */
function applyRecord(k, rec){
  if(!isSyncKey(k)||!rec||typeof rec!=="object") return false;
  var u=Number(rec.u)||0, lu=Number(S.ts[k])||0;
  var has=localGet(k)!==null;

  if(rec.d){
    if(has&&lu>u){ S.pushed[k]=""; return false; }   /* 이 폰 기록이 더 최신이면 flush가 되살린다 */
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
  S.pushed[k]="";                                    /* 이 폰이 더 최신 → 다시 올린다 */
  return false;
}
function handleEvent(k, rec){
  if(!rec){ return; }
  if(!ready){ bootBuf.push([k,rec]); return; }
  if(applyRecord(k, rec)){ saveStore(); rerender(); paint(); }
}
function rerender(){ try{ if(window.TRIPAPP) window.TRIPAPP.render(); }catch(e){} }

/* 방에 이미 누가 쌓아둔 기록이 있으면, 처음 붙는 폰은 그 방을 그대로 따라간다 */
function adopt(remote){
  window.TRIPApplying=true;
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
    window.TRIPApplying=false;
  }
  S.synced=true;
  saveStore();
  rerender();
}

/* ================= 사진 공유 (rooms/<방>/photos) =================
   슬롯 하나 = { d: 사진 dataURL, u: 올린 시각 } / 지운 슬롯 = { deleted:true, u }
   여행·일정 기록(k/)과 다른 노드라서 서로 섞이지 않는다.
   화면 쪽(사진 슬롯 스크립트)이 window.PHOTO_SYNC.attach({get,set,toast})로 붙는다. */
var photoOpts=null, photoSeen=false, photoLast=null, photoTimer=null;

/* RTDB 키에는 . # $ [ ] / 를 못 쓴다 — 슬롯 이름을 ~xx 로 바꿔 넣는다 */
function pk(k){
  return String(k).replace(/[~.#$\[\]\/%]/g, function(c){ return "~"+("0"+c.charCodeAt(0).toString(16)).slice(-2); });
}
function unPk(k){
  return String(k).replace(/~([0-9a-f]{2})/gi, function(_,h){ return String.fromCharCode(parseInt(h,16)); });
}
/* 올린 사진을 알아보는 짧은 지문 — 사진 원본을 또 저장하지 않으려고 */
function sig(u){
  if(typeof u!=="string"||!u) return "";
  return u.length+"|"+u.slice(-40);
}
function photoToast(msg){ toast(msg); }
function applyPhotos(val){
  photoLast=val;
  if(!photoOpts) return;
  var store=(photoOpts.get&&photoOpts.get())||{};
  var v=(val&&typeof val==="object")?val:{};
  Object.keys(v).forEach(function(raw){
    var k=unPk(raw);
    var c=v[raw];
    if(!c||typeof c!=="object") return;
    var cu=Number(c.u)||0, lu=Number(S.photoTs[k])||0;
    if(cu<lu) return;                     /* 이 폰이 더 최신 → 이 폰 사진을 올린다 */
    if(S.photoDirty[k]) return;           /* 아직 못 올린 이 폰 변경이 있으면 그게 우선 */
    if(c.deleted){
      S.photoTs[k]=cu; S.photoPushed[k]="";
      if(store[k]!==undefined) photoOpts.set(k,null);
      return;
    }
    if(typeof c.d!=="string"||!c.d) return;
    S.photoTs[k]=cu; S.photoPushed[k]=sig(c.d);
    if(store[k]!==c.d) photoOpts.set(k,c.d);   /* 상대 폰 사진을 이 폰에도 */
  });
  saveStore();
}
function schedulePhotoFlush(){
  clearTimeout(photoTimer);
  photoTimer=setTimeout(photoFlush,300);
}
function photoFlush(){
  if(!roomRef||!ready||!photoOpts||!photoSeen) return;
  var store=(photoOpts.get&&photoOpts.get())||{};
  var slots=Object.keys(store);
  Object.keys(S.photoDirty).forEach(function(k){ if(!(k in store)) slots.push(k); });
  var upd={}, n=0;
  slots.forEach(function(k){
    var url=store[k];
    var has=typeof url==="string"&&!!url;
    if(!S.photoDirty[k]){
      /* 처음 붙는 폰: 이 폰에만 있던 사진은 방으로 올린다 */
      if(!has||S.photoPushed[k]===sig(url)) return;
      if(S.photoTs[k]) return;            /* 이미 상대와 맞춘 슬롯은 건드리지 않는다 */
    }
    if(has&&url.length>PHOTO_MAX){
      /* 너무 큰 GIF 등 — 방에 못 올리고 이 폰에만 둔다 */
      delete S.photoDirty[k];
      S.photoTs[k]=stamp(S.photoTs[k]); S.photoPushed[k]=sig(url);
      photoToast("사진이 커서 이 폰에만 저장할게요 😿");
      return;
    }
    var u=stamp(S.photoTs[k]);
    if(has) upd["photos/"+pk(k)]={ d:url, u:u };
    else    upd["photos/"+pk(k)]={ deleted:true, u:u };
    S.photoTs[k]=u; S.photoPushed[k]=has?sig(url):"";
    delete S.photoDirty[k];
    n++;
  });
  if(!n){ saveStore(); return; }
  saveStore();
  try{
    roomRef.update(upd, function(err){
      if(!err) return;
      photoToast("사진 공유가 안 됐어 · 이 폰에는 저장돼 있어");
    });
  }catch(e){
    photoToast("사진 공유가 안 됐어 · 이 폰에는 저장돼 있어");
  }
}

/* 화면 쪽 사진 슬롯 스크립트가 쓰는 손잡이 */
window.PHOTO_SYNC={
  attach:function(opts){
    photoOpts=opts||null;
    if(photoSeen){ applyPhotos(photoLast); photoFlush(); }
    else schedulePhotoFlush();
  },
  changed:function(slot){
    if(!slot) return;
    S.photoDirty[slot]=1;
    saveStore();
    schedulePhotoFlush();
  },
  on:function(){ return !!S.code; }
};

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
  var same=(S.code===code);              /* 이미 같은 방이면 조용히 넘어간다 */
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
  if(!window.TRIPAPP) return;
  window.TRIPAPP.sheet('<div id="syncWrap"></div>');
  drawSheet();
  if(S.status==="offline") wakeUp();        /* 내가 직접 열었으면 한 번 다시 붙어 본다 */
}
window.TRIPSyncOpen=openSheet;

function agoText(at){
  if(!at) return "";
  var d=new Date(at);
  return pad2(d.getHours())+":"+pad2(d.getMinutes());
}
function countText(){
  var c={trips:0,sch:0,exp:0,chk:0,plc:0};
  try{ if(window.TRIPAPP) c=window.TRIPAPP.counts(); }catch(e){}
  return "여행 "+c.trips+" · 일정 "+c.sch+" · 지출 "+c.exp+" · 준비 "+c.chk;
}
function buildSheet(){
  if(!S.code){
    return '<div id="syncWrap">'+
      '<div class="sheet-head"><h2>💑 쿵야와 같이 쓰기</h2><button class="x" data-act="close" aria-label="닫기">✕</button></div>'+
      '<p class="synctip">한 번 연결하면 두 폰의 여행수첩이 1초 안에 같이 맞춰져요. 부부 코드는 두 폰에만 저장되고 서버 목록에는 안 남아요.</p>'+
      '<label class="f"><span>부부 코드</span><input id="syncCodeInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="센니에게 온 코드"></label>'+
      '<button class="btn" data-sync="connect">연결하기</button>'+
      '<button class="btn ghost" data-sync="newroom">새 공유방 만들기</button>'+
      '<p class="syncnote">초대 링크를 받았다면 링크를 그냥 눌러줘 — 코드 입력 없이 바로 연결돼요.</p>'+
      '</div>';
  }
  var p=partner(), pl=partnerLive();
  var pText = p ? (WHO[p.who].emoji+" "+WHO[p.who].label+" · "+agoText(p.at)+(pl?" 접속":" 나감")) : (S.status==="online"?"아직 안 들어왔어":"—");
  var h='<div id="syncWrap">'+
    '<div class="sheet-head"><h2>💑 부부 공유</h2><button class="x" data-act="close" aria-label="닫기">✕</button></div>'+
    '<p class="synctip">일정·예산·숙소·맛집·준비물·메모가 두 폰에서 1초 안에 맞춰져요.</p>'+
    '<div class="synccard">'+
      '<div class="syncrow"><span>연결 상태</span><b class="'+(S.status==="online"?"ok":"")+'">'+statusLong()+'</b></div>'+
      '<div class="syncrow"><span>이 폰</span><b>'+WHO[S.who].emoji+" "+WHO[S.who].label+'</b></div>'+
      '<div class="syncrow"><span>같이 쓰는 폰</span><b>'+esc(pText)+'</b></div>'+
      '<div class="syncrow"><span>함께 쓰는 기록</span><b>'+countText()+'</b></div>'+
    '</div>'+
    '<div class="swho">'+
      '<button type="button" data-sync="who" data-who="me" class="'+(S.who==="me"?"on":"")+'">👩 내가 센니</button>'+
      '<button type="button" data-sync="who" data-who="husband" class="'+(S.who==="husband"?"on":"")+'">👨 내가 쿵야</button>'+
    '</div>'+
    '<button class="btn" type="button" data-sync="share">📤 쿵야에게 초대 링크 보내기</button>'+
    '<button class="btn ghost" type="button" data-sync="copy-hus">🔗 쿵야 링크 복사</button>'+
    '<button class="btn ghost" type="button" data-sync="copy-me">🔗 내 링크 복사</button>'+
    '<button class="btn ghost" type="button" data-sync="code">'+(showCode?"부부 코드 숨기기":"부부 코드 보기")+'</button>'+
    (showCode?'<div class="synclink">'+esc(S.code)+'</div>':'')+
    (showLink?'<div class="synclink">'+esc(showLink)+'</div>':'')+
    '<button class="btn ghost" type="button" data-sync="off">공유 끊기</button>'+
    '<p class="syncnote">링크를 쿵야에게 카톡으로 보내면, 누르는 순간 그 폰도 같이 쓰게 돼요. 기록은 두 폰 모두 그대로 남아요.</p>'+
    '</div>';
  return h;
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
    navigator.share({title:"센니&쿵야 여행수첩", text:"우리 여행수첩 같이 쓰자 🧳", url:url})
      .catch(function(){ /* 취소하거나 못 보내면 복사로 */ });
  }else{
    copyText(url,"초대 링크 복사했어 🧳");
  }
}
function newRoom(){
  var abc="abcdefghijkmnpqrstuvwxyz23456789", s="smt-";
  for(var i=0;i<8;i++) s+=abc.charAt(Math.floor(Math.random()*abc.length));
  S.code=s; S.room=""; saveStore();
  drawSheet();
  connect();
  toast("공유방을 만들었어 · 쿵야에게 링크를 보내줘");
}
function disconnect(){
  S.code=""; S.room=""; S.synced=false; S.ts={}; S.pushed={}; S.del={};
  S.photoTs={}; S.photoPushed={}; S.photoDirty={};
  photoSeen=false; photoLast=null; clearTimeout(photoTimer);
  saveStore();
  if(roomRef){
    try{
      roomRef.child("k").off(); roomRef.child("members").off();
      roomRef.child("members/"+S.uid).remove();
    }catch(e){}
  }
  if(connRef){ try{ connRef.off(); }catch(e){} connRef=null; }
  roomRef=null; ready=false; bootBuf=[];
  S.members={}; S.status="local";
  paint();
  window.TRIPAPP.sheetClose();
  toast("공유 끊었어 · 기록은 이 폰에 그대로 있어");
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
    window.TRIPAPP.sheetClose();
    toast("부부 공유 연결 중… 🧳");
    connect(); paint();
  }else if(a==="newroom"){
    newRoom();
  }else if(a==="who"){
    S.who=t.getAttribute("data-who")==="husband"?"husband":"me";
    saveStore(); announce(); drawSheet(); paint(); rerender();
  }else if(a==="copy-hus"){
    copyText(linkURL("husband"),"쿵야 링크 복사했어 🧳");
  }else if(a==="copy-me"){
    copyText(linkURL("me"),"내 링크 복사했어 🧳");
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
  if(!S.code){ S.room=""; S.synced=false; }
  paint();
  if(S.code) connect();
  if(joined==="new") setTimeout(function(){ toast("부부 공유 연결 중… 🧳"); }, 600);

  document.addEventListener("visibilitychange", function(){
    if(!document.hidden) wakeUp();
  });
  window.addEventListener("pageshow", function(){ wakeUp(); });
  window.addEventListener("online", function(){ wakeUp(); });
}

if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
else init();

/* 테스트·확인용 (읽기 전용) */
window.TRIPSYNC={
  info:function(){
    return {code:S.code, room:S.room, who:S.who, status:S.status, synced:S.synced,
      members:S.members, uid:S.uid, keys:Object.keys(S.ts).length};
  },
  flush:function(){ flush(); },
  setWho:function(w){ S.who=w==="husband"?"husband":"me"; saveStore(); paint(); rerender(); }
};
})();
