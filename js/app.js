/* Soldex — page d’accueil : annonces, recherche, publication (3 photos) */
var cat="Tout";
var G=["linear-gradient(135deg,#ffb347,#ff5b3a)","linear-gradient(135deg,#0f6b66,#7be0c8)","linear-gradient(135deg,#c6f432,#4fb286)","linear-gradient(135deg,#6a5acd,#f0a6ca)","linear-gradient(135deg,#14231f,#0f6b66)","linear-gradient(135deg,#ffd6a5,#fb8500)"];
function S(t,p,c,cat,q,e,g,s,w){return{t:t,p:p,c:c,cat:cat,q:q,s:s,w:w,ph:[{e:e,g:G[g%6]},{e:e,g:G[(g+2)%6]},{e:e,g:G[(g+4)%6]}]}}
var seed=[
S("iPhone 11 128 Go, très propre",260,"$","Téléphones","Nyawera","📱",0,"Aline","243990000001"),
S("Canapé 3 places en cuir",120,"$","Maison","Ibanda","🛋️",1,"Patrick","243990000002"),
S("Moto Boxer 2019, papiers OK",950,"$","Moto & vélo","Kadutu","🏍️",2,"Jean-Luc","243990000003"),
S("Robe wax taille M, portée 1 fois",15,"$","Mode","Bagira","👗",3,"Neema","243990000004"),
S("Télévision Samsung 43 pouces",140,"$","Électro","Nyawera","📺",4,"Christian","243990000005"),
S("Ventilateur sur pied",18,"$","Électro","Ibanda","🌀",5,"Sifa","243990000006")];
var items=seed.slice();
try{var stored=JSON.parse(localStorage.getItem("sx_items")||"[]");if(Array.isArray(stored)&&stored.length)items=stored.concat(seed)}catch(e){}
function saveItems(){try{var customs=items.filter(function(i){return i.custom});localStorage.setItem("sx_items",JSON.stringify(customs));return true}catch(e){return false}}
function bg(x){return x.img?'background-image:url('+x.img+')':'background:'+x.g}
function ph(x,c){return '<div class="ph '+(c||'')+'" style="'+bg(x)+'">'+(x.img?'':x.e)+'</div>'}
function money(i){return i.p+" "+i.c}
function chips(){$("#chips").innerHTML=CATS.map(function(c){return '<button class="chip '+(c==cat?'on':'')+'" data-c="'+c+'">'+cl(c)+'</button>'}).join("")}
function feed(){
  var q=$("#q").value.toLowerCase();
  var l=items.filter(function(i){return(cat=="Tout"||i.cat==cat)&&(i.t+i.q).toLowerCase().indexOf(q)>-1});
  $("#feed").innerHTML=l.length?l.map(function(i){var k=items.indexOf(i);
    return '<button class="card" data-k="'+k+'"><div class="bento">'+ph(i.ph[0])+ph(i.ph[1],'s')+ph(i.ph[2],'s')+'</div><div class="meta"><div><b>'+esc(i.t)+'</b><small>📍 '+esc(i.q)+', Bukavu · '+esc(i.s)+'</small></div><span class="price">'+money(i)+'</span></div></button>'}).join(""):'<div class="empty">'+t("empty")+'</div>'}
function apply(){i18n();document.documentElement.lang=L;$("#h1").innerHTML=t("h1");$("#hp").textContent=t("hp");$("#st").innerHTML=t("st");$("#q").placeholder=t("q");if($("#pub"))$("#pub").textContent=t("pub");$("#acc").textContent=me?me.n:t("login");chips();feed()}
function open(h){$("#sh").innerHTML='<button class="x" data-x>✕</button>'+h;$("#ov").classList.add("on")}
function close(){$("#ov").classList.remove("on")}
function detail(k){var i=items[k];
  var link="https://wa.me/"+i.w+"?text="+encodeURIComponent(t("msg")(i.t));
  open('<div class="bento" style="height:300px;margin-bottom:14px">'+ph(i.ph[0])+ph(i.ph[1],'s')+ph(i.ph[2],'s')+'</div><span class="price">'+money(i)+'</span><h2 style="margin-top:12px">'+esc(i.t)+'</h2><p class="sub">'+cl(i.cat)+' · 📍 '+esc(i.q)+', Bukavu</p><div class="who"><div class="av">'+esc(i.s[0])+'</div><div><b>'+esc(i.s)+'</b><br><small style="color:var(--mut)">'+t("sel")+'</small></div></div><a class="wa" target="_blank" rel="noopener" href="'+link+'">'+t("wa")+'</a><p class="tip" style="text-align:center">'+t("safe")+'</p>')}
function form(){
  draft=[null,null,null];
  var I=["📸","🔍","🧩"],sl=t("sl");
  open('<h2>'+t("ft")+'</h2><p class="sub">'+t("fs")+'</p><div class="slots">'+sl.map(function(l,i){return '<div class="slot" id="s'+i+'"><span><b>'+I[i]+'</b>'+l+'</span><input type="file" accept="image/*" data-i="'+i+'"></div>'}).join("")+'</div><p class="tip">'+t("tip")+'</p><label>'+t("ti")+'</label><input class="in" id="t" placeholder="'+t("tp")+'"><div class="row"><div><label>'+t("pr")+'</label><input class="in" id="p" inputmode="numeric" placeholder="120"></div><div class="sm"><label>'+t("cu")+'</label><select class="in" id="c"><option>$</option><option>FC</option></select></div></div><label>'+t("ca")+'</label><select class="in" id="k">'+CATS.slice(1).map(function(c){return '<option value="'+c+'">'+cl(c)+'</option>'}).join("")+'</select><label>'+t("qu")+'</label><input class="in" id="qr" placeholder="'+t("qp")+'"><button class="big" id="ok" disabled>'+t("ok")+'</button>');
  var check=function(){$("#ok").disabled=!(draft[0]&&draft[1]&&draft[2]&&$("#t").value.trim()&&$("#p").value.trim())};
  document.querySelectorAll(".slot input").forEach(function(f){f.onchange=function(){
    var i=+f.dataset.i,fl=f.files[0];if(!fl)return;var r=new FileReader();
    r.onload=function(){
    var image=new Image();
    image.onload=function(){
      var canvas=document.createElement("canvas"),max=1200,scale=Math.min(1,max/Math.max(image.width,image.height));
      canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
      canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
      var result=canvas.toDataURL("image/jpeg",.78);
      draft[i]={img:result};var s=$("#s"+i);s.style.backgroundImage="url("+result+")";s.classList.add("ok");check();
    };image.src=r.result;
  };r.readAsDataURL(fl)}});
  ["t","p"].forEach(function(id){$("#"+id).oninput=check});
  $("#ok").onclick=function(){
    items.unshift({custom:true,t:$("#t").value.trim(),p:$("#p").value.trim(),c:$("#c").value,cat:$("#k").value,q:$("#qr").value.trim()||t("dq"),s:me.n,w:me.w,ph:draft});
    cat="Tout";var saved=saveItems();chips();feed();close();window.scrollTo({top:0,behavior:"smooth"});toast(saved?t("pubok"):t("pubsave"))}}
$("#chips").onclick=function(e){var c=e.target.dataset.c;if(c){cat=c;chips();feed()}};
$("#feed").onclick=function(e){var b=e.target.closest(".card");if(b)detail(+b.dataset.k)};
$("#q").oninput=feed;
var publish=function(){me?form():location.href="compte.html?next=publier"};
if($("#pub"))$("#pub").onclick=publish;
if($("#navpub"))$("#navpub").onclick=publish;
$("#ov").onclick=function(e){if(e.target.id=="ov"||e.target.dataset.x!==undefined)close()};
apply();
if(me&&location.search.indexOf("publier")>-1)form();