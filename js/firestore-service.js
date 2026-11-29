import { db, auth } from "./firebase.js";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const usersRef = collection(db, "users");
const listingsRef = collection(db, "listings");

export async function saveUserProfile(profile) {
  if(!auth.currentUser)throw new Error("auth/invalid-credential");
  await setDoc(doc(db, "users", auth.currentUser.uid), {
    name: profile.name,
    whatsapp: profile.whatsapp,
    createdAt: serverTimestamp()
  });
}

export async function getUserProfile(uid) {
  var snapshot=await getDoc(doc(db, "users", uid||auth.currentUser?.uid));
  if(!snapshot.exists())return null;
  var data=snapshot.data();
  return { id:snapshot.id, name:data.name, whatsapp:data.whatsapp };
}

export async function publishListing(listing) {
  if(!auth.currentUser)throw new Error("auth/invalid-credential");
  var id=await addDoc(listingsRef, {
    ownerId:auth.currentUser.uid,
    sellerName:listing.sellerName,
    sellerWhatsapp:listing.sellerWhatsapp,
    title:listing.title,
    price:listing.price,
    currency:listing.currency,
    category:listing.category,
    quarter:listing.quarter,
    photos:listing.photos,
    interestedCount:0,
    createdAt:serverTimestamp()
  });
  return id.id;
}

export function subscribeListings(callback, onError) {
  return onSnapshot(query(listingsRef, orderBy("createdAt", "desc")), function(snapshot){
    var listings=[];
    snapshot.forEach(function(item){
      var data=item.data();
      listings.push({
        id:item.id,
        custom:true,
        ownerId:data.ownerId,
        s:data.sellerName,
        w:data.sellerWhatsapp,
        sellerWhatsapp:data.sellerWhatsapp,
        t:data.title,
        p:data.price,
        c:data.currency,
        cat:data.category,
        q:data.quarter,
        ph:data.photos,
        interestedCount:Number(data.interestedCount)||0
      });
    });
    callback(listings);
  },onError);
}

async function updateListingInterest(id, action, value) {
  if(!auth.currentUser)throw new Error("auth/unauthenticated");
  var userId=auth.currentUser.uid;
  var listingRef=doc(db,"listings",id);
  var interactionRef=doc(db,"listings",id,"interactions",userId);
  return runTransaction(db,async function(transaction){
    var listingSnapshot=await transaction.get(listingRef);
    var interactionSnapshot=await transaction.get(interactionRef);
    if(!listingSnapshot.exists())throw new Error("listing/not-found");
    var listing=listingSnapshot.data();
    if(listing.ownerId===userId)throw new Error("listing/owner-cannot-count-interest");
    var previous=interactionSnapshot.exists()?interactionSnapshot.data():{};
    var next={
      liked:action==="like"?!!value:previous.liked===true,
      whatsappClicked:previous.whatsappClicked===true||action==="whatsapp"
    };
    var wasInterested=previous.liked===true||previous.whatsappClicked===true;
    var isInterested=next.liked||next.whatsappClicked;
    var count=Number(listing.interestedCount)||0;
    if(!wasInterested&&isInterested)count++;
    if(wasInterested&&!isInterested)count=Math.max(0,count-1);
    transaction.set(interactionRef,{
      liked:next.liked,
      whatsappClicked:next.whatsappClicked,
      updatedAt:serverTimestamp()
    });
    if(count!==(Number(listing.interestedCount)||0))transaction.update(listingRef,{interestedCount:count});
    return count;
  });
}

export function setListingLiked(id, liked) {
  return updateListingInterest(id,"like",liked);
}

export function recordWhatsAppInterest(id) {
  return updateListingInterest(id,"whatsapp",true);
}

export async function updateListing(id, changes) {
  if(!auth.currentUser)throw new Error("auth/invalid-credential");
  var snapshot=await getDoc(doc(db, "listings", id));
  if(!snapshot.exists()||snapshot.data().ownerId!==auth.currentUser.uid)throw new Error("Vous ne pouvez modifier que vos propres annonces.");
  await updateDoc(doc(db, "listings", id), {
    title:changes.title,
    price:changes.price,
    currency:changes.currency,
    category:changes.category,
    quarter:changes.quarter
  });
}

export async function removeListing(id) {
  if(!auth.currentUser)throw new Error("auth/invalid-credential");
  var snapshot=await getDoc(doc(db, "listings", id));
  if(!snapshot.exists())return;
  if(snapshot.data().ownerId!==auth.currentUser.uid)throw new Error("Vous ne pouvez supprimer que vos propres annonces.");
  await deleteDoc(doc(db, "listings", id));
}

window.SoldexFirestore = {
  saveUserProfile,
  getUserProfile,
  publishListing,
  subscribeListings,
  setListingLiked,
  recordWhatsAppInterest,
  updateListing,
  removeListing
};
