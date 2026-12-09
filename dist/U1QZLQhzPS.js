setTheme();
			function setTheme(themeValue) {
				if (!themeValue) {
					themeValue = localStorage.getItem('theme');
				}
				if (!themeValue) {
					themeValue = 'light';
				}
				if (themeValue === 'light') {
					document.documentElement.setAttribute('data-theme', 'light');
				} else if (themeValue === 'dark') {
					document.documentElement.setAttribute('data-theme', 'dark');
				} else if (themeValue === 'auto') {
					var hour = new Date().getHours();
					if (hour >= 6 && hour < 18) {
						document.documentElement.setAttribute('data-theme', 'light');
					} else {
						document.documentElement.setAttribute('data-theme', 'dark');
					}
				}
			}
			function setThemeIcon(themeValue) {
				if (!themeValue) {
					themeValue = localStorage.getItem('theme');
				}
				if (!themeValue) {
					themeValue = 'light';
				}
				if (themeValue === 'light') {
					document.getElementById('theme-icon').setAttribute('class', 'bi bi-brightness-high-fill');
				} else if (themeValue === 'dark') {
					document.getElementById('theme-icon').setAttribute('class', 'bi bi-moon-stars-fill');
				} else if (themeValue === 'auto') {
					document.getElementById('theme-icon').setAttribute('class', 'bi bi-circle-half');
				}
				var themeItems = document.querySelectorAll('.theme-item');
				if (themeItems.length > 0) {
					themeItems.forEach(elem => {
						if (elem.getAttribute("data-theme") === themeValue) {
							elem.classList.add('active');
						} else {
							elem.classList.remove('active');
						}
					});
				}
			}
			document.addEventListener("DOMContentLoaded", () => {
				setThemeIcon();
				const menuToggle = document.querySelector('.navigation-toggle');
				const navigationMenu = document.querySelector('.navigation-menu');
				const themeToggle = document.querySelector('.theme-toggle');
				const themeMenu = document.querySelector('.theme-menu');

				menuToggle.addEventListener('click', () => {
					const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
					menuToggle.setAttribute('aria-expanded', String(!isExpanded));
					navigationMenu.classList.toggle('is-open', !isExpanded);
				});

				themeToggle.addEventListener('click', () => {
					const isExpanded = themeToggle.getAttribute('aria-expanded') === 'true';
					themeToggle.setAttribute('aria-expanded', String(!isExpanded));
					themeMenu.classList.toggle('is-open', !isExpanded);
				});

				document.addEventListener('click', event => {
					if (!event.target.closest('.theme-selector')) {
						themeToggle.setAttribute('aria-expanded', 'false');
						themeMenu.classList.remove('is-open');
					}
				});

				const items = document.querySelectorAll('.theme-item');
				items.forEach(function(elem) {
					elem.addEventListener('click', function(event) {
						var clicked = event.currentTarget;
						var themeValue = clicked.getAttribute('data-theme');
						
						if (themeValue) {
							localStorage.setItem('theme', themeValue);
							setThemeIcon(themeValue);
							setTheme(themeValue);
							themeToggle.setAttribute('aria-expanded', 'false');
							themeMenu.classList.remove('is-open');
						}
					});
				});
			});
// Thank you to https://github.com/daviddarnes/heading-anchors
// Thank you to https://amberwilson.co.uk/blog/are-your-anchor-links-accessible/

let globalInstanceIndex = 0;

class HeadingAnchors extends HTMLElement {
	static register(tagName) {
		if ("customElements" in window) {
			customElements.define(tagName || "heading-anchors", HeadingAnchors);
		}
	}

	static attributes = {
		exclude: "data-ha-exclude",
		prefix: "prefix",
		content: "content",
	}

	static classes = {
		anchor: "ha",
		placeholder: "ha-placeholder",
		srOnly: "ha-visualhide",
	}

	static defaultSelector = "h2,h3,h4,h5,h6";

	static css = `
.${HeadingAnchors.classes.srOnly} {
	clip: rect(0 0 0 0);
	height: 1px;
	overflow: hidden;
	position: absolute;
	width: 1px;
}
.${HeadingAnchors.classes.anchor} {
	position: absolute;
	left: var(--ha_offsetx);
	top: var(--ha_offsety);
	text-decoration: none;
	opacity: 0;
}
.${HeadingAnchors.classes.placeholder} {
	opacity: .3;
}
.${HeadingAnchors.classes.anchor}:is(:focus-within, :hover) {
	opacity: 1;
}
.${HeadingAnchors.classes.anchor},
.${HeadingAnchors.classes.placeholder} {
	display: inline-block;
	padding: 0 .25em;

	/* Disable selection of visually hidden label */
	-webkit-user-select: none;
	user-select: none;
}

@supports (anchor-name: none) {
	.${HeadingAnchors.classes.anchor} {
		position: absolute;
		left: anchor(left);
		top: anchor(top);
	}
}`;

	get supports() {
		return "replaceSync" in CSSStyleSheet.prototype;
	}

	get supportsAnchorPosition() {
		return CSS.supports("anchor-name: none");
	}

	constructor() {
		super();

		if(!this.supports) {
			return;
		}

		let sheet = new CSSStyleSheet();
		sheet.replaceSync(HeadingAnchors.css);
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

		this.headingStyles = {};
		this.instanceIndex = globalInstanceIndex++;
	}

	connectedCallback() {
		if (!this.supports) {
			return;
		}

		this.headings.forEach((heading, index) => {
			if(!heading.hasAttribute(HeadingAnchors.attributes.exclude)) {
				let anchor = this.getAnchorElement(heading);
				let placeholder = this.getPlaceholderElement();

				// Prefers anchor position approach for better accessibility
				// https://amberwilson.co.uk/blog/are-your-anchor-links-accessible/
				if(this.supportsAnchorPosition) {
					let anchorName = `--ha_${this.instanceIndex}_${index}`;
					placeholder.style.setProperty("anchor-name", anchorName);
					anchor.style.positionAnchor = anchorName;
				}

				heading.appendChild(placeholder);
				heading.after(anchor);
			}
		});
	}

	// Polyfill-only
	positionAnchorFromPlaceholder(placeholder) {
		if(!placeholder) {
			return;
		}

		let heading = placeholder.closest("h1,h2,h3,h4,h5,h6");
		if(!heading.nextElementSibling) {
			return;
		}

		// TODO next element could be more defensive
		this.positionAnchor(heading.nextElementSibling);
	}

	// Polyfill-only
	positionAnchor(anchor) {
		if(!anchor || !anchor.previousElementSibling) {
			return;
		}

		// TODO previous element could be more defensive
		let heading = anchor.previousElementSibling;
		this.setFontProp(heading, anchor);

		if(this.supportsAnchorPosition) {
			// quit early
			return;
		}

		let placeholder = heading.querySelector(`.${HeadingAnchors.classes.placeholder}`);
		if(placeholder) {
			anchor.style.setProperty("--ha_offsetx", `${placeholder.offsetLeft}px`);
			anchor.style.setProperty("--ha_offsety", `${placeholder.offsetTop}px`);
		}
	}

	setFontProp(heading, anchor) {
		let placeholder = heading.querySelector(`.${HeadingAnchors.classes.placeholder}`);
		if(placeholder) {
			let style = getComputedStyle(placeholder);
			let props = ["font-weight", "font-size", "line-height", "font-family"];
			let font = props.map(name => style.getPropertyValue(name));
			anchor.style.setProperty("font", `${font[0]} ${font[1]}/${font[2]} ${font[3]}`);
		}
	}

	getAccessibleTextPrefix() {
		// Useful for i18n
		return this.getAttribute(HeadingAnchors.attributes.prefix) || "Jump to section titled";
	}

	getContent() {
		if(this.hasAttribute(HeadingAnchors.attributes.content)) {
			return this.getAttribute(HeadingAnchors.attributes.content);
		}
		return "#";
	}

	// Placeholder nests inside of heading
	getPlaceholderElement() {
		let ph = document.createElement("span");
		ph.setAttribute("aria-hidden", true);
		ph.classList.add(HeadingAnchors.classes.placeholder);
		let content = this.getContent();
		if(content) {
			ph.textContent = content;
		}

		ph.addEventListener("mouseover", (e) => {
			let placeholder = e.target.closest(`.${HeadingAnchors.classes.placeholder}`);
			if(placeholder) {
				this.positionAnchorFromPlaceholder(placeholder);
			}
		});

		return ph;
	}

	getAnchorElement(heading) {
		let anchor = document.createElement("a");
		anchor.href = `#${heading.id}`;
		anchor.classList.add(HeadingAnchors.classes.anchor);

		let content = this.getContent();
		anchor.innerHTML = `<span class="${HeadingAnchors.classes.srOnly}">${this.getAccessibleTextPrefix()}: ${heading.textContent}</span>${content ? `<span aria-hidden="true">${content}</span>` : ""}`;

		anchor.addEventListener("focus", e => {
			let anchor = e.target.closest(`.${HeadingAnchors.classes.anchor}`);
			if(anchor) {
				this.positionAnchor(anchor);
			}
		});

		anchor.addEventListener("mouseover", (e) => {
			// when CSS anchor positioning is supported, this is only used to set the font
			let anchor = e.target.closest(`.${HeadingAnchors.classes.anchor}`);
			this.positionAnchor(anchor);
		});

		return anchor;
	}

	get headings() {
		return this.querySelectorAll(this.selector.split(",").map(entry => `${entry.trim()}[id]`));
	}

	get selector() {
		return this.getAttribute("selector") || HeadingAnchors.defaultSelector;
	}
}

HeadingAnchors.register();

export { HeadingAnchors }