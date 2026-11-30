import type { Faq, PlanNeed } from "@/lib/site";

export type Industry = {
  slug: string;
  /** Plural label used in lists and links. */
  name: string;
  /** Page heading. */
  title: string;
  /** One-sentence hook used on the hub card and in the meta description. */
  hook: string;
  lead: string;
  problems: string[];
  features: { title: string; copy: string }[];
  /** Plan to highlight in the pricing section. */
  plan: PlanNeed;
  /** Index into `work` for a relevant real project, if there is one. */
  workIndex?: number;
  faqs: Faq[];
  related: string[];
};

export const industries: Industry[] = [
  {
    slug: "hair-and-beauty-salons",
    name: "Hair & beauty salons",
    title: "Websites for hair & beauty salons",
    hook: "Clients see your work and your prices, then book themselves in at 11pm on a Sunday without sending you a single DM.",
    lead: "Hairdressers, nail techs, lash artists and beauty therapists lose hours every week to booking messages. A website with online booking lets clients see your work, check your prices and book themselves in while you get on with the client in your chair.",
    problems: [
      "Booking requests arrive by DM, text and phone, and you're still answering them at 11pm.",
      "No-shows and last-minute cancellations leave gaps in the day that cost you money every week.",
      "New clients have to message you just to find out what a set of lashes costs.",
    ],
    features: [
      { title: "Online booking, day and night", copy: "Clients choose a treatment and a time and book themselves in. You get a notification, they get a confirmation, and nobody has to wait for a reply to a DM." },
      { title: "Your work on show", copy: "A gallery of your best work lets new clients see your style before they book, which means fewer surprises once they're in the chair." },
      { title: "Prices clients can find", copy: "A tidy treatment list shows people exactly what they're booking. When your prices go up, send us a text and the website will match, usually the same day." },
      { title: "Found by people nearby", copy: "We set the site up to appear when someone searches for a salon in your town, and link it to your Google Business Profile so you show up on the map as well." },
    ],
    plan: "Website + bookings",
    faqs: [
      {
        q: "Can I still use Instagram to show my work?",
        a: "Definitely, and we can link your feed. Instagram is good for being discovered, but your website is where people check prices and book, and it doesn't vanish from view when the algorithm changes its mind.",
      },
      {
        q: "Can clients pay a deposit when they book?",
        a: "Most booking systems can take a deposit at the time of booking, and it's one of the best ways to cut no-shows. We'll talk you through the options and set up the one that suits how you work.",
      },
      {
        q: "I already use a booking app. Can you work with it?",
        a: "Usually, yes. If you're happy with the app you use now, we'll build your website around it, so clients go straight from your site into your diary.",
      },
    ],
    related: ["barbers", "therapists-and-wellbeing", "personal-trainers-and-gyms"],
  },
  {
    slug: "barbers",
    name: "Barbers",
    title: "Websites for barbers",
    hook: "Customers book a chair online, so the phone stops ringing while you're halfway through a skin fade.",
    lead: "Every time the phone rings mid-cut, you either stop what you're doing or lose the booking. A barbershop website lets customers pick a barber and a time for themselves, and shows them your best cuts while they're at it.",
    problems: [
      "The phone rings while you're cutting, and the calls you can't answer go to the shop down the road.",
      "Customers can't tell when you're quiet, so they all turn up at once on a Saturday morning.",
      "People new to town go to whichever barber shows up first on Google.",
    ],
    features: [
      { title: "Book a chair online", copy: "Customers pick a barber, a cut and a time and book in under a minute, without you putting the clippers down." },
      { title: "Prices before they sit down", copy: "Every cut and service is listed with its price, so nobody gets a surprise at the till." },
      { title: "Fresh cuts on show", copy: "A gallery of your best fades, beards and kids' cuts does more to win a new customer than any description could." },
      { title: "Opening hours that are right", copy: "Closing early for a holiday or opening late on Thursdays? Text us, and the site will say so the same day." },
    ],
    plan: "Website + bookings",
    faqs: [
      {
        q: "Can each barber have their own booking calendar?",
        a: "Yes. Customers can choose who they want, and each barber sees their own bookings, so regulars can stick with the person who knows how they like it.",
      },
      {
        q: "Do I need a website if I'm busy with walk-ins?",
        a: "It helps you fill the quieter weekday mornings and win customers who've just moved to the area. It also saves people a wasted trip on the day the shutters are down.",
      },
    ],
    related: ["hair-and-beauty-salons", "personal-trainers-and-gyms"],
  },
  {
    slug: "tradespeople",
    name: "Tradespeople",
    title: "Websites for tradespeople",
    hook: "A website that makes a one-van business look established and gets the phone ringing without paying for every lead.",
    lead: "Plumbers, electricians, builders and roofers win jobs by looking reliable before anyone has met them. We build websites that show your finished work, name the areas you cover and put your number one tap away for someone with a problem.",
    problems: [
      "You rely on word of mouth and directory sites that charge you for every lead.",
      "Homeowners compare three trades online and ring the one who looks most professional.",
      "After a day on site, sorting out a website is the last thing you want to do.",
    ],
    features: [
      { title: "Calls and quote requests", copy: "A big call button on every page and a short quote form mean customers get in touch while the leak is still dripping." },
      { title: "Photos of finished jobs", copy: "Before-and-after photos prove the quality of your work better than any description, and you can text us new ones from the van." },
      { title: "The areas you cover", copy: "We name the towns and villages you actually work in, so you turn up in searches there and not for jobs forty miles away." },
      { title: "Reviews and accreditations", copy: "Your reviews and trade memberships, such as Gas Safe or NICEIC, sit where customers can see them, because they're often what tips the decision." },
    ],
    plan: "New website",
    faqs: [
      {
        q: "Will a website get me more work than directory sites?",
        a: "Directory sites can help, but they list you right next to your competitors and often charge for each lead. Your own website sends customers straight to you, and it costs the same whether you get one job from it or fifty.",
      },
      {
        q: "I'm always on site. How do I make changes?",
        a: "Text or WhatsApp us a photo or a note of what you'd like changed, from the van or the job. It's usually done the same day.",
      },
    ],
    related: ["cleaners", "shops-and-retail"],
  },
  {
    slug: "cafes-and-restaurants",
    name: "Cafés & restaurants",
    title: "Websites for cafés & restaurants",
    hook: "Your menu, opening hours and table bookings on a site that loads quickly on a phone and looks as good as your food.",
    lead: "Most people decide where to eat on their phone, often while they're standing on the pavement outside. We build café and restaurant websites with a menu they can actually read, opening hours that are right and a way to book a table or order direct.",
    problems: [
      "People can't find your menu or opening hours, so they go somewhere they can.",
      "The menu online is a PDF from two years ago or a blurry photo of the board.",
      "Delivery apps take a big cut of every order you send out.",
    ],
    features: [
      { title: "A menu people can read", copy: "The menu is easy to read on a phone, with no pinching and zooming. When the specials change, send us a photo and we'll update it." },
      { title: "Table bookings", copy: "Customers can book a table at any hour, including midnight, when they've just remembered it's their anniversary on Saturday." },
      { title: "Easy to find", copy: "Your opening hours, map and directions stay up to date, so nobody turns up on the one Monday you're closed." },
      { title: "Order direct", copy: "We can add online ordering for collection or delivery, so you keep the money a delivery app would otherwise take." },
    ],
    plan: "Website + bookings",
    faqs: [
      {
        q: "Can I update the menu myself?",
        a: "Yes, or text us a photo of the new menu and we'll put it online for you. It's included in your plan.",
      },
      {
        q: "Can customers order online without a delivery app?",
        a: "Yes. We can add online ordering for collection or delivery, so you're not paying commission on every order. It's quoted separately, and you'll know the price before anything is built.",
      },
    ],
    related: ["shops-and-retail", "djs-and-entertainers"],
  },
  {
    slug: "djs-and-entertainers",
    name: "DJs & entertainers",
    title: "Websites for DJs & entertainers",
    hook: "Show couples and party planners what a night with you feels like, and get enquiries with the date and venue already filled in.",
    lead: "People booking a DJ, a band or a magician want to picture the night before they pick up the phone. We build sites that put your mixes, videos and photos in one place and turn that feeling into a booking.",
    problems: [
      "You answer the same questions about prices and availability over and over again.",
      "Your best mixes, videos and photos are scattered across four different apps.",
      "Couples want to see that you look professional before they trust you with their wedding.",
    ],
    features: [
      { title: "Show what you do", copy: "Mixes, videos and photos sit together in one place, so people get a feel for your events before they've heard you play." },
      { title: "Packages and pricing", copy: "Clear packages for weddings, birthdays and corporate events save you explaining the same thing in every enquiry." },
      { title: "Enquiries with the details", copy: "The enquiry form asks for the date, the venue and the type of event, so you can check your diary and reply with a price straight away." },
      { title: "Reviews up front", copy: "Words from happy couples and party hosts do more to reassure a nervous client than anything you could say about yourself." },
    ],
    plan: "New website",
    workIndex: 0,
    faqs: [
      {
        q: "Have you built websites for DJs before?",
        a: "Yes. We built the website for DJ Steve Dee, an events DJ in Letchworth with over 25 years behind the decks. You can see the project on this page.",
      },
      {
        q: "Can people check whether I'm free?",
        a: "Yes. We can add an availability calendar, or an enquiry form that asks for the date first, so you know straight away whether it's worth replying with a quote.",
      },
    ],
    related: ["photographers", "cafes-and-restaurants"],
  },
  {
    slug: "tutors",
    name: "Tutors",
    title: "Websites for tutors",
    hook: "Show parents you're the right person for their child, then make it easy for them to book a first lesson.",
    lead: "Parents want to know a tutor is qualified and trustworthy before they make contact. We build websites for private tutors, tuition centres and music teachers that answer those questions up front and make booking a first lesson simple.",
    problems: [
      "Parents want to know you're qualified and trustworthy before they'll get in touch.",
      "You spend hours answering the same questions about subjects, levels and prices.",
      "Arranging lessons over text messages is slow and easy to get muddled.",
    ],
    features: [
      { title: "Subjects, levels and prices", copy: "Everything a parent needs to decide is laid out clearly, from GCSE Maths to Grade 5 piano, so their first message can be a booking." },
      { title: "Reasons to trust you", copy: "Your experience, qualifications and DBS check sit alongside reviews from other families, which matter more to a parent than any sales pitch." },
      { title: "Book a first lesson", copy: "Online booking or a simple enquiry form lets families get started without three days of back-and-forth." },
      { title: "Found by local parents", copy: "We set the site up to appear when parents search for a tutor in your town, which is where most of them start." },
    ],
    plan: "Website + bookings",
    workIndex: 1,
    faqs: [
      {
        q: "Have you built websites for tutors before?",
        a: "Yes. We built the website for hempTEACH, a tutoring company run by two qualified teachers, with clear monthly prices and online sign-up. It's on this page.",
      },
      {
        q: "Can I take bookings for regular weekly lessons?",
        a: "Yes. Booking can be set up for one-off sessions, the same slot every week, or both.",
      },
    ],
    related: ["personal-trainers-and-gyms", "therapists-and-wellbeing"],
  },
  {
    slug: "personal-trainers-and-gyms",
    name: "Personal trainers & gyms",
    title: "Websites for personal trainers & gyms",
    hook: "Turn followers into paying clients with a site that sells your sessions and takes the booking on the spot.",
    lead: "Plenty of people follow a personal trainer on Instagram for months and never book. We build websites for trainers, studios and small gyms that sell the session, show the timetable and take the booking while they're still motivated.",
    problems: [
      "People follow you on social media but never actually book a session.",
      "Class timetables and prices are out of date or buried somewhere hard to find.",
      "Chasing bookings and payments over messages eats into time you could spend training clients.",
    ],
    features: [
      { title: "Book sessions and classes", copy: "Clients book one-to-ones or a place in a class online at the moment they decide to start, which is rarely during office hours." },
      { title: "A timetable that's current", copy: "The class timetable is simple to change, so nobody turns up for the Tuesday class you moved to Wednesday." },
      { title: "Results and reviews", copy: "Real client stories show people what's possible, and they're far more persuasive than a stock photo of someone with a six-pack." },
      { title: "Packages and memberships", copy: "Clear prices for single sessions, blocks and monthly memberships let people see what fits their budget before they ask." },
    ],
    plan: "Website + bookings",
    faqs: [
      {
        q: "Can people pay for sessions online?",
        a: "Yes. Online payment for sessions and packages can be added to your booking system, and we'll go through the options and costs with you first.",
      },
      {
        q: "Can you build an app for my gym?",
        a: "Yes. A members' app for bookings or workouts is a Custom built project, starting from £2,500, with a fixed quote before any work begins.",
      },
    ],
    related: ["therapists-and-wellbeing", "hair-and-beauty-salons"],
  },
  {
    slug: "cleaners",
    name: "Cleaners",
    title: "Websites for cleaners",
    hook: "Look reliable enough to be handed someone's keys, and win regular customers rather than one-off jobs.",
    lead: "Before anyone gives you a key to their home or office, they want to know you're reliable. We build websites for domestic, commercial, carpet and window cleaners that show it, and collect the details you need to give a quote.",
    problems: [
      "New customers need to trust you before they'll let you into their home or business.",
      "Quote requests arrive by text with half the details missing.",
      "You're up against bigger cleaning companies with bigger marketing budgets.",
    ],
    features: [
      { title: "Reasons to trust you", copy: "Your insurance, background checks, reviews and real photos of your work sit together in one place, so customers feel safe handing over a key." },
      { title: "A quote form that asks the right things", copy: "It asks for the property size, the type of clean and how often, so you can send a price without three follow-up texts." },
      { title: "The areas you cover", copy: "The towns and villages you work in are named clearly, so you show up when people nearby search for a cleaner." },
      { title: "Regular bookings", copy: "If you'd like, customers can book a regular weekly or fortnightly clean online, and the diary fills itself." },
    ],
    plan: "New website",
    faqs: [
      {
        q: "Can customers get a price online?",
        a: "Yes. We can add a quote form, or show set prices for standard cleans, so customers know roughly what to expect before they ask.",
      },
      {
        q: "I work on my own. Will I look too small?",
        a: "Not at all. A professional website makes a one-person business look established, and plenty of customers would rather deal with the person who actually turns up than a company that sends someone different each week.",
      },
    ],
    related: ["tradespeople", "dog-groomers-and-pet-services"],
  },
  {
    slug: "dog-groomers-and-pet-services",
    name: "Dog groomers & pet services",
    title: "Websites for dog groomers & pet services",
    hook: "Show owners how well you look after their dogs, and let them book a groom without the back-and-forth.",
    lead: "Owners are trusting you with a member of the family, so they want to see how you treat animals before they book. We build websites for groomers, walkers, sitters and trainers that show off happy pets and take bookings while your hands are full.",
    problems: [
      "Owners want to see how you treat animals before they'll trust you with theirs.",
      "Taking bookings by phone in the middle of a groom, or out on a walk with six leads, is a juggle.",
      "Your prices depend on size, breed and coat, and explaining that takes ages.",
    ],
    features: [
      { title: "Happy pets gallery", copy: "Before-and-after photos and happy, fluffy customers take pride of place, because that's what owners want to see first." },
      { title: "Book online", copy: "Owners choose a service and a time that suits them, at any hour, without you having to put the dryer down." },
      { title: "Clear prices", copy: "Prices are laid out by size or breed, so a spaniel owner knows roughly what to expect before they ring." },
      { title: "Areas covered", copy: "The site says where your salon is, or which parks and villages you walk and sit in, so local owners can tell straight away that you're nearby." },
    ],
    plan: "Website + bookings",
    faqs: [
      {
        q: "Can owners book grooms online?",
        a: "Yes. On the Website + bookings plan, owners can book a groom any time and get a confirmation straight away.",
      },
      {
        q: "I'm a dog walker. Do I need online booking?",
        a: "Not always. Plenty of walkers are happier with a simple enquiry form and set prices, especially when most of their customers are regulars. We'll suggest whichever saves you the most time.",
      },
    ],
    related: ["cleaners", "hair-and-beauty-salons"],
  },
  {
    slug: "photographers",
    name: "Photographers & creatives",
    title: "Websites for photographers & creatives",
    hook: "A fast portfolio that shows your work big and sharp, and brings in enquiries with the date and location already filled in.",
    lead: "On Instagram, your portfolio gets cropped, compressed and buried under everyone else's. We build fast portfolio sites for photographers, videographers, designers and makers that show your work properly and bring in enquiries.",
    problems: [
      "Your portfolio lives on Instagram, where it's cropped square and buried within a week.",
      "Clients don't know your packages or prices until they ask.",
      "Slow, clunky portfolio sites lose people before they reach your best work.",
    ],
    features: [
      { title: "Big, fast galleries", copy: "Your work is shown large and sharp, with every image sized properly so the site still loads quickly on a phone." },
      { title: "Packages and pricing", copy: "Clear packages for weddings, portraits, events or commercial work help clients rule themselves in before they get in touch." },
      { title: "Enquiries with the details", copy: "The enquiry form asks for the date, the location and the type of shoot, so you can check your diary before you reply." },
      { title: "Found locally", copy: "We set the site up to appear for searches like “wedding photographer in Hertfordshire”, which is where plenty of couples start looking." },
    ],
    plan: "New website",
    faqs: [
      {
        q: "Will my photos load quickly?",
        a: "Yes. Every image is sized and compressed properly, so it looks sharp and still loads quickly on a phone with one bar of signal.",
      },
      {
        q: "Can I add new work myself?",
        a: "Yes, or send it over and we'll add it for you. It's included in your plan.",
      },
    ],
    related: ["djs-and-entertainers", "shops-and-retail"],
  },
  {
    slug: "therapists-and-wellbeing",
    name: "Therapists & wellbeing",
    title: "Websites for therapists & wellbeing practitioners",
    hook: "A calm, professional website that tells nervous new clients what to expect and lets them book without picking up the phone.",
    lead: "Booking a first session with a therapist, physio or counsellor can feel like a big step. We build calm, clear websites that explain what to expect and let clients book online without having to ring.",
    problems: [
      "New clients are nervous and want to know what to expect before they get in touch.",
      "You need to look qualified and professional, not like a side project.",
      "The phone rings during sessions, and some clients would rather not call at all.",
    ],
    features: [
      { title: "A calm design", copy: "The site feels like your practice, with plenty of space, gentle colours and nothing shouting for attention." },
      { title: "Treatments explained", copy: "Each treatment is explained, with what's involved, how long it takes and what it costs, so new clients arrive knowing what's going to happen." },
      { title: "Online booking", copy: "Clients book discreetly online at whatever hour they finally feel ready, without having to speak to anyone first." },
      { title: "Credentials on show", copy: "Your qualifications and professional memberships are easy to find, because many clients check them before they book." },
    ],
    plan: "Website + bookings",
    faqs: [
      {
        q: "Are online bookings private?",
        a: "Yes. Bookings come straight to you, and your clients' details are never shown anywhere on the site.",
      },
      {
        q: "Can I list prices for different session lengths?",
        a: "Yes. We'll lay out your treatments and prices clearly, including different session lengths and any packages you offer.",
      },
    ],
    related: ["hair-and-beauty-salons", "personal-trainers-and-gyms"],
  },
  {
    slug: "shops-and-retail",
    name: "Shops & online stores",
    title: "Websites & online shops for retailers",
    hook: "Bring more people through your door, and keep selling online after you've turned the sign to closed.",
    lead: "Your shop shuts at half five, but people carry on browsing on their phones all evening. We build websites and online shops for independent shops, boutiques and makers that bring locals through the door and take orders while you're at home.",
    problems: [
      "Customers can't buy from you once the shop is closed.",
      "Marketplace sites take a big cut of every sale and list your competitors right next to you.",
      "People don't know what you stock until they make the trip in.",
    ],
    features: [
      { title: "An online shop", copy: "Sell online with secure card payments going straight to your bank, rather than through a marketplace that takes its share." },
      { title: "Click and collect", copy: "Local customers order online and pick up in store, and they often find something else they like while they're there." },
      { title: "Your range on show", copy: "New stock and best-sellers go on the site whenever a delivery comes in, so people know it's worth a visit." },
      { title: "Visit us", copy: "Your opening hours, location and directions are always right, including the late nights in the run-up to Christmas." },
    ],
    plan: "Custom build",
    faqs: [
      {
        q: "How much does an online shop cost?",
        a: "Online shops start from £2,500 as a fixed quote, depending on how many products you have and what you need. If you only want a website for your shop without selling online, the Starter website plan covers it.",
      },
      {
        q: "Can I add new products myself?",
        a: "Yes. Your shop is set up so adding products, changing prices and keeping track of stock is straightforward, or you can send us the details and we'll do it.",
      },
    ],
    related: ["cafes-and-restaurants", "photographers"],
  },
  {
    slug: "startups-and-app-ideas",
    name: "Start-ups & app ideas",
    title: "App development for start-ups & small businesses",
    hook: "iPhone, Android and web apps for start-ups and small businesses, explained in plain English and priced before any work starts.",
    lead: "Most people with an app idea get a huge quote and a lot of jargon. We turn your idea into a plain-English plan with a fixed price, then build it and keep it running.",
    problems: [
      "Agencies quote huge numbers and explain them in jargon.",
      "You're not sure where to start or what it should cost.",
      "Your business runs on spreadsheets, paperwork and the same admin every Monday morning.",
    ],
    features: [
      { title: "A plain-English plan", copy: "We talk through what you want it to do, then turn that conversation into a short written plan with a fixed price." },
      { title: "Phone and web apps", copy: "We build iPhone and Android apps, or web apps that work in any browser, depending on what your customers actually use." },
      { title: "Portals and internal tools", copy: "We build customer logins, booking systems and dashboards that replace the spreadsheet everyone's afraid to touch." },
      { title: "Looked after afterwards", copy: "Hosting, updates and support carry on once it's live, so the app keeps working long after launch day instead of being handed over and forgotten." },
    ],
    plan: "Custom build",
    faqs: [
      {
        q: "How much does an app cost?",
        a: "It depends on what it needs to do. Most projects start from £2,500, and you'll get a fixed price and a plain-English plan before any work begins, paid in 2–3 stages.",
      },
      {
        q: "I'm not technical. Is that a problem?",
        a: "Not at all. Tell us what the app should do for you or your customers, and we'll handle the technical side and explain every decision in plain English.",
      },
      {
        q: "Who owns the app once it's built?",
        a: "You do. Once it's paid for, the app is yours.",
      },
    ],
    related: ["shops-and-retail", "tradespeople"],
  },
];

export function getIndustry(slug: string) {
  return industries.find((i) => i.slug === slug);
}
