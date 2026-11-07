export type Topic =
  | "SEO basics"
  | "GEO & AI"
  | "Content & trust"
  | "Technical SEO";

export type Question = {
  id: string;
  topic: Topic;
  prompt: string;
  options: [string, string, string, string];
  correct: number;
  explanation: string;
  source: keyof typeof sources;
};

export const sources = {
  seo: {
    label: "Google SEO Starter Guide",
    url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
  },
  ai: {
    label: "Google: AI features and your website",
    url: "https://developers.google.com/search/docs/appearance/ai-features",
  },
  geo: {
    label: "Google: Generative AI search guidance",
    url: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
  },
  robots: {
    label: "Google: Introduction to robots.txt",
    url: "https://developers.google.com/search/docs/crawling-indexing/robots/intro",
  },
  noindex: {
    label: "Google: Block indexing with noindex",
    url: "https://developers.google.com/search/docs/crawling-indexing/block-indexing",
  },
  sitemap: {
    label: "Google: Sitemaps overview",
    url: "https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview",
  },
  canonical: {
    label: "Google: Specify a canonical URL",
    url: "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls",
  },
  redirects: {
    label: "Google: Redirects and Search",
    url: "https://developers.google.com/search/docs/crawling-indexing/301-redirects",
  },
  status: {
    label: "Google: HTTP status codes and crawling",
    url: "https://developers.google.com/crawling/docs/troubleshooting/http-status-codes",
  },
  mobile: {
    label: "Google: Mobile-first indexing",
    url: "https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing",
  },
  vitals: {
    label: "Google: Core Web Vitals",
    url: "https://developers.google.com/search/docs/appearance/core-web-vitals",
  },
  links: {
    label: "Google: Crawlable links",
    url: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable",
  },
  inspection: {
    label: "Google Search Console: URL Inspection",
    url: "https://support.google.com/webmasters/answer/9012289",
  },
};

export const questions: Question[] = [
  {
    id: "seo-meaning",
    topic: "SEO basics",
    prompt: "What does SEO stand for?",
    options: [
      "Search Engine Optimization",
      "Social Engagement Outreach",
      "Search Experience Operations",
      "Site Enhancement Options",
    ],
    correct: 0,
    explanation:
      "SEO means Search Engine Optimization. It helps search engines understand your content and people discover your website.",
    source: "seo",
  },
  {
    id: "seo-purpose",
    topic: "SEO basics",
    prompt: "What is the main goal of SEO?",
    options: [
      "Buy more online ads",
      "Make a website easier to find in search",
      "Post more on social media",
      "Make every page longer",
    ],
    correct: 1,
    explanation:
      "SEO improves your presence in unpaid search results so the right people can find your content.",
    source: "seo",
  },
  {
    id: "search-intent",
    topic: "SEO basics",
    prompt: "What is search intent?",
    options: [
      "How fast a page loads",
      "The number of search results",
      "What someone wants to achieve with a search",
      "The words in a website address",
    ],
    correct: 2,
    explanation:
      "Search intent is the reason behind a query: to learn, compare, buy, or find a specific website.",
    source: "seo",
  },
  {
    id: "crawl",
    topic: "SEO basics",
    prompt: "What does a search engine crawler do?",
    options: [
      "Writes your website content",
      "Chooses your advertising budget",
      "Designs your homepage",
      "Discovers and explores web pages",
    ],
    correct: 3,
    explanation:
      "Crawlers explore pages and follow links. This helps search engines discover content for their index.",
    source: "seo",
  },
  {
    id: "internal-link",
    topic: "SEO basics",
    prompt: "Which is an internal link?",
    options: [
      "A link to another page on your own website",
      "A link from another website to yours",
      "A sponsored search result",
      "A link in someone else’s newsletter",
    ],
    correct: 0,
    explanation:
      "Internal links connect pages on the same website, helping visitors and crawlers find related content.",
    source: "seo",
  },
  {
    id: "geo-meaning",
    topic: "GEO & AI",
    prompt: "What does GEO stand for in AI search?",
    options: [
      "Global Engagement Outreach",
      "Generative Engine Optimization",
      "Google Engine Operations",
      "Geographic Exposure Optimization",
    ],
    correct: 1,
    explanation:
      "GEO means Generative Engine Optimization: work aimed at improving visibility in AI search experiences.",
    source: "geo",
  },
  {
    id: "ai-visibility",
    topic: "GEO & AI",
    prompt: "Which is an example of AI visibility?",
    options: [
      "A higher email open rate",
      "A larger website logo",
      "Your website cited in an AI answer",
      "A faster checkout process",
    ],
    correct: 2,
    explanation:
      "When an AI answer cites your website as a source, your content is visible within that AI search experience.",
    source: "geo",
  },
  {
    id: "seo-geo",
    topic: "GEO & AI",
    prompt: "How do SEO and GEO relate?",
    options: [
      "GEO makes SEO unnecessary",
      "They only apply to paid ads",
      "SEO only matters for online shops",
      "They share many of the same foundations",
    ],
    correct: 3,
    explanation:
      "Useful content and accessible pages support both. Google’s AI search features build on its existing Search systems.",
    source: "geo",
  },
  {
    id: "ai-schema",
    topic: "GEO & AI",
    prompt: "Does Google require special AI-only schema for AI Overviews?",
    options: [
      "No, there is no special AI-only schema requirement",
      "Yes, a paid AI schema is required",
      "Yes, every page needs an AI score",
      "Only websites with videos need it",
    ],
    correct: 0,
    explanation:
      "Google requires no special AI-only schema. Regular Search eligibility and SEO best practices still apply.",
    source: "ai",
  },
  {
    id: "guarantee",
    topic: "GEO & AI",
    prompt: "Can optimization guarantee a place in an AI answer?",
    options: [
      "Yes, if you repeat enough keywords",
      "No, inclusion is never guaranteed",
      "Yes, if you publish every day",
      "Yes, if you pay for a schema tool",
    ],
    correct: 1,
    explanation:
      "Even eligible pages are not guaranteed inclusion. AI answers and their sources can vary between searches.",
    source: "ai",
  },
  {
    id: "helpful-content",
    topic: "Content & trust",
    prompt: "Which content is most helpful to a reader?",
    options: [
      "A page repeating the same keyword",
      "A very long page without headings",
      "A clear answer backed by useful evidence",
      "A list of unrelated trending topics",
    ],
    correct: 2,
    explanation:
      "Answer the reader’s question directly and support your claims. Useful, original information gives people a reason to trust your content.",
    source: "geo",
  },
  {
    id: "headings",
    topic: "Content & trust",
    prompt: "Why use clear headings on a page?",
    options: [
      "To hide the main answer",
      "To fit more ads on the page",
      "To replace the need for content",
      "To make information easier to follow",
    ],
    correct: 3,
    explanation:
      "Descriptive headings organize your ideas so readers can quickly find the information they need.",
    source: "geo",
  },
  {
    id: "trust",
    topic: "Content & trust",
    prompt: "Which detail helps a reader assess a claim?",
    options: [
      "A link to a relevant, reliable source",
      "The same claim repeated five times",
      "An unexplained expert badge",
      "Extra exclamation marks",
    ],
    correct: 0,
    explanation:
      "Relevant sources let readers check the evidence behind a statement rather than simply taking your word for it.",
    source: "geo",
  },
  {
    id: "structured-data",
    topic: "Content & trust",
    prompt: "What is structured data?",
    options: [
      "A collection of popular keywords",
      "Code that describes a page’s content",
      "A website’s color palette",
      "A folder of social media images",
    ],
    correct: 1,
    explanation:
      "Structured data gives machines explicit context about content. It should accurately describe what visitors can see on the page.",
    source: "ai",
  },
  {
    id: "first-step",
    topic: "Content & trust",
    prompt: "What is a good first step toward better search visibility?",
    options: [
      "Copy a competitor’s best page",
      "Add keywords to every sentence",
      "Publish useful content that crawlers can access",
      "Change your logo every month",
    ],
    correct: 2,
    explanation:
      "Start with helpful content and make it accessible. Strong fundamentals are a better starting point than shortcuts.",
    source: "ai",
  },
  {
    id: "robots-txt",
    topic: "Technical SEO",
    prompt: "What is the main purpose of a robots.txt file?",
    options: [
      "Guarantee that every page is indexed",
      "Protect private pages with a password",
      "Set the title shown in search results",
      "Tell crawlers which URLs they may crawl",
    ],
    correct: 3,
    explanation:
      "A robots.txt file manages crawler access. Blocking crawling does not reliably prevent a URL from appearing in search, and robots.txt does not protect private information.",
    source: "robots",
  },
  {
    id: "noindex",
    topic: "Technical SEO",
    prompt: "How can you keep a public page out of Google’s index?",
    options: [
      "Add a noindex directive and allow Google to crawl the page",
      "Only block the page in robots.txt",
      "Remove the page from the main navigation",
      "Give the page a longer URL",
    ],
    correct: 0,
    explanation:
      "A noindex directive tells Google not to index a page. Google must be able to crawl the page to see that directive, so do not block it in robots.txt.",
    source: "noindex",
  },
  {
    id: "xml-sitemap",
    topic: "Technical SEO",
    prompt: "How does an XML sitemap help search engines?",
    options: [
      "It guarantees first-page rankings",
      "It lists important URLs to help search engines discover them",
      "It replaces the need for internal links",
      "It forces every listed page into the index",
    ],
    correct: 1,
    explanation:
      "A sitemap helps search engines discover important URLs and information about them. Submitting one does not guarantee crawling, indexing, or rankings.",
    source: "sitemap",
  },
  {
    id: "canonical-url",
    topic: "Technical SEO",
    prompt: 'What does a rel="canonical" tag tell Google?',
    options: [
      "The page must never be crawled",
      "The page should redirect visitors immediately",
      "Which URL you prefer for duplicate or very similar pages",
      "Which keywords must rank first",
    ],
    correct: 2,
    explanation:
      "A canonical tag signals your preferred URL when pages contain duplicate or very similar content. It is a signal rather than a guarantee, and it does not redirect visitors.",
    source: "canonical",
  },
  {
    id: "permanent-redirect",
    topic: "Technical SEO",
    prompt: "A page permanently moves to a new URL. What should the old URL do?",
    options: [
      "Return a 200 response with an empty page",
      "Block all crawlers in robots.txt",
      "Keep showing outdated content indefinitely",
      "Send a permanent server-side redirect, such as 301, to the new URL",
    ],
    correct: 3,
    explanation:
      "A permanent server-side redirect, such as 301 or 308, sends visitors to the new URL and signals to Google that the destination should become canonical.",
    source: "redirects",
  },
  {
    id: "missing-page",
    topic: "Technical SEO",
    prompt: "A page is gone with no suitable replacement. Which response is appropriate?",
    options: [
      "A 404 Not Found or 410 Gone status",
      "A 200 OK status with a page-not-found message",
      "A redirect to an unrelated product",
      "A 503 Service Unavailable status forever",
    ],
    correct: 0,
    explanation:
      "Return 404 or 410 when content is gone and has no suitable replacement. An error message served with a 200 status can be treated as a soft 404.",
    source: "status",
  },
  {
    id: "mobile-first-indexing",
    topic: "Technical SEO",
    prompt: "What does mobile-first indexing mean?",
    options: [
      "Only mobile apps can appear in Google Search",
      "Google uses the mobile version of a page’s content for indexing and ranking",
      "Desktop visitors cannot access indexed pages",
      "Mobile pages need completely different content from desktop pages",
    ],
    correct: 1,
    explanation:
      "Google uses a site’s mobile content for indexing and ranking. Make important content available on mobile and keep it equivalent to the desktop version.",
    source: "mobile",
  },
  {
    id: "core-web-vitals",
    topic: "Technical SEO",
    prompt: "What do Core Web Vitals measure?",
    options: [
      "Keyword frequency, backlinks, and word count",
      "Ad spending, clicks, and sales",
      "Loading performance, responsiveness, and visual stability",
      "Domain age, page count, and social followers",
    ],
    correct: 2,
    explanation:
      "Core Web Vitals measure loading performance (LCP), responsiveness (INP), and visual stability (CLS). Improving these helps the page experience but does not guarantee high rankings.",
    source: "vitals",
  },
  {
    id: "crawlable-link",
    topic: "Technical SEO",
    prompt: "Which link format can Google generally crawl reliably?",
    options: [
      "A button with only a JavaScript click handler",
      "A URL written inside an image",
      "A span that looks like a link but has no destination",
      "An HTML <a> element with an href pointing to a URL",
    ],
    correct: 3,
    explanation:
      "Use an anchor (<a>) with an href that points to a URL. Links inserted by JavaScript can also be crawlable when they use this markup.",
    source: "links",
  },
  {
    id: "url-inspection",
    topic: "Technical SEO",
    prompt: "Which tool helps you check how Google has indexed a specific URL?",
    options: [
      "The URL Inspection tool in Google Search Console",
      "An advertising budget calculator",
      "A social media scheduling tool",
      "A domain name suggestion tool",
    ],
    correct: 0,
    explanation:
      "Search Console’s URL Inspection tool shows information about Google’s indexed version of a URL. Its separate live test can check current indexability, but a successful test does not guarantee indexing.",
    source: "inspection",
  },
];

export const topics: Topic[] = [
  "SEO basics",
  "GEO & AI",
  "Content & trust",
  "Technical SEO",
];

export const glossary = [
  {
    term: "SEO",
    meaning:
      "Search Engine Optimization. Helping people discover your website through unpaid search results.",
    category: "SEO basics",
  },
  {
    term: "Search intent",
    meaning:
      "The goal behind a search, such as learning something, comparing options, or making a purchase.",
    category: "SEO basics",
  },
  {
    term: "Crawler",
    meaning:
      "A program that discovers and explores web pages, often by following links.",
    category: "SEO basics",
  },
  {
    term: "Index",
    meaning:
      "A search engine’s collection of information about web pages it may show in results.",
    category: "SEO basics",
  },
  {
    term: "Internal link",
    meaning: "A link from one page to another page on the same website.",
    category: "SEO basics",
  },
  {
    term: "GEO",
    meaning:
      "Generative Engine Optimization. Improving how content is discovered and represented in AI search experiences.",
    category: "GEO & AI",
  },
  {
    term: "AI visibility",
    meaning:
      "Your presence in AI-generated answers, including brand mentions and links to your website.",
    category: "GEO & AI",
  },
  {
    term: "Citation",
    meaning:
      "A reference to a source that supports information in an answer or article.",
    category: "GEO & AI",
  },
  {
    term: "AI Overview",
    meaning:
      "An AI-generated summary in Google Search that can include links to supporting websites.",
    category: "GEO & AI",
  },
  {
    term: "Structured data",
    meaning:
      "Standardized code that gives machines context about visible page content, such as a product or article.",
    category: "Content & trust",
  },
  {
    term: "People-first content",
    meaning:
      "Content created to help an audience, with useful information that addresses their needs.",
    category: "Content & trust",
  },
  {
    term: "Keyword stuffing",
    meaning:
      "Repeating search terms unnaturally to try to manipulate rankings. It makes content less useful.",
    category: "Content & trust",
  },
];
