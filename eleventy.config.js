import path from "node:path";

import { IdAttributePlugin, InputPathToUrlTransformPlugin, HtmlBasePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import pluginSyntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

import pluginFilters from "./_config/filters.js";
import { categories, getCategory, getTag, getTagCode, navs } from "./_config/webconfig.js";
import metadata from "./_data/metadata.js";

function latestFirst(a, b) {
	const diff = b.date - a.date;
	return diff !== 0 ? diff : b.inputPath.localeCompare(a.inputPath, undefined, { numeric: true });
}

// 预置 categories 中的分类，保证暂无文章的分类也能生成页面
function groupPostsByCategory(posts) {
	const groups = Object.fromEntries(categories.map(item => [item.name, []]));
	posts.forEach(post => {
		const key = post.data.category;
		(groups[key] ??= []).push(post);
	});
	return groups;
}

function orderedCategoryKeys(groups) {
	const configured = categories.map(item => item.name).filter(key => groups[key]);
	const others = Object.keys(groups)
		.filter(key => !categories.some(item => item.name === key))
		.sort((a, b) => b.localeCompare(a));
	return configured.concat(others);
}

/** @param {import("@11ty/eleventy").UserConfig} eleventyConfig */
export default async function(eleventyConfig) {
	eleventyConfig.addGlobalData("navs", navs);
	eleventyConfig.addFilter("tagCode", getTagCode);

	eleventyConfig.addCollection("postsByCategory", collection => {
		const all = collection.getAllSorted().filter(item => item.data.tags && item.data.tags.includes("posts"));
		const groups = groupPostsByCategory(all);
		const pairs = orderedCategoryKeys(groups)
		.map(key => {
			return {
				category: key,
				code: getCategory(key).code,
				posts: groups[key].sort((a, b) => b.date - a.date),
			};
		});
		return pairs;
	});
	eleventyConfig.addCollection("postsByCategoryPages", collection => {
		const all = collection.getAllSorted().filter(item => item.data.tags && item.data.tags.includes("posts"));
		const groups = groupPostsByCategory(all);
		const size = 20;
		const result = [];
		const pairs = orderedCategoryKeys(groups);
		pairs.forEach(key => {
			var posts = groups[key].sort(latestFirst);
			const categoryMeta = getCategory(key);
			if (posts.length > size) {
				const pageCount = posts.length % size ==0 ? posts.length/size : Math.floor(posts.length/size) + 1;
				for(var i = 0; i < pageCount; i++) {
					var pagePosts = posts.slice(i*size, (i+1)*size);
					result.push({
						category: key,
						code: categoryMeta.code,
						metaKeywords: categoryMeta.metaKeywords,
						metaDescription: categoryMeta.metaDescription,
						posts: pagePosts,
						pageNumber: i + 1,
						pageCount: pageCount
					});
				}
			} else {
				result.push({
					category: key,
					code: categoryMeta.code,
					metaKeywords: categoryMeta.metaKeywords,
					metaDescription: categoryMeta.metaDescription,
					posts: posts,
					pageNumber: 1,
					pageCount: 1
				});
			}
		});
		return result;
	});
	eleventyConfig.addCollection("postsByYearMonth", collection => {
		const all = collection.getAllSorted().filter(item => item.data.tags && item.data.tags.includes("posts"));
		const groups = all.reduce((acc, post) => {
			const date = post.date;
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const key = `${year}-${month}`;
			if (!acc[key]) {
				acc[key] = [];
			}
			acc[key].push(post);
			return acc;
		}, {});
		const pairs = Object.keys(groups)
		.sort((a, b) => {
			return b.localeCompare(a);
		})
		.map(key => {
			return {
				yearMonth: key,
				posts: groups[key].sort((a, b) => b.date - a.date),
				date: new Date(key + "-01")
			};
		});

		return pairs;
	});

	eleventyConfig.addCollection("postsByYearMonthPages", collection => {
		const all = collection.getAllSorted().filter(item => item.data.tags && item.data.tags.includes("posts"));
		const groups = all.reduce((acc, post) => {
			const date = post.date;
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, "0");
			const key = `${year}-${month}`;
			if (!acc[key]) {
				acc[key] = [];
			}
			acc[key].push(post);
			return acc;
		}, {});
		const size = 20;
		const result = [];
		const pairs = Object.keys(groups).sort((a, b) => {
			return b.localeCompare(a);
		});
		pairs.forEach(key => {
			var posts = groups[key].sort(latestFirst);
			if (posts.length > size) {
				const pageCount = posts.length % size ==0 ? posts.length/size : Math.floor(posts.length/size) + 1;
				for(var i = 0; i < pageCount; i++) {
					var pagePosts = posts.slice(i*size, (i+1)*size);
					result.push({
						yearMonth: key,
						posts: pagePosts,
						pageNumber: i + 1,
						pageCount: pageCount,
						code: key.replace(/-/g, ""),
						date: new Date(key + "-01")
					});
				}
			} else {
				result.push({
					yearMonth: key,
					posts: posts,
					pageNumber: 1,
					pageCount: 1,
					code: key.replace(/-/g, ""),
					date: new Date(key + "-01")
				});
			}
		});
		return result;
	});

	eleventyConfig.addCollection("postsByTag", collection => {
		const tagMap = new Map();
		collection.getAllSorted().filter(item => item.data.tags && item.data.tags.includes("posts")).forEach(item => {
			const tags = item.data.tags;
			if (!tags) return;
			const tagArray = Array.isArray(tags) ? tags : [tags];

			tagArray.forEach(tag => {
				// ignore Eleventy global tags or which you do not want to include
				if (!tag || ['all', 'site', 'posts'].includes(tag)) return;

				if (!tagMap.has(tag)) tagMap.set(tag, []);
				tagMap.get(tag).push(item);
			});
		});
		const result = Array.from(tagMap, ([key, posts]) => ({
			key,
			...getTag(key),
			posts
		}));
		result.sort((a, b) => b.posts.length - a.posts.length);
		return result;
	});

	eleventyConfig.addFilter("yearFromYearMonth", key => {
		return key.split("-")[0];
	});
	eleventyConfig.addFilter("monthFromYearMonth", key => {
		return key.split("-")[1];
	});
	eleventyConfig.addFilter("heroImageSource", (post) => {
		let imageUrl = post.data.heroImage;
		if (!imageUrl) return "";

		// Remote and content-rooted paths are already usable by the image transform.
		if (/^(?:https?:)?\/\//.test(imageUrl) || imageUrl.startsWith("/")) {
			return imageUrl;
		}

		// A post-relative path (`./1.jpg`) is relative to the post, not to the page
		// rendering the list, so rewrite it against the content directory.
		let inputPath = post.inputPath ?? post.data.page?.inputPath;
		if (!inputPath) return imageUrl;

		let relative = path.relative(path.resolve(config.dir.input), path.resolve(path.dirname(inputPath), imageUrl));
		if (relative.startsWith("..")) return imageUrl;

		return `/${relative.split(path.sep).join("/")}`;
	});
	// Drafts, see also _data/eleventyDataSchema.js
	eleventyConfig.addPreprocessor("drafts", "*", (data, content) => {
		if (data.draft) {
			data.title = `${data.title} (draft)`;
		}

		if(data.draft && process.env.ELEVENTY_RUN_MODE === "build") {
			return false;
		}
	});

	// Copy the contents of the `public` folder to the output folder
	// For example, `./public/css/` ends up in `_site/css/`
	eleventyConfig
		.addPassthroughCopy({
			"./public/": "/"
		})
		.addPassthroughCopy("./edgeone.json")
		.addPassthroughCopy("./content/feed/pretty-atom-feed.xsl");

	// Run Eleventy when these files change:
	// https://www.11ty.dev/docs/watch-serve/#add-your-own-watch-targets

	// Watch CSS files
	eleventyConfig.addWatchTarget("css/**/*.css");
	// Watch images for the image pipeline.
	eleventyConfig.addWatchTarget("content/**/*.{svg,webp,png,jpg,jpeg,gif}");

	// Per-page bundles, see https://github.com/11ty/eleventy-plugin-bundle
	// Bundle <style> content and adds a {% css %} paired shortcode
	eleventyConfig.addBundle("css", {
		toFileDirectory: "dist",
		// Add all <style> content to `css` bundle (use <style eleventy:ignore> to opt-out)
		// Supported selectors: https://www.npmjs.com/package/posthtml-match-helper
		bundleHtmlContentFromSelector: "style",
	});

	// Bundle <script> content and adds a {% js %} paired shortcode
	eleventyConfig.addBundle("js", {
		toFileDirectory: "dist",
		// Add all <script> content to the `js` bundle (use <script eleventy:ignore> to opt-out)
		// Supported selectors: https://www.npmjs.com/package/posthtml-match-helper
		bundleHtmlContentFromSelector: "script",
	});

	// Official plugins
	eleventyConfig.addPlugin(pluginSyntaxHighlight, {
		preAttributes: { tabindex: 0 }
	});
	eleventyConfig.addPlugin(HtmlBasePlugin);
	eleventyConfig.addPlugin(InputPathToUrlTransformPlugin);

	eleventyConfig.addPlugin(feedPlugin, {
		type: "atom", // or "rss", "json"
		outputPath: "/feed/feed.xml",
		stylesheet: "pretty-atom-feed.xsl",
		collection: {
			name: "posts",
			limit: 10,
		},
		metadata: {
			language: metadata.language,
			title: metadata.title,
			subtitle: metadata.description,
			base: metadata.url,
			author: {
				name: metadata.author.name,
				email: metadata.author.email
			}
		}
	});

	// Image optimization: https://www.11ty.dev/docs/plugins/image/#eleventy-transform
	eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
		// Output formats for each image.
		formats: ["avif", "webp", "auto"],

		// widths: ["auto"],

		failOnError: false,
		htmlOptions: {
			imgAttributes: {
				// e.g. <img loading decoding> assigned on the HTML tag will override these values.
				loading: "lazy",
				decoding: "async",
			}
		},

		sharpOptions: {
			animated: true,
		},
	});

	// Filters
	eleventyConfig.addPlugin(pluginFilters);

	// eleventyConfig.addPlugin(IdAttributePlugin, {
		// by default we use Eleventy’s built-in `slugify` filter:
		// slugify: eleventyConfig.getFilter("slugify"),
		// selector: "h1,h2,h3,h4,h5,h6", // default
	// });

	eleventyConfig.addShortcode("currentBuildDate", () => {
		return (new Date()).toISOString();
	});

	// Features to make your build faster (when you need them)

	// If your passthrough copy gets heavy and cumbersome, add this line
	// to emulate the file copy on the dev server. Learn more:
	// https://www.11ty.dev/docs/copy/#emulate-passthrough-copy-during-serve

	// eleventyConfig.setServerPassthroughCopyBehavior("passthrough");
};

export const config = {
	// Control which files Eleventy will process
	// e.g.: *.md, *.njk, *.html, *.liquid
	templateFormats: [
		"md",
		"njk",
		"html",
		"liquid",
		"11ty.js",
	],

	// Pre-process *.md files with: (default: `liquid`)
	markdownTemplateEngine: "njk",

	// Pre-process *.html files with: (default: `liquid`)
	htmlTemplateEngine: "njk",

	// These are all optional:
	dir: {
		input: "content",          // default: "."
		includes: "../_includes",  // default: "_includes" (`input` relative)
		data: "../_data",          // default: "_data" (`input` relative)
		output: "_site"
	},

	// -----------------------------------------------------------------
	// Optional items:
	// -----------------------------------------------------------------

	// If your site deploys to a subdirectory, change `pathPrefix`.
	// Read more: https://www.11ty.dev/docs/config/#deploy-to-a-subdirectory-with-a-path-prefix

	// When paired with the HTML <base> plugin https://www.11ty.dev/docs/plugins/html-base/
	// it will transform any absolute URLs in your HTML to include this
	// folder name and does **not** affect where things go in the output folder.

	// pathPrefix: "/",
};
