import type { Level } from "./quiz-schema";

export type BonusDecision = {
  prompt: string;
  hint: string;
  options: readonly [string, string, string];
  correct: 0 | 1 | 2;
  partialCredit?: { option: 0 | 1 | 2; reason: string };
  explanation: string;
  clue?: string;
  deviceBreakdown?: readonly (readonly [string, string, string])[];
};

export function bonusPoints(decision: BonusDecision, choice: number) {
  if (choice === decision.correct) return 2;
  return choice === decision.partialCredit?.option ? 1 : 0;
}

type BonusCase = {
  title: string;
  setup: string;
  decisions: readonly BonusDecision[];
};

export const bonusCases: Record<Level, BonusCase> = {
  beginner: {
    title: "Same visibility, fewer clicks",
    setup: "An online plant shop’s guide to caring for a monstera got 10,000 Google Search impressions in each of the last two weeks. Clicks fell from 600 to 350.",
    decisions: [
      {
        prompt: "What can you conclude from these numbers?",
        hint: "The guide appeared the same number of times each week. Out of each 100 appearances, did more or fewer people click?",
        options: [
          "The guide appeared in fewer searches.",
          "A smaller share of impressions turned into clicks.",
          "The guide dropped in the rankings.",
        ],
        correct: 1,
        explanation: "Overall click-through rate fell from 6% to 3.5%.",
      },
      {
        clue: "Search performance by device, from week 1 to week 2",
        deviceBreakdown: [
          ["Mobile", "5,000 → 5,000", "350 → 100"],
          ["Desktop", "5,000 → 5,000", "250 → 250"],
        ],
        prompt: "What would you check next?",
        hint: "Read the mobile and desktop rows separately. Which row accounts for the lost clicks, and where could you break it down further?",
        options: [
          "Check which competitors gained visibility on desktop.",
          "Rewrite the title based on the overall click-through rate.",
          "Filter to mobile and find which queries lost clicks.",
        ],
        correct: 2,
        explanation: "The device breakdown narrows the investigation to mobile. Looking at individual queries can tell you whether the decline is broad or concentrated in a few searches.",
      },
      {
        clue: "One mobile query accounts for 200 of the 250 lost clicks.",
        prompt: "How much of the drop came from that query?",
        hint: "Use the lost clicks as your total. What fraction of 250 is 200?",
        options: ["20%", "80%", "100%"],
        correct: 1,
        explanation: "Divide the 200 clicks lost on that query by the 250 clicks lost overall. The query accounts for 80% of the drop.",
      },
      {
        clue: "For that query, impressions and average position stayed about the same.",
        prompt: "What would you check before changing the title?",
        hint: "If searchers still see the result in roughly the same place, what do they see on their phone when choosing which result to open?",
        options: [
          "Compare how the guide and competing results appear on mobile.",
          "Request reindexing.",
          "Rewrite the guide’s introduction.",
        ],
        correct: 0,
        explanation: "Looking at the mobile results can show what searchers see before they click, including how the guide’s title and snippet compare with nearby results.",
      },
      {
        clue: "After a title edit, the query gets 150 clicks instead of 100, and impressions rise from 2,000 to 3,000.",
        prompt: "What happened to click-through rate?",
        hint: "Put both weeks on the same scale. For every 100 impressions, how many clicks did each week bring?",
        options: ["It rose.", "It fell.", "It stayed at 5%."],
        correct: 2,
        explanation: "Click-through rate is clicks divided by impressions. Both 100 out of 2,000 and 150 out of 3,000 equal 5%.",
      },
    ],
  },
  intermediate: {
    title: "The migration mystery",
    setup: "A furniture retailer moved to a new site. A week later, Google Search clicks were down 30%. The new site has redesigned product pages and mostly unchanged category pages. You have time for one initial investigation before the engineering stand-up.",
    decisions: [
      {
        prompt: "Where do you start?",
        hint: "Product pages were redesigned and category pages mostly stayed the same. Where did the missing clicks come from?",
        options: [
          "Group lost clicks by page type, then inspect the hardest-hit pages.",
          "Test page speed on the homepage and the most popular product page.",
          "Compare total search demand for the retailer’s biggest product categories.",
        ],
        correct: 0,
        partialCredit: {
          option: 2,
          reason: "A change in demand could explain some lost clicks. Grouping the losses by page type first tells you whether to investigate demand or a part of the site that changed.",
        },
        explanation: "The landing-page breakdown identifies where to look.",
      },
      {
        clue: "Product pages account for 85% of the lost clicks. The old URLs redirect to the correct new pages, which load normally in a browser. In URL Inspection’s live test, all five sampled product pages show a noindex directive. The sampled category pages allow indexing.",
        prompt: "What do you ask engineering to do first?",
        hint: "Compare what all five affected product pages have in common with what the category pages allow.",
        options: [
          "Change the sitemap so Google discovers the new product URLs sooner.",
          "Check the product template and remove unintended noindex instructions.",
          "Restore the old product URLs so they can recover their previous rankings.",
        ],
        correct: 1,
        explanation: "The live test points to a specific indexing blocker on the sampled product pages. Checking the shared template gives engineering a way to establish the scope and fix it at the source.",
      },
      {
        clue: "Engineering removes noindex from the product template.",
        prompt: "What would you check before closing the fix?",
        hint: "A template edit is in place. What would show you that a crawler visiting an affected product page today receives the new instruction?",
        options: [
          "Resubmit the sitemap and check that it was accepted.",
          "Use live URL Inspection to check indexing permissions on affected product pages.",
          "Compare the homepage’s page speed before and after.",
        ],
        correct: 1,
        partialCredit: {
          option: 0,
          reason: "An accepted sitemap helps with discovery. You still need to test a product URL to confirm that Google can index it.",
        },
        explanation: "A live test checks what Google encounters on the affected URLs now. Testing several products helps verify that the template change reached the pages you intended to fix.",
      },
      {
        clue: "The live test now allows indexing, but the indexed report still shows the old noindex.",
        prompt: "What should you check next?",
        hint: "Look at the date of the stored copy. Was that page crawled before or after the fix?",
        options: [
          "Compare crawl and fix dates, then check again after a fresh crawl.",
          "Restore the old redirects.",
          "Remove the product URLs from the sitemap until the report updates.",
        ],
        correct: 0,
        explanation: "The indexed report describes the version Google last crawled. If that crawl predates the fix, check again after a fresh crawl to see whether Google picked up the change.",
      },
      {
        clue: "Two weeks later, indexing is recovering, but clicks still lag.",
        prompt: "How do you narrow down what remains?",
        hint: "A page can be indexed and still get fewer clicks. Is it being shown less, appearing lower, or being passed over?",
        options: [
          "Compare total store revenue before and after the migration.",
          "Run another sitewide speed audit.",
          "Check impressions, position, and click-through rate for affected pages and queries.",
        ],
        correct: 2,
        explanation: "Those metrics show whether the affected pages are appearing less often, ranking lower, or drawing fewer clicks when they appear. Looking at the affected pages and queries keeps the investigation focused on the original loss.",
      },
    ],
  },
  expert: {
    title: "The citation that sold the team",
    setup: "A software company added a short answer box to one guide. The next day, an AI answer engine cited that guide for a question the team tracks. The content lead wants to put answer boxes on 40 guides this month.",
    decisions: [
      {
        prompt: "What do you tell the content lead?",
        hint: "One answer gave the guide a link. How often did that same thing happen before the edit?",
        options: [
          "Add answer boxes to similar guides while interest is growing.",
          "Repeat the prompt until another citation appears, then decide.",
          "Check citation frequency before and after the edit before deciding.",
        ],
        correct: 2,
        explanation: "One citation is an early signal. The previous logs can show whether the citation already occurred and how often.",
      },
      {
        clue: "A teammate finds earlier test logs. The edited guide appeared in 1 of 10 runs before the change and 4 of 10 afterward. Over the same period, a similar guide that nobody edited went from 1 of 10 to 3 of 10. You can edit eight guides next month.",
        prompt: "How do you use those eight edits?",
        hint: "Even the untouched guide gained citations. How could you use eight similar untouched guides to estimate what might have happened anyway?",
        options: [
          "Pair 16 similar guides and randomly edit one per pair. Compare citation changes using fixed prompts and timing.",
          "Edit the eight most-cited guides to get more citations to measure.",
          "Edit eight guides, test with new prompts tailored to each edit, and compare with old logs.",
        ],
        correct: 0,
        explanation: "Citations increased for both guides, so some of the movement may have happened anyway. Random assignment within comparable pairs and consistent testing give you a better estimate of whether the answer boxes contributed.",
      },
      {
        clue: "The team is about to start the paired experiment.",
        prompt: "Which outcome should the team define before it starts?",
        hint: "If citations rise for both guides in a pair, which change would count as an extra gain for the edit?",
        options: [
          "Total brand mentions across all prompts.",
          "Each pair’s difference in citation-rate changes, using fixed prompts.",
          "Whether any edited guide gets at least one citation.",
        ],
        correct: 1,
        partialCredit: {
          option: 2,
          reason: "This measures citations to edited guides, but a single citation counts as success even if the unedited guide gained just as much.",
        },
        explanation: "A fixed prompt set makes before and after runs comparable. Comparing changes within a pair helps account for shifts that also affect the unedited guide.",
      },
      {
        clue: "In one pair, the edited guide goes from 2 to 6 citations per 20 runs. The comparison guide goes from 1 to 4 per 20.",
        prompt: "How much larger was the edited guide’s gain?",
        hint: "Count the extra citations each guide gained. The difference between those gains is how many citations out of 20?",
        options: ["5 percentage points", "10 percentage points", "20 percentage points"],
        correct: 0,
        explanation: "The edited guide gained 20 percentage points and the comparison guide gained 15. The difference is 5 percentage points.",
      },
      {
        clue: "Across all eight pairs, nearly all the measured gain comes from one pair.",
        prompt: "What would you recommend?",
        hint: "Cover the strongest pair and look at the seven left. Would those results alone persuade you to roll out the edit?",
        options: [
          "Roll out across all 40 guides based on the average gain.",
          "Investigate that pair and test more similar guides before expanding.",
          "Roll out to guides that already get cited most often.",
        ],
        correct: 1,
        explanation: "One pair can drive the average even when the rest show little improvement. Inspecting that pair and repeating the experiment can show whether the gain carries over to other guides.",
      },
    ],
  },
};
