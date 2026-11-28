import { db, auth, ensureSignedIn } from "./firebase-config.js?v=2";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDoc,
  getDocs,
  where,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const profilesRef = collection(db, "profiles");
const listingsRef = collection(db, "listings");
function normalizeStoredWhatsApp(value) { return window.normalizeWhatsApp ? window.normalizeWhatsApp(value, "250") : String(value || "").replace(/\D/g, ""); }

function profileId(user) {
  var id=user.uid;
  localStorage.setItem("sx_profile_id", id);
  return id;
}

export async function saveProfile(profile) {
  var user=await ensureSignedIn();
  var id=profileId(user);
  var normalized=normalizeStoredWhatsApp(profile.w);
  await setDoc(doc(db, "profiles", id), {
    name: profile.n,
    whatsapp: normalized,
    ownerUid: user.uid,
    updatedAt: serverTimestamp()
}, { merge: true });
  return { id: id, n: profile.n, w: normalized };
}

export async function getProfile() {
  var user=await ensureSignedIn();
  var id = localStorage.getItem("sx_profile_id") || user.uid;
  if (!id) return null;
  var snapshot = await getDoc(doc(db, "profiles", id));
  if (!snapshot.exists()) return null;
  var data = snapshot.data();
  return { id: snapshot.id, n: data.name, w: normalizeStoredWhatsApp(data.whatsapp) };
}

export async function findProfile(name, whatsapp) {
  var normalized=normalizeStoredWhatsApp(whatsapp);
  var cleanName=String(name||"").trim();
  if(!cleanName||!normalized)return null;
  var profileQuery=query(profilesRef, where("name", "==", cleanName), where("whatsapp", "==", normalized));
  var snapshot=await getDocs(profileQuery);
  if(snapshot.empty)return null;
  var match=null;
  snapshot.forEach(function(item){
    if(!match){var data=item.data();match={id:item.id,n:data.name,w:normalizeStoredWhatsApp(data.whatsapp)}}
  });
  return match;
}

export async function deleteProfile() {
  var user=await ensureSignedIn();
  var id = localStorage.getItem("sx_profile_id") || user.uid;
  if (id) await deleteDoc(doc(db, "profiles", id));
  localStorage.removeItem("sx_profile_id");
}

export async function publishListing(listing) {
  var user=await ensureSignedIn();
  var normalized=normalizeStoredWhatsApp(listing.w);
  listing.w=normalized;
  var id = await addDoc(listingsRef, {
    title: listing.t,
    price: listing.p,
    currency: listing.c,
    category: listing.cat,
    quarter: listing.q,
    sellerName: listing.s,
    whatsapp: normalized,
    photos: listing.ph,
    custom: true,
    ownerUid: user.uid,
    createdAt: serverTimestamp()
  });
  return id.id;
}

export function subscribeListings(callback, onError) {
  return onSnapshot(query(listingsRef, orderBy("createdAt", "desc")), function (snapshot) {
    var listings = [];
    snapshot.forEach(function (item) {
      var data = item.data();
      listings.push({
        id: item.id,
        custom: true,
        t: data.title,
        p: data.price,
        c: data.currency,
        cat: data.category,
        q: data.quarter,
        s: data.sellerName,
        w: normalizeStoredWhatsApp(data.whatsapp),
        ownerUid: data.ownerUid,
        ph: data.photos
      });
    });
    callback(listings);
  }, onError);
}

export async function updateListing(id, changes) {
  var user=await ensureSignedIn();
  var snapshot=await getDoc(doc(db, "listings", id));
  if(!snapshot.exists()||snapshot.data().ownerUid!==user.uid)throw new Error("Vous ne pouvez modifier que vos propres annonces.");
  if(changes.whatsapp)changes.whatsapp=normalizeStoredWhatsApp(changes.whatsapp);
  await updateDoc(doc(db, "listings", id), changes);
}

export async function removeListing(id) {
  var user=await ensureSignedIn();
  var snapshot=await getDoc(doc(db, "listings", id));
  if(!snapshot.exists())return;
  if(snapshot.data().ownerUid!==user.uid)throw new Error("Vous ne pouvez supprimer que vos propres annonces.");
  await deleteDoc(doc(db, "listings", id));
}

window.SoldexFirestore = {
  saveProfile: saveProfile,
  getProfile: getProfile,
  findProfile: findProfile,
  deleteProfile: deleteProfile,
  publishListing: publishListing,
  subscribeListings: subscribeListings,
  updateListing: updateListing,
  removeListing: removeListing
};
