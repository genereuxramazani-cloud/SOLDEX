/* Soldex — partagé par toutes les pages : textes FR/SW, langue, mode, compte */

var CATS=["Tout","Téléphones","Maison","Mode","Moto & vélo","Électro","Autre"];
var CSW={"Tout":"Vyote","Téléphones":"Simu","Maison":"Nyumba","Mode":"Mavazi","Moto & vélo":"Pikipiki na baiskeli","Électro":"Umeme","Autre":"Nyingine"};
var T={fr:{
h1:"Tout a droit à une <em>seconde</em> vie.",hp:"Achète malin, vends vite. Un message WhatsApp suffit.",st:"Bukavu<br>d’abord ✦<br>partout<br>ensuite",q:"Cherche un téléphone, un canapé, une moto…",pub:"＋ Publier une annonce",login:"Se connecter",hi:"Connecté·e : ",
empty:"Rien ici pour l’instant.<br>Sois la première personne à publier !",sel:"Vendeur·se sur Soldex",wa:"💬 Écrire sur WhatsApp",safe:"Rencontre dans un lieu public et vérifie l’objet avant de payer.",
msg:function(x){return"Bonjour, je suis intéressé(e) par « "+x+" » sur Soldex."},
sut:"Crée ton compte",sus:"Ton numéro WhatsApp permet aux acheteurs de te contacter directement.",sun:"Ton prénom",sup:"Ex. Aline",suw:"Numéro WhatsApp",suwp:"Ex. 099 000 0000 ou +243…",go:"Continuer",err:"Entre ton prénom et un numéro WhatsApp valide.",
ft:"Nouvelle annonce",fs:"3 photos suffisent. Prends-les comme tu veux, Soldex les recadre pour toi.",sl:["Face","Détail","Ensemble"],tip:"Face = vue principale · Détail = un zoom · Ensemble = vue d’ensemble",
ti:"Titre",tp:"Ex. Télévision 43 pouces",pr:"Prix",cu:"Devise",ca:"Catégorie",qu:"Quartier",qp:"Ex. Nyawera, Ibanda, Kadutu…",ok:"Publier sur Soldex",dq:"Centre-ville"},
sw:{
h1:"Kila kitu kina haki ya maisha <em>ya pili</em>.",hp:"Nunua kwa akili, uza haraka. Ujumbe mmoja wa WhatsApp unatosha.",st:"Bukavu<br>kwanza ✦<br>kila mahali<br>baadaye",q:"Tafuta simu, kochi, pikipiki…",pub:"＋ Weka tangazo",login:"Ingia",hi:"Umeingia : ",
empty:"Hakuna kitu hapa bado.<br>Kuwa wa kwanza kuweka tangazo !",sel:"Muuzaji kwenye Soldex",wa:"💬 Andika kwa WhatsApp",safe:"Kutana mahali pa watu wengi na kagua kitu kabla ya kulipa.",
msg:function(x){return"Habari, nina nia ya « "+x+" » kwenye Soldex."},
sut:"Fungua akaunti yako",sus:"Namba yako ya WhatsApp inawaruhusu wanunuzi kukuandikia moja kwa moja.",sun:"Jina lako",sup:"Mfano: Aline",suw:"Namba ya WhatsApp",suwp:"Mfano: 099... au +243…",go:"Endelea",err:"Andika jina lako na namba sahihi ya WhatsApp.",
ft:"Tangazo jipya",fs:"Picha 3 zinatosha. Piga kama unavyopenda, Soldex itazikata kwa ajili yako.",sl:["Mbele","Karibu","Nyuma"],tip:"Mbele = picha kuu · Karibu = picha ya karibu · Nyuma = picha nzima",
ti:"Kichwa",tp:"Mfano: Televisheni inchi 43",pr:"Bei",cu:"Sarafu",ca:"Aina",qu:"Mtaa",qp:"Mfano: Nyawera, Ibanda, Kadutu…",ok:"Weka kwenye Soldex",dq:"Katikati ya mji"}};
var L="fr",th=null,me=null;
try{me=JSON.parse(localStorage.getItem("sx_me")||"null");L=localStorage.getItem("sx_l")||"fr";th=localStorage.getItem("sx_t")}catch(e){}
if(L!="sw")L="fr";
if(th!="light"&&th!="dark")th=null;
var $=function(s){return document.querySelector(s)};
function t(k){return T[L][k]}
function cl(c){return L=="sw"?CSW[c]:c}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function save(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function theme(){var r=document.documentElement;if(th)r.setAttribute("data-theme",th);else r.removeAttribute("data-theme")}
function i18n(){document.documentElement.lang=L;document.querySelectorAll("[data-i]").forEach(function(e){e.innerHTML=t(e.dataset.i)});document.querySelectorAll("[data-p]").forEach(function(e){e.placeholder=t(e.dataset.p)})}
Object.assign(T.fr,{back:"← Retour",mt:"Apparence",ms:"Choisis comment Soldex s’affiche.",m_l:"Clair",m_d:"Sombre",m_a:"Automatique",m_as:"Suit le réglage de ton téléphone",lt:"Langue",ls:"Choisis ta langue.",hello:"Bonjour",home:"Aller aux annonces",out:"Se déconnecter",pubok:"Annonce publiée sur cet appareil.",pubsave:"Annonce ajoutée pour cette session. La mémoire du navigateur est pleine.",nav_home:"Accueil",nav_publish:"Publier",nav_account:"Compte",account_required:"Connecte-toi pour publier une annonce."});
Object.assign(T.sw,{back:"← Rudi",mt:"Mwonekano",ms:"Chagua jinsi Soldex inavyoonekana.",m_l:"Mwanga",m_d:"Giza",m_a:"Kiotomatiki",m_as:"Inafuata mpangilio wa simu yako",lt:"Lugha",ls:"Chagua lugha yako.",hello:"Habari",home:"Nenda kwenye matangazo",out:"Toka",pubok:"Tangazo limewekwa kwenye kifaa hiki.",pubsave:"Tangazo limeongezwa kwa kipindi hiki. Kumbukumbu ya kivinjari imejaa.",nav_home:"Nyumbani",nav_publish:"Weka",nav_account:"Akaunti",account_required:"Ingia ili kuweka tangazo."});
theme();
var toastTimer;
function toast(message){
  var el=document.querySelector("#toast");
  if(!el){el=document.createElement("div");el.id="toast";el.className="toast";el.setAttribute("role","status");el.setAttribute("aria-live","polite");document.body.appendChild(el)}
  el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.classList.remove("show")},3500)
}
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}