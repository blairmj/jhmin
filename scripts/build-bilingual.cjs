const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const write = (file, value) => fs.writeFileSync(path.join(root, file), value, "utf8");
const digest = value => crypto.createHash("sha256").update(value).digest("hex").slice(0, 10);
const data = JSON.parse(read("src/content.ko.json"));
const english = JSON.parse(read("src/en.json"));
const missing = new Set();
function check(value) {
  if (typeof value === "string" && /[가-힣]/.test(value) && !english[value]) missing.add(value);
  else if (Array.isArray(value)) value.forEach(check);
  else if (value && typeof value === "object") Object.values(value).forEach(check);
}
check(data);
if (missing.size) throw new Error("Missing translations: " + JSON.stringify([...missing]));
const vendorName = "vendor-ebd6c98f80.js";
if (!fs.existsSync(path.join(root, "assets", vendorName))) throw new Error("Existing React runtime is missing");
const localizedContent = "export const content = " + JSON.stringify(data, null, 2) +
  ";\nexport const english = " + JSON.stringify(english, null, 2) + ";\n";
const contentName = "content-" + digest(localizedContent) + ".js";
write("assets/" + contentName, localizedContent);
const app = read("src/app.js").replace("__VENDOR__", "./" + vendorName).replace("__CONTENT__", "./" + contentName);
const appName = "app-" + digest(app) + ".js";
write("assets/" + appName, app);
const css = read("src/language.css");
const cssName = "language-" + digest(css) + ".css";
write("assets/" + cssName, css);
let html = read("src/index.template.html");
html = html.replace("__APP__", "./assets/" + appName).replace("__LANGUAGE_CSS__", "./assets/" + cssName);
// Render the existing homepage content into the initial response as well as React.
// Search crawlers and visitors without JavaScript can read the same public profile.
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const e = escapeHtml;
const initialHome = `<main id="seo-prerender">
  <section class="hero"><div class="inner hero-grid"><div>
    <p class="eyebrow">${e(data.profile.areas)}</p>
    <h1 class="hero-name">${e(data.profile.name)}</h1>
    <p class="hero-summary sent">${e(data.profile.summary)}</p>
  </div></div></section>
  <section class="section"><div class="inner">
    <div class="section-row"><h2 class="section-title">대표 경력</h2><a class="more" href="./career?lang=ko">경력 상세보기</a></div>
    <ul class="timeline-mini">${data.careers.map(job => `<li><span class="period">${e(job.period)}</span><span class="org">${e(job.org)}</span><span class="role">${e(data.careerSummaries[job.id])}</span></li>`).join("")}</ul>
  </div></section>
  <section class="section alt"><div class="inner">
    <div class="section-row"><h2 class="section-title">대표 프로젝트</h2><a class="more" href="./projects?lang=ko">프로젝트 상세보기</a></div>
    <ul class="card-grid">${data.projects.map(project => `<li><a class="card" href="./projects?lang=ko#${encodeURIComponent(project.id)}"><span class="card-meta">${e(project.category)} · ${e(project.period)}</span><span class="card-title">${e(project.title)}</span><span class="card-body">${e(project.summary)}</span></a></li>`).join("")}</ul>
  </div></section>
</main>`;
const bootRoot = /<div id="root">.*?<\/div>(?=\r?\n    <script>\/\* boot-shell)/;
if (!bootRoot.test(html)) throw new Error("Initial homepage placeholder not found");
html = html.replace(bootRoot, `<div id="root">${initialHome}</div>`);
write("index.html", html);
console.log(JSON.stringify({ vendor: vendorName, content: contentName, app: appName, css: cssName,
  careers: data.careers.length, projects: data.projects.length, translations: Object.keys(english).length, missingTranslations: missing.size }, null, 2));

