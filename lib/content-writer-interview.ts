import { keyPoint } from "./interview-scoring";
import type { RoleInterview } from "./interviews";

export const contentWriterInterview: RoleInterview = {
  id: "content-writer",
  role: "Content Writer",
  title: "Writing for SEO and AI visibility",
  brief: "Plan a guide, rewrite unclear copy and defend your editorial choices for readers, search engines and AI assistants.",
  rounds: [
    {
      topic: "Understanding search intent",
      prompt: "You are asked to write an article targeting the keyword “best running shoes for beginners.” How would you determine what readers expect to find, and how would that influence the content you create?",
      hint: "Look at the kinds of pages that appear and the decisions a first-time buyer faces.",
      notes: "I’d check the search results for shopping pages versus buying guides. I’d read beginner reviews for concerns about fit and price. If shoppers want help choosing, I’d compare shoes by budget and running surface and explain who each pair suits.",
      rubric: [
        keyPoint("Check search results for common page formats.", /search results|serp|ranking pages|top results/, /check|review|look|inspect|analy|format/),
        keyPoint("Find beginner concerns about fit, comfort or price.", /beginner|buyer|review|runner|concern/, /fit|comfort|price|budget|cushion/),
        keyPoint("Compare shoes by budget or running surface.", /compar|recommend|shortlist|group/, /budget|surface|trail|price|fit|comfort/),
      ],
    },
    {
      topic: "Keyword research",
      prompt: "You've received a primary keyword with high search volume. How would you identify relevant secondary keywords, related concepts and additional questions worth covering in your article?",
      hint: "Where can you see the words real customers use? Which searches deserve a separate page?",
      notes: "I’d pull related queries from Search Console and explore autocomplete suggestions. I’d collect questions from support tickets and forums. I’d group terms by intent and give unrelated tasks their own pages.",
      rubric: [
        keyPoint("Find related queries in Search Console or autocomplete.", /search console|gsc|autocomplete|keyword tool|ahrefs|semrush/, /quer|term|suggest|keyword/),
        keyPoint("Collect questions from support tickets, forums or People Also Ask.", /support|forum|people also ask|reddit|customer/, /question|ask|concern/),
        keyPoint("Group terms by intent or reader task.", /group|cluster|filter|prioriti|organize/, /intent|task|relevance|need/),
      ],
    },
    {
      topic: "Competitor analysis",
      prompt: "The first five Google results for your target keyword cover almost identical information. How would you approach writing an article that offers more value than the existing results?",
      hint: "What decision still feels difficult after reading all five pages?",
      notes: "I’d map gaps in competitor coverage against questions from readers. I’d run an original test and share the method and results. A worked example would show how those findings change a reader’s choice.",
      rubric: [
        keyPoint("Identify gaps in competitor coverage.", /gap|missing|unanswered|overlook|omit/, /compet|page|coverage|question|result/),
        keyPoint("Add original evidence from tests, interviews or data.", /original|firsthand|first hand|own |conduct|run |collect/, /test|interview|data|research|evidence/),
        keyPoint("Use an example to guide a reader’s choice.", /example|case study|comparison|walkthrough/, /decid|choice|choos|decision|apply|guide/),
      ],
    },
    {
      topic: "Creating a content brief",
      prompt: "You need to prepare a content brief for an article about choosing project management software. What information would you include before starting the first draft?",
      hint: "Consider who will choose the software, what they need to compare and how to verify the details.",
      notes: "I’d define the audience as small teams choosing their first shared tool. I’d outline sections on pricing, integrations and permissions around their search intent. I’d list vendor documentation to verify plan limits and ask for a trial walkthrough before recommending a product.",
      rubric: [
        keyPoint("Define the target audience and its goal.", /audience|reader|team|buyer/, /goal|choos|need|target|define|decid/),
        keyPoint("Outline sections for pricing, features and integrations.", /outline|section|heading|structure/, /pric|feature|integration|cost|criteria/),
        keyPoint("List sources to verify product claims.", /source|vendor|documentation|trial/, /verify|check|confirm|validat|fact/),
      ],
    },
    {
      topic: "Understanding the target audience",
      prompt: "You've been asked to write about cybersecurity for small business owners with limited technical knowledge. How would you make the content accessible while maintaining accuracy and credibility?",
      hint: "Picture a shop owner training a new employee. What would help them put the advice into practice?",
      notes: "I’d explain technical terms in plain language. I’d use a familiar example like an unexpected invoice and give staff a short checklist for confirming it with the supplier. I’d verify the guidance against official sources and ask a specialist to review it.",
      rubric: [
        keyPoint("Explain jargon in plain language.", /jargon|technical terms|acronym|plain language/, /explain|simpl|define|replace|plain|avoid/),
        keyPoint("Give a practical example or checklist for staff.", /example|checklist|scenario|step by step/, /staff|business|employee|shop|practical|invoice|real world/),
        keyPoint("Verify guidance with official sources or an expert review.", /official|expert|specialist|authoritative|trusted/, /verif|review|check|confirm/),
      ],
    },
    {
      topic: "Writing an effective introduction",
      prompt: "An article titled “How to Clean White Sneakers” begins with three paragraphs about the history of sneakers. How would you rewrite the introduction, and why?",
      hint: "Give the reader a useful first action and explain the reason for your edit.",
      notes: "“Check the care label first. For washable canvas sneakers, remove the laces and brush off loose dirt before cleaning.” I’d cut the history so readers can start the task immediately without assuming one method suits every material.",
      rubric: [
        keyPoint("Check the care label or identify the shoe material.", /label|material|fabric/, /check|identify|read|confirm/),
        keyPoint("Remove the laces or brush off loose dirt.", /lace|dirt|dust|debris/, /remove|brush|wipe|take off/),
        keyPoint("Cut the history to help readers start quickly.", /cut|remove|skip|lead|start|open/, /reader|intent|quick|immediate|right away|straight/),
      ],
    },
    {
      topic: "Structuring an article",
      prompt: "You are writing a comprehensive 2,000-word guide about working remotely. How would you organize the headings, paragraphs, lists and other content elements to improve readability and help search engines understand the page?",
      hint: "Help someone jump directly to advice on setting up a workspace or managing meetings.",
      notes: "I’d use descriptive H2 headings for workspace, routines and communication, with H3s for specific tasks. I’d keep each paragraph focused on one idea. I’d use a checklist for desk setup and a table to compare meeting tools.",
      rubric: [
        keyPoint("Use descriptive headings in a clear hierarchy.", /heading|h2|h3/, /descriptive|hierarchy|subhead|h3|nested|logical/),
        keyPoint("Keep paragraphs short and focused on one idea.", /paragraph|section/, /short|focus|single|one idea|concise/),
        keyPoint("Choose a checklist for steps or a table for comparisons.", /checklist|table|list|bullet/, /setup|step|compar|task|sequence/),
      ],
    },
    {
      topic: "Natural keyword usage",
      prompt: "An SEO manager asks you to include the exact phrase “affordable digital marketing services” 25 times in a 1,200-word article. How would you respond, and what approach would you recommend?",
      hint: "Explain the risk to your manager and offer a way to review the draft together.",
      notes: "I’d explain that forced repetition risks keyword stuffing and hurts readability. I’d use the phrase naturally where it describes the offer and use variations elsewhere. I’d read the draft aloud and check that it answers buyer questions about costs and scope.",
      rubric: [
        keyPoint("Explain how repetition can hurt readability or lead to keyword stuffing.", /repet|repeat|forced|stuffing|density/, /risk|readab|hurt|awkward|spam|unnatural|avoid/),
        keyPoint("Use natural phrasing and relevant variations.", /natural|relevant|context/, /phras|variation|synonym|keyword|term/),
        keyPoint("Review the draft against reader questions or read it aloud.", /review|check|read|audit/, /aloud|reader|buyer|intent|question|user need/),
      ],
    },
    {
      topic: "Writing titles and meta descriptions",
      prompt: "You are publishing an article targeting “how to save money on groceries.” Write a title tag and meta description for the article, and explain the reasoning behind your choices.",
      hint: "Give the searcher a specific preview of the advice the article actually provides.",
      notes: "Title — How to Save Money on Groceries With a Weekly Meal Plan. Description — Plan meals around what you already have, compare unit prices and build a shopping list that fits your budget. The title reflects search intent and the description previews concrete steps the guide delivers.",
      rubric: [
        keyPoint("Make the grocery savings specific with a meal plan, budget or number of tips.", /grocer|food bill|food cost/, /sav|lower|cut|reduc|budget|less/, /meal|plan|budget|\d|weekly|tips|ways|tricks|strategies/),
        keyPoint("Preview practical steps like meal planning or comparing unit prices.", /plan|compar|build|make|check|shop/, /meal|unit price|shopping list|coupon|pantry/),
        keyPoint("Explain how the title or description matches reader intent.", /title|description|headline|snippet/, /intent|match|preview|reader|expect|benefit|reflect/),
      ],
    },
    {
      topic: "Internal linking",
      prompt: "While writing a guide about buying a first home, you discover that your website already has articles about mortgages, property taxes and home inspections. How would you decide where to link to these articles and what anchor text to use?",
      hint: "At which point in the buying process does a reader need each resource?",
      notes: "I’d link to mortgages in the financing section, property taxes beside the monthly budget and inspections at the offer stage. I’d use descriptive anchors such as “estimate your property taxes” so readers know what comes next. I’d check that each destination is current and delivers the promised advice.",
      rubric: [
        keyPoint("Place mortgage and tax links in relevant sections on financing or budgeting.", /mortgage|tax|inspection/, /financ|budget|section|offer|context|cost/),
        keyPoint("Use descriptive anchors that explain the destination.", /anchor|link text|link label/, /descriptive|specific|clear|relevant|natural/),
        keyPoint("Check that linked pages are current and relevant.", /check|verify|review|confirm/, /linked page|destination|current|up to date|accurate/),
      ],
    },
    {
      topic: "Writing for AI-generated answers",
      prompt: "Your company wants its educational content to be referenced more frequently in ChatGPT, Perplexity and Google AI Overviews. What changes would you make to your writing and editorial process to improve the chances of being cited?",
      hint: "Imagine an editor quoting one passage. Would its meaning, evidence and limits still be clear?",
      notes: "I’d lead each section with a direct answer that names the subject and its limits. I’d link factual claims to primary sources and include original examples from our team’s work. I’d schedule regular reviews to update stale facts. No format guarantees a citation.",
      rubric: [
        keyPoint("Lead each section with a direct answer.", /direct|clear|concise|self contained|standalone/, /answer|section|passage|summary/),
        keyPoint("Link claims to primary sources.", /primary|original|reliable|authoritative|credible/, /link|source|cite|evidence|data/),
        keyPoint("Review and update outdated facts regularly.", /review|check|refresh|update/, /stale|outdated|regular|schedul|current|fresh/),
      ],
    },
    {
      topic: "Writing clear, self-contained answers",
      prompt: "An article about email marketing contains the following sentence: “It is one of the most effective ways to achieve better results, especially when implemented correctly.” How would you rewrite this sentence so that readers and AI systems can understand its meaning without relying on the surrounding paragraphs?",
      hint: "Replace vague references with a named tactic, an audience and a specific outcome. Avoid unsupported statistics.",
      notes: "Email marketing can help online stores recover sales by sending a reminder to shoppers who left items in their carts.",
      rubric: [
        keyPoint("Name email marketing and its audience, such as shoppers or subscribers.", /email|newsletter/, /shopper|subscriber|customer|audience|buyer|user|reader|store|business|recipient|lead/),
        keyPoint("Describe a specific tactic such as a reminder, welcome series or segmentation.", /reminder|welcome|personaliz|personalis|segment|targeted|follow up|abandon/, /send|series|message|email|campaign|cart|offer|content|tactic/),
        keyPoint("Connect the tactic to an outcome such as recovering sales or increasing engagement.", /recover|increas|improv|boost|drive|rais|reduc|grow|encourag|generat|bring|convert/, /sales|engagement|conversion|click|open rate|purchase|revenue|retention|leads|order|signup|traffic/),
      ],
    },
    {
      topic: "Covering related questions",
      prompt: "You are writing an article titled “Is Solar Energy Worth It?” How would you identify and incorporate the additional questions someone might ask before making a decision?",
      hint: "Think about how costs and expected savings differ between households.",
      notes: "I’d collect questions from search suggestions and homeowner forums. I’d group them into sections on installation costs, incentives and payback time. I’d show an example calculation with explicit assumptions for local electricity rates and roof exposure.",
      rubric: [
        keyPoint("Collect questions from search suggestions or forums.", /search|forum|people also ask|support|autocomplete|reddit/, /question|suggest|quer|ask/),
        keyPoint("Group costs, incentives and payback into relevant sections.", /group|section|heading|organize|outline/, /cost|incentive|payback|saving|maintenance/),
        keyPoint("Show how local rates or roof conditions affect the estimate.", /local|rate|roof|sunlight|location|region/, /calculat|example|estimat|depend|assum|affect|var[yi]/),
      ],
    },
    {
      topic: "Creating comparison content",
      prompt: "You have been assigned an article comparing two popular CRM platforms. How would you structure the comparison so that readers and AI systems can understand the differences, advantages, limitations and ideal use cases of each product?",
      hint: "How would you keep the comparison fair if the same feature is included in different plans?",
      notes: "I’d build a side-by-side table comparing equivalent plans on cost, automation and integrations. I’d verify pricing and limits against dated vendor documentation. I’d recommend one platform for small teams on a tight budget and explain when a larger sales team needs the other platform’s automation.",
      rubric: [
        keyPoint("Compare pricing and features in a side-by-side table.", /table|matrix|side by side/, /pric|cost|plan|feature|criteria|integration/),
        keyPoint("Verify pricing or features with vendor documentation or tests.", /verif|check|confirm|test/, /vendor|documentation|feature|pric|limit/),
        keyPoint("Recommend a platform for a specific team, need or budget.", /recommend|best for|suit|choose|fit/, /team|budget|business|need|scenario|customer/),
      ],
    },
    {
      topic: "Making content worth citing",
      prompt: "Your article ranks on the first page of Google, but AI-generated answers frequently cite competing websites instead. From a content writer's perspective, what would you investigate, and how would you improve the article?",
      hint: "Open the cited pages. Which passage supports the answer, and what can your team contribute firsthand?",
      notes: "I’d compare cited passages with ours to see which claims they support. I’d add original data with a documented method and put the conclusion beside the evidence. I’d repeat the same prompts over time and log citations, since individual answers vary.",
      rubric: [
        keyPoint("Compare cited passages with your own coverage.", /compar|inspect|review|analy|examine/, /cited|citation|passage|competitor/),
        keyPoint("Add original data or firsthand examples.", /original|firsthand|first hand|own |unique/, /data|research|test|example|study|evidence/),
        keyPoint("Repeat the same prompts and track citations.", /repeat|track|monitor|retest|rerun|recheck/, /prompt|citation|mention|quer/),
      ],
    },
    {
      topic: "Fact-checking and sourcing",
      prompt: "While researching an article, you find a blog claiming that 87% of consumers trust online reviews as much as personal recommendations. Several other websites repeat the statistic, but none link to the original research. What would you do before including it in your article?",
      hint: "Consider the survey population, date and exact wording, and what to publish if the source is missing.",
      notes: "I’d trace the statistic to the original survey and link to it. I’d check the date, sample and exact wording against the claim. If I couldn’t verify the number, I’d omit it or replace it with a supported finding.",
      rubric: [
        keyPoint("Trace the claim to the original survey or primary source.", /trace|find|locate|track down|look for|seek|search for|verify/, /original|primary|survey/),
        keyPoint("Check the sample, survey date and wording.", /check|review|inspect|verify|assess/, /sample|date|method|wording|population/),
        keyPoint("Omit or replace an unverified statistic.", /omit|replace|remove|leave .*out|drop|exclude|won't use|wouldn't use|avoid publishing/, /statistic|number|claim|verif|figure|source|finding/),
      ],
    },
    {
      topic: "Demonstrating experience and expertise",
      prompt: "You are asked to write a review of a productivity tool that you have never personally used. How would you approach the assignment while maintaining credibility and providing genuine value to readers?",
      hint: "Distinguish what you observed yourself from what a vendor or another user reported.",
      notes: "I’d request a trial and test a real workflow like assigning tasks to teammates. I’d interview users about limitations and attribute their comments. Without access, I’d disclose that I hadn’t tested the tool and offer a research-based overview.",
      rubric: [
        keyPoint("Test a real workflow with a trial account.", /test|try|use|request/, /workflow|trial|demo|hands on|real task/),
        keyPoint("Interview users or attribute their feedback.", /interview|ask|attribute|quote|speak|talk/, /user|customer|practitioner|feedback/),
        keyPoint("Disclose limited access or label the piece as a research-based overview.", /disclos|transparent|clarify|label|explain|state|acknowledge/, /test|access|experience|research|hands on|used/),
      ],
    },
    {
      topic: "Using AI in content creation",
      prompt: "Your editor allows you to use ChatGPT to speed up content production. Walk me through how you would use AI throughout your writing process and what checks you would perform before submitting the article.",
      hint: "Where is a draft useful, and which editorial decisions remain yours?",
      notes: "I’d use AI to brainstorm outlines from a brief stripped of confidential details. I’d independently verify every claim and citation against primary sources. I’d rewrite generic passages in our brand voice, add original examples and read the final draft aloud.",
      rubric: [
        keyPoint("Use AI for brainstorming or outlining.", /ai\b|chatgpt|model|tool/, /brainstorm|outlin|idea|draft|structure/),
        keyPoint("Verify factual claims and citations against sources.", /verify|check|confirm|validat/, /claim|fact|citation|source|statistic/),
        keyPoint("Edit for brand voice and add original examples.", /edit|rewrite|add|revise|review|refine/, /voice|tone|original|example|style/),
      ],
    },
    {
      topic: "Updating existing content",
      prompt: "An article published two years ago has gradually lost organic traffic. Some information is outdated, and newer competitors provide more comprehensive answers. How would you decide what to keep, rewrite, remove or add?",
      hint: "Separate sections still serving readers from those with obsolete information or missing detail.",
      notes: "I’d check Search Console for queries losing clicks and keep sections that still perform. I’d correct outdated claims using current sources and remove obsolete advice. I’d compare competing pages for gaps and add examples that answer missing questions.",
      rubric: [
        keyPoint("Check Search Console for lost clicks or queries.", /search console|gsc|search report|analytics/, /click|quer|traffic|impression|perform/),
        keyPoint("Correct outdated claims and remove obsolete advice.", /correct|remove|update\b|replace|refresh|rewrite|cut/, /outdated|obsolete|stale|inaccurate|old fact/),
        keyPoint("Compare competing pages to identify gaps.", /compar|review|analy|look|audit/, /gap|missing|unanswered|overlook/),
      ],
    },
    {
      topic: "Measuring content success",
      prompt: "Three months after publishing an article, your manager asks whether it has been successful. Which metrics would you review to evaluate its performance across traditional search engines, AI-generated answers and business objectives? How would you use those findings to improve the content?",
      hint: "Separate discovery, citation and reader actions. What would you change if clicks grew but signups stayed flat?",
      notes: "I’d compare organic clicks and impressions in Search Console against our target. I’d track AI citations and brand mentions across repeated prompts. If visits grew but signups stayed flat, I’d test a more relevant call to action and measure the conversion rate again.",
      rubric: [
        keyPoint("Review organic clicks, impressions or rankings.", /organic|search console|gsc|search/, /click|impression|rank|ctr|traffic/),
        keyPoint("Track AI citations or mentions across prompts.", /ai\b|prompt|chatgpt|llm|perplexity/, /citat|cited|mention|referral|visibility/),
        keyPoint("Use conversions or signups to guide a change or test.", /conversion|sign ?up|lead|sale|revenue|purchase/, /test|change|improv|adjust|optimi|refine|cta|call to action/),
      ],
    },
  ],
};
