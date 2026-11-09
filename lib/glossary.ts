// Scope: terms used in the published questions, answers, and explanations in
// content/questions/{beginner,intermediate,expert}.md. Archived drafts are excluded.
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
      "A reference to a source in an answer or article. Check whether that source actually supports the claim.",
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
      "Standardized code, also called schema markup, that gives machines context about visible page content, such as a product or article.",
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
  {
    term: "AEO",
    meaning:
      "Answer Engine Optimization. Helping people find clear, useful answers to their questions, including in AI search experiences.",
    category: "AEO",
  },
  {
    term: "Entity",
    meaning:
      "An identifiable person, organization, product, place, or other thing. Clear factual context helps distinguish entities with similar names.",
    category: "GEO",
  },
  {
    term: "Retrieval",
    meaning:
      "Finding relevant information to help answer a question. Retrieving a source at answer time is different from training a model on it.",
    category: "GEO",
  },
  {
    term: "Query fan-out",
    meaning:
      "Running related searches across subtopics to explore aspects of a complex request, as described for Google's AI search features.",
    category: "GEO",
  },
  {
    term: "Canonical URL",
    meaning:
      "The preferred representative of duplicate or very similar pages. A canonical annotation is a signal, not a redirect or an access restriction.",
    category: "SEO · Technical",
  },
  {
    term: "Noindex",
    meaning:
      "A directive requesting exclusion from an index. The crawler must be able to retrieve it; it does not protect private information.",
    category: "SEO · Technical",
  },
  {
    term: "Mention rate",
    meaning:
      "In this course, the fraction of usable sampled AI answers that name the brand. Report the counts and observation context alongside the percentage.",
    category: "AI visibility",
  },
  {
    term: "Citation rate",
    meaning:
      "Under this course's answer-level rule, the fraction of usable sampled answers with a source link to the measured domain. Multiple links in one answer still count as one cited answer.",
    category: "AI visibility",
  },
  {
    term: "Share of voice",
    meaning:
      "A relative exposure measure whose definition must be stated. One definition divides a brand's mentions by all mentions of the tracked brands; changing that brand set changes the denominator.",
    category: "AI visibility",
  },
  {
    term: "Percentage point",
    meaning:
      "The absolute difference between percentages. A move from 20% to 30% is an increase of 10 percentage points, or 50% relative growth.",
    category: "AI visibility",
  },
  {
    term: "Prompt panel",
    meaning:
      "A defined collection of questions used to sample AI answers. Its topics, language, platform, and repeated runs determine what the audit can describe.",
    category: "AI visibility",
  },
  {
    term: "Confounder",
    meaning:
      "Another factor that can explain an observed change. A platform update or a PR launch alongside a GEO edit can complicate attribution of a visibility increase.",
    category: "AI visibility",
  },
  {
    term: "Keyword",
    meaning:
      "A word or phrase used in a search or to describe a page's topic. Its usefulness depends on the reader's intent, not how often it is repeated.",
    category: "SEO basics",
  },
  {
    term: "Query",
    meaning: "The question or search terms someone submits to a search system.",
    category: "SEO basics",
  },
  {
    term: "Crawling",
    meaning:
      "The process of discovering and fetching web pages. A fetched page is not automatically indexed or chosen as an AI source.",
    category: "SEO · Technical",
  },
  {
    term: "Indexing",
    meaning:
      "Processing information about a page for a search engine's index. Being indexed lets a page be considered for results; it does not guarantee a ranking or citation.",
    category: "SEO · Technical",
  },
  {
    term: "robots.txt",
    meaning:
      "A website file that tells cooperating crawlers which URLs they may crawl. It does not provide a login or guarantee that a URL stays out of an index.",
    category: "SEO · Technical",
  },
  {
    term: "XML sitemap",
    meaning:
      "A file listing website URLs to help search engines discover them. It should list preferred URLs and does not guarantee indexing or citations.",
    category: "SEO · Technical",
  },
  {
    term: "Canonical tag",
    meaning:
      "An annotation identifying the preferred URL for duplicate or very similar content. It signals a preference without redirecting visitors or hiding the other copies.",
    category: "SEO · Technical",
  },
  {
    term: "Redirect",
    meaning:
      "A response that sends visitors and crawlers to another URL. When a source moves permanently, the old URL should lead to its relevant replacement.",
    category: "SEO · Technical",
  },
  {
    term: "Redirect chain",
    meaning:
      "Several redirects in sequence before the final page loads. A direct redirect to the correct destination reduces unnecessary steps.",
    category: "SEO · Technical",
  },
  {
    term: "HTTP status code",
    meaning:
      "A server's numeric response describing a request's outcome, such as success, a redirect, an access block, or an error. Check the returned content as well as the code.",
    category: "SEO · Technical",
  },
  {
    term: "200 OK",
    meaning:
      "An HTTP response indicating success. A page that returns 200 can still contain an error message instead of the expected content.",
    category: "SEO · Technical",
  },
  {
    term: "301",
    meaning:
      "An HTTP status for a permanent redirect. Use a relevant destination when a source page has moved permanently.",
    category: "SEO · Technical",
  },
  {
    term: "403",
    meaning:
      "An HTTP status meaning access is forbidden. A crawler receiving it cannot read the blocked page, even if your browser can.",
    category: "SEO · Technical",
  },
  {
    term: "404 / 410",
    meaning:
      "HTTP statuses for a resource that is not found (404) or is gone (410). They are appropriate when a removed page has no suitable replacement.",
    category: "SEO · Technical",
  },
  {
    term: "429",
    meaning:
      "An HTTP status meaning too many requests. Repeated crawler responses with this code call for checking request limits.",
    category: "SEO · Technical",
  },
  {
    term: "500 / 503",
    meaning:
      "HTTP statuses for an internal server error (500) or a service that is temporarily unavailable (503). These can stop readers and crawlers from accessing a source.",
    category: "SEO · Technical",
  },
  {
    term: "Soft 404",
    meaning:
      "A page that looks missing or empty but returns a successful status such as 200. The response should accurately describe whether the resource exists.",
    category: "SEO · Technical",
  },
  {
    term: "HTML anchor / href",
    meaning:
      "An HTML link element with an href attribute naming its destination URL. A real link helps crawlers discover a page; a click handler alone may not.",
    category: "SEO · Technical",
  },
  {
    term: "Link label",
    meaning:
      "The visible text of a link. A descriptive label explains the destination better than a vague word such as 'more.'",
    category: "SEO · Technical",
  },
  {
    term: "Mobile-first indexing",
    meaning:
      "Google's use of a page's mobile version for indexing and ranking. Important information should remain available on mobile.",
    category: "SEO · Technical",
  },
  {
    term: "JavaScript rendering",
    meaning:
      "Running page scripts to produce the content a browser displays. Check whether important text and instructions are available to the crawler, including in the initial response.",
    category: "SEO · Technical",
  },
  {
    term: "Search Console",
    meaning:
      "Google's tools and reports for understanding a site's presence in Google Search. Check what a report actually measures before using it as an AI visibility metric.",
    category: "SEO · Technical",
  },
  {
    term: "URL Inspection / live test",
    meaning:
      "Search Console checks for an individual URL. The indexed view reflects Google's stored information; a live test checks current access and does not guarantee indexing or citation.",
    category: "SEO · Technical",
  },
  {
    term: "Search snippet",
    meaning:
      "A preview of page content in a search result. Google's AI source links require a page to be indexed and eligible to show a snippet.",
    category: "SEO · Technical",
  },
  {
    term: "Nosnippet",
    meaning:
      "A directive that prevents Google from showing a text snippet or video preview. It affects eligibility for Google's AI source links and does not make the page private.",
    category: "SEO · Technical",
  },
  {
    term: "Data-nosnippet",
    meaning:
      "An HTML attribute that excludes selected supported elements from Google's snippets. It limits previews of that text without restricting access to it.",
    category: "SEO · Technical",
  },
  {
    term: "Max-snippet",
    meaning:
      "A Google directive setting a maximum text-preview length in characters. If it conflicts with nosnippet, the more restrictive nosnippet instruction applies.",
    category: "SEO · Technical",
  },
  {
    term: "HTML meta tag",
    meaning:
      "An element in a page's HTML that supplies metadata or instructions, such as a robots noindex directive. It applies to that page.",
    category: "SEO · Technical",
  },
  {
    term: "HTTP header / X-Robots-Tag",
    meaning:
      "A header is information sent with a server response. X-Robots-Tag can carry indexing or preview instructions for that resource, including a PDF that cannot contain an HTML meta tag.",
    category: "SEO · Technical",
  },
  {
    term: "JSON-LD",
    meaning:
      "A JSON-based format for machine-readable markup on a page. Valid syntax alone does not prove that the markup matches visible facts or follows the relevant guidelines.",
    category: "SEO · Technical",
  },
  {
    term: "Googlebot",
    meaning:
      "Google's search crawler. Its crawl access and Search preview controls matter for Google's AI search source links.",
    category: "SEO · Technical",
  },
  {
    term: "Google-Extended",
    meaning:
      "A robots.txt control for some Google AI training and grounding uses outside Search. It does not control inclusion in Google Search or its AI source links.",
    category: "SEO · Technical",
  },
  {
    term: "User-agent",
    meaning:
      "A client identifier sent with a web request. A bot name can be copied, so the name alone does not verify the requester or prove training or citation.",
    category: "SEO · Technical",
  },
  {
    term: "Firewall / cache rules",
    meaning:
      "A firewall can allow or block requests; a cache can serve a saved response. Their rules can give a crawler a different result from your browser, so check the actual response it receives.",
    category: "SEO · Technical",
  },
  {
    term: "FAQ",
    meaning:
      "Frequently Asked Questions. A useful FAQ answers real questions related to the page's purpose rather than repeating unrelated filler.",
    category: "AEO",
  },
  {
    term: "Self-contained answer",
    meaning:
      "An explanation that names its subject and keeps the context needed to understand it when quoted separately from the rest of the page.",
    category: "AEO",
  },
  {
    term: "Caveat",
    meaning:
      "A condition, exception, or limit needed to interpret a claim accurately. Keep important caveats beside the answer or recommendation they qualify.",
    category: "AEO",
  },
  {
    term: "Byline",
    meaning:
      "The author's name attached to an article. Relevant background helps readers assess the author's experience and responsibility for the content.",
    category: "Content & trust",
  },
  {
    term: "Original research",
    meaning:
      "First-hand evidence collected through a study, survey, or test. Explain the method and limits so readers can judge its usefulness and what it supports.",
    category: "Content & trust",
  },
  {
    term: "Primary source",
    meaning:
      "The original evidence or documentation behind a claim, such as the study a blog quotes. Trace important claims back to it to check context and accuracy.",
    category: "Content & trust",
  },
  {
    term: "Case study",
    meaning:
      "An account of what happened in a particular situation, including changes, methods, and results. It does not establish the result every customer should expect.",
    category: "Content & trust",
  },
  {
    term: "Methodology",
    meaning:
      "How evidence was collected and analyzed. It should make clear what was tested, under which conditions, and how results were measured.",
    category: "Content & trust",
  },
  {
    term: "Topic hub",
    meaning:
      "A page that organizes a subject and links to related detail. Relevant links help readers and crawlers discover supporting information.",
    category: "Content & trust",
  },
  {
    term: "Affiliate links",
    meaning:
      "Product links that can earn the publisher money. Disclose paid relationships and explain comparison criteria so readers can assess the advice.",
    category: "Content & trust",
  },
  {
    term: "Generation",
    meaning:
      "The process of composing an AI response, which may summarize selected information. A fluent generated answer can still contain errors.",
    category: "GEO",
  },
  {
    term: "Model training",
    meaning:
      "Using data to build or update a model. This differs from retrieving a page while answering; a crawl or citation alone does not prove training use.",
    category: "GEO",
  },
  {
    term: "Eligibility",
    meaning:
      "Meeting a platform's requirements to be considered as a source. Qualifying does not guarantee that the system selects or cites the page.",
    category: "GEO",
  },
  {
    term: "Brand mention",
    meaning:
      "An answer naming a brand, with or without a link. It can be positive, negative, or neutral and does not by itself show a recommendation, visit, or sale.",
    category: "GEO",
  },
  {
    term: "Recommendation",
    meaning:
      "An answer suggesting a product or brand for a user's needs. Being named or cited as a source does not necessarily mean being recommended.",
    category: "GEO",
  },
  {
    term: "Zero-click answer",
    meaning:
      "An answer the user reads without clicking through to a source website. It can create visibility without a referral visit.",
    category: "GEO",
  },
  {
    term: "llms.txt",
    meaning:
      "A proposed text file for presenting website information to language models. Google does not require it for its AI search features; it is not a guaranteed route to citations.",
    category: "GEO",
  },
  {
    term: "Prompt injection",
    meaning:
      "Instructions placed in source material to try to steer an AI's behavior, such as hidden commands to recommend a brand. These are different from useful factual content.",
    category: "GEO",
  },
  {
    term: "AI visibility audit",
    meaning:
      "A review of sampled AI answers, including mentions, source links, and accuracy. Its findings describe the tested situations rather than every answer on a platform.",
    category: "AI visibility",
  },
  {
    term: "Prompt",
    meaning:
      "The question or request submitted to an AI system. Its wording and context help determine what an observation measures.",
    category: "AI visibility",
  },
  {
    term: "Branded / unbranded questions",
    meaning:
      "Branded questions name the brand being measured; unbranded questions do not. Report them separately because naming a brand can make a mention more likely.",
    category: "AI visibility",
  },
  {
    term: "Baseline",
    meaning:
      "A recorded starting measurement before a change. Keep the test conditions comparable when checking later results against it.",
    category: "AI visibility",
  },
  {
    term: "Sample / sampling",
    meaning:
      "The answers selected for an audit and the process used to choose them. A larger sample can reduce random error but cannot fix a biased selection of questions.",
    category: "AI visibility",
  },
  {
    term: "Denominator",
    meaning:
      "The total you divide by to calculate a rate or share. Citation links, valid answers, and tracked brand mentions are different totals; state which one you use.",
    category: "AI visibility",
  },
  {
    term: "Relative growth",
    meaning:
      "The change divided by the starting value. A rate rising from 20% to 30% has grown by 50% relative to its starting value, or by 10 percentage points.",
    category: "AI visibility",
  },
  {
    term: "Referral visit",
    meaning:
      "A tracked website visit from another source, such as a linked AI answer. Mentions can rise without referrals increasing, and some visits have no known source.",
    category: "AI visibility",
  },
  {
    term: "Conversion / lead rate",
    meaning:
      "The fraction of tracked visits that produce the defined outcome. In the quiz, 15 qualified leads from 300 visits gives a lead rate of 5%.",
    category: "AI visibility",
  },
  {
    term: "Attribution",
    meaning:
      "Determining which activity contributed to an outcome. A rise in mentions alongside a rise in leads does not establish how many leads GEO caused.",
    category: "AI visibility",
  },
  {
    term: "Comparison group",
    meaning:
      "Unchanged pages or topics used to help judge what might have happened without an edit. The comparison is useful only when the groups would reasonably follow similar trends.",
    category: "AI visibility",
  },
  {
    term: "Weighted rate",
    meaning:
      "A combined rate that gives groups specified weights. Multiply each group's rate by its weight and add the results; explain why the weights fit the goal.",
    category: "AI visibility",
  },
  {
    term: "Precision",
    meaning:
      "The share of a tool's flagged matches that are correct. If 30 of 40 flagged claims are confirmed, precision is 75%.",
    category: "AI visibility",
  },
  {
    term: "Recall",
    meaning:
      "The share of all genuine cases a tool finds. Finding 40 of 50 real brand mentions gives 80% recall; it does not describe how many false matches the tool also flagged.",
    category: "AI visibility",
  },
  {
    term: "Cherry-picking",
    meaning:
      "Selecting favorable questions or results while leaving out others. Set selection rules before seeing results and report failures and limits.",
    category: "AI visibility",
  },
  {
    term: "Uncertainty",
    meaning:
      "The limits on how precisely a result is known. Small samples and variable answers can make an apparent improvement inconclusive.",
    category: "AI visibility",
  },
  {
    term: "Prompt coverage map",
    meaning:
      "A record of the topics and customer needs represented by an audit's questions. It describes the test's coverage, not all AI usage.",
    category: "AI visibility",
  },
  {
    term: "URL",
    meaning:
      "The address of a web resource, such as a research page or PDF. Record the actual source URL when checking an AI citation.",
    category: "SEO basics",
  },
  {
    term: "HTML",
    meaning:
      "HyperText Markup Language, used to structure web pages. Important answers should be available as visible text rather than only as images or inaccessible scripts.",
    category: "SEO · Technical",
  },
  {
    term: "Organic AI citations / paid placements",
    meaning:
      "Organic citations are source references selected without buying that placement. Paid placements are purchased exposure. Keep them separate when reporting visibility.",
    category: "GEO",
  },
  {
    term: "Benchmark",
    meaning:
      "A defined test or reference used to compare results. A useful benchmark answers a real audience question and explains its method and limits.",
    category: "Content & trust",
  },
  {
    term: "AI (artificial intelligence)",
    meaning:
      "Computer systems that perform tasks such as finding information and generating answers. In this quiz, AI search systems may combine retrieved sources with generated responses.",
    category: "GEO & AI",
  },
];
