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
write("index.html", html);
console.log(JSON.stringify({ vendor: vendorName, content: contentName, app: appName, css: cssName,
  careers: data.careers.length, projects: data.projects.length, translations: Object.keys(english).length, missingTranslations: missing.size }, null, 2));

