# 追趣Eleventy博客模板

一个基于 [Eleventy 3](https://www.11ty.dev/) 的中文博客模板，适合搭建技术博客、独立站点和轻量内容站。响应式布局，适配桌面与移动端；SEO 友好，Lighthouse SEO 评分满分。所有页面在构建时生成，输出为纯静态文件，可部署到任意静态托管平台。

- GitHub：https://github.com/PaulYu1988/ZhuiQuEleventyBlog
- 问题反馈：https://github.com/PaulYu1988/ZhuiQuEleventyBlog/issues
- 示例博客：<a href="https://zhuiqu.net" target="_blank" rel="noopener">https://zhuiqu.net</a>

## 功能特性

- 首页最新文章与侧边栏（关于、标签云）
- 分类归档、月度归档与全部文章分页
- 标签总览与独立标签页
- 相关文章：优先匹配相同标签，不足时用同分类文章补充
- 图片优化：构建时自动生成 AVIF/WebP 多格式与 `srcset`，懒加载并写入宽高，避免布局偏移
- 浅色、深色、按时间自动切换三种主题
- Atom 订阅 `/feed/feed.xml` 与 `sitemap.xml`
- 草稿支持：`draft: true` 的文章只在本地预览时显示
- 按页面打包 CSS，样式与内容均在构建时完成
- 404 页面

## 快速开始

要求 Node.js 18 或更高版本。

```bash
git clone https://github.com/PaulYu1988/ZhuiQuEleventyBlog.git
cd ZhuiQuEleventyBlog
npm install
```

启动本地预览：

```bash
npm run start
```

构建到 `_site` 目录：

```bash
npm run build
```

## 目录结构

```
eleventy.config.js       Eleventy 配置：集合、图片、订阅等
_data/
  metadata.js            站点标题、地址、描述与作者
_config/
  webconfig.js           分类、标签与导航配置
  filters.js             模板过滤器
content/
  index.njk              首页
  about.md               关于页
  blog/<slug>/<slug>.md  文章，文件名决定 URL
  archive.njk            全部文章分页（/categories/）
  archive-category.njk   分类归档
  archive-monthly.njk    月度归档
  tags.njk               标签总览
  tag-pages.njk          单个标签页
  404.md                 404 页面
  sitemap.xml.njk        站点地图
_includes/
  layouts/               页面布局
  postslist.njk          文章列表组件
  head.njk               自定义 head 内容
css/
  site.css               站点样式
public/
  img/logo.png           Logo 与图标
```

## 配置说明

### 站点信息

编辑 `_data/metadata.js`：

```js
export default {
	title: "追趣Eleventy博客模板",
	url: "https://zhuiqu.net/",
	language: "zh-CN",
	description: "追趣Eleventy博客模板",
	author: {
		name: "作者名称",
		email: "email@gmail.com",
		url: "https://zhuiqu.net/about/"
	}
}
```

`url` 用于生成 sitemap 和订阅源中的绝对地址，部署后请改为自己的域名。作者名称与邮箱会显示在关于页、导航栏邮件入口和页脚。

### 分类、标签与导航

编辑 `_config/webconfig.js`。

`categories` 配置分类的显示名称、URL 代码与页面 meta 信息：

```js
export const categories = [
	{ name: '文章分类一', code: 'category-1', metaKeywords: '', metaDescription: '' },
	{ name: '文章分类二', code: 'category-2', metaKeywords: '', metaDescription: '' },
];
```

分类页地址为 `/categories/<code>/`。顶部导航会按配置顺序自动生成分类入口，新增分类后无需改动导航。暂时没有文章的分类也会生成空页面，不会出现死链。`metaKeywords` 与 `metaDescription` 用于分类页的 keywords 与 description，留空时 description 回退为站点描述。

`tags` 配置标签的显示名称、URL 代码与页面 meta 信息：

```js
export const tags = [
	{ name: '标签1', code: 'tag-1', metaKeywords: '', metaDescription: '' },
	{ name: '标签2', code: 'tag-2', metaKeywords: '', metaDescription: '' },
];
```

文章里用到的每个标签都必须在这里配置，否则构建会报错，以避免生成难以阅读的中文 URL。标签页地址为 `/tags/<code>/`，`metaKeywords` 与 `metaDescription` 的用法和分类一致。

文件末尾的 `navs` 是顶部导航配置：

```js
export const navs = [
	{ title: '首页', url: '/' },
	...categoryNavs,
	{ url: 'https://github.com/PaulYu1988/ZhuiQuEleventyBlog', icon: 'bi-github', external: true },
	{ url: `mailto:${metadata.author.email}`, icon: 'bi-envelope', external: true },
];
```

分类入口由 `categories` 自动生成；`icon` 使用 [Bootstrap Icons](https://icons.getbootstrap.com/) 类名；`external: true` 表示新窗口打开。GitHub 地址可按需改为自己的主页或仓库地址。

### 新建文章

在 `content/blog/` 下按 `<slug>/<slug>.md` 建立目录和文件，例如 `content/blog/first-blog/first-blog.md`，访问地址为 `/posts/first-blog/`。URL 由 Markdown 文件名决定，目录名与文件名保持一致便于管理。

front matter 示例：

```yaml
---
title: "文章标题"
description: "文章摘要，用于列表页和搜索引擎描述"
date: 2026-12-09
tags: [标签1, 标签2]
category: '文章分类一'
heroImage: "./image.jpg"
heroImageAlt: "图片说明"
draft: false
---
```

- `tags` 中的标签需要先在 `tags` 配置中定义；使用相同标签的文章会出现在彼此的「相关文章」中
- `category` 建议使用 `categories` 中配置的分类，分类页的 meta 信息也在同一处配置
- `heroImage` 使用相对文章目录的路径，图片与 Markdown 文件放在同一目录；`heroImageAlt` 为图片替代文本
- `draft: true` 的文章只在本地预览时显示，正式构建会被排除

正文中插入图片：

```markdown
![图片说明](./image.jpg)
```

### 主题与样式

站点样式在 `css/site.css`，主题色通过 CSS 变量定义，可在文件顶部统一调整。Logo 与 favicon 为 `public/img/logo.png`。主题按钮支持浅色、深色和按时间自动切换。

如需添加统计代码或站点验证，编辑 `_includes/head.njk`。

## 部署

各平台通用配置：构建命令 `npm run build`，输出目录 `_site`，Node.js 18 以上。

### Netlify

仓库已包含 `netlify.toml`，导入仓库后按默认配置部署即可。

### Vercel

导入仓库，构建命令 `npm run build`，输出目录 `_site`。仓库内的 `vercel.json` 已启用 URL 末尾斜杠。

### Cloudflare Pages

构建命令 `npm run build`，输出目录 `_site`。

### EdgeOne Pages

仓库已包含 `edgeone.json`，按控制台指引导入仓库构建。

### GitHub Pages

仓库包含 `.github/workflows/gh-pages.yml`，推送到 `main` 分支后自动构建并发布到 `gh-pages` 分支。默认构建参数 `--pathprefix=/` 适用于自定义域名或根路径。如果部署在 `https://<用户名>.github.io/<仓库名>/` 子路径下，需要把工作流与 `package.json` 中的 `--pathprefix` 改为 `/<仓库名>/`。

## License

[MIT](LICENSE)
