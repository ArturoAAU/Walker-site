/* =====================================================================
   EDIT ME
   Every word, number, price and link on the website lives in this file.
   Change the text between the quotation marks, save, and the site updates
   (on Vercel it republishes by itself about 30 seconds after you save).

   RULES
   - Keep the quotation marks "like this" and the commas at the end of lines.
   - To use a quotation mark inside text, write \"  (backslash first).
   - Images: put the file in the assets/ folder, then write its path here,
     for example  "assets/walker/render.png"
   ===================================================================== */

window.SITE = {

  /* ---------- Browser tab and link previews ---------- */
  meta: {
    title: "Adaptive Smart Rollator",
    description:
      "An affordable smart walker that climbs curbs, spots hazards before you step and alerts your family if you fall. No cameras, no required subscription."
  },

  /* ---------- Name and the two taglines ---------- */
  brand: {
    name: "Adaptive Smart Rollator",
    headline: "Walk free again.",            // big title at the top
    closing: "Independence, redesigned."     // big title at the bottom
  },

  /* ---------- THE WALKER ----------
     The site shows your real walker in 3D, built from your Inventor files.
     "model" is the folder that holds it (assets/model/). Leave it empty
     ("") and the site draws a simple stand-in walker instead.
     "image" is only for a flat picture (PNG or WebP with a transparent
     background, side view facing right). If you set it, it replaces the 3D
     walker and the scroll animations become a simple highlight.            */
  walker: {
    model: "assets/model/",
    image: "",                // e.g. "assets/walker/render.png"
    imageAlt: "Adaptive Smart Rollator, side view"
  },

  /* ---------- THE COMPANION APP ----------
     Paste the link to your app between the quotes. The buttons all over
     the site will open it, and it will appear inside the phone frame so the
     jury can test it on the page. While the link is empty, the buttons jump
     to a preview mockup on this page.                                      */
  app: {
    url: "https://adaptive-smart-rollator.vercel.app",                  // e.g. "https://your-app.vercel.app"
    embed: true,              // true = show the app inside the phone frame. false = only show a button
    buttonLabel: "Open the app",
    title: "Try the companion app",
    text:
      "This is what Elena’s family sees. Hazard alerts as they happen, walk milestones instead of live tracking, and battery and safety status at a glance.",
    hint: "Tap the buttons on the phone to see how the app reacts.",
    fullScreenLabel: "Open full screen",
    previewNote: "Preview of the app. The live app will appear here."
  },

  /* ---------- Top menu ---------- */
  nav: [
    { label: "How it works", href: "#features" },
    { label: "Specs",        href: "#specs" },
    { label: "Inside",       href: "#inside" },
    { label: "Elena",        href: "#elena" },
    { label: "App",          href: "#app" },
    { label: "Plans",        href: "#plans" }
  ],

  /* ---------- Opening screen ---------- */
  hero: {
    lead:
      "The Adaptive Smart Rollator climbs curbs, spots hazards before you step and alerts your family if you fall. No cameras. No required subscription.",
    secondaryButton: "See how it works",
    challenge: "Our entry to the Stanford Center on Longevity Design Challenge 2026–27",
    school: "Universidad Iberoamericana, Mexico City"
  },

  /* ---------- The problem (words light up as you scroll) ---------- */
  need:
    "One fall can end the walks to church, to the market, to see friends. Curbs and broken sidewalks defeat canes and ordinary walkers. Robotic walkers cost $2,500 to $5,000 and up. We designed one walker that answers all three.",

  /* ---------- THE SIX FEATURES ----------
     "scene" decides which animation plays. Use exactly one of:
        curb  sensors  haptics  hill  fall  rehab
     You can reorder the features, rewrite the text, or delete one.
     "hud" is the small readout under the animation (2 or 3 short phrases). */
  featuresTitle: "Built to keep you walking.",
  features: [
    {
      scene: "curb",
      title: "Up the curb. No lifting.",
      text:
        "Rolls onto sidewalks without lifting or carrying. The curved-rocker front fork pivots over the edge with the same push you already use on flat ground.",
      hud: ["Curved-rocker front fork", "No lifting, no carrying"]
    },
    {
      scene: "sensors",
      title: "Sees the hazard before you step in it.",
      text:
        "Depth sensors scan the path ahead for potholes, stairs and obstacles. There are no cameras, so there are no pictures of you or your neighborhood. 100% private. Detection runs on the walker itself, in under 32 milliseconds.",
      hud: ["Pothole", "Stairs", "Obstacle"],
      hudNote: "Detected in under 32 ms. No cameras."
    },
    {
      scene: "haptics",
      title: "A gentle warning, right in your hands.",
      text:
        "The handle on the side of the danger vibrates softly, and the walker slows down gradually. You get time to react, and never a sudden stop.",
      hud: ["Hazard on the left", "Left handle vibrates"],
      hudSpeed: "Slowing down gradually"
    },
    {
      scene: "hill",
      title: "A helping push on hills.",
      text:
        "Motors in the rear wheels give a gentle push uphill, so you don’t get exhausted. They assist your effort without replacing it, so your muscles keep working and don’t weaken.",
      hud: ["Your effort", "Motor assist"]
    },
    {
      scene: "fall",
      title: "If a fall happens, help is already on the way.",
      text:
        "The brakes lock the moment a fall is detected, and your family gets a message with the location of the fall. That is the only time location is shared. With no fall, there is no GPS tracking at all.",
      hud: ["Fall detected", "Brakes locked", "Family alerted"],
      alert: "Elena may have fallen. 3 blocks from home, near Neighborhood Church."
    },
    {
      scene: "rehab",
      title: "Adapts to your recovery.",
      text:
        "Leaning on one side after knee surgery? The walker senses how much weight you put on each handle and adapts to the way you walk. The clinic version adds reports for your therapist.",
      hud: ["Left handle", "Right handle"],
      hudNote: "Example: weight shifting back to even over weeks of recovery."
    }
  ],

  /* ---------- BIG SPECS ----------
     "big" is the large text, "unit" sits next to it, "text" explains it.
     "kind" picks the little animation: weight, fold, battery, offline.     */
  specsTitle: "Light, foldable, and ready for the whole day.",
  specs: [
    {
      kind: "weight",
      prefix: "<",
      big: "12.6",
      unit: "kg",
      text: "Aluminum frame. Easy to lift in and out of a car."
    },
    {
      kind: "fold",
      big: "Folds",
      unit: "",
      text: "Folds to fit in the back of a car, so every outing starts at the front door."
    },
    {
      kind: "battery",
      big: "8.5–10",
      unit: "hours",
      text: "Of use on one charge. Charge it overnight and walk all day."
    },
    {
      kind: "offline",
      big: "Offline",
      unit: "",
      text: "No internet needed and no required subscription. Everything runs on the walker itself."
    }
  ],

  /* ---------- INSIDE THE WALKER ----------
     An X-ray view of the real 3D model. "parts" picks which group of parts
     lights up. Use exactly one of:  sensing  drive  fork  handles  brain
     "label" is the small tag that follows the part on screen.              */
  inside: {
    title: "See inside the walker.",
    lead: "Five systems work together, and every one of them runs on the walker itself.",
    alt: "Interactive 3D view of the walker with its inner parts highlighted",
    steps: [
      {
        parts: "sensing",
        label: "Depth sensor",
        title: "Eyes without cameras.",
        text: "Three small depth sensors measure the ground ahead of you. They can tell a pothole from a curb, but they cannot take a picture of anyone."
      },
      {
        parts: "drive",
        label: "Wheel motor and brake",
        title: "Motors that follow your lead.",
        text: "A brushless motor sits inside each rear wheel and adds a gentle push on slopes. The fail-safe brakes lock by themselves when a fall is detected."
      },
      {
        parts: "fork",
        label: "Curved-rocker fork",
        title: "A fork that rolls over curbs.",
        text: "When the small guide wheel meets the curb, the rocker pivots and the big wheel climbs with the same push you use on flat ground. It needs no extra motor."
      },
      {
        parts: "handles",
        label: "Force sensor and buzzer",
        title: "Hands that feel and warn.",
        text: "Each grip senses how much weight you put on it, and a small motor buzzes at 170 Hz on the side of a hazard. The clinic version can add pulse and skin sensors."
      },
      {
        parts: "brain",
        label: "Brain and battery",
        title: "A small brain and a full day of battery.",
        text: "An ESP32-S3 board with a motion sensor decides what is a curb and what is a hazard, with no cloud. The battery lasts 8.5 to 10 hours."
      }
    ]
  },

  /* ---------- ELENA ----------
     Replace "image" with your own photos (put them in assets/elena/).
     While "image" is empty, a drawn portrait is shown.                    */
  elena: {
    title: "Meet Elena. She’s 84, and she’s walking to church again.",
    persona:
      "For privacy reasons we decided to avoid using photgraphs of our interviewee and changed the name reaal name to Elena.",
    beforeLabel: "Before",
    afterLabel: "After",
    before: [
      "An unstable cane on uneven curbs, and sore knees",
      "Fear of falling, and of not being heard",
      "Skips church and the shops, and grows less active"
    ],
    after: [
      "Curb-climbing and gentle vibration warnings",
      "Automatic fall alerts that reassure Elena and her family",
      "Daily walks, stronger muscles and time with people"
    ],
    quotes: [
      {
        text: "The curb used to stop me. Now I just keep walking.",
        who: "Elena, on her walk to church",
        image: "",
        imageAlt: "Elena smiling outside a church"
      },
      {
        text: "When the left handle buzzes, I know to slow down. It feels like someone is looking out for me.",
        who: "Elena, on the warnings",
        image: "",
        imageAlt: "Elena holding the walker handles"
      },
      {
        text: "My daughter doesn’t track me. She only hears from the walker if something goes wrong. That is how it should be.",
        who: "Elena, on privacy",
        image: "",
        imageAlt: "Elena talking to her family on the phone"
      }
    ]
  },

  /* ---------- PLANS ----------
     Put an email in "contactEmail" and each plan gets an "Ask the team"
     button. Leave it empty and the buttons stay hidden.                    */
  plans: {
    title: "Choose your plan.",
    contactEmail: "",
    ctaLabel: "Ask the team",
    items: [
      {
        name: "Buy it",
        price: "$750–$900",
        unit: "USD, one time",
        text: "Yours to keep. No required subscription, and it works without internet.",
        featured: true
      },
      {
        name: "Rent it",
        price: "$35–$50",
        unit: "USD per month",
        text: "Ideal for temporary rehab and small budgets.",
        featured: false
      },
      {
        name: "Clinic version",
        price: "$1,100–$1,300",
        unit: "USD",
        text: "Includes follow-ups and reports from patients, with one-click HL7 FHIR export.",
        featured: false
      }
    ],
    compare: {
      title: "65–80% more affordable than the smart walkers on the market today.",
      axisMax: 5000,
      rows: [
        { label: "Robotic walkers today", from: 2500, to: 5000, open: true,  display: "$2,500–$5,000+" },
        { label: "Adaptive Smart Rollator", from: 750, to: 900, open: false, display: "$750–$900" }
      ]
    }
  },

  /* ---------- BOTTOM OF THE PAGE ---------- */
  footer: {
    team: "Adaptive Smart Rollator Team",
    challenge: "Stanford Center on Longevity Design Challenge 2026–2027. Mobility and Physical Safety.",
    schoolName: "Universidad Iberoamericana",
    schoolPlace: "Ciudad de México",
    address: "Prolongación Paseo de la Reforma 880, Lomas de Santa Fe, Álvaro Obregón, 01219 Ciudad de México",
    schoolUrl: "https://ibero.mx",
    schoolUrlLabel: "ibero.mx",
    /* Put the logo file in assets/logo/ and write its path here.
       Without it, the site shows the university name as text. */
    schoolLogo: "",
    schoolLogoAlt: "Universidad Iberoamericana Ciudad de México",
    email: "",
    note: "Prototype in development. Specifications and prices are design targets and may change."
  }
};
