import type { Faq } from "@/lib/site";

export type Town = {
  slug: string;
  name: string;
  /** Shorter name for links and headings, if different. */
  short?: string;
  district: string;
  /** One-sentence hook used in the meta description. */
  hook: string;
  lead: string;
  /** Ethan's own connection to the town. Only for places with a real one. */
  personal?: { label: string; copy: string };
  localHeading: string;
  local: string[];
  industries: string[];
  faqs: Faq[];
  nearby: string[];
};

export const towns: Town[] = [
  {
    slug: "hitchin",
    name: "Hitchin",
    district: "North Hertfordshire",
    hook: "Websites for Hitchin businesses, built and looked after by Ethan Scott, who grew up in the town.",
    lead: "Ethan grew up in Hitchin, so he knows how much of the town runs on word of mouth. We build the website people find when they go to look you up, and we're still here to keep it right afterwards.",
    personal: {
      label: "Where Ethan grew up",
      copy: "Ethan grew up in Hitchin. He knows the Market Place on a Saturday and the independents down Bucklersbury and Sun Street, and he knows that most new customers here turn up because a friend mentioned you. A website won't replace that, but it does make sure they like what they find when they look you up.",
    },
    localHeading: "A town where people ask around first",
    local: [
      "Hitchin has more independent businesses than most towns its size, from the cafés and boutiques around the Market Place to the trades who cover Ickleford, Pirton and the villages beyond. Most of them win work from people nearby, and the recommendation usually comes first. The second step, almost every time, is a search on a phone.",
      "We build sites that come up for searches like “barber in Hitchin” or “electrician near Hitchin”, open quickly on a phone and put the call button where a thumb can reach it. The station puts London and Cambridge within an easy commute, so a fair share of the people searching have only just moved here and don't know who to ask yet.",
    ],
    industries: ["hair-and-beauty-salons", "barbers", "cafes-and-restaurants", "tradespeople", "shops-and-retail", "personal-trainers-and-gyms"],
    faqs: [
      {
        q: "Can we meet in person in Hitchin?",
        a: "Happily. Ethan grew up in Hitchin and lives a short drive away in Stevenage, so a coffee in town is easy to arrange. Plenty of people find a phone call or a WhatsApp quicker, and that works just as well.",
      },
      {
        q: "Will my website show up when people search in Hitchin?",
        a: "We set every site up the way Google likes, with your town and services written into the right places, pages that load quickly on a phone and a Google Business Profile linked to it. Nobody can honestly promise you the top spot, and you should be wary of anyone who does, but these are the things that move you up the list.",
      },
    ],
    nearby: ["letchworth", "stevenage", "baldock", "welwyn-garden-city"],
  },
  {
    slug: "stevenage",
    name: "Stevenage",
    district: "Stevenage",
    hook: "Web design from a Stevenage studio, where Ethan Scott builds every website himself and looks after it once it's live.",
    lead: "We're based in Stevenage, so the person who builds your website lives in the same town as your customers. When your prices or opening hours change, a text to Ethan is all it takes.",
    personal: {
      label: "Where Ethan lives",
      copy: "Stevenage is home. Ethan lives here, so meeting at a café in the Old Town or popping round to take a few photos of your shop is an easy afternoon. It also means that when you ring about your website, you're talking to someone who knows exactly where you are.",
    },
    localHeading: "A New Town that's still being built",
    local: [
      "Stevenage was Britain's first post-war New Town, and it hasn't stopped changing since. The town centre is being rebuilt and new homes keep going up around the edges, and every family that moves in needs a hairdresser and a plumber sooner or later. Nearly all of them start by searching.",
      "We build for the independents on the Old Town High Street as much as for the trades and cleaners working the neighbourhoods from Shephall to Chells. The aim is the same for all of them. When someone new searches for what you do, your site should be the one that tells them plainly what you offer, what it costs and how to get hold of you.",
    ],
    industries: ["tradespeople", "hair-and-beauty-salons", "barbers", "cafes-and-restaurants", "cleaners", "personal-trainers-and-gyms"],
    faqs: [
      {
        q: "Are you actually based in Stevenage?",
        a: "Yes. EJSCOTT Group is based in Stevenage, so meeting face to face is easy to arrange.",
      },
      {
        q: "How quickly can you make changes?",
        a: "Send a text or a WhatsApp with what you need, whether that's new prices, a fresh photo or different opening hours, and you'll get a message back as soon as it's live.",
      },
    ],
    nearby: ["hitchin", "letchworth", "welwyn-garden-city", "hertford"],
  },
  {
    slug: "letchworth",
    name: "Letchworth Garden City",
    short: "Letchworth",
    district: "North Hertfordshire",
    hook: "Web design in Letchworth Garden City from the studio that built the website for local events DJ Steve Dee.",
    lead: "We built the website for DJ Steve Dee, an events DJ based in Letchworth, and we're just down the A1(M) in Stevenage. If you want a site that does one job well and brings in enquiries, his is a good place to start looking.",
    personal: {
      label: "Local work",
      copy: "DJ Steve Dee has been playing weddings, proms and parties for over 25 years. His site opens on a packed dance floor and ends with a quote form that asks for the date, venue and guest numbers, so Steve can reply with a price instead of a string of questions.",
    },
    localHeading: "Built for the first garden city",
    local: [
      "Letchworth was the world's first garden city, and it still feels planned in the best way, with Norton Common and Howard Park a few minutes from a town centre you can walk round in an afternoon. The shops on Leys Avenue and Eastcheap lean on loyal regulars, and so do the salons, cafés and trades serving the town and the villages around it.",
      "Regulars already know where you are. Your website is mostly for the people who don't, like the family who've just moved into one of the old Arts and Crafts houses and want to know who's good. It should show up when they search, tell them what you do within a few seconds and make it easy to ring or book.",
    ],
    industries: ["djs-and-entertainers", "hair-and-beauty-salons", "cafes-and-restaurants", "tradespeople", "shops-and-retail", "dog-groomers-and-pet-services"],
    faqs: [
      {
        q: "Have you worked with businesses in Letchworth before?",
        a: "Yes. We built the website for DJ Steve Dee, an events DJ based in Letchworth, and we look after it for him now it's live. You can see the project further up this page.",
      },
      {
        q: "Can you help if I already have a website?",
        a: "Yes. If your current site is slow, looks dated or needs a call to a developer who no longer replies, we can redesign it, or simply take over the hosting and keep it up to date.",
      },
    ],
    nearby: ["hitchin", "baldock", "stevenage", "royston"],
  },
  {
    slug: "baldock",
    name: "Baldock",
    district: "North Hertfordshire",
    hook: "Web design in Baldock for the independents on the High Street and the trades that cover North Herts from just off the A1(M).",
    lead: "Baldock is the kind of town where a recommendation does most of the selling. We build the website people check straight afterwards, so it backs up what they've just been told.",
    localHeading: "A small town with a broad High Street",
    local: [
      "Baldock's broad, historic High Street is lined with independent pubs, cafés, shops and salons. The town sits right by the A1(M) and the A505, which is why so many plumbers, electricians and builders use it as a base for jobs all over North Herts and into Bedfordshire.",
      "In a town this size, most of your customers will have heard of you before they find you online. That makes your website less of a first impression and more of a check. They want to see that you're real, that your work looks good and that you'll answer the phone, and a sole trader can show all of that on a simple five-page site.",
    ],
    industries: ["tradespeople", "cafes-and-restaurants", "hair-and-beauty-salons", "shops-and-retail", "dog-groomers-and-pet-services", "cleaners"],
    faqs: [
      {
        q: "Do you work with businesses in the villages around Baldock?",
        a: "Yes, whether you're on the High Street or out in Ashwell, Weston or Sandon. We're a short drive away in Stevenage, though most of the work happens by phone and WhatsApp anyway.",
      },
      {
        q: "I'm a sole trader. Is a website worth it?",
        a: "For most sole traders, yes. A simple site showing the jobs you do, the area you cover and how to reach you means people already trust you when they ring, and that makes the first call easier for both of you. The Starter website plan is built for exactly that.",
      },
    ],
    nearby: ["letchworth", "hitchin", "royston", "stevenage"],
  },
  {
    slug: "royston",
    name: "Royston",
    district: "North Hertfordshire",
    hook: "Web design in Royston for businesses whose customers come from both sides of the Herts and Cambridgeshire border.",
    lead: "Half your customers might live in Hertfordshire and half in Cambridgeshire. We build Royston websites that say clearly where you work, so you turn up in searches on both sides of the border.",
    localHeading: "One town, two counties of customers",
    local: [
      "Royston sits on the very top edge of Hertfordshire, with Cambridge up the A10 and villages like Melbourn, Bassingbourn and Therfield all a short drive away. A business here might serve Herts villagers, Cambridgeshire commuters and walkers coming down off Therfield Heath, all in the same week.",
      "That spread is good news, as long as your website says plainly where you'll go. We name the towns and villages you cover, set up your Google Business Profile with the right service areas and keep the site quick on a phone, whether you run a café in the town centre or a roofing firm working halfway to Saffron Walden.",
    ],
    industries: ["tradespeople", "cafes-and-restaurants", "hair-and-beauty-salons", "shops-and-retail", "tutors", "cleaners"],
    faqs: [
      {
        q: "Can my website reach Cambridgeshire customers too?",
        a: "Yes. We write your pages so it's obvious you cover both sides of the border, and set up your Google Business Profile with service areas that reach into Cambridgeshire. Someone searching from Melbourn should find you as easily as someone in Barkway.",
      },
      {
        q: "Do I need to meet you in person?",
        a: "Only if you'd like to. We're based in Stevenage and happy to drive over, but most people find a phone call and a few WhatsApp messages easier.",
      },
    ],
    nearby: ["baldock", "letchworth", "hitchin"],
  },
  {
    slug: "welwyn-garden-city",
    name: "Welwyn Garden City",
    district: "Welwyn Hatfield",
    hook: "Web design in Welwyn Garden City for businesses whose customers search and book on their phone, often on the train home.",
    lead: "A lot of Welwyn Garden City's customers are commuters who search and book on the train home from King's Cross. We build websites that let them do it in a few taps, from just up the A1(M) in Stevenage.",
    localHeading: "Built for the second garden city",
    local: [
      "Welwyn Garden City came second, after Letchworth, and it still has the tree-lined avenues and the long green Parkway to show for it. Around the Howard Centre and the streets off Parkway there's a busy mix of independent cafés, salons and shops, plus plenty of trades and wellbeing practitioners working across the town and out towards Welwyn village.",
      "Many of the people walking past are on their way to or from the station, and they make their choices on a phone. If your site makes them pinch and zoom, or hides the booking button three pages deep, they'll book with someone else before the train pulls in. We make sure the next step is always one tap away.",
    ],
    industries: ["hair-and-beauty-salons", "personal-trainers-and-gyms", "therapists-and-wellbeing", "cafes-and-restaurants", "tradespeople", "tutors"],
    faqs: [
      {
        q: "Can customers book appointments through my website?",
        a: "Yes. On the Website + bookings plan, customers pick a time and book themselves in, day or night, and get a confirmation straight away. It suits salons, therapists and personal trainers best, or anyone whose phone tends to ring while they're with a client.",
      },
      {
        q: "How far do you travel?",
        a: "We're in Stevenage, so Welwyn Garden City is a short trip down the A1(M) and easy to get to for a meeting. Most people find calls and WhatsApp quicker, but you're very welcome to meet face to face.",
      },
    ],
    nearby: ["hatfield", "stevenage", "hertford", "harpenden"],
  },
  {
    slug: "hatfield",
    name: "Hatfield",
    district: "Welwyn Hatfield",
    hook: "Web design in Hatfield for businesses serving students, families and the business park, plus apps for founders with an idea.",
    lead: "In Hatfield, one business can sell to students from the university and families from Old Hatfield in the same afternoon. We build websites that speak to the people you actually serve, and apps for founders who want to build something of their own.",
    localHeading: "From Old Hatfield to the campus",
    local: [
      "Hatfield is really two towns in one. On one side there's Hatfield House and the old streets around it, and on the other there's the University of Hertfordshire, the Galleria and a business park built on the old de Havilland airfield. That gives local businesses an unusually wide spread of customers, from students on a budget to families and office workers on their lunch break.",
      "A café near the campus needs a different website from a tutor looking for GCSE students, and both need something different from a plumber covering the whole of Welwyn Hatfield. We start by asking who your customers are and how they choose, then build the site around the answer.",
    ],
    industries: ["tutors", "cafes-and-restaurants", "hair-and-beauty-salons", "personal-trainers-and-gyms", "tradespeople", "startups-and-app-ideas"],
    faqs: [
      {
        q: "Do you build apps for start-ups and student founders?",
        a: "Yes. Bring the idea for an app or online service, however rough, and we'll help you work out what the first version needs to do. Custom built projects start from £2,500, and you'll have a fixed price before any work starts.",
      },
      {
        q: "Can my site help me reach students?",
        a: "Yes. Students find almost everything on their phone, so fast mobile pages matter most, followed closely by prices they can see without asking and a way to book that doesn't involve phoning anyone.",
      },
    ],
    nearby: ["welwyn-garden-city", "st-albans", "potters-bar", "hertford"],
  },
  {
    slug: "hertford",
    name: "Hertford",
    district: "East Hertfordshire",
    hook: "Web design in Hertford for the independents around Fore Street and the professional firms of the county town.",
    lead: "Hertford has a strong habit of shopping local, but people still look you up before they walk in. We build websites that hold their own next to the big names and make it obvious how to get in touch.",
    localHeading: "Websites for the county town",
    local: [
      "Hertford fits a lot into a small centre. Independent shops, restaurants and pubs fill Fore Street, Maidenhead Street and the lanes around the castle, and four rivers meet in the middle of town. As the county town, it's also home to plenty of accountants, solicitors and other professional firms.",
      "Shoppers here like to choose local, and they still check online first. A clear site with real photos and honest prices lets a small shop on Fore Street stand up next to a chain, and helps a professional firm look as solid online as it does across the desk.",
    ],
    industries: ["shops-and-retail", "cafes-and-restaurants", "hair-and-beauty-salons", "therapists-and-wellbeing", "photographers", "tradespeople"],
    faqs: [
      {
        q: "Can you build an online shop for my Hertford store?",
        a: "Yes. We can add click and collect or a full online shop, so customers can buy from you at ten at night or on days they can't get into town. Online shops are a Custom built project from £2,500, with the price fixed before we start.",
      },
      {
        q: "Will you keep my website up to date?",
        a: "Yes, for as long as you're with us. Hosting, security and small changes are part of the plan, so when something needs updating you send a message and we sort it. It's the part people usually find missing after their last web designer moved on.",
      },
    ],
    nearby: ["ware", "welwyn-garden-city", "hoddesdon", "stevenage"],
  },
  {
    slug: "ware",
    name: "Ware",
    district: "East Hertfordshire",
    hook: "Web design in Ware that turns word-of-mouth recommendations into calls and bookings.",
    lead: "In Ware, customers tend to know the owner by name and hear about you from a friend. Your website should back that recommendation up, and when you ring us about it, Ethan is the one who answers.",
    localHeading: "A riverside town that runs on recommendations",
    local: [
      "Ware has real character, from the old gazebos along the River Lea to the independent shops and pubs on the High Street and a long history as one of England's great malting towns. It's a place where customers know owners by name, and a good word from a neighbour still counts for more than any advert.",
      "What happens next is where businesses quietly lose people. Someone hears your name, searches for you and finds an old Facebook page or nothing at all, and a fair few of them go elsewhere without ever telling you. A clear website with your services, prices and phone number turns that recommendation into an actual booking.",
    ],
    industries: ["cafes-and-restaurants", "hair-and-beauty-salons", "tradespeople", "shops-and-retail", "dog-groomers-and-pet-services", "cleaners"],
    faqs: [
      {
        q: "I get most of my work through word of mouth. Do I still need a website?",
        a: "Usually, yes. Most people look you up after a recommendation, even when they trust the friend who gave it. If they can't find you, or find something out of date, some of them will ring the next name on the list.",
      },
      {
        q: "Can you help me get more Google reviews?",
        a: "We'll set up your Google Business Profile properly and give you a short review link you can text to happy customers after a job. Asking at the right moment does most of the work. We never write or buy reviews for anyone.",
      },
    ],
    nearby: ["hertford", "hoddesdon", "bishops-stortford", "cheshunt"],
  },
  {
    slug: "st-albans",
    name: "St Albans",
    district: "St Albans",
    hook: "Web design in St Albans for independent businesses competing for attention in a city full of good ones.",
    lead: "St Albans is full of good independents, so customers can afford to be choosy. We build websites that look as good as what you sell, and we're still around afterwards to keep them that way.",
    localHeading: "Standing out in a city of independents",
    local: [
      "St Albans has a cathedral, a Roman past at Verulamium and a market that has filled St Peter's Street every Wednesday and Saturday for centuries. It also has one of the strongest independent scenes in the county, with cafés, restaurants, boutiques, salons and studios all chasing the same well-informed customers.",
      "Those customers compare. They'll have your site open next to two others on the train back from London, and they'll book with whichever one looks the part and makes it easy. We build sites that load quickly, show your work properly and put booking and contact details exactly where people expect them.",
    ],
    industries: ["cafes-and-restaurants", "hair-and-beauty-salons", "therapists-and-wellbeing", "personal-trainers-and-gyms", "photographers", "shops-and-retail"],
    faqs: [
      {
        q: "There are lots of web designers in St Albans. Why you?",
        a: "You deal with Ethan directly, from the first chat to every change years later, rather than being passed to whoever's free. Our prices are published rather than hidden behind a sales call, and you see a free homepage design before you pay anything.",
      },
      {
        q: "Can you redesign my existing website?",
        a: "Yes. If your current site looks dated or isn't bringing in enquiries, we'll redesign it and move everything across for you, web address included.",
      },
    ],
    nearby: ["harpenden", "hatfield", "hemel-hempstead", "watford"],
  },
  {
    slug: "harpenden",
    name: "Harpenden",
    district: "St Albans",
    hook: "Web design in Harpenden for salons, studios and independents that want a polished website at a published price.",
    lead: "Harpenden's customers expect things done properly, and they'll judge you by your website before they ever see the shop. We design sites that feel as considered as what you offer, at prices you can see before you ring.",
    localHeading: "A town that notices the details",
    local: [
      "Harpenden's High Street and Station Road are full of independent cafés, boutiques, salons and wellbeing studios, and the common gives the town the village feel that draws people here. Many of those people commute into London on Thameslink, and they do most of their choosing on a phone.",
      "A premium feel online has very little to do with gimmicks. It comes from good photos, plenty of space, confident wording and a booking button that works first time. That's where we put the effort, so your site can match the standard of what you do without needing an agency budget.",
    ],
    industries: ["hair-and-beauty-salons", "therapists-and-wellbeing", "personal-trainers-and-gyms", "cafes-and-restaurants", "tutors", "photographers"],
    faqs: [
      {
        q: "Can you make my site feel high-end?",
        a: "Yes. A high-end feel comes from a clear layout, good photography and confident wording rather than animations and effects. We design your homepage first, so you see the look before you commit to anything.",
      },
      {
        q: "Can clients book and pay online?",
        a: "Clients can book any time on the Website + bookings plan. If you'd also like to take a deposit or full payment when they book, we can look at adding that and tell you exactly what it costs before we do.",
      },
    ],
    nearby: ["st-albans", "hatfield", "welwyn-garden-city", "hemel-hempstead"],
  },
  {
    slug: "hemel-hempstead",
    name: "Hemel Hempstead",
    district: "Dacorum",
    hook: "Websites and custom software for Hemel Hempstead businesses, from Old Town independents to the firms on Maylands.",
    lead: "Hemel has room for every kind of business, from the Old Town High Street to the firms on Maylands. We build websites that get you found, and custom software for businesses that have outgrown their spreadsheets.",
    localHeading: "From the Old Town to Maylands",
    local: [
      "Hemel Hempstead is one of Hertfordshire's biggest towns. There's the old High Street at one end, the Marlowes and the Water Gardens in the middle, and Maylands, one of the largest business areas in the South East, out by the M1. That's a lot of businesses competing for the same searches.",
      "A salon in the town centre needs online booking, while a plumber covering Dacorum needs to show up when someone in Adeyfield or Leverstock Green searches with a leaking tap. A company on Maylands might need a customer portal, or a tool that replaces the spreadsheet everyone's afraid to touch. We build each of those, with a fixed price agreed before we start.",
    ],
    industries: ["tradespeople", "hair-and-beauty-salons", "barbers", "cleaners", "personal-trainers-and-gyms", "startups-and-app-ideas"],
    faqs: [
      {
        q: "Can you build software for my business, not just a website?",
        a: "Yes. We build custom tools, customer portals and apps for businesses that have outgrown spreadsheets and paperwork. Custom built projects start from £2,500, and you get a plain-English plan and a fixed price before any work starts.",
      },
      {
        q: "Do you cover the whole of Dacorum?",
        a: "Yes, from Hemel to Berkhamsted, Tring and the villages in between. Most of the work happens by phone and WhatsApp, and we're happy to come and meet you whenever that helps.",
      },
    ],
    nearby: ["berkhamsted", "st-albans", "watford", "tring"],
  },
  {
    slug: "berkhamsted",
    name: "Berkhamsted",
    district: "Dacorum",
    hook: "Web design in Berkhamsted for independents with as much character as the High Street they trade on.",
    lead: "Berkhamsted's customers like businesses with personality, and they can spot a template from the other end of the High Street. We build websites that tell your story properly and make it easy to visit, book or order.",
    localHeading: "A high street with personality",
    local: [
      "Berkhamsted has one of the nicest high streets in the county, with independent shops and restaurants, the art deco Rex cinema, the ruins of the castle and the Grand Union Canal running right through town. Local customers are loyal, and they make a point of supporting businesses that feel like they belong here.",
      "Your website should feel like that too. We use real photos of you and your place, write the words in your own voice and make the practical bits easy to find, from opening hours for locals to directions for visitors heading out to Ashridge for the day.",
    ],
    industries: ["cafes-and-restaurants", "shops-and-retail", "hair-and-beauty-salons", "photographers", "therapists-and-wellbeing", "dog-groomers-and-pet-services"],
    faqs: [
      {
        q: "Can you help my shop sell online?",
        a: "Yes. We can add an online shop so customers can buy from you whenever they like, with payments going straight to your bank. It's a Custom built project from £2,500, and you'll have a fixed price before anything starts.",
      },
      {
        q: "Do you use stock photos?",
        a: "We'd much rather not. Real photos of you, your shop and your work build far more trust than a stranger smiling at a laptop. If you haven't got any yet, we'll suggest simple ways to get some, and most phones are good enough.",
      },
    ],
    nearby: ["tring", "hemel-hempstead", "watford"],
  },
  {
    slug: "tring",
    name: "Tring",
    district: "Dacorum",
    hook: "Web design in Tring for shops, pubs and cafés that serve loyal locals and visitors to the Chilterns alike.",
    lead: "Tring's businesses serve two crowds at once, the locals who want your opening hours and the day-trippers who've never heard of you. We build websites that look after both, and keep them current when things change.",
    localHeading: "A small market town with a big pull",
    local: [
      "Tring is small, but it draws people in. Walkers come for the Ridgeway and Tring Park, families come to see the Natural History Museum's famous collection of animals, and birdwatchers head for the reservoirs. Most of them search for somewhere to eat or shop before they arrive.",
      "Locals need something different. They want to know whether you're open on a bank holiday Monday and what's new this week, and they'll be put off by a site still showing last summer's menu. We build one site that serves both, and because changes are included, it stays current without you having to think about it.",
    ],
    industries: ["cafes-and-restaurants", "shops-and-retail", "dog-groomers-and-pet-services", "tradespeople", "photographers", "therapists-and-wellbeing"],
    faqs: [
      {
        q: "Can I update opening hours and menus myself?",
        a: "You can, or text us the changes and we'll do them for you. Small updates like this are included in your plan, so the website never has to fall behind the board outside.",
      },
      {
        q: "Will my business show up on Google Maps?",
        a: "We'll set up or tidy your Google Business Profile and link it to your website, which is a big part of appearing on Maps. In a town with this many visitors, the map is often where people find you first.",
      },
    ],
    nearby: ["berkhamsted", "hemel-hempstead"],
  },
  {
    slug: "watford",
    name: "Watford",
    district: "Watford",
    hook: "Web design in Watford for businesses that need to be noticed in one of Hertfordshire's busiest towns.",
    lead: "Watford is busy, close to London and full of businesses chasing the same customers. We build websites that make a good impression in the few seconds people give them, and Ethan stays your contact from start to finish.",
    localHeading: "Getting noticed in a busy town",
    local: [
      "Watford has a big shopping centre, a lively food and drink scene along the Parade, Cassiobury Park and a football club that fills Vicarage Road. With the M1, the M25 and fast trains into Euston, it's one of the best-connected towns in the county, which also means plenty of competition for every search.",
      "People here give a website a few seconds before they hit the back button. In that time they want to see what you do, whether you're near them and how to get in touch. We build sites that answer those questions straight away and show up when someone searches for your trade with “Watford” on the end.",
    ],
    industries: ["barbers", "hair-and-beauty-salons", "cafes-and-restaurants", "tradespeople", "personal-trainers-and-gyms", "cleaners"],
    faqs: [
      {
        q: "Isn't a London agency better for a Watford business?",
        a: "Not necessarily. With us you get a polished website at a price that's published on this site, and you deal with Ethan every time you need a change, rather than whoever happens to be free that week.",
      },
      {
        q: "Can you help me compete with bigger businesses online?",
        a: "Yes. In local searches, a small business with a fast, clear website and a properly set up Google Business Profile can sit right alongside the big names. Being relevant and nearby matters more to Google than being big.",
      },
    ],
    nearby: ["bushey", "rickmansworth", "hemel-hempstead", "st-albans"],
  },
  {
    slug: "rickmansworth",
    name: "Rickmansworth",
    district: "Three Rivers",
    hook: "Web design in Rickmansworth for businesses across Three Rivers, from Croxley Green to Chorleywood.",
    lead: "Customers in Rickmansworth expect a business to look professional online before they'll pick up the phone. We build websites for Three Rivers businesses that look the part and put your prices and contact details exactly where people look for them.",
    localHeading: "Websites for Three Rivers",
    local: [
      "Rickmansworth sits where the Chess, the Gade and the Colne meet, with the Aquadrome, the Grand Union Canal and a high street of independent shops, cafés and salons all within a short walk. The Metropolitan line puts central London within easy reach, and a lot of local customers live their week around that timetable.",
      "They're used to booking things on their phone in a few taps, and they're quick to judge a business whose site looks ten years old. We build clean, modern sites that work properly on a small screen for businesses in Rickmansworth, Croxley Green, Chorleywood and Moor Park.",
    ],
    industries: ["hair-and-beauty-salons", "therapists-and-wellbeing", "tutors", "tradespeople", "cafes-and-restaurants", "cleaners"],
    faqs: [
      {
        q: "Can you write the words for my website?",
        a: "Yes, and most people would rather we did. We have a chat about your business, then write clear, plain-English wording that sounds like you. You can change anything you like before it goes live.",
      },
      {
        q: "Do you cover Chorleywood and Croxley Green too?",
        a: "Yes, and the rest of Three Rivers and beyond. Most of the work happens over the phone and WhatsApp, so it makes very little difference where you're based.",
      },
    ],
    nearby: ["watford", "bushey"],
  },
  {
    slug: "bushey",
    name: "Bushey",
    district: "Hertsmere",
    hook: "Web design in Bushey for businesses that run on regulars and recommendations, with prices published up front.",
    lead: "Bushey still has a village feel, and its businesses live on regulars and recommendations. We build websites that show anyone who's heard your name what you do, what it costs and how to reach you.",
    localHeading: "Websites with a village feel",
    local: [
      "Bushey has held on to its village character, with independent shops and cafés around the High Street and up at Bushey Heath, even with Watford next door and London a short train ride away. It has an artistic streak too, going back to the art school Hubert von Herkomer opened here in the 1880s.",
      "Businesses here rely on regulars and on being recommended by the neighbours. A good website helps those recommendations land. Anyone looking you up should be able to see what you do and roughly what it costs in under a minute, and then find your number without hunting for it.",
    ],
    industries: ["hair-and-beauty-salons", "tutors", "tradespeople", "therapists-and-wellbeing", "cleaners", "cafes-and-restaurants"],
    faqs: [
      {
        q: "How much does a simple website cost?",
        a: "The Starter website is £99 to get started and then £39 a month, which covers hosting and changes. If you'd rather pay once, it's £595 and then £15 a month. Either way, you'll see a free homepage design before you pay anything.",
      },
      {
        q: "Can you set up a business email address too?",
        a: "Yes. We can set up an address that matches your website, like hello@yourbusiness.co.uk, which looks far more established on an invoice than a Gmail address.",
      },
    ],
    nearby: ["watford", "borehamwood", "rickmansworth"],
  },
  {
    slug: "borehamwood",
    name: "Borehamwood",
    district: "Hertsmere",
    hook: "Web design in Borehamwood and Elstree, from portfolios for studio freelancers to websites for Shenley Road businesses.",
    lead: "Borehamwood is full of freelancers working at the studios and local businesses looking after everyone else. We build portfolio sites that win work and business sites that bring in customers, and we keep both up to date.",
    localHeading: "Websites for Britain's Hollywood",
    local: [
      "Borehamwood is home to Elstree Studios and the BBC's Elstree Centre, where EastEnders is filmed, and Sky has opened studios here more recently. That has made the town a base for camera operators, make-up artists, set builders and all kinds of freelance creatives. Alongside them, Shenley Road and the streets around it are full of salons, cafés and trades.",
      "A freelancer needs a portfolio that a producer can scan between meetings and come away wanting to hire. A local business needs to show up when someone in Borehamwood searches for what it does. The two have more in common than you'd think, because both depend on good photos and an easy way to get in touch.",
    ],
    industries: ["photographers", "hair-and-beauty-salons", "personal-trainers-and-gyms", "tradespeople", "djs-and-entertainers", "cafes-and-restaurants"],
    faqs: [
      {
        q: "Can you build a portfolio website?",
        a: "Yes. For photographers, makers, performers and freelancers, we build sites that put your work first and make you easy to hire, with your showreel or gallery loading quickly on any phone.",
      },
      {
        q: "Can I add new work to my portfolio myself?",
        a: "Yes, or send it over and we'll add it for you. Updates like this are included in your plan, so your latest job can be online the same week it wraps.",
      },
    ],
    nearby: ["potters-bar", "bushey", "watford"],
  },
  {
    slug: "potters-bar",
    name: "Potters Bar",
    district: "Hertsmere",
    hook: "Web design in Potters Bar for businesses whose customers are short on time and book from their phone.",
    lead: "Plenty of Potters Bar customers are commuters and busy families who choose a business in the gap between two other things. We build websites that let them find you, check you're right and book in a few taps.",
    localHeading: "Websites for a well-connected town",
    local: [
      "Potters Bar sits right by the M25, with trains into King's Cross in well under half an hour, so a lot of its residents spend the week rushing between work, school runs and everything else. Darkes Lane and the High Street have the salons, cafés and shops, and plenty of trades and cleaners work the roads in between.",
      "Customers like that don't read websites, they scan them. They want your services, your prices and a way to book or call without scrolling, ideally before the kettle's boiled. We build sites around that, add online booking if you need it, and then look after the technical side so you never have to.",
    ],
    industries: ["hair-and-beauty-salons", "tradespeople", "tutors", "cleaners", "personal-trainers-and-gyms", "dog-groomers-and-pet-services"],
    faqs: [
      {
        q: "Can customers book with me online?",
        a: "Yes. On the Website + bookings plan, customers can book any time and get a confirmation straight away, which suits people who only get round to it at ten at night.",
      },
      {
        q: "Is there a contract?",
        a: "Monthly plans have a 12-month minimum, and after that you can cancel any time. If you'd rather not commit to that, you can pay once for the website instead and keep a small monthly fee for hosting and changes.",
      },
    ],
    nearby: ["hatfield", "borehamwood", "cheshunt"],
  },
  {
    slug: "cheshunt",
    name: "Cheshunt",
    district: "Broxbourne",
    hook: "Web design in Cheshunt for trades, family businesses and shops that want more calls, quotes and bookings.",
    lead: "Tesco ran its head office from Cheshunt for more than forty years, so this town knows a thing or two about small shops growing up. We build websites that help Cheshunt businesses bring in the calls, quotes and bookings that make that happen.",
    localHeading: "Websites for the Lee Valley",
    local: [
      "Cheshunt sits on the edge of the Lee Valley Park, with quick trains into Liverpool Street and a strong mix of family businesses, trades and shops around the Old Pond and Turners Hill. A lot of the work here is done by sole traders and small firms covering Broxbourne, Enfield and the villages up the A10.",
      "For a trade, the website has one job, which is to make the phone ring. That means showing finished jobs, naming the areas you cover and putting a call button at the top of every page, so a homeowner with a problem rings you before they've compared five others.",
    ],
    industries: ["tradespeople", "cleaners", "hair-and-beauty-salons", "barbers", "dog-groomers-and-pet-services", "shops-and-retail"],
    faqs: [
      {
        q: "I'm a tradesperson. What should my website include?",
        a: "The jobs you do, the areas you cover, photos of finished work, your reviews and a call button that's always in reach. We build all of that into a simple site, with a quote form so people can send the details while you're up a ladder.",
      },
      {
        q: "Can you get me more leads from Google?",
        a: "We set your site up to appear when people search for your trade plus your town, and link it to your Google Business Profile, which is where most local leads come from. We can't promise a number, but we can make sure you're properly in the running.",
      },
    ],
    nearby: ["hoddesdon", "potters-bar", "ware"],
  },
  {
    slug: "hoddesdon",
    name: "Hoddesdon",
    district: "Broxbourne",
    hook: "Web design in Hoddesdon for businesses that want new customers to trust them before they've even met.",
    lead: "Hoddesdon's customers stay loyal to businesses they trust, and these days that trust starts online. We build websites with real photos and clear prices that do the convincing before you've met.",
    localHeading: "A market town with local loyalty",
    local: [
      "Hoddesdon is an old market town with a strong sense of itself, a clock tower on the High Street and a mix of independent shops, cafés and salons. Plenty of trades work out of here too, covering Broxbourne, Rye House and the villages along the Lee Valley.",
      "People here tend to stick with a business once they've found a good one, so winning that first job matters. Your website does a lot of the early work. Real photos show them who they'll be dealing with, clear prices stop them worrying about the bill, and an easy way to get in touch does the rest.",
    ],
    industries: ["tradespeople", "hair-and-beauty-salons", "cafes-and-restaurants", "cleaners", "dog-groomers-and-pet-services", "tutors"],
    faqs: [
      {
        q: "What if I don't have any photos?",
        a: "That's very common. We'll show you how to take good ones on your phone, which is easier than it sounds, and use your logo and colours to make the site look right in the meantime.",
      },
      {
        q: "How long until my site is live?",
        a: "Most websites are live within a week of us getting your words and photos. If yours needs online booking or anything custom, you'll get a firm date before we start.",
      },
    ],
    nearby: ["cheshunt", "ware", "hertford"],
  },
  {
    slug: "bishops-stortford",
    name: "Bishop's Stortford",
    district: "East Hertfordshire",
    hook: "Web design in Bishop's Stortford for businesses winning over the new families arriving on both sides of the Essex border.",
    lead: "Bishop's Stortford keeps growing, and every new family has to find a good plumber and a decent takeaway from scratch. We build websites that make sure yours is the name they find.",
    localHeading: "A growing town on the Essex border",
    local: [
      "Bishop's Stortford keeps getting bigger, with new estates on the edges of town, Stansted Airport just up the road and the River Stort running through the middle. The independent shops and restaurants around South Street and Jackson Square, and the trades serving all those new homes, have more potential customers than ever.",
      "New residents don't know who's good yet, and they haven't been here long enough to ask. So they search. We make sure your website shows up for those searches, looks like a business they can trust and has your number at the top of every page.",
    ],
    industries: ["tradespeople", "hair-and-beauty-salons", "cafes-and-restaurants", "cleaners", "tutors", "personal-trainers-and-gyms"],
    faqs: [
      {
        q: "Do you work with businesses over the border in Essex?",
        a: "Yes. If your customers live on both sides of the border, we'll write your pages and set up your Google Business Profile so you show up for people in Stansted Mountfitchet and Takeley as well as in town.",
      },
      {
        q: "Can I see the design before paying?",
        a: "Yes. We design your homepage for free first, and you only pay the deposit if you're happy with it. If it isn't right, you owe nothing.",
      },
    ],
    nearby: ["ware", "hertford"],
  },
];

export const districts = [
  "North Hertfordshire",
  "Stevenage",
  "Welwyn Hatfield",
  "East Hertfordshire",
  "St Albans",
  "Dacorum",
  "Watford",
  "Three Rivers",
  "Hertsmere",
  "Broxbourne",
];

export function getTown(slug: string) {
  return towns.find((t) => t.slug === slug);
}

export function shortName(town: Town) {
  return town.short ?? town.name;
}
