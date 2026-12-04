/* Demo data. Every value comes from the Figma frames (S00–S21) unless marked "added".
   This is fake data for a functional prototype — no real people or accounts. */
window.BCS = window.BCS || {};

BCS.data = {
  org: {
    name: "Best Community Service",
    tagline: "A local non-profit serving our neighbors.",
    address: "120 Main Street, Ames, IA 50010",
    phone: "(515) 555-0142",
    email: "hello@bestcommunity.org",
    hours: "Mon–Fri 8 AM – 8 PM · Sat 9 AM – 5 PM"
  },

  // S00 "Happening this week"
  thisWeek: [
    { day: "TUE", title: "Beginner Spanish", meta: "6:00 PM · Room B · Free", to: "#/classes" },
    { day: "THU", title: "Painting for All", meta: "5:30 PM · Art Studio · $10", to: "#/classes" },
    { day: "SAT", title: "Community Meeting", meta: "10:00 AM · Main Hall · Free", to: "#/event-spaces" }
  ],

  // S00 cards (short copy) and S01 cards (long copy + pills)
  services: [
    { id: "spaces", icon: "building", home: "Event spaces", homeDesc: "Halls for weddings, meetings, and funerals.",
      name: "Event space rental", desc: "Book our main hall or meeting rooms for weddings, community meetings, and funerals.",
      type: "In-house", fee: "Fee", tags: ["in-house"], to: "#/event-spaces" },
    { id: "equipment", icon: "box", home: "Equipment rental", homeDesc: "Tables, chairs, AV, and linens for events.",
      name: "Equipment rental", desc: "Rent tables, chairs, sound and projector kits, and linens for your event.",
      type: "In-house", fee: "Fee", tags: ["in-house"], to: "#/equipment" },
    { id: "catering", icon: "utensils", home: "Catering", homeDesc: "Menus for any size of gathering.",
      name: "Catering", desc: "Choose a menu package for any group size, with dietary options.",
      type: "In-house", fee: "Fee", tags: ["in-house"], to: "#/catering" },
    { id: "package", icon: "layers", home: "Event packages", homeDesc: "Space, equipment, and catering in one booking.",
      name: "Event package", desc: "Book space, equipment, and catering together in one checkout.",
      type: "In-house", fee: "Fee", tags: ["in-house"], to: "#/event-package" },
    { id: "classes", icon: "palette", home: "Classes", homeDesc: "Spanish, arts and crafts, and painting.",
      name: "Classes", desc: "Spanish, arts and crafts, and painting classes taught by volunteers.",
      type: "In-house", fee: "Free or small fee", tags: ["in-house", "free"], to: "#/classes" },
    { id: "care", icon: "heart", home: "Home care", homeDesc: "Support for elderly and handicapped neighbors.",
      name: "Home care", desc: "In-home support for elderly and handicapped neighbors.",
      type: "Outreach", fee: "Free or small fee", tags: ["outreach", "free"], to: "#/home-care" },
    { id: "rides", icon: "bus", home: "Shuttle & rides", homeDesc: "Rides to appointments, shopping, and events.",
      name: "Shuttle & ride service", desc: "Rides to appointments, groceries, and community events.",
      type: "Outreach", fee: "Small fee", tags: ["outreach"], to: "#/rides" },
    { id: "volunteer", icon: "users", home: "Volunteer", homeDesc: "Teach, drive, care, or help at events.",
      name: "Volunteer program", desc: "Teach a class, drive, provide care, or help at events.",
      type: "Get involved", fee: "Free", tags: ["involved", "free"], to: "#/volunteer" },
    { id: "donate", icon: "gift", name: "Donate", desc: "Give once or monthly. Every gift keeps services affordable.",
      type: "Get involved", fee: "Free", tags: ["involved", "free"], to: "#/donate", notOnHome: true }
  ],

  // S04
  spaces: [
    { id: "main-hall", name: "Main Hall", uses: "Weddings · Funerals · Large meetings", capacity: 250,
      price: 600, unit: "day", deposit: 150 },
    { id: "garden-pavilion", name: "Garden Pavilion", uses: "Receptions · Picnics · Memorials", capacity: 120,
      price: 300, unit: "day", deposit: 100 /* added */ },
    { id: "meeting-room-a", name: "Meeting Room A", uses: "Community meetings · Workshops", capacity: 40,
      price: 25, unit: "hour", deposit: 0 /* added */ }
  ],

  // S04 calendar — November 2026 (Nov 1 is a Sunday)
  calendar: {
    label: "November 2026", year: 2026, month: 10, firstDow: 0, days: 30,
    // Figma S04 marks Nov 21 "Booked", but S05/S08 book Nov 21. Shown as "Partly open" (held by the pending demo booking)
    // so the booking frames can be reproduced. Logged as a design conflict in docs/03-requirements-matrix.md.
    partly: [3, 10, 19, 21, 26],
    booked: [7, 14, 15, 28]
  },

  eventTypes: ["Wedding reception", "Funeral or memorial", "Community meeting", "Birthday or celebration", "Workshop", "Other"],
  times: ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",
          "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM", "11:00 PM"],

  // S06
  equipment: [
    { id: "table", name: "Round table (seats 8)", price: 8, unit: "round table", plural: "round tables", icon: "box" },
    { id: "chair", name: "Folding chair", price: 1.5, unit: "folding chair", plural: "folding chairs", icon: "box" },
    { id: "sound", name: "Sound system", price: 75, unit: "sound system", plural: "sound systems", icon: "box" },
    { id: "projector", name: "Projector & screen", price: 50, unit: "projector & screen", plural: "projectors & screens", icon: "box" },
    { id: "linen", name: "Table linens", price: 4, unit: "table linen", plural: "table linens", icon: "box" },
    { id: "stage", name: "Portable stage", price: 120, unit: "portable stage", plural: "portable stages", icon: "box" }
  ],
  rentalPeriods: [
    { label: "Nov 21 – Nov 22, 2026", days: 1 },
    { label: "Nov 20 – Nov 22, 2026", days: 2 },
    { label: "Nov 27 – Nov 28, 2026", days: 1 },
    { label: "Dec 4 – Dec 5, 2026", days: 1 }
  ],
  deliveryFee: 40,

  // S07
  menus: [
    { id: "coffee", name: "Coffee & Pastry", price: 8, desc: "Coffee, tea, juice, pastries, and fruit.", diet: ["Vegetarian"] },
    { id: "reception", name: "Light Reception", price: 12, desc: "Appetizers, cheese and fruit trays, drinks.", diet: ["Vegetarian", "Gluten-free option"] },
    { id: "buffet", name: "Classic Buffet", price: 22, desc: "Two entrées, three sides, salad, dessert.", diet: ["Vegan option", "Gluten-free option"] },
    { id: "dinner", name: "Family Dinner", price: 28, desc: "Plated three-course dinner with dessert.", diet: ["Halal option", "Vegan option"] }
  ],
  staffPer50Guests: 80, // $240 for 150 guests in Figma
  serveTimes: ["11:00 AM", "12:00 PM", "1:00 PM", "5:00 PM", "6:00 PM", "7:00 PM"],
  eventDates: ["Sat, Nov 21, 2026", "Sun, Nov 22, 2026", "Fri, Nov 27, 2026", "Sat, Nov 28, 2026", "Sat, Dec 5, 2026"],
  packageDiscount: 0.05,
  packageDepositShare: 0.25,

  // S09
  classes: [
    { id: "beginner-spanish", name: "Beginner Spanish", cat: "Spanish", fee: 0, day: "Tue · 6:00–7:30 PM", dates: "Nov 3 – Dec 15 · 7 sessions",
      sessions: 7, instructor: "Ana R.", seats: 4, room: "Room B", long: "Tuesdays, 6:00–7:30 PM · Nov 3 – Dec 15 · Room B" },
    { id: "conversational-spanish", name: "Conversational Spanish", cat: "Spanish", fee: 0, day: "Thu · 6:00–7:30 PM", dates: "Nov 5 – Dec 17 · 7 sessions",
      sessions: 7, instructor: "Luis M.", seats: 9, room: "Room B", long: "Thursdays, 6:00–7:30 PM · Nov 5 – Dec 17 · Room B" },
    { id: "painting-for-all", name: "Painting for All", cat: "Painting", fee: 10, day: "Thu · 5:30–7:00 PM", dates: "Nov 5 – Dec 10 · 6 sessions",
      sessions: 6, instructor: "June K.", seats: 3, room: "Art Studio", long: "Thursdays, 5:30–7:00 PM · Nov 5 – Dec 10 · Art Studio" },
    { id: "watercolor-basics", name: "Watercolor Basics", cat: "Painting", fee: 10, day: "Sat · 10:00–11:30 AM", dates: "Nov 7 – Dec 12 · 6 sessions",
      sessions: 6, instructor: "Dev P.", seats: 0, room: "Art Studio", long: "Saturdays, 10:00–11:30 AM · Nov 7 – Dec 12 · Art Studio" },
    { id: "family-crafts-hour", name: "Family Crafts Hour", cat: "Arts & crafts", fee: 0, day: "Sat · 1:00–2:00 PM", dates: "Every Saturday",
      sessions: 1, instructor: "Rosa T.", seats: 12, room: "Craft Room", long: "Saturdays, 1:00–2:00 PM · Every Saturday · Craft Room" },
    { id: "knitting-sewing", name: "Knitting & Sewing", cat: "Arts & crafts", fee: 5, day: "Wed · 2:00–3:30 PM", dates: "Nov 4 – Dec 9 · 6 sessions",
      sessions: 6, instructor: "Ellen B.", seats: 6, room: "Craft Room", long: "Wednesdays, 2:00–3:30 PM · Nov 4 – Dec 9 · Craft Room" }
  ],

  // S15
  roles: [
    { id: "instructor", name: "Class instructor", icon: "palette", desc: "Teach Spanish, arts and crafts, or painting.", time: "2–3 hrs / week", req: "Background check" },
    { id: "driver", name: "Driver", icon: "bus", desc: "Drive riders in our vans or your own car.", time: "4 hrs / week", req: "Valid license · background check" },
    { id: "care", name: "Home care visitor", icon: "heart", desc: "Visit elderly or handicapped neighbors.", time: "2 hrs / week", req: "Training · background check" },
    { id: "events", name: "Event helper", icon: "users", desc: "Set up, greet guests, and serve at events.", time: "As available", req: "Age 16+" }
  ],

  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

  // S13/S14
  fares: { oneWay: 3, roundTrip: 5, reducedPerLeg: 2 },

  // S17
  designations: ["Where it’s needed most", "Free classes", "Reduced-fare rides", "Home care", "Building and events"],
  amounts: [25, 50, 100, 250],

  // S20 demo account items (shown for the demo user only)
  demoUser: { first: "Maria", last: "Lopez", email: "maria@example.com", phone: "(515) 555-0100", roles: ["Client", "Volunteer applicant", "Donor"], demo: true },
  demoUpcoming: [
    { kind: "ride", title: "Round-trip ride to Mercy Clinic", detail: "Wed, Nov 11 · Pickup 9:15 AM · Driver: Sam W.", status: "Driver assigned", tone: "teal" },
    { kind: "class", title: "Painting for All", detail: "Thursdays 5:30 PM · Nov 5 – Dec 10 · Art Studio", status: "Registered", tone: "teal" },
    { kind: "booking", title: "Main Hall booking", detail: "Sat, Nov 21 · 4:00–11:00 PM · 150 guests", status: "Pending confirmation", tone: "orange" },
    { kind: "care", title: "Home care for Robert Lopez", detail: "Mon, Wed, Fri mornings · Assessment Nov 6", status: "Under review", tone: "grey" }
  ],
  demoPayments: [
    { date: "Oct 29", label: "Main Hall deposit", amount: 750 },
    { date: "Oct 22", label: "Painting for All", amount: 60 },
    { date: "Oct 15", label: "Donation (monthly)", amount: 25 }
  ]
};
