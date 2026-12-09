import metadata from "../_data/metadata.js";

export const categories = [
	{ name: '文章分类一', code: 'category-1', metaKeywords: '', metaDescription: '' },
	{ name: '文章分类二', code: 'category-2', metaKeywords: '', metaDescription: '' },
	{ name: '文章分类三', code: 'category-3', metaKeywords: '', metaDescription: '' },
	{ name: '文章分类四', code: 'category-4', metaKeywords: '', metaDescription: '' },
];

export const tags = [
	{ name: '标签1', code: 'tag-1', metaKeywords: '', metaDescription: '' },
	{ name: '标签2', code: 'tag-2', metaKeywords: '', metaDescription: '' },
	{ name: '标签3', code: 'tag-3', metaKeywords: '', metaDescription: '' },
	{ name: '标签4', code: 'tag-4', metaKeywords: '', metaDescription: '' },
	{ name: '标签5', code: 'tag-5', metaKeywords: '', metaDescription: '' },
	{ name: '标签6', code: 'tag-6', metaKeywords: '', metaDescription: '' },
	{ name: '标签7', code: 'tag-7', metaKeywords: '', metaDescription: '' },
	{ name: '标签8', code: 'tag-8', metaKeywords: '', metaDescription: '' },
	{ name: '标签9', code: 'tag-9', metaKeywords: '', metaDescription: '' },
	{ name: '标签10', code: 'tag-10', metaKeywords: '', metaDescription: '' },
	{ name: '标签11', code: 'tag-11', metaKeywords: '', metaDescription: '' },
	{ name: '标签12', code: 'tag-12', metaKeywords: '', metaDescription: '' },
];

export function getCategory(name) {
	return categories.find(item => item.name === name) || { name, code: name, metaKeywords: '', metaDescription: '' };
}

export function getTag(name) {
	const found = tags.find(item => item.name === name);
	if (!found) {
		throw new Error(`Missing code for tag "${name}".`);
	}
	return found;
}

export function getTagCode(tag) {
	return getTag(tag).code;
}

// 顶部导航；分类项由 categories 自动生成，category 用于文章页高亮对应分类，icon 为 Bootstrap Icons 类名，external 表示新窗口打开
const categoryNavs = categories.map(item => ({
	title: item.name,
	url: `/categories/${item.code}/`,
	category: item.name,
}));

export const navs = [
	{ title: '首页', url: '/' },
	...categoryNavs,
	{ url: 'https://github.com/PaulYu1988/ZhuiQuEleventyBlog', icon: 'bi-github', external: true },
	{ url: `mailto:${metadata.author.email}`, icon: 'bi-envelope', external: true },
];
