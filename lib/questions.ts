/** Open questions a study could test. Each names the dataset fields that answer it. No numbers here: the data page and paper carry those. */
export interface OpenQuestion {
  id: string;
  question: string;
  why: string;
  fields: string[];
  how: string;
  careful: string;
}

export const QUESTIONS: OpenQuestion[] = [
  {
    id: "acquisition-decade",
    question: "Do gaps cluster by the decade the museum acquired the work?",
    why: "A museum that bought in the 1950s may have kept different records from one that took gifts in the 1990s.",
    fields: ["events.csv: from_year, owner (the museum's own event, last in seq)", "works-all.csv.gz: label, museum"],
    how: "Take the start year of each work's last event as the acquisition year. Compare the share of Has a gap works across decades, inside each museum.",
    careful: "The dataset has no acquisition field. The start year of the museum's own event is a stand-in, and it is missing when the text gives no date.",
  },
  {
    id: "dealer",
    question: "Do gaps follow particular dealers or auction houses?",
    why: "If gaps keep passing through the same sellers, the missing records may sit in those sellers' archives.",
    fields: ["events.csv: owner, method, from_year", "timeline.csv: status, year", "works-all.csv.gz: label, gap_years"],
    how: "For works labelled Has a gap, list the owner on either side of the gap years. Count which names come up more often than their share of all events.",
    careful: "Owner names are the museum's own spelling and are not merged. One dealer may appear under several names.",
  },
  {
    id: "vagueness",
    question: "Does how vague the text is differ by museum style?",
    why: "Can't tell is the most common label. It may say more about how a museum writes than about the works.",
    fields: ["events.csv: from_qualifier, to_qualifier", "works-all.csv.gz: museum, label", "timeline.csv: status"],
    how: "For each museum, count how often events use by, circa, before, after or unknown instead of an exact year, and how many years per work are Unclear.",
    careful: "The rule path and the AI path may read the same sentence differently. Run the comparison on each path alone.",
  },
  {
    id: "err-survival",
    question: "How many name matches survive a human review?",
    why: "The second check of random matches (a careful AI review, not a person) is small. A bigger check by a provenance researcher would give a real rate.",
    fields: ["works-all.csv.gz: name_check_count, name_check_lists, look_closer", "works-checked.json.gz: name_checks (list, name, sentence, url)"],
    how: "Draw a random set of matches per list and match type. A person reads the museum sentence and the list entry and marks it the same person, a different person, or can't tell.",
    careful: "Common surnames match often. Initial-only matches are the weakest and are not shown on work pages.",
  },
  {
    id: "flag-vs-gap",
    question: "Does a museum's own Nazi-era flag predict a gap in the text?",
    why: "In the Cleveland data the flagged works show gaps about as often as unflagged ones. Is that true for other museums with a public list?",
    fields: ["works-all.csv.gz: label, museum_url, museum, object_id"],
    how: "Join a museum's public flag list to the object ids, then compare the share with a gap or a seizure mention in flagged and random works.",
    careful: "A flag means the museum researched the work. It does not mean the work was taken. I could not retrieve the National Gallery's list.",
  },
  {
    id: "reader-error",
    question: "Where do the rule parser and the AI disagree, and who is right?",
    why: "Disagreements show which kinds of sentences are hard to read. The answer key I used is not a human key.",
    fields: ["works-all.csv.gz: rule_path_label, ai_path_label, label_how", "events.csv: path, source_sentence"],
    how: "Take the works where the two paths differ. A provenance researcher labels them blind, then compares with each path.",
    careful: "Only works with a checked label have both paths. The checked works are not a random sample of the collections.",
  },
  {
    id: "seizure-wording",
    question: "How do museums word a seizure, and does the word list miss any?",
    why: "The seizure label needs one of the museum's own words in the sentence. Some sentences may say it in other words.",
    fields: ["events.csv: method, source_sentence", "works-all.csv.gz: seizure_word_in_quote, quote"],
    how: "Read events marked seizure or forced sale whose sentence has none of the listed words. Count how many a person would call a seizure mention.",
    careful: "Dates matter. A confiscation in 1598 is not a Nazi-era mention, and the label rules already date the act by its start.",
  },
  {
    id: "text-length",
    question: "Does a longer provenance text mean fewer gaps?",
    why: "Works researched in depth tend to have more text. That could explain why some museums show fewer gaps.",
    fields: ["events.csv: seq (events per work)", "works-all.csv.gz: label, museum, era"],
    how: "Count events per work. Compare the share of Fully documented, Has a gap and Can't tell by number of events, inside each museum and era.",
    careful: "A long text can also hide a gap among many owners. Look at the gap years, not just the label.",
  },
];
