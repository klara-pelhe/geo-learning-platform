export type Topic = "SEO basics" | "GEO & AI" | "Content & trust";

export type Question = {
  id: string;
  topic: Topic;
  prompt: string;
  options: [string, string, string, string];
  correct: number;
  explanation: string;
  source: "seo" | "ai" | "geo";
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
];

export const topics: Topic[] = ["SEO basics", "GEO & AI", "Content & trust"];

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
