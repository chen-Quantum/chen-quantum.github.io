// Run after the Astro build with: node scripts/check-studies.mjs
import { readFileSync, statSync, readdirSync } from "node:fs";
import { strict as assert } from "node:assert";

const text = path => readFileSync(new URL("../"+path,import.meta.url),"utf8");
const studies = JSON.parse(text("src/data/studies.json"));
const index = text("dist/projects/index.html");
const urls = new Set(JSON.parse(text("dist/search-index.json")).map(r=>r.url));
const sitemap = text("dist/sitemap.xml");
const films = new Set();
const projects = JSON.parse(text("scripts/project-sources.json"));
for (const [repo, pin] of Object.entries(projects)) {
  const url = 'href="https://github.com/chen-Quantum/' + repo + '"';
  assert(index.includes(url), "Missing repository on project index: " + repo);
  assert(text("dist/projects/"+pin.project+"/index.html").includes(url), "Missing repository for " + pin.project);
}
for(const [id,study] of Object.entries(studies)){
  const path = "/projects/"+id+"/";
  const html = text("dist"+path+"index.html");
  assert(index.includes('href="'+path+'"'),"No project link for "+id);
  assert(urls.has(path),"Missing search entry "+id);
  assert(sitemap.includes(path+"</loc>"),"Missing sitemap URL "+id);
  assert(studies[study.related] && study.related !== id,"Invalid related work "+id);
  assert(!films.has(study.film),"Duplicate film "+study.film);
  films.add(study.film);
  const file = "/studies/films/"+study.film;
  for(const ext of [".mp4",".vtt",".webp"]){
    assert(html.includes(file+ext),"Missing media reference "+file+ext);
    const stat = statSync(new URL("../dist"+file+ext,import.meta.url));
    assert(stat.size > 90,"Empty media "+file+ext);
  }
  for(const section of ["idea","lab","results","resources","cite"]){
    assert(html.includes('id="'+section+'"'),id+" missing "+section);
  }
  const {labs} = await import("../public/studies/labs/"+id+".js");
  assert.equal(typeof labs[id],"function","Missing interactive for "+id);
  assert(study.table.every(row=>row.length===study.table[0].length),"Inconsistent table in "+id);
}
console.log("Verified "+films.size+" project pages, films, interactive modules and discovery links.");

// Check the public preview itself as well as unlinked files copied by Astro.
const previewIds = ["shuffle-scope", "adaptive-stabilizer-readout", "crisp-memory-preview",
  "second-cut", "qbrl", "qmeasure-flow", "coupler-atlas", "after-the-click"];
for (const id of previewIds) {
  const html = text("dist/projects/"+id+"/index.html");
  assert(!/href\s*=\s*["'][^"']*\.(pdf|tex|zip|csv|npz|py|ipynb)(?:[?#][^"']*)?["']/i.test(html),
    "Unexpected document link in preview "+id);
}
for (const folder of ["projects", "studies", "second-cut"]) {
  const paths = readdirSync(new URL("../dist/"+folder+"/",import.meta.url), {recursive: true});
  for (const path of paths) {
    if (folder === "studies" && !previewIds.some(id => path.toLowerCase().includes(id))) continue;
    assert(!/\.(pdf|tex|zip|csv|npz|py|ipynb)$/i.test(path), "Unexpected preview asset "+path);
  }
}
console.log("Verified demo pages and checked for manuscript links and downloads.");
