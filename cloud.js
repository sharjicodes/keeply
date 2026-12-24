import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  browserPopupRedirectResolver,
  inMemoryPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
let auth, store;
export function setup(config) {
  const app = initializeApp(config);
  auth = initializeAuth(app, {
    persistence: inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });
  store = getFirestore(app);
}
export async function login() {
  const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
  return user.email;
}
export function logout() {
  return signOut(auth);
}
function ref() {
  return doc(store, "keeplyLibraries", auth.currentUser.uid);
}
export async function read() {
  const snap = await getDocFromServer(ref());
  return snap.data();
}
export async function upload(db, previous) {
  const payload = JSON.stringify(db);
  if (new TextEncoder().encode(payload).length > 900000)
    throw Error("This library exceeds 900 KB. Export it locally instead.");
  const location = ref();
  await runTransaction(store, async (tx) => {
    const snap = await tx.get(location);
    if (snap.data()?.payload !== previous?.payload)
      throw Error("Cloud copy changed. Reopen sync to review it.");
    tx.set(location, { payload, updated: serverTimestamp() });
  });
}
