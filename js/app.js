/* Soldex — page d’accueil : annonces, recherche, publication (3 photos) */
var cat="Tout";
function itemTitle(i){return i.t}
var items=[];
var remoteListings=[];
var listingsLoaded=false;
var listingsFailed=false;
function receiveListings(listings){
  remoteListings=listings;
  items=remoteListings.slice();
  listingsLoaded=true;
  listingsFailed=false;
  chips();feed();
}
function failListings(error){
  console.warn("Firestore listings unavailable:",error.code||error.message);
  listingsLoaded=true;
  listingsFailed=true;
  feed();
}
try{localStorage.removeItem("sx_items")}catch(e){}
if(window.SoldexFirestore){
  window.SoldexFirestore.subscribeListings(receiveListings,failListings);
}else{
  window.addEventListener("load",function(){
    var attempts=0;
    var start=function(){
      if(!window.SoldexFirestore){if(++attempts<20){setTimeout(start,100);return}failListings(new Error("Firestore service unavailable"));return}
      window.SoldexFirestore.subscribeListings(receiveListings,failListings);
    };start();
  });
}
var favorites=[];
var interestPending={};
try{var savedFavorites=JSON.parse(localStorage.getItem("sx_favorites")||"[]");if(Array.isArray(savedFavorites))favorites=savedFavorites}catch(e){}
function saveItems(){try{localStorage.removeItem("sx_items");return true}catch(e){return false}}
function itemId(i){return i.custom?(i.t+"|"+(i.p||"")+"|"+(i.w||"")):i.t+"|"+(i.p||"")+"|"+(i.s||"")}
function favoriteIds(){return favorites}
function toggleFavorite(i){var id=itemId(i),pos=favorites.indexOf(id);if(pos>-1)favorites.splice(pos,1);else favorites.push(id);try{localStorage.setItem("sx_favorites",JSON.stringify(favorites))}catch(e){};return pos<0}
function bg(x){if(x.secureUrl)return 'background-image:url('+esc(x.secureUrl)+')';if(x.img)return 'background-image:url('+x.img+')';return 'background:'+x.g}
function ph(x,c,priority){var imageUrl=photoUrl(x);if(imageUrl&&!(x&&x.resourceType==="video")){var width=c?320:640;imageUrl=imageUrl.replace("/image/upload/","/image/upload/f_auto,q_auto,w_"+width+",c_limit/");return '<div class="ph '+(c||'')+'"><img src="'+esc(imageUrl)+'" alt="" loading="'+(priority?"eager":"lazy")+'" decoding="async"'+(priority?' fetchpriority="high"':'')+'></div>'}return '<div class="ph '+(c||'')+'" style="'+bg(x)+'">'+(x&&x.e?x.e:'')+'</div>'}
function money(i){return i.p+" "+i.c}
function interestStars(listing){var count=Math.max(0,Number(listing.interestedCount)||0),filled=Math.min(5,Math.floor(count/5)),partial=count>=25?0:count%5*20,stars="",pending=!!(listing.id&&interestPending[listing.id]);for(var index=0;index<5;index++){var state=index<filled?'active':(index===filled&&partial?'partial':'');stars+='<span class="star '+state+'"'+(state==="partial"?' style="--star-fill:'+partial+'%"':'')+' aria-hidden="true">★</span>'}return '<span class="interest-rating" role="img" aria-label="'+count+' '+esc(t("interested_people"))+'" data-pending="'+pending+'">'+stars+'<small>'+count+'</small></span>'}
function saveListingInterest(listing,action,liked){
  if(!listing.id)return;
  var firebase=window.SoldexFirebase,service=window.SoldexFirestore;
  if(!firebase||!firebase.auth.currentUser||!service){toast(t("interest_login"));return}
  if(interestPending[listing.id])return;
  var previousCount=Number(listing.interestedCount)||0;
  var optimisticAdd=action==="whatsapp"||(action==="like"&&liked);
  if(optimisticAdd){
    listing.interestedCount=previousCount+1;
    items.forEach(function(item){if(item.id===listing.id)item.interestedCount=listing.interestedCount});
  }
  interestPending[listing.id]=true;
  feed();
  var detailRating=$("#listing-interest");if(detailRating)detailRating.innerHTML=interestStars(listing);
  var request=action==="like"?service.setListingLiked(listing.id,liked):service.recordWhatsAppInterest(listing.id);
  request.then(function(count){
    listing.interestedCount=count;
    items.forEach(function(item){if(item.id===listing.id)item.interestedCount=count});
  }).catch(function(error){
    listing.interestedCount=previousCount;
    items.forEach(function(item){if(item.id===listing.id)item.interestedCount=previousCount});
    console.warn("Listing interest write failed:",error.code||error.message);
    toast(t("interest_save_error"));
  }).finally(function(){
    delete interestPending[listing.id];
    feed();
    var rating=$("#listing-interest");if(rating)rating.innerHTML=interestStars(listing);
  });
}
function chips(){$("#chips").innerHTML=CATS.map(function(c){return '<button class="chip '+(c==cat?'on':'')+'" data-c="'+c+'">'+cl(c)+'</button>'}).join("")}
var filters={max:"",quarter:"",sort:"recent",favorites:false};
function feed(){
  if(!listingsLoaded){$("#feed").innerHTML='<div class="feed-loading" role="status"><span>'+t("loading_listings")+'</span><div class="feed-progress" aria-hidden="true"></div></div>';return}
  if(listingsFailed){$("#feed").innerHTML='<div class="empty" role="status">'+t("listings_error")+'</div>';return}
  var q=$("#q").value.toLowerCase();
  var l=items.filter(function(i){
    var matches=(cat=="Tout"||i.cat==cat)&&(i.t+i.q).toLowerCase().indexOf(q)>-1;
    if(filters.max&&Number(i.p)>Number(filters.max))matches=false;
    if(filters.quarter&&i.q.toLowerCase().indexOf(filters.quarter.toLowerCase())<0)matches=false;
    if(filters.favorites&&favorites.indexOf(itemId(i))<0)matches=false;
    return matches;
  });
  if(filters.sort=="low")l.sort(function(a,b){return Number(a.p)-Number(b.p)});
  if(filters.sort=="high")l.sort(function(a,b){return Number(b.p)-Number(a.p)});
  $("#feed").innerHTML=l.length?l.map(function(i){var k=items.indexOf(i);
    var liked=favorites.indexOf(itemId(i))>-1;
    return '<article class="card" data-k="'+k+'"><button class="favorite" data-fav="'+k+'" aria-label="'+t("favorite")+'" aria-pressed="'+liked+'"'+(i.id&&interestPending[i.id]?' disabled aria-busy="true"':'')+'>'+(liked?'♥':'♡')+'</button><button class="card-open" data-k="'+k+'"><div class="bento">'+ph(i.ph[0],"",k===0)+ph(i.ph[1],'s')+ph(i.ph[2],'s')+'</div><div class="meta"><div><b>'+esc(itemTitle(i))+'</b><small>📍 '+esc(i.q)+', Bukavu · '+esc(i.s)+'</small>'+interestStars(i)+'</div><span class="price">'+money(i)+'</span></div></button></article>'}).join(''):'<div class="empty">'+t("empty")+'</div>'}
function apply(){i18n();document.documentElement.lang=L;$("#h1").innerHTML=t("h1");$("#hp").textContent=t("hp");$("#st").innerHTML=t("st");$("#q").placeholder=t("q");$("#q").setAttribute("aria-label",t("search"));if($("#pub"))$("#pub").textContent=t("pub");$("#acc").setAttribute("aria-label",me?me.n:t("login"));$("#acc-label").textContent=me?me.n:t("nav_account");chips();feed()}
function open(h){$("#sh").innerHTML='<button class="x" data-x>✕</button>'+h;$("#ov").classList.add("on")}
function close(){$("#ov").classList.remove("on")}
var viewerPhotos=[],viewerIndex=0,viewerScale=1;
function photoUrl(photo){return photo&&photo.secureUrl?photo.secureUrl:(photo&&photo.img?photo.img:"")}
function renderViewer(){
  var image=$("#viewer-image");
  if(!image||!viewerPhotos.length)return;
  viewerScale=1;image.src=viewerPhotos[viewerIndex];image.style.transform="scale(1)";
  $("#viewer-count").textContent=(viewerIndex+1)+" / "+viewerPhotos.length;
  $("#viewer-prev").disabled=viewerIndex===0;
  $("#viewer-next").disabled=viewerIndex===viewerPhotos.length-1;
}
function openViewer(photos,index){
  viewerPhotos=photos.filter(function(photo){return !!photoUrl(photo)}).map(photoUrl);
  if(!viewerPhotos.length)return;
  viewerIndex=Math.max(0,Math.min(index,viewerPhotos.length-1));
  var viewer=$("#photo-viewer");
  if(!viewer){viewer=document.createElement("div");viewer.id="photo-viewer";viewer.className="photo-viewer";viewer.innerHTML='<button class="viewer-close" data-viewer-close aria-label="Fermer">✕</button><button class="viewer-nav viewer-prev" id="viewer-prev" aria-label="Photo précédente">‹</button><div class="viewer-stage"><img id="viewer-image" alt=""><div class="viewer-tools"><button id="viewer-out" aria-label="Dézoomer">−</button><span id="viewer-count"></span><button id="viewer-in" aria-label="Zoomer">＋</button></div></div><button class="viewer-nav viewer-next" id="viewer-next" aria-label="Photo suivante">›</button>';document.body.appendChild(viewer)}
  viewer.classList.add("on");renderViewer();
}
function closeViewer(){var viewer=$("#photo-viewer");if(viewer)viewer.classList.remove("on")}
function zoomViewer(delta){viewerScale=Math.max(1,Math.min(4,viewerScale+delta));var image=$("#viewer-image");if(image)image.style.transform="scale("+viewerScale+")"}
function editListing(k){var i=items[k];
  open('<h2>'+t("edit_listing")+'</h2><label>'+t("ti")+'</label><input class="in" id="edit-title" value="'+esc(i.t)+'"><div class="row"><div><label>'+t("pr")+'</label><input class="in" id="edit-price" inputmode="numeric" value="'+esc(i.p)+'"></div><div class="sm"><label>'+t("cu")+'</label><select class="in" id="edit-currency"><option'+(i.c==="$"?' selected':'')+'>$</option><option'+(i.c==="FC"?' selected':'')+'>FC</option></select></div></div><label>'+t("ca")+'</label><select class="in" id="edit-category">'+CATS.slice(1).map(function(c){return '<option value="'+c+'"'+(i.cat===c?' selected':'')+'>'+cl(c)+'</option>'}).join("")+'</select><label>'+t("qu")+'</label><input class="in" id="edit-quarter" value="'+esc(i.q)+'"><button class="big" id="edit-save">'+t("save_changes")+'</button>');
  $("#edit-save").onclick=async function(){
    var changes={title:$("#edit-title").value.trim(),price:$("#edit-price").value.trim(),currency:$("#edit-currency").value,category:$("#edit-category").value,quarter:$("#edit-quarter").value.trim()||t("dq")};
    if(!changes.title||!changes.price){alert(t("edit_required"));return}
    $("#edit-save").disabled=true;
    if(i.id&&window.SoldexFirestore){
      try{await window.SoldexFirestore.updateListing(i.id,changes);close();toast(t("edit_saved"));return}catch(error){console.warn("Firestore listing update failed:",error.code||error.message);alert(error.message||t("edit_error"));$("#edit-save").disabled=false;return}
    }
    i.t=changes.title;i.p=changes.price;i.c=changes.currency;i.cat=changes.category;i.q=changes.quarter;saveItems();close();chips();feed();toast(t("edit_saved"));
  };
}
function removeListing(k){var i=items[k];
  if(!confirm(t("delete_confirm")))return;
  var finish=function(){items.splice(k,1);saveItems();close();chips();feed();toast(t("delete_saved"))};
  if(i.id&&window.SoldexFirestore){
    window.SoldexFirestore.removeListing(i.id).then(finish).catch(function(error){console.warn("Firestore listing delete failed:",error.code||error.message);alert(error.message||t("delete_error"))});
  }else finish();
}
function detail(k){var i=items[k];
  var link="https://wa.me/"+window.normalizeWhatsApp(i.w,"250")+"?text="+encodeURIComponent(t("msg")(itemTitle(i)));
  var owner=me&&i.ownerId&&i.ownerId===me.id;
  var actions=owner?'<div class="listing-actions"><button class="listing-edit" id="listing-edit">'+t("edit_listing")+'</button><button class="listing-delete" id="listing-delete">'+t("delete_listing")+'</button></div>':'';
  open('<div class="bento detail-gallery"><button class="gallery-photo" data-photo="0">'+ph(i.ph[0])+'</button><button class="gallery-photo" data-photo="1">'+ph(i.ph[1],'s')+'</button><button class="gallery-photo" data-photo="2">'+ph(i.ph[2],'s')+'</button></div><span class="price">'+money(i)+'</span><h2 style="margin-top:12px">'+esc(itemTitle(i))+'</h2><p class="sub">'+cl(i.cat)+' · 📍 '+esc(i.q)+', Bukavu</p><div class="interest-detail" id="listing-interest">'+interestStars(i)+'</div>'+actions+'<div class="who"><div class="av">'+esc(i.s[0])+'</div><div><b>'+esc(i.s)+'</b><br><small style="color:var(--mut)">'+t("sel")+'</small></div></div><a class="wa" id="listing-whatsapp" target="_blank" rel="noopener" href="'+link+'">'+t("wa")+'</a><p class="tip" style="text-align:center">'+t("safe")+'</p>');
  document.querySelectorAll(".gallery-photo").forEach(function(button){button.onclick=function(){openViewer(i.ph,+button.dataset.photo)}});
  if($("#listing-whatsapp"))$("#listing-whatsapp").onclick=function(){saveListingInterest(i,"whatsapp")};
  if($("#listing-edit"))$("#listing-edit").onclick=function(){editListing(k)};
  if($("#listing-delete"))$("#listing-delete").onclick=function(){removeListing(k)};
}
function form(){
  draft=[null,null,null];
  var I=["📸","🔍","🧩"],sl=t("sl");
  open('<h2>'+t("ft")+'</h2><p class="sub">'+t("fs")+'</p><div class="slots">'+sl.map(function(l,i){return '<div class="slot" id="s'+i+'"><span><b>'+I[i]+'</b>'+l+'</span><input type="file" accept="image/*,video/*,audio/*,.pdf,.doc,.docx" data-i="'+i+'"></div>'}).join("")+'</div><p class="tip">'+t("tip")+'</p><label>'+t("ti")+'</label><input class="in" id="t" placeholder="'+t("tp")+'"><div class="row"><div><label>'+t("pr")+'</label><input class="in" id="p" inputmode="numeric" placeholder="120"></div><div class="sm"><label>'+t("cu")+'</label><select class="in" id="c"><option>$</option><option>FC</option></select></div></div><label>'+t("ca")+'</label><select class="in" id="k">'+CATS.slice(1).map(function(c){return '<option value="'+c+'">'+cl(c)+'</option>'}).join("")+'</select><label>'+t("qu")+'</label><input class="in" id="qr" placeholder="'+t("qp")+'"><button class="big" id="ok" disabled>'+t("ok")+'</button>');
  var check=function(){$("#ok").disabled=!(draft[0]&&draft[1]&&draft[2]&&$("#t").value.trim()&&$("#p").value.trim())};
  document.querySelectorAll(".slot input").forEach(function(f){f.onchange=async function(){
    var i=+f.dataset.i,fl=f.files[0];if(!fl)return;
    var s=$("#s"+i),span=s.querySelector("span"),original=span.innerHTML;
    draft[i]=null;s.classList.remove("ok");s.style.backgroundImage="";span.innerHTML="<b>⏳</b>"+t("upload_loading");check();
    var service=window.SoldexCloudinary;
    if(!service){
      for(var tries=0;tries<20&&!service;tries++){await new Promise(function(resolve){setTimeout(resolve,100)});service=window.SoldexCloudinary}
    }
    if(!service){span.innerHTML=original;toast(t("upload_error"));return}
    try{
      var media=await service.uploadMedia(fl);draft[i]=media;
      if(fl.type.indexOf("image/")==0){var preview=URL.createObjectURL(fl);s.style.backgroundImage="url("+preview+")"}
      s.classList.add("ok");check();
    }catch(error){draft[i]=null;span.innerHTML=original;s.classList.remove("ok");toast(error.message||t("upload_error"));console.warn("Cloudinary upload failed:",error)}
  }});
  ["t","p"].forEach(function(id){$("#"+id).oninput=check});
  $("#ok").onclick=async function(){
    $("#ok").disabled=true;$("#ok").textContent=t("upload_publish");
    var listing={custom:true,ownerId:me.id,sellerName:me.n,sellerWhatsapp:window.normalizeWhatsApp(me.w,"243"),title:$("#t").value.trim(),price:$("#p").value.trim(),currency:$("#c").value,category:$("#k").value,quarter:$("#qr").value.trim()||t("dq"),photos:draft,t:$("#t").value.trim(),p:$("#p").value.trim(),c:$("#c").value,cat:$("#k").value,q:$("#qr").value.trim()||t("dq"),s:me.n,w:window.normalizeWhatsApp(me.w,"243"),ph:draft};
    cat="Tout";
    if(window.SoldexFirestore){
      try{await window.SoldexFirestore.publishListing(listing);close();window.scrollTo({top:0,behavior:"smooth"});toast(t("pubok"));return}catch(error){console.warn("Firestore listing write failed:",error.code||error.message);$("#ok").disabled=false;$("#ok").textContent=t("ok");toast(error.message||t("edit_error"));return}
    }
    $("#ok").disabled=false;$("#ok").textContent=t("ok");toast(t("auth_unknown"))}}
$("#chips").onclick=function(e){var c=e.target.dataset.c;if(c){cat=c;chips();feed()}};
$("#feed").onclick=function(e){var fav=e.target.closest("[data-fav]");if(fav){var i=items[+fav.dataset.fav],liked=toggleFavorite(i);fav.textContent=liked?'♥':'♡';fav.setAttribute("aria-pressed",liked?'true':'false');saveListingInterest(i,"like",liked);return}var b=e.target.closest(".card-open");if(b)detail(+b.dataset.k)};
$("#q").oninput=feed;
var publish=function(){var auth=window.SoldexFirebase&&window.SoldexFirebase.auth;if(auth&&auth.currentUser&&me)form();else location.href="compte.html?next=publier"};
if($("#pub"))$("#pub").onclick=publish;
if($("#navpub"))$("#navpub").onclick=publish;
if($("#toppub"))$("#toppub").onclick=publish;
$("#ov").onclick=function(e){if(e.target.id=="ov"||e.target.dataset.x!==undefined)close()};
document.addEventListener("click",function(e){
  if(e.target.closest("[data-viewer-close]"))closeViewer();
  if(e.target.id==="viewer-prev"&&viewerIndex>0){viewerIndex--;renderViewer()}
  if(e.target.id==="viewer-next"&&viewerIndex<viewerPhotos.length-1){viewerIndex++;renderViewer()}
  if(e.target.id==="viewer-in")zoomViewer(.5);
  if(e.target.id==="viewer-out")zoomViewer(-.5);
});
document.addEventListener("keydown",function(e){
  var viewer=$("#photo-viewer");if(!viewer||!viewer.classList.contains("on"))return;
  if(e.key==="Escape")closeViewer();
  if(e.key==="ArrowLeft"&&viewerIndex>0){viewerIndex--;renderViewer()}
  if(e.key==="ArrowRight"&&viewerIndex<viewerPhotos.length-1){viewerIndex++;renderViewer()}
});
$("#filter-open").onclick=function(){
  open('<h2>'+t("filter_title")+'</h2><div class="filter-fields"><label>'+t("price_max")+'</label><input class="in" id="filter-price" inputmode="numeric" value="'+esc(filters.max)+'"><label>'+t("neighborhood")+'</label><input class="in" id="filter-quarter" value="'+esc(filters.quarter)+'"><label>'+t("sort")+'</label><select class="in" id="filter-sort"><option value="recent">'+t("sort_recent")+'</option><option value="low"'+(filters.sort=="low"?' selected':'')+'>'+t("sort_low")+'</option><option value="high"'+(filters.sort=="high"?' selected':'')+'>'+t("sort_high")+'</option></select><label class="check-row"><input type="checkbox" id="filter-favorites"'+(filters.favorites?' checked':'')+'> '+t("favorites_only")+'</label></div><button class="big" id="filter-apply">'+t("apply_filters")+'</button><button class="filter-clear" id="filter-clear">'+t("clear_filters")+'</button>');
  $("#filter-apply").onclick=function(){filters.max=$("#filter-price").value.trim();filters.quarter=$("#filter-quarter").value.trim();filters.sort=$("#filter-sort").value;filters.favorites=$("#filter-favorites").checked;var count=(filters.max?1:0)+(filters.quarter?1:0)+(filters.sort!="recent"?1:0)+(filters.favorites?1:0);$("#filter-count").textContent=count?"("+count+")":"";close();feed()};
  $("#filter-clear").onclick=function(){filters={max:"",quarter:"",sort:"recent",favorites:false};$("#filter-count").textContent="";close();feed()};
};
apply();
if(me&&location.search.indexOf("publier")>-1)form();