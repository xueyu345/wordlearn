/* 把 iOS App 需要的网页文件同步到 mobile/www/
 * 文件清单与 sw.js 的 SHELL_ASSETS 保持一致（外加 words.json 数据源）。
 * 改了根目录网页后跑一次：npm run sync:web
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DEST = path.resolve(__dirname, "..", "www");

const FILES = [
  "index.html",
  "words.json",
  "math-problems.js",
  "sw.js",
  "manifest.json",
  "books-en.js",
  "books-cn.js",
  "chinese-zone.js",
  "daily-workbench.js",
  "daily-fact.js",
  "pet-badges.js",
  "parent-center.js",
  "study-groups.js",
  "classroom.js",
  "class-papers.js",
  "words-tzcn-a.js",
  "words-tzcn-b.js"
];
const DIRS = ["icons"];

function copyFile(name) {
  const src = path.join(ROOT, name);
  const dst = path.join(DEST, name);
  if (!fs.existsSync(src)) {
    console.log(`  ⚠ ${name}  不存在，跳过`);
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
console.log("完成。");
