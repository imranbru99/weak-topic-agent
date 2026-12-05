export const JOURNAL = [
  {
    slug: "a-self-score-is-not-a-mark",
    title: "A self score is not a mark",
    excerpt: "Weak Topic files the topic you feel least sure about. The number is yours. It is not an exam result.",
    authorName: "Leila Marsh",
    content: `A tutor in Dhanmondi asked me to stop circling the lowest mark on a weekly quiz and start asking a different question. After class she handed each learner a strip of paper and said, write the topics from today and give each one a number from 0 to 10 for how solid you feel. Not how many you got right. How solid.

That strip is the whole product. Fractions can sit at 4 while a quiz on the same chapter sits at 9, because the quiz used a familiar diagram and the learner still stalls when the question is turned around. Essays can sit at 7 because the last paragraph finally held together. Graphs can sit at 4 beside fractions. None of those numbers is a grade. They are a private reading of confidence, written before the next study hour is spent.

Weak Topic keeps the reading on a sheet and then files one name. The filed name is the lowest self score. When two topics share that score, the name that comes first in the alphabet is filed, so the desk never shrugs and leaves the tie blank. On the sample sheet, fractions and graphs are both 4, essays is 7, and the filed topic is fractions. Graphs is not forgotten. It is still on the sheet at 4. The pencil line simply chooses one place to begin.

Learners sometimes worry that a 4 will be read as a failure. It should be read as a starting place. The anchors on the scale page say what 4 means here: I can start, then I stall. That is useful information for a Thursday evening. It is useless as a report card, and the product refuses to pretend otherwise.

If you teach, do not average these scores across a class and call it attainment. Do not paste them into a predicted-grade column. The honest use is smaller. One learner, one sheet, one filed topic, then twenty minutes on that topic before anything that already feels comfortable.`,
  },
  {
    slug: "when-two-topics-tie",
    title: "When two topics tie",
    excerpt: "If the lowest self score appears twice, Weak Topic files the name that comes first alphabetically.",
    authorName: "Jonah Pell",
    content: `Ties are common once a learner is honest. Two topics both feel like a 4. A third feels like a 7. A human looking at the list will hesitate, then pick the one they feel guilty about, or the one that is due tomorrow, or the one with the shorter name. Those are all reasons, and they are not the rule this desk uses.

WEAK_TOPIC looks only at the self scores on that sheet. It finds the lowest whole number. Every topic sitting on that number is a candidate. It then sorts the candidate names with ordinary English alphabetical order, ignoring capital letters, and files the name that comes first. Fractions comes before graphs. Algebra comes before poetry. Listening comes before spelling. The other tied topics stay on the sheet with their scores. Only one name is filed.

Alphabetical order is deliberately dull. It does not know which topic is on Friday's test, and it should not. The learner already decided the scores. The tie-break only stops the sheet from having two answers. If the order feels wrong, the learner can change a score. A topic that truly needs the hour can be marked one point lower. The job runs again and files the new lowest name. Nothing in the rule reaches outside the numbers written on that page.

The same rule runs for every role. An admin sheet with algebra at 5 and poetry at 5 files algebra. A learner sheet with fractions at 4 and graphs at 4 files fractions. Staff cannot turn the rule off for one person and leave it on for another. The install flag topicEnabled is the only switch, and it belongs to an admin. When the flag is off, a queued job writes an audit line and leaves the filed name untouched.

Write the names the way you want them filed. "Linear graphs" and "graphs" are different topics. The desk will not merge them. It also will not accept the same name twice on one sheet, because a tie between a name and itself has nowhere to land.`,
  },
  {
    slug: "the-red-line-under-the-name",
    title: "The red line under the name",
    excerpt: "Paper, ink, and one pencil line. The line marks the topic to study next, not a warning.",
    authorName: "Leila Marsh",
    content: `The desk is drawn like a notebook page because the action is the same as a notebook page. You list topics. You write a number beside each one. You underline the one you will open first. Weak Topic does the underline after you save, by running WEAK_TOPIC rather than by asking you to choose again. The underline is a single red pencil line. The rest of the page stays paper and ink, in daylight or in the night paper theme.

That restraint is practical. A page full of red starts to look like a set of alarms. A self score of 0 is not an alarm. It means the name is new and you would not know where to start. A self score of 10 means you could teach the topic from memory tomorrow. Both are allowed on the same sheet. The line appears under whichever name the rule files. If you later feel more sure, you edit the score, save, and run the job. The line moves.

The line is also a record. Each filing stores the name, the score, how many topics shared that score, and a sentence that lists every score on the sheet. You can export the rows as CSV. You can read the sentence in a notice if you left notices on. You can print the sheet. None of that leaves the install by email, because this install does not send mail.

I keep a Saturday sheet for mixed subjects and an evening sheet for languages. They are separate pages on purpose. A weak topic in maths should not be compared with a weak topic in listening and then averaged into a mood. File one sheet at a time. Study the underlined name. When the hour is over, write a new sheet instead of editing the old one into a fiction of progress. The old page can stay, with its line, as a note of how the week actually felt.`,
  },
];
