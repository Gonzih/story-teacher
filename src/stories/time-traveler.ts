import { StorySegment, StoryType } from './types.js';

const segments: StorySegment[] = [
  // === ANCIENT EGYPT ===
  {
    id: 'tt-1',
    intro: "ZZZAP! Your time machine lands with a thud on hot golden sand. You step out and gasp — you're in Ancient Egypt, about 2500 BCE! The Great Pyramid of Giza looms before you, its white limestone casing glittering in the fierce sun. A young scribe named Kha runs over, papyrus scroll in hand. 'Traveler from the future! You must help me answer a riddle for the Pharaoh!'",
    question: "Kha unrolls the papyrus dramatically. 'The Pharaoh commands: the Egyptians built enormous triangular structures as tombs for rulers. What are these famous structures called, and why were they made so tall?'",
    hint: "These structures are still standing today in Egypt and are one of the Seven Wonders of the Ancient World. Think triangular, massive, and made of stone!",
    correctContinuation: "Kha practically dances! 'Pyramids! Correct, traveler! The great Pharaohs built them as tombs to protect their bodies for the afterlife and to show their power to the gods and all of Egypt!' The Pharaoh's herald blows a trumpet and waves you toward the palace. You've earned an audience with Pharaoh Khufu himself!",
    incorrectContinuation: "Kha whispers helpfully. 'They are called pyramids! These massive triangular stone tombs protected the Pharaoh's mummified body and treasures for the journey into the afterlife. The bigger the pyramid, the more powerful and godlike the Pharaoh. They were built by tens of thousands of skilled workers!'",
    objective: { subject: 'history', gradeLevel: 3, concept: 'Ancient Egyptian pyramids', commonCoreStandard: 'CCSS.ELA-LITERACY.RH.4-5.3' },
    difficulty: 'easy',
    ageGroups: ['8-12', '8-10'],
  },
  {
    id: 'tt-2',
    intro: "Inside the palace, Pharaoh Khufu sits on a golden throne, looking both magnificent and surprisingly friendly for someone who commands an empire. His advisor, the wise Imhotep (not the mummy — a different one), brings forward a scroll. 'Great Pharaoh, this time-traveler helped us!' Khufu leans forward with curiosity: 'Then let them answer another question!'",
    question: "Pharaoh Khufu asks: 'The Nile River floods every year, washing away our farmland boundaries. To fix this, Egyptian scribes invented a system of writing numbers and measuring land. What was the Egyptian writing system called?'",
    hint: "Egyptian writing used pictures and symbols. The word starts with 'hiero-' and includes 'glyphs' — meaning picture carvings.",
    correctContinuation: "Khufu claps! 'Hieroglyphics! Even a child from the future knows our great writing!' The walls of the palace seem to come alive — the carved symbols glow gold, and a scribe quickly adds YOUR arrival to the official record using hieroglyphics. You watch your name being written in this ancient script — how amazing!",
    incorrectContinuation: "Imhotep draws some symbols in the sand. 'They are called hieroglyphics! Each symbol represented a sound, object, or idea. Scribes spent years learning all 700+ symbols. Ordinary people couldn't read — it was a powerful skill. The word comes from Greek meaning 'sacred carvings'.'",
    objective: { subject: 'history', gradeLevel: 3, concept: 'hieroglyphics', commonCoreStandard: 'CCSS.ELA-LITERACY.RH.4-5.3' },
    difficulty: 'easy',
    ageGroups: ['8-12', '8-10'],
  },

  // === MEDIEVAL EUROPE ===
  {
    id: 'tt-3',
    intro: "ZZZAP! The time machine leaps forward to Medieval Europe, 1215 CE! You land in England with a SPLASH — right in a muddy field. But wait — there's a great commotion at the river! Nobles in fine clothes are arguing with a king who looks very put out. A monk rushes over and grabs your arm. 'You've arrived at a historic moment! The nobles are forcing King John to sign an important document!'",
    question: "The monk speaks in hushed, excited tones. 'This document will limit the king's power and protect the rights of nobles — and eventually all people! It will become one of the foundations of democracy and law. Do you know what this document is called?'",
    hint: "The name is Latin for 'Great Charter'. It starts with 'Magna' (great) and ends with 'Carta' (charter/document).",
    correctContinuation: "The monk nearly faints with excitement. 'The Magna Carta — you know your history!' You watch as King John, looking rather grumpy, presses his royal seal into the document. The monk whispers: 'This moment will echo for 800 years! Future constitutions — including America's — will be influenced by what happens right here, right now!' A chill runs down your spine.",
    incorrectContinuation: "The monk holds up the scroll reverently. 'It is the Magna Carta — Latin for Great Charter! King John is forced to agree that even kings must follow the law. It guaranteed rights, established that no one could be imprisoned without trial, and planted the first seeds of democracy in England!'",
    objective: { subject: 'history', gradeLevel: 5, concept: 'Magna Carta', commonCoreStandard: 'CCSS.ELA-LITERACY.RH.6-8.3' },
    difficulty: 'medium',
    ageGroups: ['8-12', '8-10', '11-12'],
  },
  {
    id: 'tt-4',
    intro: "You're still in Medieval Europe but have jumped to a magnificent castle! The drawbridge lowers for you with a great CREAK and THUD. Lady Eleanor, the castle's historian (an unusual job for the 12th century, she admits), meets you at the gate. 'A time traveler! Wonderful — you can help me settle an argument about how this whole feudal system works.'",
    question: "Lady Eleanor spreads out a diagram shaped like a triangle. 'Medieval society was organized in a FEUDAL SYSTEM. At the very top was the King, at the bottom were the serfs — peasants who farmed the land. In between were lords, nobles, and knights. What did knights pledge to their lord in exchange for land?'",
    hint: "Knights made a formal promise of loyalty and military service. This solemn pledge is called an 'oath of...' Think of a word meaning loyalty and sworn duty.",
    correctContinuation: "Lady Eleanor applauds! 'Allegiance — or fealty! An oath of loyalty! The knight kneels, swears to fight for his lord, and in return receives land called a fief. This web of oaths held medieval society together!' A real knight rides by at that very moment, nods at you respectfully, and you feel very much part of history.",
    incorrectContinuation: "Eleanor explains warmly. 'They pledged fealty — an oath of loyalty! The knight knelt before his lord and swore: military service in exchange for land. The lord owed the king loyalty too. This created a pyramid of obligations. Break the oath and you could lose everything — including your honor.'",
    objective: { subject: 'history', gradeLevel: 5, concept: 'feudal system', commonCoreStandard: 'CCSS.ELA-LITERACY.RH.6-8.3' },
    difficulty: 'medium',
    ageGroups: ['8-12', '8-10', '11-12'],
  },

  // === AMERICAN REVOLUTION ===
  {
    id: 'tt-5',
    intro: "ZZZAP! Boston, 1775! The air smells of salt water and something is definitely about to happen. A young patriot named James runs up to you, out of breath. 'Are you the new courier? No matter — you need to understand what's happening here or you'll never make it past the Redcoat patrols!' He leads you into a shadowy tavern where a group of colonists huddle around a map.",
    question: "James whispers urgently. 'We're fighting for independence! The colonies are angry — England keeps taxing us but won't give us seats in Parliament. What is the famous phrase the colonists use to describe this injustice — taxation without what?'",
    hint: "The colonists felt it was unfair to be taxed by a government they had no vote in. The phrase ends with a word meaning 'voice in government' or 'having a say in the laws'.",
    correctContinuation: "'Representation! Taxation without representation!' James pounds the table. 'Exactly! If England can tax us, we deserve a voice in making those laws! That principle — that government needs the consent of the governed — will become the foundation of the new nation!' You feel the electricity of history in the making all around you.",
    incorrectContinuation: "James lowers his voice. 'Taxation without representation! We pay taxes to England, yet we have NO seats in the British Parliament — no say in the laws that govern us. The colonists believe this is fundamentally unjust. No taxation without representation! It will become the rallying cry of the Revolution.'",
    objective: { subject: 'history', gradeLevel: 5, concept: 'American Revolution causes', commonCoreStandard: 'CCSS.ELA-LITERACY.RH.6-8.8' },
    difficulty: 'medium',
    ageGroups: ['8-12', '8-10', '11-12'],
  },
  {
    id: 'tt-6',
    intro: "You've jumped to Philadelphia, 1776! The Continental Congress is in session and the air crackles with history. Through the window of Independence Hall, you can see Thomas Jefferson hunched over a desk, quill scratching furiously. A delegate named Hannah (history will remember her — trust this story!) slips you a note: 'Do you know what Jefferson is writing?'",
    question: "Jefferson is drafting the most important document in American history. It will declare that all men are created equal and list the colonists' grievances against King George III. What document is Thomas Jefferson writing in 1776?",
    hint: "This document 'declares' America's 'independence' from Britain. It was adopted on July 4, 1776 — a date Americans still celebrate!",
    correctContinuation: "Hannah squeezes your arm! 'The Declaration of Independence! On July 4th, 1776, this document will be adopted and a new nation born!' Through the window, you see Jefferson stand up, looking exhausted but proud. You've witnessed the actual writing of the Declaration of Independence. Your time machine pulses — you carry this memory into every future.",
    incorrectContinuation: "Hannah beams. 'The Declaration of Independence! Jefferson wrote that governments must protect people's rights to life, liberty, and the pursuit of happiness. If they fail, the people can replace them. Adopted July 4, 1776 — America's birthday! 56 delegates signed it, risking their lives for this idea.'",
    objective: { subject: 'history', gradeLevel: 5, concept: 'Declaration of Independence', commonCoreStandard: 'CCSS.ELA-LITERACY.RH.6-8.8' },
    difficulty: 'medium',
    ageGroups: ['8-12', '8-10', '11-12'],
  },
];

export const timeTraveler: StoryType = {
  id: 'time-traveler',
  name: 'The Time Traveler',
  description: "Climb into your time machine and zoom through history! Meet Pharaohs in Ancient Egypt, witness the signing of the Magna Carta, and stand beside the Founding Fathers as they write America's story.",
  ageGroups: ['8-10', '11-12'],
  subjects: ['history'],
  segments,
};
