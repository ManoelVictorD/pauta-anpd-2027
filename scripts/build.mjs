import { cpSync, mkdirSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
for (const item of ["index.html", "src", "public", "robots.txt", "sitemap.xml"]) {
  cpSync(item, `dist/${item}`, { recursive: true });
}
cpSync("public/.well-known", "dist/.well-known", { recursive: true });
console.log("build OK: dist/ pronto para Pages");
