import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, updateDoc, doc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDAsHHrs8OPyzlu_9dZdMP2qbHIS06ZH5g",
  authDomain: "whispr-c5741.firebaseapp.com",
  projectId: "whispr-c5741",
  storageBucket: "whispr-c5741.firebasestorage.app",
  messagingSenderId: "698779049044",
  appId: "1:698779049044:web:f3dfce08f51824e92f21c1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function showFeedUI() {
  const loginBox = document.getElementById("loginBox");
  const feedBox = document.getElementById("feedBox");
  if (loginBox) loginBox.style.display = "none";
  if (feedBox) feedBox.style.display = "block";
}

async function ensureAnonUser() {
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}

window.login = async function () {
  try {
    await ensureAnonUser();
    showFeedUI();
    await window.showPosts();
    await window.loadPolls();
  } catch (err) {
    const errEl = document.getElementById("loginError");
    if (errEl) errEl.textContent = err.message;
    console.error(err);
  }
};

window.logout = async function () {
  showFeedUI();
  alert("Anonymous session active");
};

window.post = async function () {
  const category = document.getElementById("category")?.value || "General";
  const title = (document.getElementById("title")?.value || "").trim();
  const message = (document.getElementById("message")?.value || "").trim();
  if (!message) { alert("Write a message first"); return; }
  try {
    const user = await ensureAnonUser();
    await addDoc(collection(db, "Posts"), { category, title, text: message, uid: user.uid, createdAt: serverTimestamp() });
    document.getElementById("title").value = "";
    document.getElementById("message").value = "";
    await window.showPosts();
  } catch (err) { console.error(err); alert("Post save failed: " + err.message); }
};

window.showPosts = async function () {
  const list = document.getElementById("posts");
  if (!list) return;
  const filterCat = document.getElementById("filterCat")?.value || "All";
  try {
    const q = query(collection(db, "Posts"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    list.innerHTML = "";
    snapshot.forEach((d) => {
      const data = d.data();
      if (filterCat !== "All" && data.category !== filterCat) return;
      const card = document.createElement("div");
      const heading = data.title ? data.title + " (" + (data.category || "General") + ")" : (data.category || "General");
      card.textContent = "[" + heading + "] Anonymous: " + (data.text || "");
      list.appendChild(card);
    });
  } catch (err) { console.error("Load posts error:", err); }
};

window.createPoll = async function () {
  const question = (document.getElementById("pollQ")?.value || "").trim();
  const opt1 = (document.getElementById("opt1")?.value || "").trim();
  const opt2 = (document.getElementById("opt2")?.value || "").trim();
  if (!question || !opt1 || !opt2) { alert("Enter poll question and both options"); return; }
  try {
    const user = await ensureAnonUser();
    await addDoc(collection(db, "Polls"), { question, options: [{ label: opt1, votes: 0 }, { label: opt2, votes: 0 }], uid: user.uid, createdAt: serverTimestamp() });
    document.getElementById("pollQ").value = "";
    document.getElementById("opt1").value = "";
    document.getElementById("opt2").value = "";
    await window.loadPolls();
  } catch (err) { console.error(err); alert("Poll save failed: " + err.message); }
};

window.votePoll = async function (pollId, optionIndex) {
  try {
    await ensureAnonUser();
    const snap = await getDocs(collection(db, "Polls"));
    const target = snap.docs.find((x) => x.id === pollId);
    if (!target) return;
    const options = [...(target.data().options || [])];
    if (!options[optionIndex]) return;
    options[optionIndex].votes = (options[optionIndex].votes || 0) + 1;
    await updateDoc(doc(db, "Polls", pollId), { options });
    await window.loadPolls();
  } catch (err) { console.error(err); alert("Vote failed: " + err.message); }
};

window.loadPolls = async function () {
  const list = document.getElementById("polls");
  if (!list) return;
  try {
    const q = query(collection(db, "Polls"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    list.innerHTML = "";
    snapshot.forEach((d) => {
      const data = d.data();
      const wrap = document.createElement("div");
      const title = document.createElement("p");
      title.textContent = data.question || "Poll";
      wrap.appendChild(title);
      (data.options || []).forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.textContent = opt.label + " (" + (opt.votes || 0) + ")";
        btn.onclick = () => window.votePoll(d.id, i);
        wrap.appendChild(btn);
      });
      list.appendChild(wrap);
    });
  } catch (err) { console.error(err); }
};