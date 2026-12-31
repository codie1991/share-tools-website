/* Terry Pratchett reading tracker: all the content lives in this file.
 * shared/reading-tracker.js draws whatever is here, so a new book never needs a
 * code change.
 *
 * ADDING A NEW BOOK
 *   1. Copy an entry in BOOKS and fill it in:
 *        id         short and unique. Never change it once published: reading
 *                   progress is saved against it in the browser.
 *        title      as printed on the cover
 *        year       first published
 *        strand     an id from STRANDS; this sets the book's colour
 *        blurb      one or two spoiler-free sentences. Name any co-author.
 *        suggested  optional; true includes it in "Suggested next" until read.
 *                   Only for books that don't depend on an earlier one.
 *        links      optional; related books, as { bookId: "why they connect" }.
 *                   Write each link once. It shows up on both books, so word it
 *                   to make sense from either side.
 *   2. Add a step to a path in PATHS, where it belongs in the order. A book can
 *      be in more than one path. Skip this and the book still appears, on an
 *      "Also on the shelf" row.
 *
 * Totals, filters and counts update themselves. If an id is mistyped, the page
 * skips that reference and names it in the browser console.
 *
 * Years are first UK publication, checked against the Encyclopedia of Science
 * Fiction and the L-space wiki. Companion books, maps and short-story
 * collections are left out on purpose.
 */

/* Colour is how you find your way around, so keep these easy to tell apart. */
const STRANDS = [
  { id: "rincewind",  name: "Rincewind & Wizards",   color: "#C93A2B" },
  { id: "witches",    name: "The Witches",           color: "#7A48A8" },
  { id: "death",      name: "Death",                 color: "#35373F" },
  { id: "watch",      name: "The City Watch",        color: "#2A63B0" },
  { id: "tiffany",    name: "Tiffany Aching",        color: "#6B9E34" },
  { id: "moist",      name: "Moist von Lipwig",      color: "#DDA20E" },
  { id: "standalone", name: "Discworld standalones", color: "#E0709C" },
  { id: "beyond",     name: "Beyond Discworld",      color: "#35A9A3" },
];

const BOOKS = [
  /* ── Rincewind & Wizards ── */
  {
    id: "colour", title: "The Colour of Magic", year: 1983, strand: "rincewind",
    blurb: "A failed wizard is hired to guide the Discworld's first tourist, whose luggage has legs and a temper. The series begins here, as a fast and silly send-up of fantasy adventures.",
    links: { light: "One story in two books" },
  },
  {
    id: "light", title: "The Light Fantastic", year: 1986, strand: "rincewind",
    blurb: "Picks up exactly where The Colour of Magic stops, with a large red star in the sky and Rincewind unwillingly important.",
    links: { interesting: "Familiar faces return" },
  },
  {
    id: "sourcery", title: "Sourcery", year: 1988, strand: "rincewind",
    blurb: "A boy with far too much raw magic arrives at Unseen University, and the wizards get the power they always wanted. Rincewind would rather be elsewhere.",
    links: { eric: "Eric picks up Rincewind's story" },
  },
  {
    id: "eric", title: "Eric", year: 1990, strand: "rincewind",
    blurb: "A teenage demonologist hopes to summon a wish-granting demon and gets Rincewind instead. A short, brisk riff on the Faust legend.",
  },
  {
    id: "interesting", title: "Interesting Times", year: 1994, strand: "rincewind",
    blurb: "Rincewind is posted to a distant empire on the brink of revolution, where an elderly band of barbarian heroes has plans of its own.",
    links: { continent: "Leads straight into the next", lasthero: "Cohen the Barbarian" },
  },
  {
    id: "continent", title: "The Last Continent", year: 1998, strand: "rincewind",
    blurb: "Rincewind is stranded in a hot, dry land that is definitely not Australia, while the senior wizards go astray looking for a cure for their Librarian.",
  },
  {
    id: "lasthero", title: "The Last Hero", year: 2001, strand: "rincewind",
    blurb: "An ageing barbarian sets out to return fire to the gods, with interest, and an unlikely crew must stop him. A short novel made to be read alongside Paul Kidby's illustrations.",
    links: { guards: "Carrot of the Watch joins the crew" },
  },
  {
    id: "academicals", title: "Unseen Academicals", year: 2009, strand: "rincewind",
    blurb: "The wizards must field a football team or lose a very generous bequest. Below stairs, a cook, a candle-dripper and two friends find the game changing their lives.",
    links: { pictures: "The wizards of Unseen University" },
  },

  /* ── The Witches ── */
  {
    id: "equal", title: "Equal Rites", year: 1987, strand: "witches",
    blurb: "A dying wizard passes his staff to a newborn who turns out to be a girl, and Granny Weatherwax takes the matter up with the university.",
    links: { wyrd: "Granny Weatherwax", midnight: "A character returns" },
  },
  {
    id: "wyrd", title: "Wyrd Sisters", year: 1988, strand: "witches", suggested: true,
    blurb: "A king is murdered, a crown goes missing and three witches find themselves meddling in politics. Shakespeare gets a thorough going-over, and no earlier book is needed.",
    links: { abroad: "The same three witches" },
  },
  {
    id: "abroad", title: "Witches Abroad", year: 1991, strand: "witches",
    blurb: "Three witches travel to a distant city to stop a servant girl marrying a prince. A sharp comedy about what happens when stories start giving orders.",
  },
  {
    id: "lords", title: "Lords and Ladies", year: 1992, strand: "witches",
    blurb: "Midsummer is coming to Lancre, and so are the elves, who are nothing like as nice as people remember. Best after Wyrd Sisters and Witches Abroad.",
    links: { wee: "Elves, and not the friendly sort", pictures: "The wizards pay a visit" },
  },
  {
    id: "maskerade", title: "Maskerade", year: 1995, strand: "witches",
    blurb: "The Ankh-Morpork opera house has a masked ghost and a rising body count. Granny and Nanny come to town, in the good seats.",
  },
  {
    id: "carpe", title: "Carpe Jugulum", year: 1998, strand: "witches",
    blurb: "A family of thoroughly modern vampires accepts an invitation to Lancre and has no plans to leave. One of the darker Witches books, with faith and doubt at its centre.",
    links: { wee: "First sight of the Nac Mac Feegle", small: "The church of Om" },
  },

  /* ── Death ── */
  {
    id: "mort", title: "Mort", year: 1987, strand: "death", suggested: true,
    blurb: "An awkward farm boy becomes Death's apprentice and promptly lets his heart interfere with the job. An easy first Discworld book that asks for no background.",
    links: { soul: "Family history" },
  },
  {
    id: "reaper", title: "Reaper Man", year: 1991, strand: "death",
    blurb: "Death is forcibly retired and finds work on a farm, leaving nobody to collect the recently deceased. Funny in the city, quietly moving in the fields.",
    links: { pictures: "The wizards of Unseen University" },
  },
  {
    id: "soul", title: "Soul Music", year: 1994, strand: "death",
    blurb: "A dangerous new kind of music sweeps the Disc, just as a very sensible schoolgirl called Susan is called upon to cover for Death.",
    links: { hogfather: "More of Susan" },
  },
  {
    id: "hogfather", title: "Hogfather", year: 1996, strand: "death",
    blurb: "The Disc's jolly midwinter gift-giver has vanished, so Death puts on the red suit while Susan finds out why. A sharp-toothed seasonal read about the usefulness of belief.",
    links: { thief: "More of Susan" },
  },
  {
    id: "thief", title: "Thief of Time", year: 2001, strand: "death",
    blurb: "A clockmaker is hired to build a perfect clock, which would be very bad news for time itself. Susan and an unassuming monk with a broom set out to prevent it.",
    links: { nightwatch: "The History Monks" },
  },

  /* ── The City Watch ── */
  {
    id: "guards", title: "Guards! Guards!", year: 1989, strand: "watch", suggested: true,
    blurb: "Somebody has summoned a dragon to Ankh-Morpork, and only the city's most neglected policemen seem to mind. Part crime story, part fantasy, and a very popular place to start.",
    links: { arms: "Next Watch book" },
  },
  {
    id: "arms", title: "Men at Arms", year: 1993, strand: "watch",
    blurb: "The Watch takes on its first dwarf, troll and female recruits just as a strange new weapon goes missing in the city.",
    links: { pictures: "Gaspode the talking dog" },
  },
  {
    id: "clay", title: "Feet of Clay", year: 1996, strand: "watch",
    blurb: "Someone is poisoning the city's ruler, and the golems, who never complain, are behaving oddly. A proper whodunnit about who gets to count as a person.",
    links: { postal: "The city's golems" },
  },
  {
    id: "jingo", title: "Jingo", year: 1997, strand: "watch",
    blurb: "An island rises from the sea, two nations claim it, and Sam Vimes tries to treat a war as a breach of the peace.",
  },
  {
    id: "elephant", title: "The Fifth Elephant", year: 1999, strand: "watch",
    blurb: "Vimes is sent as a diplomat to Überwald, land of dwarfs, werewolves and vampires, where a priceless relic is in trouble. Diplomacy suffers.",
    links: { thud: "Dwarf politics", steam: "Dwarf politics", maurice: "Set in Überwald" },
  },
  {
    id: "nightwatch", title: "Night Watch", year: 2002, strand: "watch",
    blurb: "Chasing a killer, Vimes is thrown back into the city's troubled past, days before a revolution he remembers. Frequently called Pratchett's best, and stronger for knowing the earlier Watch books.",
  },
  {
    id: "thud", title: "Thud!", year: 2005, strand: "watch",
    blurb: "A murder threatens to restart an ancient war between dwarfs and trolls on the city's streets, and Vimes has an appointment he will not miss.",
    links: { steam: "Dwarf politics" },
  },
  {
    id: "snuff", title: "Snuff", year: 2011, strand: "watch",
    blurb: "Vimes is ordered to take a holiday in the country, where he finds a crime that the local gentry would rather not discuss.",
    links: { steam: "The goblins' story continues" },
  },

  /* ── Tiffany Aching ── */
  {
    id: "wee", title: "The Wee Free Men", year: 2003, strand: "tiffany", suggested: true,
    blurb: "When her small brother is stolen, nine-year-old Tiffany sets off to get him back, armed with a frying pan and a clan of tiny, thieving, brawling blue men. Written for younger readers and good at any age.",
    links: { hat: "Direct sequel" },
  },
  {
    id: "hat", title: "A Hat Full of Sky", year: 2004, strand: "tiffany",
    blurb: "Tiffany leaves home to learn witchcraft, which proves to be mostly chores, while something old and hungry follows her.",
    links: { wintersmith: "Direct sequel" },
  },
  {
    id: "wintersmith", title: "Wintersmith", year: 2006, strand: "tiffany",
    blurb: "Tiffany joins a dance she was told to watch, and the spirit of winter takes a liking to her. Snow follows, in quantity.",
    links: { midnight: "Direct sequel" },
  },
  {
    id: "midnight", title: "I Shall Wear Midnight", year: 2010, strand: "tiffany",
    blurb: "Tiffany is now the witch of her own home hills, just as people begin to turn against witches. Older and darker than the books before it.",
    links: { crown: "Direct sequel" },
  },
  {
    id: "crown", title: "The Shepherd's Crown", year: 2015, strand: "tiffany",
    blurb: "Old enemies stir at the edge of the world, and Tiffany has more to look after than ever. Pratchett's last novel, published after his death and best kept until you've read the other Tiffany and Witches books.",
    links: { lords: "The elves again" },
  },

  /* ── Moist von Lipwig ── */
  {
    id: "postal", title: "Going Postal", year: 2004, strand: "moist", suggested: true,
    blurb: "A condemned con man is offered a choice between death and running the city's derelict post office. A lively tale of stamps, swindles and second chances that needs no introduction.",
    links: { truth: "The Ankh-Morpork Times", money: "Direct sequel" },
  },
  {
    id: "money", title: "Making Money", year: 2007, strand: "moist",
    blurb: "Moist von Lipwig is steered from the post to the Royal Bank, which comes with a gold problem, a hostile family and a small dog.",
    links: { steam: "Direct sequel" },
  },
  {
    id: "steam", title: "Raising Steam", year: 2013, strand: "moist",
    blurb: "The steam locomotive arrives on the Disc and Moist must help the railway get where it's going. Draws together threads from many Discworld books, so save it for late.",
  },

  /* ── Discworld standalones ── */
  {
    id: "pyramids", title: "Pyramids", year: 1989, strand: "standalone",
    blurb: "A young man trained as an assassin is called home to rule a tiny desert kingdom that has spent everything it has on pyramids.",
    links: { small: "Gods and those who serve them" },
  },
  {
    id: "pictures", title: "Moving Pictures", year: 1990, strand: "standalone",
    blurb: "Alchemists invent the cinema, and everyone with a dream heads for a windswept spot called Holy Wood. Something there has been waiting for an audience.",
    links: { soul: "A craze sweeps the Disc", truth: "Gaspode the talking dog" },
  },
  {
    id: "small", title: "Small Gods", year: 1992, strand: "standalone", suggested: true,
    blurb: "A great god returns to the world as a small tortoise, with exactly one true believer left. A complete story in itself, and a thoughtful, funny look at faith and power.",
    links: { thief: "The History Monks" },
  },
  {
    id: "truth", title: "The Truth", year: 2000, strand: "standalone",
    blurb: "A young man starts the Disc's first newspaper by accident and soon has a real story, along with people keen to stop him printing it.",
    links: { guards: "The Watch, seen from outside", regiment: "The Ankh-Morpork Times" },
  },
  {
    id: "maurice", title: "The Amazing Maurice and His Educated Rodents", year: 2001, strand: "standalone",
    blurb: "A streetwise cat, a boy with a pipe and a troupe of talking rats run a neat little swindle, until they reach a town that already has a rat problem. For younger readers, though properly frightening in places.",
  },
  {
    id: "regiment", title: "Monstrous Regiment", year: 2003, strand: "standalone",
    blurb: "Polly cuts off her hair and enlists as a boy to find her missing brother, in a country that is always at war and usually losing. Works well on its own.",
    links: { nightwatch: "Vimes appears", jingo: "The absurdity of war" },
  },

  /* ── Beyond Discworld ── */
  {
    id: "omens", title: "Good Omens", year: 1990, strand: "beyond", suggested: true,
    blurb: "The end of the world is due on Saturday, and an angel and a demon who have grown fond of the place would like it called off. Co-written with Neil Gaiman.",
  },
  {
    id: "carpet", title: "The Carpet People", year: 1971, strand: "beyond",
    blurb: "Tiny tribes live among the hairs of a carpet, menaced by a force that flattens their towns. Pratchett's first novel, which he heavily revised in 1992, so most modern copies are the later version.",
    links: { truckers: "Very small people, very large world" },
  },
  {
    id: "darkside", title: "The Dark Side of the Sun", year: 1976, strand: "beyond",
    blurb: "The heir to a planet learns that his own death has been predicted, and goes looking for a long-lost alien race instead. An early science-fiction puzzle.",
    links: { strata: "Early science fiction" },
  },
  {
    id: "strata", title: "Strata", year: 1981, strand: "beyond",
    blurb: "A woman who builds planets for a living is shown one she can't explain, because it's flat. Science fiction that tries out an idea he later put to very good use.",
    links: { colour: "An earlier flat world" },
  },
  {
    id: "nation", title: "Nation", year: 2008, strand: "beyond",
    blurb: "After a great wave, a boy who has lost everyone and a shipwrecked girl start again on a small island. A serious, generous novel for younger readers and adults alike.",
  },
  {
    id: "dodger", title: "Dodger", year: 2012, strand: "beyond",
    blurb: "A quick-witted lad who scavenges London's sewers rescues a young woman one stormy night, and is soon rubbing shoulders with Charles Dickens and other notable Victorians.",
    links: { nation: "Alternative takes on the 19th century" },
  },
  {
    id: "truckers", title: "Truckers", year: 1989, strand: "beyond",
    blurb: "Thousands of tiny nomes live under the floorboards of a department store and don't believe in Outside. Then some nomes arrive from it.",
    links: { diggers: "Direct sequel" },
  },
  {
    id: "diggers", title: "Diggers", year: 1990, strand: "beyond",
    blurb: "The nomes try to settle in a new home, but humans are taking an interest and there's a big yellow machine in the shed.",
    links: { wings: "Happens at much the same time" },
  },
  {
    id: "wings", title: "Wings", year: 1990, strand: "beyond",
    blurb: "Three nomes set out for an airport with an ambitious plan and only a rough idea of what a plane is. The end of the Bromeliad trilogy.",
  },
  {
    id: "mankind", title: "Only You Can Save Mankind", year: 1992, strand: "beyond",
    blurb: "Twelve-year-old Johnny is about to win a computer game when the aliens surrender, and he has to decide what to do with them.",
    links: { johnnydead: "Direct sequel" },
  },
  {
    id: "johnnydead", title: "Johnny and the Dead", year: 1993, strand: "beyond",
    blurb: "The council has sold the local cemetery, and Johnny is the only person who can hear what its residents think about that.",
    links: { johnnybomb: "Direct sequel" },
  },
  {
    id: "johnnybomb", title: "Johnny and the Bomb", year: 1996, strand: "beyond",
    blurb: "A bag lady's shopping trolley takes Johnny and his friends back to their home town in 1941, on the day of an air raid.",
  },
  {
    id: "longearth", title: "The Long Earth", year: 2012, strand: "beyond",
    blurb: "A cheap gadget lets almost anyone step sideways into an endless chain of empty Earths, and one natural explorer goes to see how far they reach. Co-written with Stephen Baxter.",
    links: { longwar: "Direct sequel" },
  },
  {
    id: "longwar", title: "The Long War", year: 2013, strand: "beyond",
    blurb: "People have spread across the many Earths, and the old one still expects to be obeyed. Tension builds in the second novel co-written with Stephen Baxter.",
    links: { longmars: "Direct sequel" },
  },
  {
    id: "longmars", title: "The Long Mars", year: 2014, strand: "beyond",
    blurb: "If there are countless Earths, there may be countless versions of Mars, and an expedition sets off to look. The third novel co-written with Stephen Baxter.",
    links: { longutopia: "Direct sequel" },
  },
  {
    id: "longutopia", title: "The Long Utopia", year: 2015, strand: "beyond",
    blurb: "Settlers on a quiet, distant Earth begin to notice that something is wrong with their new world. The fourth novel co-written with Stephen Baxter.",
    links: { longcosmos: "Direct sequel" },
  },
  {
    id: "longcosmos", title: "The Long Cosmos", year: 2016, strand: "beyond",
    blurb: "A message arrives from the stars, and it's an invitation. The final Long Earth novel, co-written with Stephen Baxter and published after Pratchett's death.",
  },
];

/* Reading paths, in display order. Each path can name the strand it belongs to;
 * when a book is in several paths, "Connected books" takes you to that one.
 * Each step after the first can say how it follows from the book before it:
 *   link   "direct"  a genuine sequel, or the next book in the strand
 *          "shared"  shared characters, places or universe
 *          "theme"   similar in spirit, or optional
 *   label  a word or two printed over the arrow
 */
const PATHS = [
  {
    id: "start", name: "Where to start",
    description: "Good first books, each with no homework. Pick whichever sounds like you; they needn't be read in this order.",
    steps: [
      { book: "guards" },
      { book: "mort", link: "theme", label: "Or meet Death" },
      { book: "wyrd", link: "theme", label: "Or theatre" },
      { book: "small", link: "theme", label: "Or religion" },
      { book: "postal", link: "theme", label: "Or a con man" },
      { book: "wee", link: "theme", label: "Or a younger hero" },
      { book: "omens", link: "theme", label: "Or no Discworld" },
    ],
  },
  {
    id: "rincewind", name: "Rincewind & the wizards", strand: "rincewind",
    description: "The Disc's worst wizard runs away from things, usually towards other things. The earliest books are the lightest.",
    steps: [
      { book: "colour" },
      { book: "light", link: "direct", label: "Sequel" },
      { book: "sourcery", link: "direct", label: "Book 3" },
      { book: "eric", link: "direct", label: "Book 4" },
      { book: "interesting", link: "direct", label: "Book 5" },
      { book: "continent", link: "direct", label: "Book 6" },
      { book: "lasthero", link: "direct", label: "Book 7" },
      { book: "academicals", link: "shared", label: "The wizards" },
    ],
  },
  {
    id: "witches", name: "The Witches", strand: "witches",
    description: "Granny Weatherwax, Nanny Ogg and company keep a small mountain kingdom in order. Equal Rites stands a little apart, so Wyrd Sisters is a fine first stop too.",
    steps: [
      { book: "equal" },
      { book: "wyrd", link: "shared", label: "Granny" },
      { book: "abroad", link: "direct", label: "Next Witches" },
      { book: "lords", link: "direct", label: "Next Witches" },
      { book: "maskerade", link: "direct", label: "Next Witches" },
      { book: "carpe", link: "direct", label: "Next Witches" },
    ],
  },
  {
    id: "death", name: "Death", strand: "death",
    description: "He appears in nearly every Discworld novel. In these he, or his household, gets the leading role.",
    steps: [
      { book: "mort" },
      { book: "reaper", link: "direct", label: "Book 2" },
      { book: "soul", link: "direct", label: "Book 3" },
      { book: "hogfather", link: "direct", label: "Book 4" },
      { book: "thief", link: "direct", label: "Book 5" },
    ],
  },
  {
    id: "watch", name: "The City Watch", strand: "watch",
    description: "Sam Vimes and an expanding police force. The characters change as they go, so this one rewards reading in order.",
    steps: [
      { book: "guards" },
      { book: "arms", link: "direct", label: "Book 2" },
      { book: "clay", link: "direct", label: "Book 3" },
      { book: "jingo", link: "direct", label: "Book 4" },
      { book: "elephant", link: "direct", label: "Book 5" },
      { book: "nightwatch", link: "direct", label: "Book 6" },
      { book: "thud", link: "direct", label: "Book 7" },
      { book: "snuff", link: "direct", label: "Book 8" },
    ],
  },
  {
    id: "tiffany", name: "Tiffany Aching", strand: "tiffany",
    description: "A young witch grows up, one book at a time. Written for younger readers, and not to be skipped by older ones.",
    steps: [
      { book: "wee" },
      { book: "hat", link: "direct", label: "Book 2" },
      { book: "wintersmith", link: "direct", label: "Book 3" },
      { book: "midnight", link: "direct", label: "Book 4" },
      { book: "crown", link: "direct", label: "Book 5" },
    ],
  },
  {
    id: "moist", name: "Moist & the modern city", strand: "moist",
    description: "Ankh-Morpork discovers newspapers, stamps, banknotes and steam. The Truth isn't a Moist book, but it sets the scene; begin at Going Postal if you prefer.",
    steps: [
      { book: "truth" },
      { book: "postal", link: "shared", label: "Same city" },
      { book: "money", link: "direct", label: "Sequel" },
      { book: "steam", link: "direct", label: "Book 3" },
    ],
  },
  {
    id: "standalone", name: "Discworld standalones", strand: "standalone",
    description: "One story each, with their own casts. Read them in any order, or as a rest between longer series.",
    steps: [
      { book: "pyramids" },
      { book: "pictures", link: "theme", label: "Cinema" },
      { book: "small", link: "theme", label: "Religion" },
      { book: "truth", link: "theme", label: "The press" },
      { book: "maurice", link: "theme", label: "Fairy tale" },
      { book: "regiment", link: "theme", label: "War" },
    ],
  },
  {
    id: "beyond", name: "Beyond Discworld", strand: "beyond",
    description: "Single novels set in other places, including London, a carpet and the apocalypse.",
    steps: [
      { book: "carpet" },
      { book: "darkside", link: "theme", label: "Sci-fi" },
      { book: "strata", link: "theme", label: "Sci-fi" },
      { book: "omens", link: "theme", label: "Apocalypse" },
      { book: "nation", link: "theme", label: "Survival" },
      { book: "dodger", link: "theme", label: "Victorian" },
    ],
  },
  {
    id: "bromeliad", name: "The Bromeliad trilogy", strand: "beyond",
    description: "Very small people with very large problems. For younger readers, and also known as the Nome trilogy.",
    steps: [
      { book: "truckers" },
      { book: "diggers", link: "direct", label: "Book 2" },
      { book: "wings", link: "direct", label: "Book 3" },
    ],
  },
  {
    id: "johnny", name: "The Johnny Maxwell trilogy", strand: "beyond",
    description: "An ordinary boy in an ordinary town, to whom aliens, ghosts and time travel keep happening. For younger readers.",
    steps: [
      { book: "mankind" },
      { book: "johnnydead", link: "direct", label: "Book 2" },
      { book: "johnnybomb", link: "direct", label: "Book 3" },
    ],
  },
  {
    id: "longearth", name: "The Long Earth", strand: "beyond",
    description: "Five science-fiction novels written with Stephen Baxter. More wonder than jokes, and one continuous story.",
    steps: [
      { book: "longearth" },
      { book: "longwar", link: "direct", label: "Book 2" },
      { book: "longmars", link: "direct", label: "Book 3" },
      { book: "longutopia", link: "direct", label: "Book 4" },
      { book: "longcosmos", link: "direct", label: "Book 5" },
    ],
  },
];

/* Book ids to mark as read on a first visit, and after a reset. Empty starts everyone from zero. */
const STARTING_READ = [];
