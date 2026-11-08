# Search and discovery

Production identity: https://brej-29.github.io/outside-weather/

The expanded sitemap lists three real canonical pages: the planner, `weather-window-guide.html`, and `weather-presets.html`. It uses the standard sitemap namespace, accurate `lastmod` dates and the supported image namespace for the planner's social preview. Guide pages have unique titles, descriptions, canonical URLs, WebPage/BreadcrumbList structured data and reciprocal links. Dates should change only after substantive content updates, never on each build or live forecast refresh.

Google ignores sitemap `priority` and `changefreq`, so those tags are deliberately omitted. More XML does not create ranking signals. [Google's sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). The XML is validated and every listed page is checked for a matching canonical in the browser suite. Submit the full production sitemap URL in Search Console after ownership verification.

The supplied Google verification meta tag is published in the planner head. The owner still needs to click Verify in Search Console; publishing the tag alone does not establish that the account verification succeeded.

Implemented: descriptive title and description; a single canonical URL; Open Graph and social-card metadata with a real PNG preview; semantic headings; indexable explanatory and FAQ text delivered in HTML; accurate WebApplication JSON-LD; a sitemap; and an allow-crawl robots file. The app is responsive, self-hosts its font, requires no account, and links to its source and weather provider.

The content explains the actual job: best time for a walk, continuous weather windows, sunny or cloudy preferences, and transparent alternatives. No fabricated reviews, ratings, user counts, indexed city pages or keyword stuffing are included. Dynamic forecast results are personalized in the browser; the main explanatory page is the search landing page.

Google says normal SEO best practices also apply to its AI features and that no special AI file or schema is required. Crawlability and structured data do not guarantee crawling, indexing, ranking, rich results or recommendations. [Google's AI features guidance](https://developers.google.com/search/docs/appearance/ai-features). The schema describes the app; it does not claim eligibility for a review-based rich result. [Software application markup](https://developers.google.com/search/docs/appearance/structured-data/software-app).

After publication, the repository owner should verify the URL-prefix property in Search Console, submit `sitemap.xml`, inspect the canonical page and request indexing. This requires ownership verification in the owner's account and was not performed here. Test the URL in Rich Results Test and check real impressions/clicks after several weeks. Share useful project writeups and earn relevant links; do not buy links or create doorway pages.

GitHub project Pages places `robots.txt` under `/outside-weather/`; crawlers consult the host-root robots URL, which this repository cannot control. GitHub Pages permits crawling by default, and the page-level index directive and submitted sitemap are useful. For full control over root robots, branding and search verification, attach an owned custom domain and update the canonical, sitemap, social-image URL and JSON-LD together.

Suggested repository topics are recorded in the root handoff. Topics aid repository discovery and are separate from Google indexing. No analytics or cookie banner was added because there is no tracking. Acquisition, retention and ranking improvements remain unmeasured.
