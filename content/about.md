<nav aria-label="breadcrumb">
	<ol class="breadcrumb">
		<li class="breadcrumb-item"><a href="/">首页</a></li>
		<li class="breadcrumb-item active" aria-current="page">关于</li>
	</ol>
</nav>

<div class="post-content">
	<h2>你好，我是{{ metadata.author.name }}</h2>
	<p>这里是个人简介占位内容，可以替换为你的经历、技能与兴趣。</p>

	<h2>关于本站</h2>
	<p>本站基于 Eleventy 构建，页面在构建时生成，可部署到任意静态托管平台。站点信息在 <code>_data/metadata.js</code> 中配置，分类、标签与导航在 <code>_config/webconfig.js</code> 中配置，文章放在 <code>content/blog</code> 目录。</p>

	<h2>联系</h2>
	<p>欢迎交流：<a href="mailto:{{ metadata.author.email }}">{{ metadata.author.email }}</a></p>
</div>
