type RoleInterview = {
  id: string;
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
          "I’d open the page’s search report and look at the searches that used to bring readers in. If the page slipped down the results, I’d inspect what now ranks above it. If it held its position but fewer people searched, I’d check for a seasonal pattern.",
      },
      {
        topic: "Choosing a page format",
        prompt:
          "We sell hiking boots and want to appear for “best hiking boots for wide feet.” What kind of page would you create?",
        notes:
          "I’d look at the current results to see what people expect. If they’re comparing boots, I’d build a guide that explains fit and shows who each pair suits. If they’re browsing products, a category page with a width filter might serve them better.",
      },
      {
        topic: "Deciding whether to merge pages",
        prompt:
          "Two articles on our site show up for the same search. How would you decide whether to combine them?",
        notes:
          "I’d check which searches bring people to each article and what each helps them do. If both answer the same question, I’d keep the stronger page, bring across any useful details and redirect the old address. Distinct reader needs would give me a reason to keep both.",
      },
      {
        topic: "Finding a page Google missed",
        prompt:
          "Customers can open our new product page, but it doesn’t appear in Google. How would you find out why?",
        notes:
          "I’d inspect the address in Google Search Console to see whether Google has found and indexed it. If it hasn’t been found, I’d check links to the page. If Google has seen it, I’d look for an instruction to leave it out or a different page Google chose to show.",
      },
      {
        topic: "Choosing internal links",
        prompt:
          "A useful size guide is buried on our clothing site. Where would you add links to it?",
        notes:
          "I’d start where the question comes up, such as beside the size selector on product pages. I’d use clear link text like “Find your size” and check that the link leads to the right guide for that item.",
      },
      {
        topic: "Planning a site move",
        prompt:
          "We’re changing the web addresses of our most popular pages. What would you check before the move goes live?",
        notes:
          "I’d match each old address to the page that will replace it and test those redirects before launch. I’d include an old link people actually use and follow it all the way to the intended page.",
      },
      {
        topic: "Refreshing older content",
        prompt:
          "An editor wants to add this year’s date to an old buying guide. What would make the guide worth updating?",
        notes:
          "I’d check whether the products, advice and reader questions have changed. For a camera guide, I’d verify which models are still available and whether the recommendations still hold before updating the date.",
      },
      {
        topic: "Setting SEO priorities",
        prompt:
          "Our site has broken links and pages with vague titles. How would you choose which problem to fix first?",
        notes:
          "I’d check where each issue appears. A broken link from the homepage to an important section could come first. If the broken links are on retired pages and the vague titles hide our main guides, I’d start with the titles.",
      },
      {
        topic: "Planning local pages",
        prompt:
          "A plumber serves several towns and wants a page for each one. How would you decide which pages to create?",
        notes:
          "I’d ask what a customer in each town needs to know and what we can genuinely say about service there. Local coverage, response times or examples of work can justify a dedicated page. A single service-area page can cover towns that share the same details.",
      },
      {
        topic: "Checking whether a change helped",
        prompt:
          "You rewrote a group of page titles. How would you tell if the new titles helped people find those pages?",
        notes:
          "I’d record the change date and compare clicks for the same searches before and after. I’d check whether rankings or search demand moved too, and look at similar pages whose titles stayed the same before crediting the rewrite.",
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
          "I’d start with the language clinic staff use in support tickets, sales calls and searches. I’d include questions about the task, such as handling missed appointments, alongside questions that name our product. That lets me see whether people could discover us before they know our name.",
      },
      {
        topic: "Investigating a missing brand",
        prompt:
          "A customer asked an AI assistant for tools like ours. It recommended a competitor. What would you check before changing our site?",
        notes:
          "I’d get the exact question and check whether our product fits what the customer asked for. I’d try it again, look at the reasons given for the recommendation and inspect any linked sources. A repeated gap gives me something specific to investigate.",
      },
      {
        topic: "Checking a misleading citation",
        prompt:
          "An AI answer links to our help page but says our app works offline. It only works online. How would you trace the mistake?",
        notes:
          "I’d save the answer and open the exact page it links to. I’d look for wording about offline access, check whether it refers to an older version and compare any other sources the assistant lists. The link is a lead, but it doesn’t establish where the mistake began.",
      },
      {
        topic: "Untangling similar names",
        prompt:
          "An AI assistant keeps mixing up our company with another one that has the same name. What would you change first?",
        notes:
          "I’d inspect a few of the mixed-up answers to see which details belong to the other company. If our own description is ambiguous, I’d make the product, audience and official website clear, then check the outside profiles that appear in those answers.",
      },
      {
        topic: "Writing an answer worth using",
        prompt:
          "Buyers ask AI assistants whether our jacket is waterproof. What would you put on the product page to help them get an accurate answer?",
        notes:
          "I’d verify what the jacket was tested for. If it handles light rain but leaks in prolonged rain, I’d say that plainly beside the product name and link to the test details. That gives an assistant a specific claim it can check.",
      },
      {
        topic: "Handling an outdated source",
        prompt:
          "An AI assistant quotes an old review that says we don’t offer phone support. We do now. How would you approach the review site?",
        notes:
          "I’d verify when support launched and which customers can use it. I’d send the editor the exact outdated sentence, a suggested correction and a public source they can check. Then I’d track whether the review and later AI answers reflect the update.",
      },
      {
        topic: "Interpreting uneven results",
        prompt:
          "The same question gets different brand recommendations each time you ask it. How would you decide what to report?",
        notes:
          "I’d repeat the exact wording in fresh chats under comparable conditions and save the answers. I’d show which recommendations recur and which vary, with the assistant, date and market so someone else can understand the sample.",
      },
      {
        topic: "Spotting a weak comparison",
        prompt:
          "A report says we appear in more AI answers this month. The team also changed the questions it tracks. How would you check the claim?",
        notes:
          "I’d compare the questions and assistants that were present in both months. I’d show the results from newly added questions separately. If there’s little overlap, I’d treat the new set as a fresh starting point.",
      },
      {
        topic: "Reading a citation in context",
        prompt:
          "An AI assistant cites our guide but recommends another brand. What does that result tell you about our visibility?",
        notes:
          "I’d read the sentence attached to the citation. The assistant may be using our guide to explain a feature while recommending someone else for the purchase. I’d record the source credit and the product recommendation separately.",
      },
      {
        topic: "Testing a content change",
        prompt:
          "You rewrote a returns policy because AI assistants kept describing it incorrectly. How would you check whether the rewrite helped?",
        notes:
          "I’d save the original answers and repeat the same customer questions after publishing. I’d check the actual return window, exceptions and sources in each answer. Seeing the corrected wording alongside a link to the updated page would give me stronger evidence than a single accurate reply.",
      },
    ],
  },
];
