#!/usr/bin/env node
/**
 * 拼装整站产物：基金会官网（site/）在根路径，阅读站（VitePress 产物）在 /book/ 子路径。
 *
 * 输入：
 *   site/                 基金会官网静态页（纯 HTML，无构建）
 *   book/.vitepress/dist  `pnpm run docs:build` 的 VitePress 产物（base=/book/）
 * 输出：
 *   dist/                 EdgeOne Pages 部署目录（见根目录 edgeone.json）
 *
 * 先执行 `pnpm run docs:build` 再运行本脚本（`pnpm run build` 已串起两步）。
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE_SRC = path.join(ROOT, 'site')
const BOOK_DIST = path.join(ROOT, 'book', '.vitepress', 'dist')
const OUT = path.join(ROOT, 'dist')

const NO_PAGE_404 = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>页面未找到 · 中关村中科创新创业教育基金会</title>
<meta http-equiv="refresh" content="8;url=/">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1f4d;color:#eef2fb;
font-family:Inter,"Noto Serif SC","PingFang SC",system-ui,sans-serif;text-align:center;padding:24px}
main{max-width:560px}
h1{font-size:56px;margin:0 0 8px;letter-spacing:.02em}
p{line-height:1.8;color:#b9c6e8;margin:12px 0 28px}
a{display:inline-block;margin:6px 10px;padding:12px 22px;border-radius:999px;text-decoration:none;
font-weight:700;border:1px solid rgba(255,255,255,.35)}
a.primary{background:#2f6bff;border-color:#2f6bff;color:#fff}
a.ghost{color:#dce6ff}
</style>
</head>
<body>
<main>
<h1>404</h1>
<p>页面不存在或已迁移。基金会官网三大项目与合作入口在首页；《教育AI指挥官（高校版）》全书阅读站在 /book/。</p>
<div>
<a class="primary" href="/">返回基金会官网首页</a>
<a class="ghost" href="/book/">进入《教育AI指挥官》阅读站</a>
</div>
</main>
<script>setTimeout(function(){if(document.referrer||history.length>1)return;location.replace('/')},8000)</script>
</body>
</html>
`

async function main() {
  for (const dir of [SITE_SRC, BOOK_DIST]) {
    if (!existsSync(dir)) {
      console.error(`FAIL: missing ${path.relative(ROOT, dir)}（先运行 pnpm run docs:build）`)
      process.exit(1)
    }
  }

  await rm(OUT, { recursive: true, force: true })
  await mkdir(path.join(OUT, 'book'), { recursive: true })

  // 官网在根路径；阅读站产物整体放进 /book/
  await cp(SITE_SRC, OUT, { recursive: true })
  await cp(BOOK_DIST, path.join(OUT, 'book'), { recursive: true })
  await writeFile(path.join(OUT, '404.html'), NO_PAGE_404, 'utf8')

  // VitePress 1.6 的 sitemap 不应用 base，把 <loc> 统一改写到 /book/ 子路径
  const SITEMAP_HOST = 'https://edu.learn-together.cn'
  const sitemapPath = path.join(OUT, 'book', 'sitemap.xml')
  const sitemap = await readFile(sitemapPath, 'utf8')
  const fixedSitemap = sitemap.replaceAll(
    `<loc>${SITEMAP_HOST}/`,
    `<loc>${SITEMAP_HOST}/book/`,
  )
  await writeFile(sitemapPath, fixedSitemap, 'utf8')

  // 上线关键文件自检
  const mustExist = [
    'index.html',
    'apply.html',
    'project-teachers.html',
    'project-students.html',
    'project-college.html',
    'assets/site.css',
    'book/index.html',
    'book/404.html',
    'book/toolkit.html',
    'book/sitemap.xml',
  ]
  const missing = mustExist.filter((rel) => !existsSync(path.join(OUT, rel)))
  if (missing.length) {
    console.error(`FAIL: dist 缺少关键文件:\n  ${missing.join('\n  ')}`)
    process.exit(1)
  }

  console.log(`OK: assembled dist/（官网在根，阅读站在 /book/，含 404.html）`)
}

main()
