// ============================================================
//  WEBSITE SETTINGS: the file to edit for words, hero pictures,
//  services, exhibitions and the newsletter.
//  Works, prices and status come from the Google Sheet (see ../config.js).
// ============================================================
window.SITE = {

  // One short line under your name on the home page.
  tagline: "Paintings of San Francisco, built up in layers of texture.",

  // HOME CAROUSEL: full-screen photos, in order. Each one is either
  //   { ref: "AJ-2023-016" }                 a work's photo (links to it), or
  //   { src: "hero/studio-1.jpg", text: "In the studio" }   any photo you put in site/hero/
  // focus: the point the slow zoom moves toward, as "left% top%" ("50% 50%" is the centre).
  // Use big photos here (2400 px wide or more): they fill the whole screen.
  hero: [
    { ref: "AJ-2023-016", focus: "60% 40%" },
    { ref: "AJ-2025-016", focus: "35% 40%" },
    { ref: "AJ-2023-023", focus: "40% 40%" },
    { ref: "AJ-2025-015", focus: "50% 70%" },
    { ref: "AJ-2025-007", focus: "45% 45%" },
    { ref: "AJ-2023-012", focus: "35% 50%" }
  ],
  heroSeconds: 6,            // time per slide

  // WORK PAGE: the order of the series and the photo used as each square.
  // Series not listed here still show, after these, newest first.
  seriesOrder: ["Large Paintings", "Transit", "Landscapes", "Videogame Art", "Cali Classic", "Color Series", "Wood Cutouts",
                "Close Ups", "Vibrations", "Victorian Collage", "Wavy Victorians", "Victorian Kaleidoscope", "Victorian Beetles"],
  seriesCover: {
    "Large Paintings": "AJ-2023-016",
    "Transit": "AJ-2025-002",
    "Landscapes": "AJ-2025-017",
    "Videogame Art": "AJ-2025-006",
    "Cali Classic": "AJ-2025-003",
    "Wood Cutouts": "AJ-2025-016",
    "Close Ups": "AJ-2025-004",
    "Vibrations": "AJ-2025-021",
    "Victorian Collage": "AJ-2023-023",
    "Wavy Victorians": "AJ-2023-013",
    "Victorian Kaleidoscope": "AJ-2023-012",
    "Victorian Beetles": "AJ-2023-010"
  },

  // LOOK CLOSER: little things hidden in a painting for visitors to find.
  // x and y say where it is: 0 is the left/top edge, 1 the right/bottom edge.
  // The ones below are examples I placed; change, remove or add your own.
  details: {
    "AJ-2024-055": [
      { x: 0.38, y: 0.76, find: "a cat mid-leap" },
      { x: 0.60, y: 0.91, find: "the cat it's leaping at" }
    ],
    "AJ-2024-062": [
      { x: 0.18, y: 0.46, find: "a cat upstairs" },
      { x: 0.67, y: 0.91, find: "a cat downstairs" }
    ],
    "AJ-2025-024": [
      { x: 0.14, y: 0.64, find: "a 'no smoking' sign" },
      { x: 0.09, y: 0.40, find: "the signal lights" }
    ],
    "AJ-2025-008": [
      { x: 0.49, y: 0.68, find: "who this window belongs to" }
    ]
  },

  // COLLECT PAGE: the ways to work with you. Edit the words freely.
  // Each one gets a block on the Collect page and a link on the home page.
  ways: [
    {
      id: "originals",
      title: "Original paintings",
      text: "Every painting on this site is one of a kind. Browse what is available below, and ask about any piece: I reply personally with price, framing and shipping or delivery.",
      action: "See available work", href: "#available"
    },
    {
      id: "commissions",
      title: "Commissions",
      text: "A painting of your house, your street or a place that matters to you, in my style. You send photos (or I take them), I share a concept for your approval, then paint. Smaller pieces take about two weeks, larger ones a month or more. 50% to start, 50% before shipping.",
      prices: [["11 × 14 in", "$500"], ["16 × 20 in", "$800"], ["18 × 24 in", "$1,200"], ["30 × 30 in", "$3,000"], ["Larger", "Ask me"]],
      action: "Start a commission", subject: "Commission inquiry"
    },
    {
      id: "staging",
      title: "Staging & interiors",
      text: "For home stagers, interior designers, offices and restaurants: borrow or rent original work for a listing, an opening or a season, with the option to buy. I help choose pieces that fit the space and can deliver and hang them around San Francisco.",
      action: "Ask about staging", subject: "Staging / interiors inquiry"
    }
  ],

  // ABOUT PAGE: exhibitions, newest first. Add (Solo) at the end for solo shows.
  education: [
    ["2021–2023", "Certificate of Achievement in Digital Illustration, City College of San Francisco, CA"],
    ["2015–2018", "Visual Arts studies, National University of the Arts, Buenos Aires, Argentina"]
  ],
  exhibitions: {
    "2025": [
      "Ripple & Ruptures, Hotel Biron, San Francisco, CA (Solo)",
      "Transit, How We Move, Senator Scott Wiener's office, San Francisco, CA",
      "Artspan group show at Superfine, San Francisco, CA",
      "March Exhibition, City Art Gallery, San Francisco, CA",
      "The Heart Is Still Here, Harry Williams Gallery, San Francisco, CA",
      "April Exhibition, City Art Gallery, San Francisco, CA",
      "SF Cityscapes, The Smart Collective, San Francisco, CA",
      "Blue Note, KnK Contemporary",
      "Waves and Warps, Manny's, San Francisco, CA (Solo)",
      "Super Hyper Local, The Drawing Room, San Francisco, CA",
      "The City at Night, Mothbelly Gallery, San Francisco, CA",
      "Exploring Maps, Jettison Creative, San Francisco, CA",
      "California Dreaming, Pacific Art League, Palo Alto, CA",
      "Organic Architecture, Ingleside Gallery, San Francisco, CA",
      "October Exhibition, City Art Gallery, San Francisco, CA",
      "Textures of San Francisco, Decentered Arts, San Francisco, CA",
      "San Francisco Artist Union Group Show, The Gambit Lounge, San Francisco, CA",
      "Good Spirits, Ritual Cafe on Valencia, San Francisco, CA",
      "Seeking Structure, KnownSF with Minibar, San Francisco, CA",
      "December–January Exhibition, City Art Gallery, San Francisco, CA"
    ],
    "2024": [
      "TheFaight Group Exhibition, TheFaight Collective, San Francisco, CA",
      "July Exhibition, City Art Gallery, San Francisco, CA",
      "Waves and Warps, Hotel Biron, San Francisco, CA",
      "April Exhibition, City Art Gallery, San Francisco, CA"
    ],
    "2023": [
      "February Exhibition, City Art Gallery, San Francisco, CA",
      "Textures & Tremors, Hotel Biron, San Francisco, CA (Solo)",
      "Ditto, The Wave Collective, San Francisco, CA",
      "Life in Paradise Group Exhibition, Mission Bowling Club, San Francisco, CA",
      "Works of HeART, Maitri & 2358 MRKT, San Francisco, CA",
      "de Young Open 2023, de Young Museum, San Francisco, CA",
      "Chorus Group Exhibition, The Chorus, San Francisco, CA",
      "August Exhibition, City Art Gallery, San Francisco, CA",
      "July Exhibition, City Art Gallery, San Francisco, CA",
      "Bay Area Contemporary Art Show, The Dojo, San Francisco, CA",
      "Artspan's 2023 Juried Benefit Art Auction, 111 Minna Gallery, San Francisco, CA",
      "May Exhibition, City Art Gallery, San Francisco, CA",
      "More Is More, Hot House Gallery, San Francisco, CA",
      "SKY, The Drawing Room, San Francisco, CA",
      "Pancakes & Booze, Public Works, San Francisco, CA"
    ],
    "2022": [
      "SELL OUT Art Show, Syzygy Co-op SF, San Francisco, CA",
      "Vicky's Metamorphosis, Hotel Biron, San Francisco, CA (Solo)",
      "Pancakes & Booze, Public Works, San Francisco, CA"
    ],
    "2021": [
      "Sunset Pride Summer Art Show, Hunt & Gather, San Francisco, CA",
      "Chocolate & Art Show, SOMArts, San Francisco, CA",
      "MUSA Exhibitions, The Sycamore, San Francisco, CA"
    ]
  },

  // NEWSLETTER (Mailchimp).
  // In Mailchimp: Audience → Signup forms → Embedded forms → copy the address in
  //   <form action="https://....list-manage.com/subscribe/post?u=...&id=..."
  // and paste it below. While it is empty, no signup form or pop-up shows.
  newsletter: {
    mailchimpAction: "",
    title: "Studio notes",
    text: "New paintings, shows and open studios, a few times a year. First look before anything goes public.",
    popup: false,            // true = also show a pop-up once per visitor
    popupAfterSeconds: 25
  }
};
