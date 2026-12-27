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
let projects = [...p.projects,...p.archive], expanded = false;
const toggle = $("button");
function render() {
  $("#grid").replaceChildren();
  toggle.hidden = projects.length <= 3;
  toggle.textContent = expanded ? "Show less ↑" : "All projects ("+projects.length+") ↓";
  toggle.setAttribute("aria-expanded",expanded);
  const sample = !projects.length;
  const list = sample ? ["Orbit","Forma","Pulse"].map(name=>({name,description:"Sample project"})) : projects;
  for (const [index,item] of list.slice(0,expanded?list.length:3).entries()) {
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
toggle.onclick=()=>{expanded=!expanded;render();if(!expanded) $("#work").scrollIntoView()};
async function loadProjects() {
  render();
  if (!user) return;
  const status=$("#status");
  status.textContent="Loading public repositories…";
  try {
    const repos=[];
    for(let page=1;;page++) {
      const response=await fetch("https://api.github.com/users/"+encodeURIComponent(user)+"/repos?sort=updated&per_page=100&page="+page);
      if(!response.ok) throw Error();
      const batch=await response.json();
      repos.push(...batch);
      if(batch.length<100) break;
    }
    const featured=new Set(projects.flatMap(x=>[x.repo,x.url]).filter(Boolean).map(s=>s.toLowerCase().replace(/\/$/,"")));
    for(const r of repos) {
      const pending = projects.find(item => item.pendingRepo === r.html_url);
      if (pending) {
        if (r.size > 0) pending.repo = r.html_url;
        continue;
      }
      if (r.name === "my_resume" || featured.has(r.html_url.toLowerCase())) continue;
      projects.push({name:r.name,description:r.description,language:r.language,repo:r.html_url,url:/^https?:\/\//i.test(r.homepage)?r.homepage:null});
    }
    status.textContent=projects.length?"":"No public projects yet.";
    render();
  } catch {
    status.textContent="Showing saved projects. ";
    add(status,"a","View GitHub ↗",links.GitHub);
  }
}
loadProjects();


