function login(){
  let email = document.getElementById("email").value.trim();
  if(!email.endsWith("@iitism.ac.in")){
    document.getElementById("loginError").innerText = "Only @iitism.ac.in emails allowed";
    return;
  }
  document.getElementById("loginBox").style.display="none";
  document.getElementById("feedBox").style.display="block";
}
function logout(){
  document.getElementById("feedBox").style.display="none";
  document.getElementById("loginBox").style.display="block";
}
let posts = JSON.parse(localStorage.getItem("posts")) || [];
let polls = JSON.parse(localStorage.getItem("polls")) || [];

function post(){
  let t = document.getElementById("title").value;
  let m = document.getElementById("message").value;
  let c = document.getElementById("category").value;
 if(t.trim()=="" || m.trim()==""){ alert("Write title and message"); return; }
  posts.push({title:t, message:m, cat:c});
  localStorage.setItem("posts", JSON.stringify(posts));
  document.getElementById("title").value="";
  document.getElementById("message").value="";
  showPosts();
}
function deletePost(i){
  posts.splice(i,1);
  localStorage.setItem("posts", JSON.stringify(posts));
  showPosts();
}
function showPosts(){
  let box = document.getElementById("posts");
  let f = document.getElementById("filterCat").value;
  box.innerHTML="";
  posts.forEach(function(p,i){
    if(f!="All" && p.cat!=f) return;
    if(p.likes==undefined) p.likes=0;
    if(!p.comments) p.comments=[];
    let d = document.createElement("div");
    d.className = "post-card";
    d.innerHTML = "<span class='cat'>"+p.cat+"</span><h3>"+p.title+"</h3><p>"+p.message+"</p>";
    let likeBtn = document.createElement("button");
    likeBtn.className = "like-btn";
    likeBtn.innerText = "Like ("+p.likes+")";
    likeBtn.onclick = function(){
      p.likes++;
      localStorage.setItem("posts", JSON.stringify(posts));
      showPosts();
    };
    let del = document.createElement("button");
    del.className = "del-btn";
    del.innerText = "Delete";
    del.onclick = function(){ deletePost(i); };
    d.appendChild(likeBtn); d.appendChild(del);
    p.comments.forEach(function(c){
      let p1 = document.createElement("p");
      p1.className = "comment";
      p1.innerText = c;
      d.appendChild(p1);
    });
    let cInput = document.createElement("input");
    cInput.placeholder = "Write a reply...";
    let cBtn = document.createElement("button");
    cBtn.innerText = "Reply";
    cBtn.onclick = function(){
      if(cInput.value=="") return;
      p.comments.push(cInput.value);
      localStorage.setItem("posts", JSON.stringify(posts));
      showPosts();
    };
    d.appendChild(cInput); d.appendChild(cBtn);
    box.appendChild(d);
  });
}
function createPoll(){
  let q = document.getElementById("pollQ").value;
  let o1 = document.getElementById("opt1").value;
  let o2 = document.getElementById("opt2").value;
  if(q==""||o1==""||o2==""){ alert("Fill poll"); return; }
  polls.push({q:q, o1:o1, o2:o2, v1:0, v2:0});
  localStorage.setItem("polls", JSON.stringify(polls));
  document.getElementById("pollQ").value="";
  document.getElementById("opt1").value="";
  document.getElementById("opt2").value="";
  showPolls();
}
function votePoll(i,n){
  if(n==1) polls[i].v1++; else polls[i].v2++;
  localStorage.setItem("polls", JSON.stringify(polls));
  showPolls();
}
function deletePoll(i){
  polls.splice(i,1);
  localStorage.setItem("polls", JSON.stringify(polls));
  showPolls();
}
function showPolls(){
  let box = document.getElementById("polls");
  box.innerHTML="";
  polls.forEach(function(p,i){
    let d = document.createElement("div");
    d.innerHTML = "<b>"+p.q+"</b><br>";
    let b1 = document.createElement("button");
    b1.innerText = p.o1+" - "+p.v1;
    b1.onclick = function(){ votePoll(i,1); };
    let b2 = document.createElement("button");
    b2.innerText = p.o2+" - "+p.v2;
    b2.onclick = function(){ votePoll(i,2); };
    let del = document.createElement("button");
    del.innerText = "Delete";
    del.onclick = function(){ deletePoll(i); };
    d.appendChild(b1); d.appendChild(b2); d.appendChild(del);
    box.appendChild(d);
  });
}
showPosts();
showPolls();