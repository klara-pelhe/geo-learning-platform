import { contentWriterInterview } from "./content-writer-interview";
import { keyPoint, type KeyPoint } from "./interview-scoring";

export type InterviewRound = {
  topic: string;
  prompt: string;
  hint: string;
  notes: string;
  rubric: KeyPoint[];
};

export type RoleInterview = {
  id: "seo" | "geo" | "technical-seo" | "content-writer";
  role: string;
  title: string;
  brief: string;
  rounds: InterviewRound[];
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
        rubric: [
          keyPoint(
            "Look at the queries that previously brought readers to this page.",
            /search report|search console|\bgsc\b|quer(y|ies)|search terms|searches/,
            /used to|previous|before|lost|declin|drop|fell|histor|brought|traffic|click|visitors|performance/,
          ),
          keyPoint(
            "Check whether rankings or competitors in the results changed.",
            /rank|position|serp|results/,
            /slip|drop|fell|lost|mov|chang|above|compet|outrank|compar|declin|dipp/,
          ),
          keyPoint(
            "Compare demand with the same period last year or with related guides.",
            /season|last year|prior year|previous year|year earlier|year ago|year over year|\byoy\b|related guides|similar pages/,
            /compar|pattern|check|demand|trend/,
          ),
        ],
        prompt:
          "Fewer people are finding our guide through Google. What would you check first?",
        hint: "Did the guide appear fewer times, or did fewer people click when they saw it? Which report could separate those two cases?",
        notes:
          "I’d open the page’s search report and look at the searches that used to bring readers in. If the page slipped down the results, I’d inspect what now ranks above it. If it held its position but fewer people searched, I’d check for a seasonal pattern. I’d compare the same weeks last year and see whether related guides show the same pattern. A drop confined to this guide would send me back to the page and its search results for a closer look.",
      },
      {
        topic: "Choosing a page format",
        rubric: [
          keyPoint(
            "Use the current search results to identify the shopper’s intent.",
            /current results|search results|serps?|ranking pages|what ranks/,
            /look|inspect|check|review|analy[sz]|intent|expect/,
          ),
          keyPoint(
            "Choose a comparison guide or a filterable category that fits the search.",
            /compar|brows|filter|shopping intent/,
            /guide|category|list of|roundup/,
          ),
          keyPoint(
            "Explain which boots suit specific foot shapes or fit needs.",
            /forefoot|heel|toe|width|wide feet|fit/,
            /room|hold|narrow|suit|comfort|snug|space|recommend/,
          ),
        ],
        prompt:
          "We sell hiking boots and want to appear for “best hiking boots for wide feet.” What kind of page would you create?",
        hint: "Imagine a hiker with a wide forefoot comparing three pairs. What would the current search results suggest they expect to see?",
        notes:
          "I’d look at the current results to see what people expect. If they’re comparing boots, I’d build a guide that explains fit and shows who each pair suits. If they’re browsing products, a category page with a width filter might serve them better. I’d want a comparison to answer a real fitting question. For example, a hiker with a wide forefoot and narrow heel needs to know which boot has room at the toes and still holds the heel in place.",
      },
      {
        topic: "Deciding whether to merge pages",
        rubric: [
          keyPoint(
            "Compare the searches and reader needs served by the two articles.",
            /searches|quer(y|ies)|intent|reader needs/,
            /each|both|two articles|overlap|differ|distinct|same/,
          ),
          keyPoint(
            "Consolidate overlapping content and redirect the retired URL.",
            /redirect|301/,
            /old|retired|weaker|stronger|consolidat|merg|surviv/,
          ),
          keyPoint(
            "Check that the surviving page still attracts both groups of searches.",
            /after|surviving|merged|monitor|track/,
            /traffic|clicks|searches|queries|rankings/,
          ),
        ],
        prompt:
          "Two articles on our site show up for the same search. How would you decide whether to combine them?",
        hint: "Read both pages with the same search in mind. Would a visitor use them to finish one job or two different jobs?",
        notes:
          "I’d check which searches bring people to each article and what each helps them do. If both answer the same question, I’d keep the stronger page, bring across any useful details and redirect the old address. Distinct reader needs would give me a reason to keep both. Before merging, I’d list the searches that bring readers to each URL. After the redirect, I’d check whether the surviving article still attracts readers for both sets of searches.",
      },
      {
        topic: "Finding a page Google missed",
        rubric: [
          keyPoint(
            "Use URL Inspection to check discovery and indexing.",
            /url inspection|search console|\bgsc\b|inspect the (url|address)/,
            /index|discover|found/,
          ),
          keyPoint(
            "Look for a discovery link, an indexing directive or a different canonical.",
            /check|look|inspect|review|audit/,
            /links? to the page|internal link|instruction to leave it out|noindex|canonical/,
          ),
          keyPoint(
            "Inspect the intended URL again after Google crawls it.",
            /recrawl|fresh crawl|crawl.*again|again.*crawl/,
            /inspect|check|confirm|verify|monitor/,
          ),
        ],
        prompt:
          "Customers can open our new product page, but it doesn’t appear in Google. How would you find out why?",
        hint: "Opening a URL yourself answers one question. What would show whether Google found the page and decided to keep it?",
        notes:
          "I’d inspect the address in Google Search Console to see whether Google has found and indexed it. If it hasn’t been found, I’d check links to the page. If Google has seen it, I’d look for an instruction to leave it out or a different page Google chose to show. For example, a product template might point every colour variant to the same parent page. I’d confirm which version we want shoppers to find before changing that setting, then inspect the affected URL again after Google recrawls it.",
      },
      {
        topic: "Choosing internal links",
        rubric: [
          keyPoint(
            "Place the link where the shopper chooses a size.",
            /product page|size selector|size picker|size dropdown|size selection|choos(?:es|ing) a size/,
            /beside|near|next to|from|link|place/,
          ),
          keyPoint(
            "Use descriptive link text and send it to the relevant guide.",
            /link text|anchor text|find your size|size guide link/,
            /clear|descript|right|relevant|specific|find your size/,
          ),
          keyPoint(
            "Test the journey on a phone or back to the selected product.",
            /phone|mobile|back to the product|selected size/,
            /test|try|follow|verify|check|preserv|return/,
          ),
        ],
        prompt:
          "A useful size guide is buried on our clothing site. Where would you add links to it?",
        hint: "At which point does a shopper actually stop and wonder what size to buy?",
        notes:
          "I’d start where the question comes up, such as beside the size selector on product pages. I’d use clear link text like “Find your size” and check that the link leads to the right guide for that item. I’d try the link on a phone and follow the shopper’s path back to the product. If the guide opens a generic chart or makes the shopper lose their selected size, I’d fix that part of the journey too.",
      },
      {
        topic: "Planning a site move",
        rubric: [
          keyPoint(
            "Map old URLs to their intended destinations and test the redirects.",
            /redirect|301|map/,
            /old|previous|retired|destination|replacement/,
          ),
          keyPoint(
            "Update internal navigation and sitemap entries.",
            /navigation|internal links?/,
            /sitemap/,
          ),
          keyPoint(
            "Monitor important URLs for errors or traffic changes after launch.",
            /after launch|post launch|post migration|monitor|recheck/,
            /traffic|errors|clicks|404/,
          ),
        ],
        prompt:
          "We’re changing the web addresses of our most popular pages. What would you check before the move goes live?",
        hint: "Try an old bookmark for each popular page. What should that visitor reach after the move?",
        notes:
          "I’d match each old address to the page that will replace it and test those redirects before launch. I’d include an old link people actually use and follow it all the way to the intended page. I’d also update the navigation and sitemap to use the new addresses. After launch, I’d recheck the busiest old URLs for errors and watch whether the new pages begin receiving their search traffic.",
      },
      {
        topic: "Refreshing older content",
        rubric: [
          keyPoint(
            "Check what changed for readers or in the products themselves.",
            /products?|reader questions|advice|models?/,
            /chang|outdat|available|discontinu/,
          ),
          keyPoint(
            "Test a recommendation against current price, availability or alternatives.",
            /price|budget|alternatives|availab/,
            /check|test|verify|compar|assess|validat/,
          ),
          keyPoint(
            "Explain which recommendation should change and why.",
            /replac|takes its place|recommend|new pick/,
            /explain|reason|why|because|justif/,
          ),
        ],
        prompt:
          "An editor wants to add this year’s date to an old buying guide. What would make the guide worth updating?",
        hint: "Pick one recommendation in the guide. Would its price, availability, and advice still hold up for a buyer today?",
        notes:
          "I’d check whether the products, advice and reader questions have changed. For a camera guide, I’d verify which models are still available and whether the recommendations still hold before updating the date. I’d test a concrete recommendation, such as the best camera under a stated budget, against current prices and alternatives. If the old pick no longer fits, I’d explain which camera takes its place and why.",
      },
      {
        topic: "Setting SEO priorities",
        rubric: [
          keyPoint(
            "Locate the issues and identify the pages most important to users.",
            /homepage|main guides|important (page|section)|pages most important|business critical|high traffic|key pages|top pages/,
            /link|title|issue|prioriti/,
          ),
          keyPoint(
            "Weigh how many visitors are affected against the effort to fix it.",
            /visitors|traffic|reach|impact|users/,
            /effort|how hard|cost|time to fix|ease/,
          ),
          keyPoint(
            "Consider the reach of a shared template and test a sample.",
            /template|generated titles/,
            /check|sample|whole section|test|scale|verify/,
          ),
        ],
        prompt:
          "Our site has broken links and pages with vague titles. How would you choose which problem to fix first?",
        hint: "Imagine one broken link is on the checkout path and one vague title gets almost no views. Which evidence would help set the order?",
        notes:
          "I’d check where each issue appears. A broken link from the homepage to an important section could come first. If the broken links are on retired pages and the vague titles hide our main guides, I’d start with the titles. I’d estimate how many visitors encounter each problem and how hard the fix is. A single change to a shared title template might improve a whole section, so I’d check a few generated titles before rolling it out.",
      },
      {
        topic: "Planning local pages",
        rubric: [
          keyPoint(
            "Base a town page on genuine differences in local service.",
            /coverage|response times?|examples of work|surcharge|service hours|local projects|local service/,
            /local|town|differ|dedicated|page|area/,
          ),
          keyPoint(
            "Use a shared service-area page for towns with the same details.",
            /single|shared|one |consolidat|combine/,
            /service area|same details|similar towns|same (service|information)/,
          ),
          keyPoint(
            "Verify local details with someone who delivers the service.",
            /dispatcher|plumber|technician|local team|service team|operations|delivers the service/,
            /ask|interview|check|confirm|verify|speak|talk/,
          ),
        ],
        prompt:
          "A plumber serves several towns and wants a page for each one. How would you decide which pages to create?",
        hint: "What could a customer in each town learn on their own page that would genuinely differ from the next town?",
        notes:
          "I’d ask what a customer in each town needs to know and what we can genuinely say about service there. Local coverage, response times or examples of work can justify a dedicated page. A single service-area page can cover towns that share the same details. I’d ask the dispatcher what actually differs between towns. If one town has a weekend call-out surcharge, I’d put the charge and the hours on that page so a customer can decide whether to call.",
      },
      {
        topic: "Checking whether a change helped",
        rubric: [
          keyPoint(
            "Compare clicks or CTR for the same queries before and after the edit.",
            /click|ctr/,
            /before and after|change date|same (searches|queries)|pre and post/,
          ),
          keyPoint(
            "Check whether position or search demand also changed.",
            /rank|position|demand|impressions/,
            /mov|chang|steady|compar|check|stable|control/,
          ),
          keyPoint(
            "Compare similar pages whose titles stayed unchanged.",
            /other|control|similar|unchanged|untouched|unedited/,
            /pages|group|titles/,
            /same|control|unchanged|untouched|unedited|didn't change/,
          ),
        ],
        prompt:
          "You rewrote a group of page titles. How would you tell if the new titles helped people find those pages?",
        hint: "If search demand rose for every page that week, what comparison would help isolate the effect of the new titles?",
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
        rubric: [
          keyPoint(
            "Use questions and language from actual clinic staff.",
            /support tickets|sales calls|search logs|customer interviews|clinic staff|customer queries/,
            /use|start|look|collect|ask|gather|mine|language|review/,
          ),
          keyPoint(
            "Include both discovery questions and questions that name the product.",
            /task|unbranded|non branded|generic|discovery/,
            /name our product|\bbranded\b|brand name|name the product/,
          ),
          keyPoint(
            "Keep the prompt wording so the test can be repeated.",
            /wording|prompts?|questions?/,
            /on file|repeat|retest|save|log|record|reuse/,
          ),
        ],
        prompt:
          "We make scheduling software for clinics. How would you choose the questions to test in AI assistants?",
        hint: "Imagine a receptionist describing a scheduling problem before they know your name. What would they ask, in their own words?",
        notes:
          "I’d start with the language clinic staff use in support tickets, sales calls and searches. I’d include questions about the task, such as handling missed appointments, alongside questions that name our product. That lets me see whether people could discover us before they know our name. I’d include a question with a constraint that matters to clinics, such as whether reminders work in two languages. I’d keep the wording on file so we can repeat the test after changing our product information.",
      },
      {
        topic: "Investigating a missing brand",
        rubric: [
          keyPoint(
            "Check the exact request against what the product can do.",
            /question|prompt|request|requirement/,
            /fit|capabilit|meets?|satisf|supports?|product can do|suitab|requirements?/,
          ),
          keyPoint(
            "Repeat the question and inspect the assistant’s reasons or sources.",
            /again|repeat|rerun|retest/,
            /reason|sources?|citations?|links?/,
          ),
          keyPoint(
            "Distinguish a missing feature from one buyers cannot verify.",
            /feature|integration|capabilit/,
            /verify|document|lack|product gap|missing|evidence/,
          ),
        ],
        prompt:
          "A customer asked an AI assistant for tools like ours. It recommended a competitor. What would you check before changing our site?",
        hint: "Save the customer’s exact question and look at what supported the recommendation. Does the same pattern appear in another run?",
        notes:
          "I’d get the exact question and check whether our product fits what the customer asked for. I’d try it again, look at the reasons given for the recommendation and inspect any linked sources. A repeated gap gives me something specific to investigate. If the competitor is recommended for a feature we also offer, I’d check whether a buyer can verify that feature on our site. If the customer needs an integration we lack, I’d record that as a product gap.",
      },
      {
        topic: "Checking a misleading citation",
        rubric: [
          keyPoint(
            "Open the exact source attached to the answer.",
            /cited|citation|exact (page|source|url)|linked (page|source)|link it|page it links/,
            /open|inspect|read|visit|review|check/,
          ),
          keyPoint(
            "Check the version and look for outdated claims in the sources.",
            /older version|old setup guide|outdated|stale|version histor|other sources/,
            /check|compar|correct|verify|trace|review/,
          ),
          keyPoint(
            "Retest the customer’s question and watch for the error or citation.",
            /repeat|retest|rerun|fresh chats/,
            /error|citation|offline|recurs?|inaccur/,
          ),
        ],
        prompt:
          "An AI answer links to our help page but says our app works offline. It only works online. How would you trace the mistake?",
        hint: "Read the cited sentence beside the AI’s offline claim. At which point does “online” turn into “offline”?",
        notes:
          "I’d save the answer and open the exact page it links to. I’d look for wording about offline access, check whether it refers to an older version and compare any other sources the assistant lists. The link is a lead, but it doesn’t establish where the mistake began. If an old setup guide still promises offline access, I’d correct it and say which versions it covers. Then I’d repeat the customer’s question in fresh chats and record whether the error and the citation recur.",
      },
      {
        topic: "Untangling similar names",
        rubric: [
          keyPoint(
            "Identify which details the assistant attributed to the wrong company.",
            /mixed up|other company|wrong company|conflat|mixing|confus/,
            /details|address|headquarters|attributes?|facts?|answers/,
          ),
          keyPoint(
            "Clarify the company’s identity on its site and external profiles.",
            /description|product|audience|official website|contact page|identity|company name/,
            /profiles?|directory|directories|external listings|third party/,
          ),
          keyPoint(
            "Repeat the original question and check the corrected detail.",
            /repeat|rerun|retest/,
            /address|detail|original question|attribution|accur/,
          ),
        ],
        prompt:
          "An AI assistant keeps mixing up our company with another one that has the same name. What would you change first?",
        hint: "If a reader saw only the company name, which location, service, or address could still identify the right business?",
        notes:
          "I’d inspect a few of the mixed-up answers to see which details belong to the other company. If our own description is ambiguous, I’d make the product, audience and official website clear, then check the outside profiles that appear in those answers. For example, if the assistant assigns us the other company’s headquarters, I’d check which address our contact page and the cited directory give. After correcting the source, I’d repeat the original question and check the address in the answer.",
      },
      {
        topic: "Writing an answer worth using",
        rubric: [
          keyPoint(
            "Describe the conditions under which the jacket keeps water out.",
            /rain|water resist|waterproof|water out/,
            /light|prolonged|heavy|limit|conditions|duration|leak/,
          ),
          keyPoint(
            "Support the claim with verifiable test details.",
            /test|evidence|specifications?/,
            /link|verif|publish|cite|show|method|results/,
          ),
          keyPoint(
            "Distinguish the finished jacket’s performance from the fabric’s.",
            /fabric|material/,
            /finished|seams?|whole jacket|garment/,
          ),
        ],
        prompt:
          "Buyers ask AI assistants whether our jacket is waterproof. What would you put on the product page to help them get an accurate answer?",
        hint: "Would the answer be the same in drizzle and sustained rain? Which test result or specification would settle that for this jacket?",
        notes:
          "I’d verify what the jacket was tested for. If it handles light rain but leaks in prolonged rain, I’d say that plainly beside the product name and link to the test details. That gives an assistant a specific claim it can check. I’d name the exact jacket model and distinguish between the fabric test and the performance of the finished jacket. Water can enter through seams, which matters to a buyer deciding whether to wear it on a long hike.",
      },
      {
        topic: "Handling an outdated source",
        rubric: [
          keyPoint(
            "Verify when phone support launched and who qualifies.",
            /launched|launch date|paid plans?|eligible|availability/,
            /support|customers?|condition|verify|eligib/,
          ),
          keyPoint(
            "Give the editor the exact correction and a verifiable source.",
            /editor|correction|corrected wording|outdated sentence/,
            /public source|verifiable source|evidence|official|link|documentation/,
          ),
          keyPoint(
            "Follow up on the review or retest across free and paid accounts.",
            /track|check|retest|monitor|follow up/,
            /reflect the update|free account|paid one|free and paid|updated review|review.*ai answers/,
          ),
        ],
        prompt:
          "An AI assistant quotes an old review that says we don’t offer phone support. We do now. How would you approach the review site?",
        hint: "What dated evidence could you give the reviewer so they can verify what changed since their review?",
        notes:
          "I’d verify when support launched and which customers can use it. I’d send the editor the exact outdated sentence, a suggested correction and a public source they can check. Then I’d track whether the review and later AI answers reflect the update. If phone support is limited to paid plans, I’d include that condition in the correction. When I retest, I’d ask about both a free account and a paid one to see whether the answer preserves the distinction.",
      },
      {
        topic: "Interpreting uneven results",
        rubric: [
          keyPoint(
            "Repeat identical wording in fresh chats under comparable conditions.",
            /repeat|rerun|multiple runs|several runs/,
            /exact|same|identical|consistent|comparable/,
          ),
          keyPoint(
            "Report how often brands appeared and the size of the sample.",
            /(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:times? )?(?:of|out of|in) (?:\d+|two|three|four|five|six|seven|eight|nine|ten)|sample size|number of runs|denominator|frequency|how often/,
            /brand|appear|recommend|report|count/,
          ),
          keyPoint(
            "Record the assistant and the date or market.",
            /assistant|model/,
            /date|market|location|region|locale/,
          ),
        ],
        prompt:
          "The same question gets different brand recommendations each time you ask it. How would you decide what to report?",
        hint: "Record several runs of the same question under the same settings. Which results recur and which change?",
        notes:
          "I’d repeat the exact wording in fresh chats under comparable conditions and save the answers. I’d show which recommendations recur and which vary, with the assistant, date and market so someone else can understand the sample. For example, I’d report that our brand appeared in three of five runs and name the products that appeared in the other two. That gives the reader the size of the sample and a way to reproduce it.",
      },
      {
        topic: "Spotting a weak comparison",
        rubric: [
          keyPoint(
            "Compare prompts or assistants present in both periods.",
            /questions|prompts|assistants/,
            /both months|both periods|same set|common|unchanged|overlap|matched/,
          ),
          keyPoint(
            "Report newly added prompts separately or start a new baseline.",
            /new|added/,
            /separate|baseline|fresh starting point/,
          ),
          keyPoint(
            "Give counts alongside percentages.",
            /counts?|numerator|raw numbers/,
            /percent|denominator|rates/,
          ),
        ],
        prompt:
          "A report says we appear in more AI answers this month. The team also changed the questions it tracks. How would you check the claim?",
        hint: "Which questions were tracked both months? Start with those before interpreting the bigger number.",
        notes:
          "I’d compare the questions and assistants that were present in both months. I’d show the results from newly added questions separately. If there’s little overlap, I’d treat the new set as a fresh starting point. I’d give counts as well as percentages. If our brand appeared on six of the same twenty questions in both months, I’d report stable visibility on that set and explain how the added questions affected the overall figure.",
      },
      {
        topic: "Reading a citation in context",
        rubric: [
          keyPoint(
            "Read the claim or sentence the citation supports.",
            /claim|sentence|passage|context/,
            /citation|cited|source|link/,
          ),
          keyPoint(
            "Record source credit separately from a product recommendation.",
            /citation|source credit|attribution|cited/,
            /recommend|endorse/,
            /separat|distinguish|differe|distinct/,
          ),
          keyPoint(
            "Look for the reason the assistant preferred the other product.",
            /reason|why|rationale/,
            /choice|recommend|competitor|prefer|chose/,
          ),
        ],
        prompt:
          "An AI assistant cites our guide but recommends another brand. What does that result tell you about our visibility?",
        hint: "Whose guide provided the evidence, and whose product did the shopper hear they should buy?",
        notes:
          "I’d read the sentence attached to the citation. The assistant may be using our guide to explain a feature while recommending someone else for the purchase. I’d record the source credit and the product recommendation separately. For a buyer asking which tool to purchase, I’d also record the reason the assistant gave for its choice. That helps the team tell whether to investigate a missing product capability or how clearly we document it.",
      },
      {
        topic: "Testing a content change",
        rubric: [
          keyPoint(
            "Repeat the original questions and compare with saved answers.",
            /same|original|baseline/,
            /repeat|rerun|compare|retest/,
          ),
          keyPoint(
            "Verify the policy details and the cited source.",
            /return window|exceptions?|deadline|policy details/,
            /source|link|citations?/,
          ),
          keyPoint(
            "Test an exception such as a sale item near the deadline.",
            /boundary|edge case|sale item|discounted item|exception/,
            /include|test|try|deadline|scenario/,
          ),
        ],
        prompt:
          "You rewrote a returns policy because AI assistants kept describing it incorrectly. How would you check whether the rewrite helped?",
        hint: "Use a returns question the old wording got wrong. What would you compare before and after, including the actual policy detail?",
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
        rubric: [
          keyPoint(
            "Compare an affected category with one that remains indexed.",
            /missing|\baffected|deindexed|lost/,
            /still appears|unaffected|still indexed|remains indexed|control|healthy/,
          ),
          keyPoint(
            "Trace an indexing blocker to the released template.",
            /noindex|indexing directive|indexing blocker/,
            /template|release|deploy/,
          ),
          keyPoint(
            "Verify the fix and watch affected pages after recrawling.",
            /recrawl|fresh crawl|return to the index|reindexed/,
            /check|monitor|verify|track|confirm/,
          ),
        ],
        prompt:
          "A week after a release, hundreds of category pages disappear from Google. Where would you start?",
        hint: "What do the missing pages share that pages still in Google do not? Look for a release change in that common part.",
        notes:
          "I’d pick a missing category and one that still appears, then compare their indexing status in Search Console. If the missing page returns a successful response but its HTML contains a noindex directive, I’d trace that directive to the template that shipped. I’d check the fix on several categories and monitor whether they return to the index after recrawling.",
      },
      {
        topic: "Finding content lost during rendering",
        rubric: [
          keyPoint(
            "Compare the initial HTML with what Google renders.",
            /initial html|raw html|source html|server response/,
            /render|url inspection/,
          ),
          keyPoint(
            "Investigate whether fetching the description requires a signed-in session.",
            /request|fetch|api|description/,
            /signed in|log(?:ged)? in|authenticat|session|anonymous/,
          ),
          keyPoint(
            "Serve the public description in the HTML and verify it on the live URL.",
            /initial html|server render|server side|prerender|description in the html/,
            /include|embed|serve|put|test the live/,
          ),
        ],
        prompt:
          "Shoppers see a product description, but Google’s rendered page is missing it. How would you investigate?",
        hint: "Compare the first page response, the page after scripts run, and Google’s rendered view. Where does the description disappear?",
        notes:
          "I’d compare the initial HTML, the page in a fresh browser session and the rendered HTML in URL Inspection. If the description comes from a request that only succeeds for signed-in shoppers, I’d reproduce that with the developer. We could include the public description in the initial HTML, then test the live URL and look for a distinctive sentence from it.",
      },
      {
        topic: "Choosing a canonical URL",
        rubric: [
          keyPoint(
            "Compare the declared canonical with Google’s selection.",
            /declar|specified|user chosen|user selected|preferred/,
            /google selected|google chose|google's (choice|selection|canonical)|google.*selected/,
          ),
          keyPoint(
            "Align internal links and sitemap entries with the clean URL.",
            /internal links?|navigation/,
            /sitemap/,
          ),
          keyPoint(
            "Reinspect both versions after recrawling.",
            /recrawl|fresh crawl/,
            /inspect|verify|check|monitor/,
          ),
        ],
        prompt:
          "Google shows a campaign URL for a product even though we prefer the clean product address. What would you inspect?",
        hint: "Follow the campaign link and the clean link. Which address do the canonical tag and the site’s own links favor?",
        notes:
          "I’d first verify that both addresses show the same product. Then I’d compare the canonical URL declared by each page with the one Google selected. If our template points to the campaign address, I’d correct it and align the sitemap and internal links with the clean URL. After recrawling, I’d inspect both versions to see which URL Google selected.",
      },
      {
        topic: "Finding products behind a button",
        rubric: [
          keyPoint(
            "Try reaching a later product by following ordinary links.",
            /second batch|later products?|next (batch|twenty|20)|page 2/,
            /link|crawl|reach/,
          ),
          keyPoint(
            "Give each batch a crawlable URL and link pages in sequence.",
            /url|pagination|paginated/,
            /link|href|sequence/,
          ),
          keyPoint(
            "Crawl again to verify the product is reachable.",
            /crawl/,
            /again|verify|confirm|recheck|retest/,
            /product|reach|discover/,
          ),
        ],
        prompt:
          "Our category displays twenty products and a “Load more” button. How would you check whether Google can find the next twenty?",
        hint: "Imagine visiting the category without pressing any buttons. Is there a link you can follow to product 21?",
        notes:
          "I’d choose a product from the second batch and try to reach it by following ordinary links from the category. If the only path requires clicking a button that runs JavaScript, I’d give each batch a URL and link the pages in sequence. Shoppers could keep using the button. I’d crawl from the category again and check that the chosen product is reachable.",
      },
      {
        topic: "Investigating filter combinations",
        rubric: [
          keyPoint(
            "Group log requests by filter and inspect the resulting pages.",
            /requests|logs|crawl data/,
            /group|segment|break down|categor/,
            /filter|parameter/,
          ),
          keyPoint(
            "Identify equivalent filter orders and generate consistent URLs.",
            /order|sort|normaliz|normalis/,
            /filter|parameter|consistent url/,
          ),
          keyPoint(
            "Recheck logs and confirm useful pages stay reachable.",
            /log|crawl/,
            /reach|discover|useful categor|remain accessible/,
          ),
        ],
        prompt:
          "Server logs show repeated crawling of thousands of filter combinations in our shop. How would you choose what to change?",
        hint: "Pick two filter combinations. Does either help a shopper find a distinct group of products worth landing on from search?",
        notes:
          "I’d group the requests by filter and inspect a few resulting pages. A useful category like wide-fit boots may deserve a stable address, while applying the same filters in a different order can produce exact duplicates. I’d start by making the filter links generate one consistent order, then compare logs and confirm that useful categories and products remain reachable.",
      },
      {
        topic: "Tracing a redirect chain",
        rubric: [
          keyPoint(
            "Trace the hops and verify the final destination.",
            /status|hops|chain|successful response|200/,
            /destination|final|replacement|record|trace/,
          ),
          keyPoint(
            "Point retired URLs straight to the replacement with a permanent redirect.",
            /permanent|301|308/,
            /direct|single hop|straight|one hop/,
          ),
          keyPoint(
            "Update internal links and test the old entry points.",
            /internal links?/,
            /test|check|verify/,
            /old|entry points|original/,
          ),
        ],
        prompt:
          "An old link to our most popular guide passes through three redirects. How would you fix it?",
        hint: "Write each stop in the chain on paper. Where should the oldest address send someone who saved it?",
        notes:
          "I’d follow the old URL and record every status and destination. Once I’d confirmed the final page is the right replacement and returns a successful response, I’d point each retired URL directly to it with a permanent redirect. I’d update internal links and test each old entry point, including the one still used in our newsletter.",
      },
      {
        topic: "Cleaning up a sitemap",
        rubric: [
          keyPoint(
            "Remove permanently gone URLs from the sitemap.",
            /404|410|permanent|retired/,
            /remove|come out|exclude|take out|drop/,
          ),
          keyPoint(
            "Keep useful live pages for temporarily unavailable products.",
            /temporar|out of stock|backorder/,
            /stay|keep|live|retain/,
          ),
          keyPoint(
            "Fix the generator and verify its next output.",
            /generator|generat|sitemap feed/,
            /next output|refresh|verify|validate|recheck|check/,
          ),
        ],
        prompt:
          "Our sitemap lists discontinued products, some of which now return 404. What should change?",
        hint: "Take a URL from the sitemap and open it. Does it lead to a current page you want Google to index?",
        notes:
          "I’d sample the entries and check what each URL actually serves. A permanently removed product with no replacement can keep its 404 response and come out of the sitemap. A temporarily unavailable product with a useful live page can stay. I’d update the sitemap generator and check its next output so the retired URLs stay out when the catalog refreshes.",
      },
      {
        topic: "Finding a slow mobile page element",
        rubric: [
          keyPoint(
            "Use field data to identify slow LCP on product pages.",
            /field data|real user|crux/,
            /largest contentful paint|\blcp\b/,
          ),
          keyPoint(
            "Trace when the main image starts loading or make it discoverable in HTML.",
            /image|photo/,
            /initial html|starts loading|discover|waterfall|script|preload/,
          ),
          keyPoint(
            "Repeat the trace or check real-user timings after release.",
            /repeat|after release|post release|after deploy/,
            /trace|real user|field data|timing|\blcp\b/,
          ),
        ],
        prompt:
          "Product pages take too long to show their main content on phones. What would you ask the engineering team to investigate?",
        hint: "Identify the largest piece of content that appears late on a real phone. When does the browser first start loading it?",
        notes:
          "I’d use field data to see which pages have slow Largest Contentful Paint, then record a mobile performance trace on a representative page. If the main product photo starts loading late because a script inserts it, I’d try including the image in the initial HTML. I’d repeat the trace under the same conditions and watch real-user timing after release.",
      },
      {
        topic: "Checking regional page links",
        rubric: [
          keyPoint(
            "Check indexability and the canonicals of both regional pages.",
            /indexable|indexability|indexed|indexing/,
            /canonical/,
          ),
          keyPoint(
            "Inspect hreflang and look for reciprocal links between versions.",
            /hreflang|regional alternatives|uk version|us page/,
            /return link|reciprocal|bidirectional|back to|links? back/,
          ),
          keyPoint(
            "Verify rendered annotations on several product pairs.",
            /rendered|live tags|rendering/,
            /several|sample|pairs|multiple/,
          ),
        ],
        prompt:
          "UK shoppers keep landing on our US product page. Both country versions need to stay in search. What would you check?",
        hint: "Open both versions. How do they signal their country and point shoppers or search engines to the corresponding page?",
        notes:
          "I’d verify that both pages are indexable, show the intended currency and point their canonical tags to the appropriate URLs. Then I’d inspect their hreflang annotations, which identify regional alternatives. If the US page lists the UK version but the UK page omits the return link, I’d correct the shared template and check the rendered tags on several product pairs.",
      },
      {
        topic: "Verifying product data",
        rubric: [
          keyPoint(
            "Compare the displayed price with markup or the feed for the same item.",
            /visible|displayed|on page|page shows|page price/,
            /structured data|markup|shopping feed|merchant feed|schema/,
          ),
          keyPoint(
            "Trace how stale sale prices get refreshed.",
            /refresh|cache|update cycle|sync|schedule/,
            /trace|price|source|feed|markup/,
          ),
          keyPoint(
            "Validate the live markup and recheck after Google processes it.",
            /live markup|rich results test|structured data|search result/,
            /recheck|reprocess|recrawl|processes the update/,
          ),
        ],
        prompt:
          "A search result shows yesterday’s sale price, although the product page displays the regular price. How would you trace the mismatch?",
        hint: "Compare the current price in the visible page, the structured data, and the last copy Google saw. Where does the sale price persist?",
        notes:
          "I’d compare the visible price with the product’s structured data and any shopping feed for the same variant and currency. If the page shows the regular price but its markup still carries the sale price, I’d trace how each is refreshed. After aligning the data sources, I’d test the live markup and recheck the result after Google processes the update.",
      },
    ],
  },
  contentWriterInterview,
];
