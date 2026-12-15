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
        hint: "The guide appeared the same number of times each week. Did more or fewer people click?",
        options: [
          "The guide appeared in fewer searches.",
          "A smaller share of impressions turned into clicks.",
          "The guide dropped in the rankings.",
        ],
        correct: 1,
        explanation: "The guide appeared just as often, but fewer people clicked.",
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
        clue: "On mobile, ‘monstera care’ lost 200 clicks. ‘Monstera soil’ lost 50. ‘Monstera pots’ stayed steady.",
        prompt: "Which query deserves attention first?",
        hint: "Look for the biggest drop in clicks.",
        options: ["Monstera soil", "Monstera care", "Monstera pots"],
        correct: 1,
        explanation: "Monstera care lost the most clicks. Start there.",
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
        clue: "After the title changed, both impressions and clicks went up.",
        prompt: "Do more clicks prove the title worked?",
        hint: "What else changed at the same time?",
        options: ["Yes, clicks rose.", "Yes, impressions rose.", "No, more people saw it too."],
        correct: 2,
        explanation: "More people saw the result. The extra clicks could come from that wider exposure.",
      },
    ],
  },
  intermediate: {
    title: "The migration mystery",
    setup: "A furniture retailer moved to a new site. A week later, Google Search clicks fell sharply. The new site has redesigned product pages and mostly unchanged category pages. You have time for one initial investigation before the engineering stand-up.",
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
        clue: "Product pages account for most of the lost clicks. The old URLs redirect to the correct new pages, which load normally in a browser. In URL Inspection’s live test, all five sampled product pages show a noindex directive. The sampled category pages allow indexing.",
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
        clue: "The edited guide gained four citations. The comparison guide gained three.",
        prompt: "Which guide gained more citations?",
        hint: "Compare the gains for this pair.",
        options: ["The edited guide", "The comparison guide", "Both gained the same"],
        correct: 0,
        explanation: "The edited guide gained one more citation. Check the other pairs before deciding.",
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
