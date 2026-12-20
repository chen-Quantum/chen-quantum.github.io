// Run after the Astro build with: node scripts/check-studies.mjs
import { readFileSync, statSync } from "node:fs";
import { strict as assert } from "node:assert";

const text = path => readFileSync(new URL("../"+path,import.meta.url),"utf8");
const studies = JSON.parse(text("src/data/studies.json"));
const index = text("dist/projects/index.html");
const urls = new Set(JSON.parse(text("dist/search-index.json")).map(r=>r.url));
const sitemap = text("dist/sitemap.xml");
const films = new Set();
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
  const {labs} = await import("../public/studies/labs/"+study.module+".js");
  assert.equal(typeof labs[id],"function","Missing interactive for "+id);
  assert(study.table.every(row=>row.length===study.table[0].length),"Inconsistent table in "+id);
}
console.log("Verified "+films.size+" project pages, films, interactive modules and discovery links.");
