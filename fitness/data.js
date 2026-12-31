/* Burhanuddin Fits - data. Short copy, photo keys. */
const ICONS = {
  legpress:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M40 118V96h56"/><path d="M40 96 34 62l30-10"/><path d="M96 96h24V60"/><path d="M120 60l52-26"/><path d="M164 26l22 14-14 16"/></svg>',
  chestpress:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M56 120V84h36v36"/><path d="M56 84V58h36"/><path d="M120 40v80"/><path d="M100 62h36"/><path d="M136 52v20"/><path d="M92 72l28-4"/><circle cx="104" cy="46" r="8"/></svg>',
  latpulldown:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M100 16v28"/><path d="M64 44h72"/><path d="M100 16h70"/><path d="M84 118V96h32v22"/><path d="M84 96 76 78l24-16"/><circle cx="100" cy="54" r="8"/></svg>',
  row:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M28 118h60"/><path d="M40 118V96"/><path d="M28 96h60"/><path d="M120 40v78"/><path d="M120 52l-16 8"/><path d="M104 60 92 76"/><circle cx="98" cy="66" r="8"/><path d="M92 72 74 92l-14 8"/></svg>',
  shoulderpress:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M60 120V92h32v28"/><path d="M60 92V66h32"/><circle cx="78" cy="52" r="9"/><path d="M70 62 58 40 40 30"/><path d="M86 62l14-22 18-10"/><path d="M34 34 46 26"/><path d="M112 34l12-8"/></svg>',
  legcurl:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M30 100h98"/><path d="M30 100v18"/><path d="M128 100v18"/><path d="M40 100v-8h34"/><circle cx="52" cy="82" r="9"/><path d="M60 88l36 8"/><circle cx="126" cy="92" r="11"/><path d="M126 82V62"/></svg>',
  legextension:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M40 120V74h24v46"/><circle cx="52" cy="60" r="9"/><path d="M56 68l40 18 24-20"/><circle cx="130" cy="60" r="10"/><path d="M40 92H20"/></svg>',
  squat:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M40 118h120"/><circle cx="96" cy="34" r="10"/><path d="M96 44v30"/><path d="M96 74 76 92"/><path d="M96 74l22 18"/><path d="M76 92v26"/><path d="M118 92v26"/><path d="M96 54l24-8"/><path d="M96 54l-24-8"/></svg>',
  incline:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M62 92h76"/><rect x="40" y="74" width="16" height="36" rx="4"/><rect x="144" y="74" width="16" height="36" rx="4"/><rect x="56" y="66" width="10" height="52" rx="3"/><rect x="134" y="66" width="10" height="52" rx="3"/><path d="M84 46h32"/><path d="M92 46V30"/><path d="M108 46V30"/></svg>',
  hipthrust:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M40 112h56"/><path d="M40 112v12"/><path d="M96 112v12"/><circle cx="58" cy="98" r="9"/><path d="M66 104h32"/><path d="M98 104l16-16 12 8"/><path d="M126 96l10 12"/></svg>',
  calf:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M40 116h100"/><path d="M76 116V96h16"/><circle cx="92" cy="62" r="9"/><path d="M92 71v21"/><path d="M92 92l-8 20"/><path d="M92 92l12 20"/><path d="M92 78l18 6"/><path d="M92 78l-18 6"/></svg>',
  deadbug:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M24 112h152"/><circle cx="58" cy="76" r="9"/><path d="M66 82l42 14"/><path d="M108 96h24"/><path d="M66 82 52 100"/><path d="M50 100l-6 10"/><path d="M132 96l14 14"/></svg>',
  plank:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M24 112h152"/><circle cx="52" cy="72" r="9"/><path d="M60 80l50 16"/><path d="M110 96h36"/><path d="M60 80 54 100l6 10"/><path d="M146 96l8 14"/><path d="M100 92v20"/></svg>',
  sideplank:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M24 112h152"/><circle cx="52" cy="64" r="9"/><path d="M60 72l48 24"/><path d="M108 96l34 12"/><path d="M60 72 56 92l6 18"/><path d="M142 108l6 4"/></svg>',
  rdl:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M62 92h76"/><rect x="40" y="74" width="16" height="36" rx="4"/><rect x="144" y="74" width="16" height="36" rx="4"/><rect x="56" y="66" width="10" height="52" rx="3"/><rect x="134" y="66" width="10" height="52" rx="3"/><path d="M84 46h32"/></svg>',
  pushup:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M24 112h152"/><circle cx="52" cy="72" r="9"/><path d="M60 80l50 16"/><path d="M110 96h36"/><path d="M60 80 54 100l6 10"/><path d="M146 96l8 14"/><path d="M100 92v20"/></svg>',
  facepull:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M140 16v108"/><path d="M124 124h32"/><circle cx="140" cy="26" r="8"/><path d="M133 26l-21 18"/><path d="M112 44v14"/><path d="M104 58h16"/><path d="M84 70v50"/><path d="M76 120h16"/></svg>',
  arms:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M62 92h76"/><rect x="40" y="74" width="16" height="36" rx="4"/><rect x="144" y="74" width="16" height="36" rx="4"/><rect x="56" y="66" width="10" height="52" rx="3"/><rect x="134" y="66" width="10" height="52" rx="3"/></svg>',
  walk:'<svg viewBox="0 0 200 140" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M30 108h120v10H30z"/><path d="M150 108V44l20-4"/><path d="M158 40l20-4"/><path d="M46 100V84l12-8"/><circle cx="54" cy="66" r="8"/><path d="M58 74l12 18-8 8"/><path d="M70 92l14 8"/></svg>'
};

const EX = {
  legpress:{n:"Leg Press",p:null,ic:"legpress",st:["Sit, feet on plate","Push away slowly","Bend knees back down","Never lock your knees"]},
  chestpress:{n:"Chest Press",p:null,ic:"chestpress",st:["Sit, back on pad","Handles at chest height","Push forward, almost straight","Come back slow"]},
  latpulldown:{n:"Lat Pulldown",p:"img/latpulldown.jpg",ic:"latpulldown",st:["Grip wider than shoulders","Pull bar to chest","Elbows down and back","Let it rise slow"]},
  row:{n:"Seated Row",p:null,ic:"row",st:["Sit, knees slightly bent","Pull handle to stomach","Squeeze shoulder blades","Go back slow"]},
  shoulderpress:{n:"Shoulder Press",p:null,ic:"shoulderpress",st:["Sit against back pad","Handles at shoulder height","Push up, almost straight","Lower slow"]},
  legcurl:{n:"Leg Curl",p:null,ic:"legcurl",st:["Lie face down","Roller above heels","Curl heels to hips","Hips stay flat"]},
  legextension:{n:"Leg Extension",p:null,ic:"legextension",st:["Sit, roller on shins","Straighten legs almost fully","Pause, lower slow","Hold side handles"]},
  squat:{n:"Goblet Squat",p:null,ic:"squat",st:["Dumbbell at your chest","Feet a little wide","Sit down between heels","Stand, squeeze hips"]},
  incline:{n:"Dumbbell Press",p:null,ic:"incline",st:["Bench on low slope","Dumbbells at your chest","Push both up together","Lower slow"]},
  hipthrust:{n:"Glute Bridge",p:null,ic:"hipthrust",st:["Lie down, knees bent","Push hips up high","Squeeze at the top","Lower slow"]},
  calf:{n:"Calf Raise",p:null,ic:"calf",st:["Toes on a step","Rise on toes, high","Pause, lower slow","Hold for balance"]},
  deadbug:{n:"Dead Bug",p:null,ic:"deadbug",st:["On back, arms up","One arm, other leg out","Back pressed to floor","Slow, change sides"]},
  plank:{n:"Plank",p:null,ic:"plank",st:["Forearms and toes","Body in one straight line","Breathe and hold","Stop if hips drop"]},
  sideplank:{n:"Side Plank",p:null,ic:"sideplank",st:["On one forearm","Lift hips in line","Hold, change sides","Shoulder over elbow"]},
  rdl:{n:"Dumbbell Deadlift",p:null,ic:"rdl",st:["Dumbbells at your thighs","Push your hips back","Weights slide down legs","Stand, squeeze hips"]},
  pushup:{n:"Bench Push-up",p:null,ic:"pushup",st:["Hands on a bench","Body straight","Lower chest to bench","Push back up"]},
  facepull:{n:"Face Pull",p:null,ic:"facepull",st:["Rope set high","Pull rope to your face","Elbows stay high","Light weight only"]},
  arms:{n:"Curl + Pushdown",p:null,ic:"arms",st:["Curl dumbbells up","Elbows stay still","Push cable down","One after the other"]},
  walk:{n:"Walk",p:null,ic:"walk",st:["Start slow, 2 minutes","Speed you can talk at","Back straight, no leaning","Slow down at the end"]}
};

const PLAN_DAYS = [
  {k:"A",n:"DAY A",t:"Push and Legs",items:[
    {id:"legpress",s:3,r:"12"},{id:"chestpress",s:3,r:"10"},{id:"latpulldown",s:3,r:"10"},
    {id:"shoulderpress",s:2,r:"12"},{id:"legcurl",s:2,r:"12"},{id:"plank",s:3,r:"25s"}]},
  {k:"B",n:"DAY B",t:"Pull and Squat",items:[
    {id:"squat",s:3,r:"12"},{id:"row",s:3,r:"10"},{id:"incline",s:3,r:"10"},
    {id:"hipthrust",s:2,r:"12"},{id:"calf",s:2,r:"15"},{id:"deadbug",s:2,r:"10"}]},
  {k:"C",n:"DAY C",t:"Full Body Mix",items:[
    {id:"legextension",s:3,r:"12"},{id:"rdl",s:3,r:"10"},{id:"pushup",s:2,r:"10"},
    {id:"facepull",s:2,r:"12"},{id:"arms",s:2,r:"12"},{id:"sideplank",s:2,r:"20s"}]}
];

const BLOCKS = [
  {from:1,to:2,n:"Learn",line:"Light weight. Learn every machine.",walk:15},
  {from:3,to:4,n:"Add",line:"Small plate on the last set.",walk:20},
  {from:5,to:6,n:"Build",line:"One extra set, first two moves.",walk:25},
  {from:7,to:8,n:"Push",line:"Heavier, 8 to 10 reps.",walk:30},
  {from:9,to:9,n:"Easy",line:"Half the sets. Recovery week.",walk:30},
  {from:10,to:12,n:"Finish",line:"Back to week 7 weight, then more.",walk:30}
];

const MEALS = [
  {id:"m1",t:"Breakfast",time:"7:30",food:"3 eggs + 2 roti + milk",kcal:450,p:32,e:"🥚",swap:"Veg: paneer instead"},
  {id:"m2",t:"Mid morning",time:"10:30",food:"Fruit + roasted chana",kcal:170,p:7,e:"🍎",swap:"Any fruit in season"},
  {id:"m3",t:"Lunch",time:"1:30",food:"Dal + chicken + 2 roti",kcal:600,p:38,e:"🍛",swap:"Veg: paneer or soya"},
  {id:"m4",t:"Evening",time:"5:00",food:"Egg + peanuts + tea",kcal:180,p:12,e:"☕",swap:"Chana if outside"},
  {id:"m5",t:"Dinner",time:"8:30",food:"Chicken + 2 roti + sabzi",kcal:420,p:33,e:"🍗",swap:"Fish or paneer"}
];

const DIET = {kcal:1800,protein:115};

const HABITS = [
  {id:"walk",t:"Walk done",e:"🚶"},
  {id:"water",t:"Water 3 litres",e:"💧"},
  {id:"nosugar",t:"No sugar drink",e:"🥤"},
  {id:"sleep",t:"Sleep 7 hours",e:"😴"}
];

const GUIDE = [
  {b:"How it works",p:"Open it before the gym. Tap a move to see the machine. Tick what you finish."},
  {b:"Rest days",p:"Walk. 15 minutes now, up to 30 by week 7."},
  {b:"Leg pain",p:"See a doctor before training hard if pain stays at rest, there is swelling, numbness, or it gets worse every week. Stop walking if it hurts more. This app is not a doctor."},
  {b:"Food rules",p:"3 litres water. 7 to 8 hours sleep. No cold drinks. No sugar in tea. Fried food once a week."},
  {b:"Install",p:"Chrome, three dots, Add to Home screen. Works offline after that."},
  {b:"Your data",p:"Weight, ticks and photos stay on this phone only. Nothing is uploaded."}
];

const CREDITS = "Photos: Wikimedia Commons and Openverse, free licensed (CC). App by Instinct for Burhanuddin Raja. v2.0";
