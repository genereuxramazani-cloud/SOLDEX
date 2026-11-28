/* Soldex — partagé par toutes les pages : textes FR/SW/EN, langue, mode, compte */

var CATS=["Tout","Téléphones","Maison","Mode","Moto & vélo","Électro","Autre"];
var CSW={"Tout":"Vyote","Téléphones":"Simu","Maison":"Nyumba","Mode":"Mavazi","Moto & vélo":"Pikipiki na baiskeli","Électro":"Umeme","Autre":"Nyingine"};
var CEN={"Tout":"All","Téléphones":"Phones","Maison":"Home","Mode":"Fashion","Moto & vélo":"Motorcycles & bikes","Électro":"Electronics","Autre":"Other"};
var T={fr:{
h1:"Tout a droit à une <em>seconde</em> vie.",hp:"Achète malin, vends vite. Un message WhatsApp suffit.",st:"Bukavu<br>d’abord ✦<br>partout<br>ensuite",q:"Cherche un téléphone, un canapé, une moto…",pub:"＋ Publier une annonce",login:"Se connecter",hi:"Connecté·e : ",
empty:"Rien ici pour l’instant.<br>Sois la première personne à publier !",sel:"Vendeur·se sur Soldex",wa:"💬 Écrire sur WhatsApp",safe:"Rencontre dans un lieu public et vérifie l’objet avant de payer.",
msg:function(x){return"Bonjour, je suis intéressé(e) par « "+x+" » sur Soldex."},
sut:"Crée ton compte",sus:"Ton numéro WhatsApp permet aux acheteurs de te contacter directement.",sun:"Ton prénom",sup:"Ex. Aline",suw:"Numéro WhatsApp",suwp:"Ex. 099 000 0000 ou +243…",go:"Continuer",err:"Entre ton prénom et un numéro WhatsApp valide.",
ft:"Nouvelle annonce",fs:"3 photos suffisent. Prends-les comme tu veux, Soldex les recadre pour toi.",sl:["Face","Détail","Ensemble"],tip:"Face = vue principale · Détail = un zoom · Ensemble = vue d’ensemble",
ti:"Titre",tp:"Ex. Télévision 43 pouces",pr:"Prix",cu:"Devise",ca:"Catégorie",qu:"Quartier",qp:"Ex. Nyawera, Ibanda, Kadutu…",ok:"Publier sur Soldex",dq:"Centre-ville"},
en:{
h1:"Everything deserves a <em>second</em> life.",hp:"Buy smart, sell fast. One WhatsApp message is all it takes.",st:"Bukavu<br>first ✦<br>everywhere<br>next",q:"Search for a phone, sofa, motorcycle…",pub:"＋ Publish a listing",login:"Sign in",hi:"Signed in: ",
empty:"Nothing here yet.<br>Be the first person to publish!",sel:"Seller on Soldex",wa:"💬 Message on WhatsApp",safe:"Meet in a public place and inspect the item before paying.",
msg:function(x){return"Hello, I am interested in “"+x+"” on Soldex."},
sut:"Create your account",sus:"Your WhatsApp number lets buyers contact you directly.",sun:"Your first name",sup:"Ex. Aline",suw:"WhatsApp number",suwp:"Ex. 099 000 0000 or +243…",go:"Continue",err:"Enter your name and a valid WhatsApp number.",
ft:"New listing",fs:"Three photos are enough. Take them your way; Soldex will crop them for you.",sl:["Front","Detail","Full view"],tip:"Front = main view · Detail = close-up · Full view = overall view",
ti:"Title",tp:"Ex. 43-inch television",pr:"Price",cu:"Currency",ca:"Category",qu:"Neighborhood",qp:"Ex. Nyawera, Ibanda, Kadutu…",ok:"Publish on Soldex",dq:"City center"},
sw:{
h1:"Kila kitu kina haki ya maisha <em>ya pili</em>.",hp:"Nunua kwa akili, uza haraka. Ujumbe mmoja wa WhatsApp unatosha.",st:"Bukavu<br>kwanza ✦<br>kila mahali<br>baadaye",q:"Tafuta simu, kochi, pikipiki…",pub:"＋ Weka tangazo",login:"Ingia",hi:"Umeingia : ",
empty:"Hakuna kitu hapa bado.<br>Kuwa wa kwanza kuweka tangazo !",sel:"Muuzaji kwenye Soldex",wa:"💬 Andika kwa WhatsApp",safe:"Kutana mahali pa watu wengi na kagua kitu kabla ya kulipa.",
msg:function(x){return"Habari, nina nia ya « "+x+" » kwenye Soldex."},
sut:"Fungua akaunti yako",sus:"Namba yako ya WhatsApp inawaruhusu wanunuzi kukuandikia moja kwa moja.",sun:"Jina lako",sup:"Mfano: Aline",suw:"Namba ya WhatsApp",suwp:"Mfano: 099... au +243…",go:"Endelea",err:"Andika jina lako na namba sahihi ya WhatsApp.",
ft:"Tangazo jipya",fs:"Picha 3 zinatosha. Piga kama unavyopenda, Soldex itazikata kwa ajili yako.",sl:["Mbele","Karibu","Nyuma"],tip:"Mbele = picha kuu · Karibu = picha ya karibu · Nyuma = picha nzima",
ti:"Kichwa",tp:"Mfano: Televisheni inchi 43",pr:"Bei",cu:"Sarafu",ca:"Aina",qu:"Mtaa",qp:"Mfano: Nyawera, Ibanda, Kadutu…",ok:"Weka kwenye Soldex",dq:"Katikati ya mji"}};
var L="fr",th=null,me=null;
window.normalizeWhatsApp=function normalizeWhatsApp(value,defaultCode){
  var digits=String(value||"").replace(/\D/g,"");
  if(!digits)return "";
  if(digits.indexOf("250")===0||digits.indexOf("243")===0)return digits;
  var code=defaultCode==="250"||defaultCode==="243"?defaultCode:"250";
  if(defaultCode==="none")return digits;
  if(digits.charAt(0)==="0")digits=digits.slice(1);
  return code+digits;
}
try{me=JSON.parse(localStorage.getItem("sx_me")||"null");L=localStorage.getItem("sx_l")||"fr";th=localStorage.getItem("sx_t")}catch(e){}
if(me&&me.w)me.w=window.normalizeWhatsApp(me.w,"250");
if(L!="sw"&&L!="en")L="fr";
if(th!="light"&&th!="dark")th=null;
var $=function(s){return document.querySelector(s)};
function t(k){var value=T[L]&&T[L][k];return value!==undefined?value:(T.fr&&T.fr[k]!==undefined?T.fr[k]:String(k))}
function cl(c){return L=="sw"?CSW[c]:L=="en"?CEN[c]:c}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function save(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function theme(){var r=document.documentElement;if(th)r.setAttribute("data-theme",th);else r.removeAttribute("data-theme")}
function i18n(){document.documentElement.lang=L;document.querySelectorAll("[data-i]").forEach(function(e){e.innerHTML=t(e.dataset.i)});document.querySelectorAll("[data-p]").forEach(function(e){e.placeholder=t(e.dataset.p)});document.querySelectorAll("[data-a]").forEach(function(e){e.setAttribute("aria-label",t(e.dataset.a))});if(document.body&&document.body.dataset.titleKey)document.title=t(document.body.dataset.titleKey)}
Object.assign(T.fr,{create_account:"Créer un compte",login_account:"Se connecter",login_title:"Retrouve ton compte",login_sub:"Entre ton prénom et ton numéro WhatsApp.",login_error:"Compte introuvable. Vérifie ton nom et ton numéro.",logout_confirm:"Voulez-vous vraiment vous déconnecter ?",wa_country:"Indicatif",wa_rwanda:"+250 Rwanda",wa_rdc:"+243 RDC",wa_none:"Sans indicatif",upload_loading:"Téléversement…",upload_error:"Impossible de téléverser le fichier.",upload_publish:"Publication…",back:"← Retour",filters:"Filtrer",filter_title:"Affiner les annonces",price_max:"Prix maximum",neighborhood:"Quartier",sort:"Trier",sort_recent:"Plus récent",sort_low:"Prix croissant",sort_high:"Prix décroissant",favorites_only:"Favoris uniquement",apply_filters:"Voir les résultats",clear_filters:"Réinitialiser",mt:"Apparence",ms:"Choisis comment Soldex s’affiche.",m_l:"Clair",m_d:"Sombre",m_a:"Automatique",m_as:"Suit le réglage de ton téléphone",lt:"Langue",ls:"Choisis ta langue.",hello:"Bonjour",home:"Aller aux annonces",out:"Se déconnecter",pubok:"Annonce publiée sur cet appareil.",pubsave:"Annonce ajoutée pour cette session. La mémoire du navigateur est pleine.",nav_home:"Accueil",nav_publish:"Publier",nav_account:"Compte",account_required:"Connecte-toi pour publier une annonce.",favorite:"Favori",search:"Recherche",navigation:"Navigation",main_navigation:"Navigation principale",page_home:"Soldex — La seconde vie de tout",page_account:"Soldex — Compte",page_mode:"Soldex — Mode",page_language:"Soldex — Langue"});
Object.assign(T.en,{create_account:"Create account",login_account:"Sign in",login_title:"Recover your account",login_sub:"Enter your name and WhatsApp number.",login_error:"Account not found. Check your name and number.",logout_confirm:"Do you really want to sign out?",wa_country:"Country code",wa_rwanda:"+250 Rwanda",wa_rdc:"+243 RDC",wa_none:"No country code",upload_loading:"Uploading…",upload_error:"Unable to upload the file.",upload_publish:"Publishing…",back:"← Back",filters:"Filter",filter_title:"Refine listings",price_max:"Maximum price",neighborhood:"Neighborhood",sort:"Sort",sort_recent:"Newest",sort_low:"Lowest price",sort_high:"Highest price",favorites_only:"Favorites only",apply_filters:"View results",clear_filters:"Reset filters",mt:"Appearance",ms:"Choose how Soldex looks.",m_l:"Light",m_d:"Dark",m_a:"Automatic",m_as:"Follows your phone setting",lt:"Language",ls:"Choose your language.",hello:"Hello",home:"Go to listings",out:"Sign out",pubok:"Listing published on this device.",pubsave:"Listing added for this session. Browser storage is full.",nav_home:"Home",nav_publish:"Publish",nav_account:"Account",account_required:"Sign in to publish a listing.",favorite:"Favorite",search:"Search",navigation:"Navigation",main_navigation:"Main navigation",page_home:"Soldex — Give everything a second life",page_account:"Soldex — Account",page_mode:"Soldex — Appearance",page_language:"Soldex — Language"});
Object.assign(T.sw,{create_account:"Fungua akaunti",login_account:"Ingia",login_title:"Rejesha akaunti yako",login_sub:"Weka jina lako na nambari ya WhatsApp.",login_error:"Akaunti haijapatikana. Angalia jina na nambari yako.",logout_confirm:"Je, kweli unataka kutoka?",wa_country:"Nambari ya nchi",wa_rwanda:"+250 Rwanda",wa_rdc:"+243 RDC",wa_none:"Hakuna nambari ya nchi",upload_loading:"Inapakia…",upload_error:"Haiwezekani kupakia faili.",upload_publish:"Inachapisha…",back:"← Rudi",filters:"Chuja",filter_title:"Chuja matangazo",price_max:"Bei ya juu",neighborhood:"Mtaa",sort:"Panga",sort_recent:"Jipya zaidi",sort_low:"Bei ndogo kwanza",sort_high:"Bei kubwa kwanza",favorites_only:"Matangazo yaliyopendwa",apply_filters:"Onyesha matokeo",clear_filters:"Futa uchujaji",mt:"Mwonekano",ms:"Chagua jinsi Soldex inavyoonekana.",m_l:"Mwanga",m_d:"Giza",m_a:"Kiotomatiki",m_as:"Inafuata mpangilio wa simu yako",lt:"Lugha",ls:"Chagua lugha yako.",hello:"Habari",home:"Nenda kwenye matangazo",out:"Toka",pubok:"Tangazo limewekwa kwenye kifaa hiki.",pubsave:"Tangazo limeongezwa kwa kipindi hiki. Kumbukumbu ya kivinjari imejaa.",nav_home:"Nyumbani",nav_publish:"Weka",nav_account:"Akaunti",account_required:"Ingia ili kuweka tangazo.",favorite:"Pendwa",search:"Tafuta",navigation:"Urambazaji",main_navigation:"Urambazaji kuu",page_home:"Soldex — Maisha ya pili kwa kila kitu",page_account:"Soldex — Akaunti",page_mode:"Soldex — Mwonekano",page_language:"Soldex — Lugha"});
theme();
var toastTimer;
function toast(message){
  var el=document.querySelector("#toast");
  if(!el){el=document.createElement("div");el.id="toast";el.className="toast";el.setAttribute("role","status");el.setAttribute("aria-live","polite");document.body.appendChild(el)}
  el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.classList.remove("show")},3500)
}
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}