const $ = s => document.querySelector(s);
function add(parent, tag, text, href) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (href) {
    node.href = href;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
  }
  parent.append(node);
  return node;
}
const p = profile;
document.title = p.name + " — " + p.role;
$("#brand").textContent = p.name;
$("h1").textContent = p.name.trim().replace(" ", "\n");
$("#portrait").src = p.portrait;
$("#role").textContent = p.role;
$("#bio").textContent = p.bio;
$("#summary").textContent = p.about || p.bio;
p.education.forEach((entry,index) => add($("#education"),[0,3,5].includes(index) ? "strong" : "p",entry));
for (const [group, skills] of Object.entries(p.skills)) {
  add($("#skills"),"strong",group);
  skills.forEach(skill => add($("#skills"),"span",skill));
}
const user = p.github.trim().replace(/^https?:\/\/(www\.)?github\.com\//i,"").split("/")[0];
const links = {GitHub:user && "https://github.com/"+user,LinkedIn:p.linkedin,Email:p.email && "mailto:"+p.email,...p.links};
document.querySelectorAll(".social").forEach(box => {
  for (const [label,url] of Object.entries(links)) {
    if (url) add(box,"a",(label==="Email" && box.closest("footer") ? p.email : label)+" ↗",url);
    else if (!p.name || p.name==="Your Name") add(box,"span",label+" · pending");
  }
});
function renderProjects() {
  $("#grid").replaceChildren();
  for (const [index,item] of p.projects.entries()) {
    const card = add($("#grid"),"article","");
    const url = item.url || item.repo;
    const face = add(card,url?"a":"div","",url);
    const cover = add(face,"div",item.image?"":item.cover || item.name);
    cover.className = "cover";
    if(item.image) add(cover,"img","").src=item.image;
    add(face,"b",String(index+1).padStart(2,"0"));
    add(face,"strong",item.name+(url?" ↗":""));
    add(card,"p",item.description || item.language || "");
    if(item.url && item.repo) add(card,"a","Source ↗",item.repo);
  }
}

renderProjects();
// Enable a pending project link once its repository has content.
for (const item of p.projects.filter(project => project.pendingRepo)) {
  const path = new URL(item.pendingRepo).pathname;
  fetch("https://api.github.com/repos" + path)
    .then(response => response.ok ? response.json() : null)
    .then(repo => {
      if (repo?.size > 0) {
        item.repo = item.pendingRepo;
        renderProjects();
      }
    })
    .catch(() => {}); // Keep the project visible offline.
}
