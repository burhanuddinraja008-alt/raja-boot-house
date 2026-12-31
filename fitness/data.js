/* Raja Fit - plan data. Plain JS, no libraries. */

const SVG = {
  legpress: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 118 L40 96 L96 96"/><path d="M40 96 L34 62 L64 52"/><path d="M96 96 L120 96 L120 60"/><path d="M120 60 L172 34"/><path d="M164 26 L186 40 L172 56"/><path d="M84 92 L120 70 L136 74"/><circle cx="88" cy="88" r="6"/></g></svg>`,
  chestpress: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M56 120 L56 84 L92 84 L92 120"/><path d="M56 84 L56 58 L92 58"/><path d="M120 40 L120 120"/><path d="M120 46 L120 34"/><path d="M100 62 L136 62"/><path d="M136 52 L136 72"/><path d="M92 72 L120 68"/><circle cx="104" cy="46" r="7"/><path d="M100 52 L96 70"/></g></svg>`,
  latpulldown: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M100 16 L100 44"/><path d="M64 44 L136 44"/><path d="M70 44 L70 52"/><path d="M130 44 L130 52"/><path d="M100 16 L100 12"/><path d="M100 12 L170 12"/><path d="M84 118 L84 96 L116 96"/><path d="M116 96 L116 118"/><path d="M84 96 L76 78 L100 62"/><circle cx="100" cy="54" r="7"/><path d="M100 62 L108 74"/></g></svg>`,
  row: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M28 118 L88 118"/><path d="M40 118 L40 96"/><path d="M28 96 L88 96"/><path d="M120 40 L120 118"/><path d="M120 52 L104 60"/><path d="M104 60 L92 76"/><path d="M92 76 L96 80"/><circle cx="98" cy="66" r="7"/><path d="M92 72 L74 92"/><path d="M74 92 L60 100"/></g></svg>`,
  shoulderpress: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M60 120 L60 92 L92 92 L92 120"/><path d="M60 92 L60 66 L92 66"/><circle cx="78" cy="52" r="8"/><path d="M70 62 L58 40 L40 30"/><path d="M86 62 L100 40 L118 30"/><path d="M34 34 L46 26"/><path d="M112 34 L124 26"/><path d="M92 74 L118 66"/><path d="M118 58 L118 74"/></g></svg>`,
  legcurl: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 100 L128 100"/><path d="M30 100 L30 118"/><path d="M128 100 L128 118"/><path d="M40 100 L40 92 L74 92"/><circle cx="52" cy="82" r="8"/><path d="M60 88 L96 96"/><path d="M96 96 L118 96"/><circle cx="126" cy="92" r="10"/><path d="M126 82 L126 62"/></g></svg>`,
  legextension: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 120 L40 74 L64 74 L64 120"/><circle cx="52" cy="60" r="8"/><path d="M56 68 L96 86 L120 66"/><circle cx="130" cy="60" r="9"/><path d="M40 92 L20 92"/><path d="M96 86 L96 74"/></g></svg>`,
  dumbbell: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M62 92 L138 92"/><rect x="40" y="74" width="16" height="36" rx="4"/><rect x="144" y="74" width="16" height="36" rx="4"/><rect x="56" y="66" width="10" height="52" rx="3"/><rect x="134" y="66" width="10" height="52" rx="3"/><path d="M84 46 L116 46"/><path d="M92 46 L92 30"/><path d="M108 46 L108 30"/></g></svg>`,
  cable: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M140 16 L140 124"/><path d="M124 124 L156 124"/><circle cx="140" cy="26" r="7"/><path d="M133 26 L112 44"/><path d="M112 44 L112 58"/><path d="M104 58 L120 58"/><path d="M84 70 L84 120"/><path d="M76 120 L92 120"/><path d="M84 70 L96 56"/></g></svg>`,
  treadmill: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 108 L150 108 L150 118 L30 118 Z"/><path d="M150 108 L150 44 L170 40"/><path d="M158 40 L178 36"/><path d="M46 100 L46 84 L58 76"/><circle cx="54" cy="66" r="7"/><path d="M58 74 L70 92 L62 100"/><path d="M70 92 L84 100"/><path d="M46 100 L40 96"/></g></svg>`,
  mat: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 112 L176 112"/><circle cx="58" cy="76" r="8"/><path d="M66 82 L108 96"/><path d="M108 96 L132 96"/><path d="M66 82 L52 100"/><path d="M50 100 L44 110"/><path d="M132 96 L146 110"/></g></svg>`,
  bench: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 112 L96 112"/><path d="M40 112 L40 124"/><path d="M96 112 L96 124"/><circle cx="58" cy="98" r="8"/><path d="M66 104 L98 104"/><path d="M98 104 L114 88 L126 96"/><path d="M126 96 L136 108"/><path d="M66 104 L52 110"/></g></svg>`,
  calf: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 116 L140 116"/><path d="M76 116 L76 96"/><path d="M76 96 L92 96"/><circle cx="92" cy="62" r="8"/><path d="M92 70 L92 92"/><path d="M92 92 L84 112"/><path d="M92 92 L104 112"/><path d="M92 78 L110 84"/><path d="M92 78 L74 84"/><path d="M150 116 L150 88"/><path d="M144 88 L156 88"/></g></svg>`,
  squat: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 118 L160 118"/><circle cx="96" cy="34" r="9"/><path d="M96 43 L96 74"/><path d="M96 74 L76 92"/><path d="M96 74 L118 92"/><path d="M76 92 L74 118"/><path d="M118 92 L120 118"/><path d="M96 54 L120 46"/><path d="M96 54 L72 46"/></g></svg>`,
  pushup: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 112 L176 112"/><circle cx="52" cy="72" r="8"/><path d="M60 80 L110 96"/><path d="M110 96 L146 96"/><path d="M60 80 L54 100 L60 110"/><path d="M146 96 L154 110"/><path d="M100 92 L100 112"/></g></svg>`,
  walk: `<svg viewBox="0 0 200 140" class="eq"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 118 L160 118"/><circle cx="92" cy="34" r="9"/><path d="M92 43 L92 76"/><path d="M92 76 L74 98"/><path d="M92 76 L112 96"/><path d="M74 98 L66 118"/><path d="M112 96 L124 116"/><path d="M92 56 L70 64"/><path d="M92 56 L116 46"/></g></svg>`
};

/* ---- exercises ---- */
const EX = {
  legpress: {
    name: "Leg Press Machine",
    tag: "Machine · Legs",
    svg: SVG.legpress,
    look: "A big seat that leans back, with a flat foot plate in front of you.",
    steps: [
      "Sit down and put both feet on the plate, shoulder-width apart.",
      "Push the plate away slowly with your feet, then bend your knees back down.",
      "Do not lock your knees at the top and do not let your lower back lift off the seat.",
      "Push with your whole foot, not just your toes."
    ],
    tip: "If your knees hurt, use less weight and stop earlier, not deeper."
  },
  chestpress: {
    name: "Chest Press Machine",
    tag: "Machine · Chest",
    svg: SVG.chestpress,
    look: "A seat with two handles in front of your chest, like pushing a door.",
    steps: [
      "Sit tall, back flat on the pad, feet on the floor.",
      "Set the handles so they sit level with your chest, not your neck.",
      "Push both handles forward until your arms are almost straight.",
      "Come back slowly until you feel a stretch in your chest."
    ],
    tip: "Keep your shoulders down, away from your ears."
  },
  latpulldown: {
    name: "Lat Pulldown",
    tag: "Cable · Back",
    svg: SVG.latpulldown,
    look: "A long bar hanging from a high cable, with a seat under it.",
    steps: [
      "Sit and hold the bar a little wider than your shoulders.",
      "Pull the bar down to your chest, elbows going down and back.",
      "Let it rise slowly until your arms are straight again.",
      "Do not pull the bar behind your neck."
    ],
    tip: "Think of pulling with your elbows, not your hands."
  },
  row: {
    name: "Seated Cable Row",
    tag: "Cable · Back",
    svg: SVG.row,
    look: "A low cable with a handle, and a seat or bench to sit on.",
    steps: [
      "Sit with your feet on the footrest, knees slightly bent.",
      "Hold the handle and pull it to your stomach.",
      "Squeeze your shoulder blades together for one second.",
      "Let it go back slowly. Do not rock your body."
    ],
    tip: "Keep your back straight and chest up the whole time."
  },
  shoulderpress: {
    name: "Shoulder Press Machine",
    tag: "Machine · Shoulders",
    svg: SVG.shoulderpress,
    look: "A seat with two handles at shoulder height that you push up.",
    steps: [
      "Sit with your back against the pad.",
      "Hold the handles at shoulder height, palms facing forward.",
      "Push up until your arms are almost straight.",
      "Lower slowly back to shoulder height."
    ],
    tip: "Start light. Shoulders need time to get used to this."
  },
  legcurl: {
    name: "Leg Curl Machine",
    tag: "Machine · Back of legs",
    svg: SVG.legcurl,
    look: "A bench you lie face down on, with a roller behind your ankles.",
    steps: [
      "Lie face down with the roller just above your heels.",
      "Bend your knees and pull your heels towards your hips.",
      "Hold for a second, then lower slowly.",
      "Keep your hips flat on the bench."
    ],
    tip: "Small movement is fine. Do not swing the weight up."
  },
  legextension: {
    name: "Leg Extension Machine",
    tag: "Machine · Front of legs",
    svg: SVG.legextension,
    look: "A seat with a padded roller in front of your shins.",
    steps: [
      "Sit and put the roller on your shins, just above the ankles.",
      "Straighten your legs until your knees are almost locked.",
      "Pause, then lower slowly.",
      "Hold the side handles so you stay in the seat."
    ],
    tip: "If you feel pain behind the kneecap, use very light weight or skip it."
  },
  squat: {
    name: "Goblet Squat (Dumbbell)",
    tag: "Free weight · Legs",
    svg: SVG.squat,
    look: "One dumbbell held with both hands in front of your chest.",
    steps: [
      "Hold one dumbbell at your chest with both hands.",
      "Stand with feet a little wider than your hips.",
      "Sit down between your heels, chest up.",
      "Stand back up and squeeze your hips."
    ],
    tip: "Week one can be with no dumbbell at all. Learn the movement first."
  },
  incline: {
    name: "Incline Dumbbell Press",
    tag: "Free weight · Chest",
    svg: SVG.dumbbell,
    look: "A bench set at a slope, plus two dumbbells.",
    steps: [
      "Set the bench to a low slope, not straight up.",
      "Lie back with one dumbbell in each hand at chest level.",
      "Push both up until your arms are almost straight.",
      "Lower slowly until you feel a stretch."
    ],
    tip: "Ask the trainer to help you set the bench the first time."
  },
  hipthrust: {
    name: "Glute Bridge",
    tag: "Floor · Hips",
    svg: SVG.bench,
    look: "No machine. You lie on a mat on the floor.",
    steps: [
      "Lie on your back, knees bent, feet flat on the floor.",
      "Push your hips up until your body is a straight line.",
      "Squeeze your hips at the top for one second.",
      "Lower slowly and repeat."
    ],
    tip: "You should feel this in your hips and back of legs, not your lower back."
  },
  calf: {
    name: "Calf Raise",
    tag: "Machine or step",
    svg: SVG.calf,
    look: "A calf machine, or just the edge of a step.",
    steps: [
      "Stand with the front of your feet on a step or plate.",
      "Rise up on your toes as high as you can.",
      "Pause at the top, then lower slowly.",
      "Hold something for balance if you need to."
    ],
    tip: "Slow down. This one works best when it is not rushed."
  },
  deadbug: {
    name: "Dead Bug",
    tag: "Floor · Core",
    svg: SVG.mat,
    look: "Just a mat on the floor. No machine.",
    steps: [
      "Lie on your back, arms up, knees bent at 90 degrees.",
      "Slowly stretch one arm back and the opposite leg out.",
      "Keep your lower back pressed to the floor.",
      "Come back and change sides."
    ],
    tip: "Small and slow is the point. Your back must not arch."
  },
  plank: {
    name: "Plank",
    tag: "Floor · Core",
    svg: SVG.mat,
    look: "A mat on the floor.",
    steps: [
      "Rest on your forearms and toes.",
      "Keep your body in one straight line from head to heels.",
      "Breathe normally and hold.",
      "Stop the moment your hips drop or your back sags."
    ],
    tip: "Start with 20 seconds. Longer is not better than straight."
  },
  sideplank: {
    name: "Side Plank",
    tag: "Floor · Core",
    svg: SVG.mat,
    look: "A mat on the floor.",
    steps: [
      "Lie on one side, resting on your forearm.",
      "Lift your hips so your body is a straight line.",
      "Hold, then change sides.",
      "Keep your shoulder directly above your elbow."
    ],
    tip: "Bend your knees if the full version is too hard."
  },
  rdl: {
    name: "Dumbbell Romanian Deadlift",
    tag: "Free weight · Back of legs",
    svg: SVG.dumbbell,
    look: "Two dumbbells held in front of your thighs.",
    steps: [
      "Stand tall with a dumbbell in each hand.",
      "Push your hips back and slide the weights down your legs.",
      "Stop when you feel a stretch behind your knees.",
      "Stand up by squeezing your hips."
    ],
    tip: "Back stays straight. This is a hip movement, not a back bend."
  },
  pushup: {
    name: "Incline Push-up",
    tag: "Bodyweight · Chest",
    svg: SVG.pushup,
    look: "A bench or a low table. Easier than a floor push-up.",
    steps: [
      "Put both hands on the bench, a little wider than shoulders.",
      "Keep your body straight and lower your chest to the bench.",
      "Push back up.",
      "Too easy? Use a lower bench. Too hard? Use a higher one."
    ],
    tip: "Keep your hips level with your shoulders."
  },
  facepull: {
    name: "Face Pull",
    tag: "Cable · Upper back",
    svg: SVG.cable,
    look: "A cable with a rope handle, set high.",
    steps: [
      "Hold the rope with both hands, arms straight out.",
      "Pull the rope towards your face, elbows high.",
      "Squeeze your upper back, then go back slowly.",
      "Use light weight."
    ],
    tip: "Great for posture and for shoulders that sit at a desk."
  },
  arms: {
    name: "Dumbbell Curl + Tricep Pushdown",
    tag: "Dumbbell and cable · Arms",
    svg: SVG.dumbbell,
    look: "Two dumbbells, and a cable with a straight bar.",
    steps: [
      "Curl: hold dumbbells at your sides, bend your elbows up, lower slowly.",
      "Pushdown: hold the cable bar, elbows tight to your sides, push down.",
      "Do one after the other, that is one round.",
      "Keep your elbows still in both."
    ],
    tip: "Light weight, no swinging."
  },
  walk: {
    name: "Treadmill Walk",
    tag: "Cardio",
    svg: SVG.treadmill,
    look: "A treadmill, or walk outside if you prefer.",
    steps: [
      "Start slow for 2 minutes to warm up.",
      "Walk at a speed where you can still talk.",
      "Keep your back straight, do not hold the handles and lean.",
      "Slow down for the last 2 minutes."
    ],
    tip: "If your legs or feet hurt more than a normal tired feeling, stop and tell the doctor."
  }
};

/* ---- three training days ---- */
const PLAN_DAYS = [
  {
    key: "A",
    title: "Day A · Push and Legs",
    focus: "Chest, back, shoulders, legs",
    items: [
      { id: "legpress", sets: 3, reps: "12" },
      { id: "chestpress", sets: 3, reps: "10" },
      { id: "latpulldown", sets: 3, reps: "10" },
      { id: "shoulderpress", sets: 2, reps: "12" },
      { id: "legcurl", sets: 2, reps: "12" },
      { id: "plank", sets: 3, reps: "20-30 sec" }
    ]
  },
  {
    key: "B",
    title: "Day B · Pull and Squat",
    focus: "Back, chest, hips, core",
    items: [
      { id: "squat", sets: 3, reps: "12" },
      { id: "row", sets: 3, reps: "10" },
      { id: "incline", sets: 3, reps: "10" },
      { id: "hipthrust", sets: 2, reps: "12" },
      { id: "calf", sets: 2, reps: "15" },
      { id: "deadbug", sets: 2, reps: "10 each side" }
    ]
  },
  {
    key: "C",
    title: "Day C · Full Body Mix",
    focus: "Legs, arms, shoulders, core",
    items: [
      { id: "legextension", sets: 3, reps: "12" },
      { id: "rdl", sets: 3, reps: "10" },
      { id: "pushup", sets: 2, reps: "10" },
      { id: "facepull", sets: 2, reps: "12" },
      { id: "arms", sets: 2, reps: "12 each" },
      { id: "sideplank", sets: 2, reps: "20 sec each side" }
    ]
  }
];

const WARMUP = [
  "Walk on the treadmill for 5 minutes, easy speed.",
  "Arm circles, 10 each way.",
  "Shoulder rolls, 10 each way.",
  "Hip circles, 10 each way.",
  "Bodyweight squats, 10 slow reps.",
  "Empty bar or light handle pulls, 10 reps."
];

/* ---- 12 week blocks ---- */
const BLOCKS = [
  { from: 1, to: 2, name: "Learn the machines", weight: "Light weight. You should finish every set easily and still have 3-4 reps left in you.", walk: 15, extra: "Nothing extra this week. Just learn where every machine is and how it feels." },
  { from: 3, to: 4, name: "Add a little weight", weight: "Same sets. On the last set, add a small plate so the last 2 reps are hard.", walk: 20, extra: "Add one more round to leg press and lat pulldown." },
  { from: 5, to: 6, name: "Build", weight: "Go up a little whenever you finish all reps with good form.", walk: 25, extra: "Add one set to the first two exercises of each day." },
  { from: 7, to: 8, name: "Push", weight: "Heavier, 8-10 reps. Last set should be hard but still clean.", walk: 30, extra: "Keep everything else the same. Sleep and food matter most now." },
  { from: 9, to: 9, name: "Easy week", weight: "Half the sets, light weight. This week is for recovery, not records.", walk: 30, extra: "Deload week. Do not skip it, this is when your body catches up." },
  { from: 10, to: 12, name: "Finish strong", weight: "Back to the week 7-8 weights, then push a little more each week.", walk: 30, extra: "Take a photo and your weight on day 1 of week 10 to compare." }
];

/* ---- diet ---- */
const DIET = {
  kcal: 1800,
  protein: 115,
  note: "About 1800 calories and 115 g protein a day. Slow fat loss, about 0.4 kg a week. Not a crash diet.",
  meals: [
    {
      id: "m1", time: "7:30 am", title: "Breakfast",
      kcal: 450, protein: 32,
      items: ["3 eggs, bhurji or boiled (2 full + 1 white)", "2 roti", "1 glass milk, 250 ml (toned)"],
      swap: "No eggs today? 100 g paneer or 2 katoris curd + 1 extra roti."
    },
    {
      id: "m2", time: "10:30 am", title: "Mid morning",
      kcal: 170, protein: 7,
      items: ["1 fruit (apple, guava, orange, papaya)", "20 g roasted chana"],
      swap: "Any local fruit in season. Not juice."
    },
    {
      id: "m3", time: "1:30 pm", title: "Lunch",
      kcal: 600, protein: 38,
      items: ["1 katori dal", "100 g chicken, or 100 g paneer, or 30 g soya chunks", "2 roti", "1 small katori rice (optional)", "Sabzi and salad", "100 g curd"],
      swap: "Veg day: paneer or soya instead of chicken. Keep the dal."
    },
    {
      id: "m4", time: "5:00 pm", title: "Evening",
      kcal: 180, protein: 12,
      items: ["1 boiled egg", "25 g peanuts or chana", "Tea without sugar"],
      swap: "Roasted chana if you are outside."
    },
    {
      id: "m5", time: "8:30 pm", title: "Dinner",
      kcal: 420, protein: 33,
      items: ["150 g chicken or fish, or 100 g paneer, or 50 g soya", "2 roti", "Sabzi and salad"],
      swap: "Keep dinner light on rice. Roti and sabzi is enough."
    }
  ],
  rules: [
    "Water: 3 litres a day. Keep a bottle with you.",
    "No cold drinks, no packaged juice, no sugar in tea.",
    "Fried food: once a week at most.",
    "Eat slowly. Stop when you are 80 percent full.",
    "Protein at every meal. That is what keeps you full and keeps muscle.",
    "One free meal a week is fine. Do not turn it into a free day."
  ],
  cheap: ["Eggs", "Dal and chana", "Soya chunks", "Milk and curd", "Paneer", "Peanuts", "Chicken (small quantity is enough)", "Seasonal sabzi and fruit"],
  avoid: ["Imported supplements and fat burners", "Protein powders you cannot afford", "Packaged diet food", "Detox teas"]
};

const GUIDE = [
  { h: "Put it on your phone", p: "Open the link in Chrome, tap the three dots at the top right, then Add to Home screen. On iPhone use Safari, tap Share, then Add to Home Screen. After that open it from that icon. It works without internet too." },
  { h: "How to use this app", p: "Open it before the gym. Tap today's workout, look at each machine picture and read the how-to. Tick every exercise you finish. Then tap Finish workout. That is all you have to do." },
  { h: "What to do on non-gym days", p: "Walk. Start with 15 minutes and add 5 minutes every two weeks. On the app, tick the walk and your streak keeps going." },
  { h: "Your leg pain, please read", p: "Tired legs after walking is normal in the start. But see a doctor before you train hard if: the pain stays even when you rest, there is swelling, numbness or tingling, the knee locks or clicks with pain, or the pain gets worse every week instead of better. If walking starts to hurt more, stop the walking and get checked. This app is not a doctor and cannot examine you." },
  { h: "Form before weight", p: "First two weeks are for learning. If a machine feels wrong, ask the gym trainer to show you once. Every good gym has one, and asking is free." },
  { h: "Weigh yourself properly", p: "Same time every day, morning, after the toilet, before food. One day means nothing. Look at the weekly average." },
  { h: "Sleep", p: "7 to 8 hours. Without sleep you will feel weak, hungry and you will not recover." },
  { h: "Your data", p: "Everything you enter stays on this phone, in this browser. Nothing is uploaded anywhere. Do not clear browser data for this site, or your history goes." }
];

const APP_INFO = { version: "1.0", built: "31 Dec 2026" };
