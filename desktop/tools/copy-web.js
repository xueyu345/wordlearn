/* 把网页运行所需的文件同步到 desktop/app/
 * 改了 index.html / 词库之后，重新跑一次：npm run sync
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DEST = path.resolve(__dirname, "..", "app");

const FILES = ["index.html", "words.json", "math-problems.js", "sw.js", "manifest.json", "books-en.js",
  "chinese-zone.js", "daily-workbench.js", "daily-fact.js", "pet-badges.js",
  "parent-center.js", "study-groups.js", "classroom.js", "class-papers.js"];
const DIRS = ["icons"];

function copyFile(name) {
  const src = path.join(ROOT, name);
  const dst = path.join(DEST, name);
  // 云端构建时若 checkout 的分支较旧、缺某个可选脚本，跳过而不是让整个构建挂掉
  if (!fs.existsSync(src)) {
    console.log(`  ⚠ ${name}  不存在，跳过（请确认该分支是否缺文件）`);
    return;
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  const kb = (fs.statSync(dst).size / 1024).toFixed(1);
  console.log(`  ✓ ${name}  (${kb} KB)`);
}

function copyDir(name) {
  const src = path.join(ROOT, name);
  const dst = path.join(DEST, name);
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.isFile()) fs.copyFileSync(path.join(src, entry.name), path.join(dst, entry.name));
  }
  console.log(`  ✓ ${name}/  (${fs.readdirSync(dst).length} 个文件)`);
}

console.log(`同步网页资源 → ${DEST}`);
fs.mkdirSync(DEST, { recursive: true });
FILES.forEach(copyFile);
DIRS.forEach(copyDir);

// macOS 应用图标源：electron-builder 在 macOS 上会把它自动转成 build/icon.icns
// 放这里而不是提交二进制文件，CI（GitHub Actions）checkout 后跑 sync 就能得到。
const iconSrc = path.join(ROOT, "icons", "icon-512.png");
const iconDst = path.resolve(__dirname, "..", "build", "icon.png");
fs.mkdirSync(path.dirname(iconDst), { recursive: true });
fs.copyFileSync(iconSrc, iconDst);
console.log(`  ✓ build/icon.png  (macOS 图标源, ${(fs.statSync(iconDst).size / 1024).toFixed(1)} KB)`);

console.log("完成。");
