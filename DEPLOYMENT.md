# EdgeOne Makers 部署

本仓库同时承载两个站点，由 EdgeOne Makers 从同一构建产物发布：

- **根路径 `/`**：中关村中科创新创业教育基金会官网（`site/` 纯静态页，含三大重点项目与合作入口）；
- **子路径 `/book/`**：《教育AI指挥官（高校版）》在线阅读站（`book/` 经 VitePress 构建，`base: '/book/'`）。

官网把阅读站作为三大项目共同的公开读本入口；GitHub 保存唯一正式书稿与 A4 行动工具卡手册。

## 固定配置

仓库根目录的 `edgeone.json` 已记录构建参数：

| 项目 | 配置 |
| --- | --- |
| 仓库 | `flyingpig707/EduAICommander` |
| 生产分支 | `main` |
| 根目录 | `./` |
| Node.js | `22.17.1` |
| 安装命令 | `pnpm install --frozen-lockfile` |
| 构建命令 | `pnpm run build`（docs:build 后拼装整站） |
| 输出目录 | `dist` |
| 正式域名 | `edu.learn-together.cn` |
| 旧链接重定向 | `redirects` 字段：原根路径章节页与 `/toolkit.html` 301 至 `/book/` |

## 首次创建项目

1. 在 EdgeOne Makers 控制台选择“导入 Git 仓库”。
2. 连接 GitHub，并授权读取 `flyingpig707/EduAICommander`。
3. 选择 `main` 为生产分支，项目名使用 `edu-ai-commander`。
4. 确认控制台读取到 `edgeone.json` 中的构建配置。
5. 选择适合读者的加速区域并开始部署。
6. 使用系统提供的预览地址检查官网首页与各项目页、阅读站首页、正文、全文搜索、A4 工具卡打印页（`/book/toolkit.html`）、附录表格和旧链接重定向。

## 绑定正式域名

1. 在项目的“域名管理”中添加 `edu.learn-together.cn`。
2. 将域名关联到 Production 环境。
3. 按控制台提示在域名 DNS 服务商处添加验证或 CNAME 记录。
4. 等待域名验证和 HTTPS 证书生效。
5. 如果加速区域包含中国大陆，先确认该域名已完成所需备案。

## 发布规则

- 推送或合并到 `main`：自动构建并更新正式环境；
- 推送到其他分支：进入 Preview 环境，用于合并前检查；
- 正式发布前至少检查：官网首页与三个项目详情页、`apply.html` 申请页、阅读站首页（`/book/`）、一个正文页、`/book/toolkit.html` A4 工具卡页面、附录长表格、移动端导航，以及任一旧章节链接（如 `/00-封面`）是否 301 到 `/book/`；
- 构建失败时先检查锁文件、Node 版本、构建日志和输出目录，不直接改线上产物。

本地执行与云端一致的校验：

```bash
pnpm install --frozen-lockfile
pnpm run content:check
pnpm run contributions:check
pnpm run build
```

生成目录 `book/.vitepress/dist/` 与拼装产物 `dist/` 均是构建产物，不提交到 Git。

`pnpm-workspace.yaml` 只允许 VitePress 构建链中的 `esbuild` 执行安装脚本；不要改成允许全部依赖脚本。
