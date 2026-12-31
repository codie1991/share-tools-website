/* Stephen King reading tracker: all the content lives in this file.
 * shared/reading-tracker.js draws whatever is here, so a new book never needs a code change.
 *
 * ADDING A NEW BOOK
 *   1. Copy an entry in BOOKS and fill it in:
 *        id         short and unique. Never change it once published: reading
 *                   progress is saved against it in the browser.
 *        title      as printed on the cover
 *        year       first published
 *        genre      an id from GENRES; this sets the book's colour
 *        blurb      one or two spoiler-free sentences
 *        suggested  optional; true includes it in "Suggested next" until read
 *        links      optional; related books, as { bookId: "why they connect" }.
 *                   Write each link once. It shows up on both books.
 *   2. Add a step to a path in PATHS, where it belongs in the order.
 *      Skip this and the book still appears, on an "Also on the shelf" row.
 *
 * Totals, filters and counts update themselves. If an id is mistyped, the page
 * skips that reference and names it in the browser console.
 */

/* Colour is how you find your way around, so keep these easy to tell apart.
 * Covers, filters and labels are all tinted from this one value. */
const GENRES = [
  { id: "horror",   name: "Horror",          color: "#E5534F" },
  { id: "scifi",    name: "Sci-fi",          color: "#4FB0E0" },
  { id: "fantasy",  name: "Fantasy",         color: "#E8AE45" },
  { id: "crime",    name: "Crime / Mystery", color: "#5DBB84" },
  { id: "psych",    name: "Psychological",   color: "#A987E6" },
  { id: "literary", name: "Drama",           color: "#CDBBA8" },
];

const BOOKS = [
  {
    id: "carrie", title: "Carrie", year: 1974, genre: "horror",
    blurb: "A brutal debut about adolescence, isolation and telekinetic power.",
    links: { firestarter: "A different take on extraordinary children" },
  },
  {
    id: "firestarter", title: "Firestarter", year: 1980, genre: "scifi",
    blurb: "A young girl with extraordinary abilities becomes the target of a secret government programme.",
    links: { institute: "Similar premise" },
  },
  {
    id: "shining", title: "The Shining", year: 1977, genre: "horror",
    blurb: "Isolation, a haunted hotel and a family in crisis. One winter at the Overlook Hotel is plenty.",
    links: { doctor: "Direct sequel" },
  },
  {
    id: "doctor", title: "Doctor Sleep", year: 2013, genre: "horror", suggested: true,
    blurb: "The direct sequel to The Shining, following an adult Danny Torrance. Best read once you've been to the Overlook.",
  },
  {
    id: "pet", title: "Pet Sematary", year: 1983, genre: "horror",
    blurb: "One of King's darkest meditations on grief, death and the temptation to change the inevitable.",
    links: { revival: "Similar existential horror" },
  },
  {
    id: "revival", title: "Revival", year: 2014, genre: "horror", suggested: true,
    blurb: "A long-spanning tale of obsession, faith and cosmic dread. Excellent if Pet Sematary's existential horror appealed.",
  },
  {
    id: "1122", title: "11/22/63", year: 2011, genre: "scifi",
    blurb: "Time-travel historical suspense with a significant visit to Derry.",
    links: { it: "Derry crossover" },
  },
  {
    id: "it", title: "IT", year: 1986, genre: "horror", suggested: true,
    blurb: "The vast, character-rich story of Derry's recurring nightmare. A wonderful next destination after 11/22/63.",
    links: { "1122": "Derry crossover", insomnia: "Derry setting" },
  },
  {
    id: "insomnia", title: "Insomnia", year: 1994, genre: "fantasy",
    blurb: "A strange Derry story whose supernatural mythology becomes important to the wider King universe.",
    links: { tower: "Dark Tower mythology" },
  },
  {
    id: "hearts", title: "Hearts in Atlantis", year: 1999, genre: "fantasy",
    blurb: "Interconnected stories including a significant thread that touches The Dark Tower's mythology.",
    links: { tower: "Dark Tower mythology" },
  },
  {
    id: "deadzone", title: "The Dead Zone", year: 1979, genre: "psych",
    blurb: "Psychic visions, moral choices and the town of Castle Rock.",
    links: { cujo: "Shared Castle Rock history", needful: "Castle Rock connection" },
  },
  {
    id: "cujo", title: "Cujo", year: 1981, genre: "horror", suggested: true,
    blurb: "A tense, grounded survival nightmare in Castle Rock with connections to The Dead Zone.",
  },
  {
    id: "darkhalf", title: "The Dark Half", year: 1989, genre: "psych",
    blurb: "A writer's pseudonym takes on a horrifying life of its own, against a familiar Castle Rock backdrop.",
  },
  {
    id: "needful", title: "Needful Things", year: 1991, genre: "horror",
    blurb: "An ominous shop arrives in Castle Rock; a rewarding culmination of several of the town's stories.",
  },
  {
    id: "salem", title: "'Salem's Lot", year: 1975, genre: "horror",
    blurb: "A classic vampire story with an especially important character who resurfaces later in The Dark Tower.",
    links: { wolves: "Returning major character" },
  },
  {
    id: "gunslinger", title: "The Gunslinger", year: 1982, genre: "fantasy", suggested: true,
    blurb: "Book I of The Dark Tower: a spare, strange western-fantasy introduction to Roland Deschain.",
    links: { drawing: "Direct sequel" },
  },
  {
    id: "drawing", title: "The Drawing of the Three", year: 1987, genre: "fantasy",
    blurb: "Dark Tower II. The saga expands dramatically in character and scope.",
  },
  {
    id: "wastelands", title: "The Waste Lands", year: 1991, genre: "fantasy",
    blurb: "Dark Tower III. A journey into some of King's most imaginative world-building.",
  },
  {
    id: "wizard", title: "Wizard and Glass", year: 1997, genre: "fantasy",
    blurb: "Dark Tower IV. A major character-history story with western and tragic-romance elements.",
    links: { wind: "Optional intervening tale", wolves: "Next core-series book" },
  },
  {
    id: "wind", title: "The Wind Through the Keyhole", year: 2012, genre: "fantasy",
    blurb: "An optional Dark Tower story that fits between books IV and V, but can equally be saved until after VII.",
    links: { wolves: "Next core-series book" },
  },
  {
    id: "wolves", title: "Wolves of the Calla", year: 2003, genre: "fantasy",
    blurb: "Dark Tower V, with a substantial connection to 'Salem's Lot.",
  },
  {
    id: "song", title: "Song of Susannah", year: 2004, genre: "fantasy",
    blurb: "Dark Tower VI. The saga's increasingly unusual penultimate volume.",
  },
  {
    id: "tower", title: "The Dark Tower", year: 2004, genre: "fantasy",
    blurb: "Dark Tower VII. The conclusion of Roland's central quest.",
  },
  {
    id: "stand", title: "The Stand", year: 1978, genre: "fantasy", suggested: true,
    blurb: "A huge post-apocalyptic epic of plague, community and good versus evil; an excellent gateway to King's cosmic mythology.",
    links: { eyes: "Shared antagonist", gunslinger: "Tower mythology" },
  },
  {
    id: "eyes", title: "The Eyes of the Dragon", year: 1987, genre: "fantasy",
    blurb: "An accessible fairy-tale fantasy featuring a character also found in The Stand and Dark Tower mythology.",
    links: { gunslinger: "Tower mythology" },
  },
  {
    id: "talisman", title: "The Talisman", year: 1984, genre: "fantasy",
    blurb: "A cross-country portal-fantasy adventure co-written with Peter Straub.",
    links: { blackhouse: "Direct sequel" },
  },
  {
    id: "blackhouse", title: "Black House", year: 2001, genre: "fantasy",
    blurb: "A darker sequel to The Talisman, with substantial ties to The Dark Tower.",
    links: { otherworlds: "Direct sequel", tower: "Connected mythology" },
  },
  {
    id: "otherworlds", title: "Other Worlds Than These", year: 2026, genre: "fantasy",
    blurb: "The third Talisman novel, continuing the trilogy and connecting to the Dark Tower universe.",
  },
  {
    id: "fairytale", title: "Fairy Tale", year: 2022, genre: "fantasy",
    blurb: "A mostly self-contained dark-fantasy adventure, ideal for exploring King's more whimsical imagination.",
  },
  {
    id: "longwalk", title: "The Long Walk", year: 1979, genre: "scifi",
    blurb: "A grim, psychologically intense dystopian survival story originally published under the Richard Bachman name.",
    links: { running: "Bachman dystopias" },
  },
  {
    id: "running", title: "The Running Man", year: 1982, genre: "scifi",
    blurb: "Furious near-future dystopian suspense about an exploitative entertainment system.",
  },
  {
    id: "underdome", title: "Under the Dome", year: 2009, genre: "scifi",
    blurb: "A town is suddenly isolated by an unexplained barrier; society starts to fracture.",
  },
  {
    id: "institute", title: "The Institute", year: 2019, genre: "scifi",
    blurb: "Children with unusual abilities confront a secretive organisation. Particularly good after Firestarter.",
  },
  {
    id: "tommy", title: "The Tommyknockers", year: 1987, genre: "scifi",
    blurb: "A sprawling science-fiction horror novel about an otherworldly discovery in Maine.",
  },
  {
    id: "mercedes", title: "Mr. Mercedes", year: 2014, genre: "crime",
    blurb: "The beginning of the Bill Hodges trilogy and Holly Gibney's story.",
    links: { finders: "Direct sequel" },
  },
  {
    id: "finders", title: "Finders Keepers", year: 2015, genre: "crime",
    blurb: "Bill Hodges II, with a bookish crime story that continues the trilogy.",
  },
  {
    id: "endwatch", title: "End of Watch", year: 2016, genre: "crime",
    blurb: "Bill Hodges III. Complete this before moving on to later Holly books.",
    links: { outsider: "Holly returns" },
  },
  {
    id: "outsider", title: "The Outsider", year: 2018, genre: "crime",
    blurb: "A dark crime investigation with supernatural possibilities and a returning key character.",
    links: { bleeds: "Holly's next story" },
  },
  {
    id: "bleeds", title: "If It Bleeds", year: 2020, genre: "crime",
    blurb: "The title novella from the collection follows Holly Gibney after The Outsider.",
    links: { holly: "Holly's next full novel" },
  },
  {
    id: "holly", title: "Holly", year: 2023, genre: "crime",
    blurb: "A full-length Holly Gibney mystery, built on her earlier appearances.",
    links: { flinch: "Holly's next novel" },
  },
  {
    id: "flinch", title: "Never Flinch", year: 2025, genre: "crime",
    blurb: "A later Holly Gibney thriller involving interlocking investigations.",
  },
  {
    id: "misery", title: "Misery", year: 1987, genre: "psych", suggested: true,
    blurb: "Claustrophobic, character-driven terror with little need for supernatural forces.",
  },
  {
    id: "gerald", title: "Gerald's Game", year: 1992, genre: "psych",
    blurb: "Intimate psychological survival horror with a noteworthy connection to Dolores Claiborne.",
    links: { dolores: "Shared eclipse" },
  },
  {
    id: "dolores", title: "Dolores Claiborne", year: 1992, genre: "psych",
    blurb: "Dark character drama and suspense with a direct shared-event connection to Gerald's Game.",
  },
  {
    id: "duma", title: "Duma Key", year: 2008, genre: "horror",
    blurb: "Atmospheric, slow-burning supernatural horror, centred on grief, recovery and creativity.",
  },
  {
    id: "mist", title: "The Mist", year: 1980, genre: "horror",
    blurb: "A short cosmic-monster horror novella, found in Skeleton Crew.",
    links: { tommy: "Science-fiction horror" },
  },
  {
    id: "greenmile", title: "The Green Mile", year: 1996, genre: "literary",
    blurb: "An emotionally powerful prison drama with supernatural elements.",
  },
  {
    id: "seasons", title: "Different Seasons", year: 1982, genre: "literary",
    blurb: "Four novellas exploring King's literary, dramatic and suspenseful range.",
  },
];

/* Reading paths, in display order. Each step after the first can say how it
 * follows from the book before it:
 *   link   "direct"  next in the same series
 *          "shared"  shared characters, places or universe
 *          "theme"   similar in spirit, or optional
 *   label  a word or two printed over the arrow
 */
const PATHS = [
  {
    id: "classic", name: "Classic horror", genre: "horror",
    description: "Supernatural powers, the Overlook and existential dread.",
    steps: [
      { book: "carrie" },
      { book: "firestarter", link: "theme", label: "Powers" },
      { book: "shining", link: "theme", label: "Classic" },
      { book: "doctor", link: "direct", label: "Sequel" },
      { book: "pet", link: "theme", label: "Dread" },
      { book: "revival", link: "theme", label: "Cosmic" },
    ],
  },
  {
    id: "derry", name: "Derry & hidden doors", genre: "horror",
    description: "A small Maine town opens into something much bigger.",
    steps: [
      { book: "1122" },
      { book: "it", link: "shared", label: "Derry" },
      { book: "insomnia", link: "shared", label: "Derry" },
      { book: "hearts", link: "shared", label: "Tower lore" },
    ],
  },
  {
    id: "castle", name: "The Castle Rock cycle", genre: "psych",
    description: "A recurring location and an evolving cast of characters.",
    steps: [
      { book: "deadzone" },
      { book: "cujo", link: "shared", label: "Castle Rock" },
      { book: "darkhalf", link: "shared", label: "Castle Rock" },
      { book: "needful", link: "shared", label: "Castle Rock" },
    ],
  },
  {
    id: "tower", name: "The Dark Tower journey", genre: "fantasy",
    description: "A central fantasy saga with an optional 'Salem's Lot gateway.",
    steps: [
      { book: "salem" },
      { book: "gunslinger", link: "shared", label: "Gateway" },
      { book: "drawing", link: "direct", label: "Book II" },
      { book: "wastelands", link: "direct", label: "Book III" },
      { book: "wizard", link: "direct", label: "Book IV" },
      { book: "wind", link: "theme", label: "Optional 4.5" },
      { book: "wolves", link: "direct", label: "Book V" },
      { book: "song", link: "direct", label: "Book VI" },
      { book: "tower", link: "direct", label: "Book VII" },
    ],
  },
  {
    id: "fantasy", name: "Other worlds & fantasy", genre: "fantasy",
    description: "Apocalyptic epics, magical realms and the Talisman trilogy.",
    steps: [
      { book: "stand" },
      { book: "eyes", link: "shared", label: "Flagg" },
      { book: "talisman", link: "theme", label: "New world" },
      { book: "blackhouse", link: "direct", label: "Sequel" },
      { book: "otherworlds", link: "direct", label: "Book III" },
      { book: "fairytale", link: "theme", label: "Standalone" },
    ],
  },
  {
    id: "science", name: "Sci-fi & dystopias", genre: "scifi",
    description: "What happens when reality, technology or society breaks?",
    steps: [
      { book: "longwalk" },
      { book: "running", link: "theme", label: "Dystopia" },
      { book: "underdome", link: "theme", label: "Society" },
      { book: "institute", link: "theme", label: "Experiment" },
      { book: "tommy", link: "theme", label: "Alien horror" },
    ],
  },
  {
    id: "holly", name: "Holly & the crime novels", genre: "crime",
    description: "A character-led chronological path through several connected mysteries.",
    steps: [
      { book: "mercedes" },
      { book: "finders", link: "direct", label: "Book II" },
      { book: "endwatch", link: "direct", label: "Book III" },
      { book: "outsider", link: "shared", label: "Holly" },
      { book: "bleeds", link: "shared", label: "Holly" },
      { book: "holly", link: "shared", label: "Holly" },
      { book: "flinch", link: "shared", label: "Holly" },
    ],
  },
  {
    id: "standalone", name: "Psychological & literary", genre: "psych",
    description: "Claustrophobic thrillers, emotional stories and shorter works.",
    steps: [
      { book: "misery" },
      { book: "gerald", link: "theme", label: "Suspense" },
      { book: "dolores", link: "shared", label: "Eclipse" },
      { book: "duma", link: "theme", label: "Atmosphere" },
      { book: "mist", link: "theme", label: "Monsters" },
      { book: "greenmile", link: "theme", label: "Drama" },
      { book: "seasons", link: "theme", label: "Novellas" },
    ],
  },
];

/* Book ids to mark as read on a first visit, and after a reset. Empty starts everyone from zero. */
const STARTING_READ = [];
