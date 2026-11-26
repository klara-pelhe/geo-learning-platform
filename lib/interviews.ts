type RoleInterview = {
  id: "seo" | "geo" | "technical-seo";
  role: string;
  title: string;
  brief: string;
  rounds: { topic: string; prompt: string; notes: string }[];
};

export const interviews: RoleInterview[] = [
  {
    id: "seo",
    role: "SEO Strategist / Manager",
    title: "Organic search strategy",
    brief: "Decide what to investigate, which pages to improve and how to check whether a change helped.",
    rounds: [
      {
        topic: "Finding the cause of a drop",
        prompt:
          "Fewer people are finding our guide through Google. What would you check first?",
        notes:
          "I’d open the page’s search report and look at the searches that used to bring readers in. If the page slipped down the results, I’d inspect what now ranks above it. If it held its position but fewer people searched, I’d check for a seasonal pattern. I’d compare the same weeks last year and see whether related guides show the same pattern. A drop confined to this guide would send me back to the page and its search results for a closer look.",
      },
      {
        topic: "Choosing a page format",
        prompt:
          "We sell hiking boots and want to appear for “best hiking boots for wide feet.” What kind of page would you create?",
        notes:
          "I’d look at the current results to see what people expect. If they’re comparing boots, I’d build a guide that explains fit and shows who each pair suits. If they’re browsing products, a category page with a width filter might serve them better. I’d want a comparison to answer a real fitting question. For example, a hiker with a wide forefoot and narrow heel needs to know which boot has room at the toes and still holds the heel in place.",
      },
      {
        topic: "Deciding whether to merge pages",
        prompt:
          "Two articles on our site show up for the same search. How would you decide whether to combine them?",
        notes:
          "I’d check which searches bring people to each article and what each helps them do. If both answer the same question, I’d keep the stronger page, bring across any useful details and redirect the old address. Distinct reader needs would give me a reason to keep both. Before merging, I’d list the searches that bring readers to each URL. After the redirect, I’d check whether the surviving article still attracts readers for both sets of searches.",
      },
      {
        topic: "Finding a page Google missed",
        prompt:
          "Customers can open our new product page, but it doesn’t appear in Google. How would you find out why?",
        notes:
          "I’d inspect the address in Google Search Console to see whether Google has found and indexed it. If it hasn’t been found, I’d check links to the page. If Google has seen it, I’d look for an instruction to leave it out or a different page Google chose to show. For example, a product template might point every colour variant to the same parent page. I’d confirm which version we want shoppers to find before changing that setting, then inspect the affected URL again after Google recrawls it.",
      },
      {
        topic: "Choosing internal links",
        prompt:
          "A useful size guide is buried on our clothing site. Where would you add links to it?",
        notes:
          "I’d start where the question comes up, such as beside the size selector on product pages. I’d use clear link text like “Find your size” and check that the link leads to the right guide for that item. I’d try the link on a phone and follow the shopper’s path back to the product. If the guide opens a generic chart or makes the shopper lose their selected size, I’d fix that part of the journey too.",
      },
      {
        topic: "Planning a site move",
        prompt:
          "We’re changing the web addresses of our most popular pages. What would you check before the move goes live?",
        notes:
          "I’d match each old address to the page that will replace it and test those redirects before launch. I’d include an old link people actually use and follow it all the way to the intended page. I’d also update the navigation and sitemap to use the new addresses. After launch, I’d recheck the busiest old URLs for errors and watch whether the new pages begin receiving their search traffic.",
      },
      {
        topic: "Refreshing older content",
        prompt:
          "An editor wants to add this year’s date to an old buying guide. What would make the guide worth updating?",
        notes:
          "I’d check whether the products, advice and reader questions have changed. For a camera guide, I’d verify which models are still available and whether the recommendations still hold before updating the date. I’d test a concrete recommendation, such as the best camera under a stated budget, against current prices and alternatives. If the old pick no longer fits, I’d explain which camera takes its place and why.",
      },
      {
        topic: "Setting SEO priorities",
        prompt:
          "Our site has broken links and pages with vague titles. How would you choose which problem to fix first?",
        notes:
          "I’d check where each issue appears. A broken link from the homepage to an important section could come first. If the broken links are on retired pages and the vague titles hide our main guides, I’d start with the titles. I’d estimate how many visitors encounter each problem and how hard the fix is. A single change to a shared title template might improve a whole section, so I’d check a few generated titles before rolling it out.",
      },
      {
        topic: "Planning local pages",
        prompt:
          "A plumber serves several towns and wants a page for each one. How would you decide which pages to create?",
        notes:
          "I’d ask what a customer in each town needs to know and what we can genuinely say about service there. Local coverage, response times or examples of work can justify a dedicated page. A single service-area page can cover towns that share the same details. I’d ask the dispatcher what actually differs between towns. If one town has a weekend call-out surcharge, I’d put the charge and the hours on that page so a customer can decide whether to call.",
      },
      {
        topic: "Checking whether a change helped",
        prompt:
          "You rewrote a group of page titles. How would you tell if the new titles helped people find those pages?",
        notes:
          "I’d record the change date and compare clicks for the same searches before and after. I’d check whether rankings or search demand moved too, and look at similar pages whose titles stayed the same before crediting the rewrite. For example, if impressions and position stayed fairly steady but a higher share of searchers clicked, that would support the change. I’d check the live result too, since Google can display a different title.",
      },
    ],
  },
  {
    id: "geo",
    role: "GEO / AI Visibility Specialist",
    title: "Visibility in AI answers",
    brief: "Choose questions to track, investigate what assistants say about a brand and check the evidence behind their answers.",
    rounds: [
      {
        topic: "Choosing questions to track",
        prompt:
          "We make scheduling software for clinics. How would you choose the questions to test in AI assistants?",
        notes:
          "I’d start with the language clinic staff use in support tickets, sales calls and searches. I’d include questions about the task, such as handling missed appointments, alongside questions that name our product. That lets me see whether people could discover us before they know our name. I’d include a question with a constraint that matters to clinics, such as whether reminders work in two languages. I’d keep the wording on file so we can repeat the test after changing our product information.",
      },
      {
        topic: "Investigating a missing brand",
        prompt:
          "A customer asked an AI assistant for tools like ours. It recommended a competitor. What would you check before changing our site?",
        notes:
          "I’d get the exact question and check whether our product fits what the customer asked for. I’d try it again, look at the reasons given for the recommendation and inspect any linked sources. A repeated gap gives me something specific to investigate. If the competitor is recommended for a feature we also offer, I’d check whether a buyer can verify that feature on our site. If the customer needs an integration we lack, I’d record that as a product gap.",
      },
      {
        topic: "Checking a misleading citation",
        prompt:
          "An AI answer links to our help page but says our app works offline. It only works online. How would you trace the mistake?",
        notes:
          "I’d save the answer and open the exact page it links to. I’d look for wording about offline access, check whether it refers to an older version and compare any other sources the assistant lists. The link is a lead, but it doesn’t establish where the mistake began. If an old setup guide still promises offline access, I’d correct it and say which versions it covers. Then I’d repeat the customer’s question in fresh chats and record whether the error and the citation recur.",
      },
      {
        topic: "Untangling similar names",
        prompt:
          "An AI assistant keeps mixing up our company with another one that has the same name. What would you change first?",
        notes:
          "I’d inspect a few of the mixed-up answers to see which details belong to the other company. If our own description is ambiguous, I’d make the product, audience and official website clear, then check the outside profiles that appear in those answers. For example, if the assistant assigns us the other company’s headquarters, I’d check which address our contact page and the cited directory give. After correcting the source, I’d repeat the original question and check the address in the answer.",
      },
      {
        topic: "Writing an answer worth using",
        prompt:
          "Buyers ask AI assistants whether our jacket is waterproof. What would you put on the product page to help them get an accurate answer?",
        notes:
          "I’d verify what the jacket was tested for. If it handles light rain but leaks in prolonged rain, I’d say that plainly beside the product name and link to the test details. That gives an assistant a specific claim it can check. I’d name the exact jacket model and distinguish between the fabric test and the performance of the finished jacket. Water can enter through seams, which matters to a buyer deciding whether to wear it on a long hike.",
      },
      {
        topic: "Handling an outdated source",
        prompt:
          "An AI assistant quotes an old review that says we don’t offer phone support. We do now. How would you approach the review site?",
        notes:
          "I’d verify when support launched and which customers can use it. I’d send the editor the exact outdated sentence, a suggested correction and a public source they can check. Then I’d track whether the review and later AI answers reflect the update. If phone support is limited to paid plans, I’d include that condition in the correction. When I retest, I’d ask about both a free account and a paid one to see whether the answer preserves the distinction.",
      },
      {
        topic: "Interpreting uneven results",
        prompt:
          "The same question gets different brand recommendations each time you ask it. How would you decide what to report?",
        notes:
          "I’d repeat the exact wording in fresh chats under comparable conditions and save the answers. I’d show which recommendations recur and which vary, with the assistant, date and market so someone else can understand the sample. For example, I’d report that our brand appeared in three of five runs and name the products that appeared in the other two. That gives the reader the size of the sample and a way to reproduce it.",
      },
      {
        topic: "Spotting a weak comparison",
        prompt:
          "A report says we appear in more AI answers this month. The team also changed the questions it tracks. How would you check the claim?",
        notes:
          "I’d compare the questions and assistants that were present in both months. I’d show the results from newly added questions separately. If there’s little overlap, I’d treat the new set as a fresh starting point. I’d give counts as well as percentages. If our brand appeared on six of the same twenty questions in both months, I’d report stable visibility on that set and explain how the added questions affected the overall figure.",
      },
      {
        topic: "Reading a citation in context",
        prompt:
          "An AI assistant cites our guide but recommends another brand. What does that result tell you about our visibility?",
        notes:
          "I’d read the sentence attached to the citation. The assistant may be using our guide to explain a feature while recommending someone else for the purchase. I’d record the source credit and the product recommendation separately. For a buyer asking which tool to purchase, I’d also record the reason the assistant gave for its choice. That helps the team tell whether to investigate a missing product capability or how clearly we document it.",
      },
      {
        topic: "Testing a content change",
        prompt:
          "You rewrote a returns policy because AI assistants kept describing it incorrectly. How would you check whether the rewrite helped?",
        notes:
          "I’d save the original answers and repeat the same customer questions after publishing. I’d check the actual return window, exceptions and sources in each answer. Seeing the corrected wording alongside a link to the updated page would give me stronger evidence than a single accurate reply. I’d include a boundary case, such as a sale item bought near the deadline. An answer that gets the standard window right can still send that customer away with the wrong advice.",
      },
    ],
  },
  {
    id: "technical-seo",
    role: "Technical SEO Specialist",
    title: "Crawling, indexing and site performance",
    brief: "Investigate how search engines reach and render a site, work through technical fixes and verify the results.",
    rounds: [
      {
        topic: "Diagnosing an indexing drop",
        prompt:
          "A week after a release, hundreds of category pages disappear from Google. Where would you start?",
        notes:
          "I’d pick a missing category and one that still appears, then compare their indexing status in Search Console. If the missing page returns a successful response but its HTML contains a noindex directive, I’d trace that directive to the template that shipped. I’d check the fix on several categories and monitor whether they return to the index after recrawling.",
      },
      {
        topic: "Finding content lost during rendering",
        prompt:
          "Shoppers see a product description, but Google’s rendered page is missing it. How would you investigate?",
        notes:
          "I’d compare the initial HTML, the page in a fresh browser session and the rendered HTML in URL Inspection. If the description comes from a request that only succeeds for signed-in shoppers, I’d reproduce that with the developer. We could include the public description in the initial HTML, then test the live URL and look for a distinctive sentence from it.",
      },
      {
        topic: "Choosing a canonical URL",
        prompt:
          "Google shows a campaign URL for a product even though we prefer the clean product address. What would you inspect?",
        notes:
          "I’d first verify that both addresses show the same product. Then I’d compare the canonical URL declared by each page with the one Google selected. If our template points to the campaign address, I’d correct it and align the sitemap and internal links with the clean URL. After recrawling, I’d inspect both versions to see which URL Google selected.",
      },
      {
        topic: "Finding products behind a button",
        prompt:
          "Our category displays twenty products and a “Load more” button. How would you check whether Google can find the next twenty?",
        notes:
          "I’d choose a product from the second batch and try to reach it by following ordinary links from the category. If the only path requires clicking a button that runs JavaScript, I’d give each batch a URL and link the pages in sequence. Shoppers could keep using the button. I’d crawl from the category again and check that the chosen product is reachable.",
      },
      {
        topic: "Investigating filter combinations",
        prompt:
          "Server logs show repeated crawling of thousands of filter combinations in our shop. How would you choose what to change?",
        notes:
          "I’d group the requests by filter and inspect a few resulting pages. A useful category like wide-fit boots may deserve a stable address, while applying the same filters in a different order can produce exact duplicates. I’d start by making the filter links generate one consistent order, then compare logs and confirm that useful categories and products remain reachable.",
      },
      {
        topic: "Tracing a redirect chain",
        prompt:
          "An old link to our most popular guide passes through three redirects. How would you fix it?",
        notes:
          "I’d follow the old URL and record every status and destination. Once I’d confirmed the final page is the right replacement and returns a successful response, I’d point each retired URL directly to it with a permanent redirect. I’d update internal links and test each old entry point, including the one still used in our newsletter.",
      },
      {
        topic: "Cleaning up a sitemap",
        prompt:
          "Our sitemap lists discontinued products, some of which now return 404. What should change?",
        notes:
          "I’d sample the entries and check what each URL actually serves. A permanently removed product with no replacement can keep its 404 response and come out of the sitemap. A temporarily unavailable product with a useful live page can stay. I’d update the sitemap generator and check its next output so the retired URLs stay out when the catalog refreshes.",
      },
      {
        topic: "Finding a slow mobile page element",
        prompt:
          "Product pages take too long to show their main content on phones. What would you ask the engineering team to investigate?",
        notes:
          "I’d use field data to see which pages have slow Largest Contentful Paint, then record a mobile performance trace on a representative page. If the main product photo starts loading late because a script inserts it, I’d try including the image in the initial HTML. I’d repeat the trace under the same conditions and watch real-user timing after release.",
      },
      {
        topic: "Checking regional page links",
        prompt:
          "UK shoppers keep landing on our US product page. Both country versions need to stay in search. What would you check?",
        notes:
          "I’d verify that both pages are indexable, show the intended currency and point their canonical tags to the appropriate URLs. Then I’d inspect their hreflang annotations, which identify regional alternatives. If the US page lists the UK version but the UK page omits the return link, I’d correct the shared template and check the rendered tags on several product pairs.",
      },
      {
        topic: "Verifying product data",
        prompt:
          "A search result shows yesterday’s sale price, although the product page displays the regular price. How would you trace the mismatch?",
        notes:
          "I’d compare the visible price with the product’s structured data and any shopping feed for the same variant and currency. If the page shows the regular price but its markup still carries the sale price, I’d trace how each is refreshed. After aligning the data sources, I’d test the live markup and recheck the result after Google processes the update.",
      },
    ],
  },
];
