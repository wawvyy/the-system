/* ============================================================
   THE SYSTEM — Story, Act I: "The Last Lantern"
   Scenes unlock with Resolve (earned from quests/gates) and level.
   Text entries: string, or { if: (s) => bool, t: string }.
   {name} is replaced with the player's name.
   ============================================================ */
(function () {
  'use strict';

  const CAST = {
    ines: { n: 'Ines Valcourt', role: 'Clinic medic · D-Rank healer', color: '#3fe0c5', seed: 1207, hair: 'bob', acc: 'scar' },
    kaito: { n: 'Kaito Brennan-Mori', role: 'Ironbough heir · C-Rank', color: '#ffc24d', seed: 8812, hair: 'spiky', acc: 'earring' },
    oye: { n: 'Oyelaran "Oye" Adeyemi', role: 'Broker · Lost & Found', color: '#ff8a3d', seed: 4419, hair: 'locs', acc: 'glasses' },
    seraphine: { n: 'Seraphine Holt', role: 'Covenant Guild master', color: '#ff3b5c', seed: 6603, hair: 'long', acc: 'none' },
    teo: { n: 'Teo Valcourt', role: 'Former bearer', color: '#8fd0ff', seed: 3131, hair: 'short', acc: 'none' },
  };

  const ENEMIES = {
    ashmites: { n: 'Ashmite Swarm', hp: 34, atk: 5, rank: 'E', seed: 3110, w: { attack: 0.6, heavy: 0.15, guard: 0.25 }, intro: 'A carpet of grey, chittering bodies spills from the cracks.' },
    kaito_spar: { n: 'Kaito Brennan-Mori', hp: 58, atk: 7, rank: 'C', who: 'kaito', w: { attack: 0.5, heavy: 0.2, guard: 0.3 }, intro: 'Kaito rolls his shoulders. "I will go easy. Probably."' },
    matron: { n: 'The Hollow Matron', hp: 88, atk: 10, rank: 'B', seed: 77410, special: 'drain', w: { attack: 0.45, heavy: 0.2, guard: 0.15, special: 0.2 }, intro: 'Something tall unfolds from between the carriages, wearing a conductor\'s coat over too many ribs.' },
    enforcer: { n: 'Enforcer Haldis Rook', hp: 76, atk: 11, rank: 'C', who: 'enforcer', w: { attack: 0.5, heavy: 0.25, guard: 0.25 }, intro: 'Rook cracks her knuckles. Covenant brass gleams on every finger.' },
    sentinel: { n: 'Glass Sentinel', hp: 82, atk: 12, rank: 'B', seed: 55021, w: { attack: 0.5, heavy: 0.2, guard: 0.3 }, intro: 'The mirrored wall peels away and walks toward you.' },
    kaito_duel: { n: 'Kaito, Unrestrained', hp: 98, atk: 13, rank: 'B', who: 'kaito', w: { attack: 0.45, heavy: 0.3, guard: 0.25 }, intro: 'Gold light crawls up his arms. He is not holding back now.' },
    warden: { n: 'The Warden of Ash', hp: 150, atk: 14, rank: 'S', seed: 99991, special: 'storm', w: { attack: 0.4, heavy: 0.25, guard: 0.1, special: 0.25 }, intro: 'The ash takes the shape of a man carrying a lantern of his own. Its light is the color of a bruise.' },
    hollow: { n: 'Hollow {name}', hp: 0, atk: 0, rank: 'C', seed: 0, mirror: true, w: { attack: 0.5, heavy: 0.25, guard: 0.25 }, intro: 'It wears your face. It moves the way you move on the days you give up.' },
  };

  const CHAPTERS = [
    { id: 'P', n: 'Prologue', t: 'Night Shift', minLv: 1, start: 'p1' },
    { id: '1', n: 'Chapter 1', t: 'Rank Means Nothing', minLv: 2, start: 'c1a' },
    { id: '2', n: 'Chapter 2', t: 'The Broker', minLv: 4, start: 'c2a' },
    { id: '3', n: 'Chapter 3', t: 'Debts', minLv: 7, start: 'c3a' },
    { id: '4', n: 'Chapter 4', t: 'The Glass Tower', minLv: 10, start: 'c4a' },
    { id: '5', n: 'Chapter 5', t: 'The Ash Gate', minLv: 14, start: 'c5a' },
    { id: 'E', n: 'Epilogue', t: 'Eleven Lights', minLv: 14, start: 'ep' },
  ];

  const S = {
    /* ---------------- PROLOGUE ---------------- */
    p1: {
      ch: 'P', title: 'Night Shift', art: 'vista:nightshift',
      text: [
        `Gate 7-East closed six hours ago. The hunters got the glory. You get the mop.`,
        `Salvager. E-Rank. The lowest license the Association prints. Your job is to walk into a dead gate after the real hunters leave and haul out whatever didn't dissolve: mana crystals, broken weapons, sometimes people.`,
        `"Lower chamber's yours, {name}," says Foreman Dmitri, not looking up from his tablet. "Clock out by four or I dock you."`,
        `Down in the lower chamber, behind a collapsed wall, something is breathing cold light through the cracks.`,
      ],
      choices: [
        { t: 'Squeeze through the gap', to: 'p2' },
        { t: 'Radio it in first', to: 'p1b', eff: { set: ['reported'] } },
      ],
    },
    p1b: {
      ch: 'P', title: 'Not Paid For That', art: 'vista:nightshift',
      text: [
        `"Anomalous light, lower chamber," you report.`,
        `Static. Then Dmitri: "Is it a crystal? No? Then it's not on the manifest. Not paid for that. Sweep and get out."`,
        `The Association logs the call anyway. Somewhere, a database remembers your name for the first time.`,
        `You look at the gap. You squeeze through.`,
      ],
      next: 'p2',
    },
    p2: {
      ch: 'P', title: 'The Lantern', art: 'lantern',
      text: [
        `A round room that should not exist. The walls are fused bone, polished smooth. In the center, on a pedestal, sits a black iron lantern.`,
        `It burns without a flame. The light inside is blue and patient, like it has been waiting a long time for someone specific.`,
        `Carved around the pedestal, in a script you somehow read: TWELVE WERE LIT. ELEVEN FELL. CARRY ME FURTHER THAN THEY DID.`,
        `You touch it. The cold goes all the way up your arm and into your teeth.`,
        `[NOTICE] You have been selected as a Player.`,
        `The floor splits open beneath the pedestal, and the chittering starts.`,
      ],
      fight: { enemy: 'ashmites', win: 'p3', lose: 'p3' },
      eff: { set: ['hasLantern'] },
    },
    p3: {
      ch: 'P', title: 'Clinic 9', art: 'char:ines',
      eff: { met: 'ines' },
      text: [
        { if: (s) => s.lastFight === 'lose', t: `You wake to antiseptic and someone humming off-key. The last thing you remember is teeth. Lots of teeth.` },
        { if: (s) => s.lastFight !== 'lose', t: `You wake to antiseptic and someone humming off-key. The ashmites are dead. You remember killing them, and you remember it being easy, which is the scary part.` },
        `"Don't sit up." The medic is maybe your age, dark bob, a thin scar through one eyebrow, gloves stained to the wrist. Her badge reads INES VALCOURT · CLINIC 9.`,
        `"Salvager brought in at five a.m., no gate-rank injuries, and yet." She taps a monitor. "Your eyes were glowing blue in your sleep. Want to tell me why?"`,
      ],
      choices: [
        { t: 'Tell her the truth about the lantern', to: 'p4', eff: { aff: { ines: 2 }, set: ['toldInes'] } },
        { t: 'Make a joke and dodge it', to: 'p4', eff: { aff: { ines: 1 } } },
        { t: '"Must be a reaction to the anesthetic."', to: 'p4', eff: { set: ['liedInes'] } },
      ],
    },
    p4: {
      ch: 'P', title: 'Something Like Trust', art: 'char:ines',
      text: [
        { if: (s) => s.flags.toldInes, t: `She listens to the whole thing without interrupting. When you finish, she is very quiet. "A lantern," she says, like the word hurts. "Okay. Okay. Come back tomorrow. I'll want bloodwork."` },
        { if: (s) => !s.flags.toldInes && !s.flags.liedInes, t: `She snorts despite herself. "Fine. Keep your secrets, glow-stick. But you come back tomorrow for bloodwork."` },
        { if: (s) => s.flags.liedInes, t: `"I didn't give you anesthetic," she says flatly. Then she writes something on your chart and doesn't say another word.` },
        `On your way out, a blue window opens in the corner of your vision. Nobody else can see it.`,
        `[DAILY QUESTS ASSIGNED] Complete them. The Lantern is watching.`,
        `For the first time in years, someone is keeping score of you.`,
      ],
      end: 'P',
    },

    /* ---------------- CHAPTER 1 ---------------- */
    c1a: {
      ch: '1', title: 'Reassessment', art: 'vista:association',
      eff: { met: 'kaito' },
      text: [
        `The Hunter Association lobby is all marble and ego. You queue for a mana reassessment like the System told you to.`,
        `The reader is a crystal column. You press your palm to it. It flickers, stutters, and prints: RANK: ERROR.`,
        `Behind you, someone laughs. Tall, sharp jacket with the Ironbough crest, gold stud in one ear, a face that has never been told no. "Even the machine doesn't know what to do with you, salvager."`,
        `The clerk whispers his name like a warning: Kaito Brennan-Mori. Heir to the Ironbough guild. C-Rank at nineteen.`,
      ],
      choices: [
        { t: 'Fire back', check: { stat: 'WIL', dc: 12 }, to: 'c1b', fail: 'c1b', eff: { aff: { kaito: 1 }, set: ['wonBanter'] }, failEff: { set: ['lostBanter'] } },
        { t: 'Crush his handshake', check: { stat: 'STR', dc: 13 }, to: 'c1b', fail: 'c1b', eff: { set: ['impressedKaito'] }, failEff: { aff: { kaito: -1 } } },
        { t: 'Ignore him completely', to: 'c1b' },
      ],
    },
    c1b: {
      ch: '1', title: 'Back Alley', art: 'char:kaito',
      text: [
        { if: (s) => s.flags.wonBanter, t: `Your comeback lands. Half the lobby hears it. Kaito's ears go red, and then, strangely, he grins.` },
        { if: (s) => s.flags.lostBanter, t: `Your comeback comes out wrong. Somebody in the queue snickers. Kaito doesn't even bother answering.` },
        { if: (s) => s.flags.impressedKaito, t: `His knuckles pop under your grip. He hides the wince well. Not well enough.` },
        `He catches you outside, in the alley behind the Association. "An ERROR doesn't happen to salvagers. So either you're a fraud, or you're something new."`,
        `He drops his guild jacket on a dumpster. "Spar me. Right here. Prove which one."`,
      ],
      choices: [
        { t: 'Accept the spar', to: 'c1fight' },
        { t: 'Walk away — Ines is expecting you', to: 'c1walk', eff: { aff: { kaito: -1, ines: 1 }, set: ['declinedKaito'] } },
      ],
    },
    c1fight: {
      ch: '1', title: 'Spar', art: 'char:kaito',
      text: [`He moves like someone who has trained since he could walk. You move like someone who has been carrying rubble for three years.`],
      fight: { enemy: 'kaito_spar', win: 'c1win', lose: 'c1lose' },
    },
    c1win: {
      ch: '1', title: 'Not a Fraud', art: 'char:kaito',
      eff: { aff: { kaito: 2 }, set: ['beatKaito'], xp: 40 },
      text: [
        `He ends up on his back in a puddle, staring at the sky like it insulted him.`,
        `"Okay," he says finally. "Okay. Not a fraud." He takes your hand to get up and doesn't let go right away. "Ironbough runs raids every week. If you ever want to see a real gate, find me."`,
        `He walks off without his jacket. You realize, a block later, he left it on purpose.`,
      ],
      end: '1',
    },
    c1lose: {
      ch: '1', title: 'Stood Your Ground', art: 'char:kaito',
      eff: { aff: { kaito: 1 }, set: ['lostKaito'] },
      text: [
        `You hit the pavement. Twice. The third time, you get back up anyway, and he stops.`,
        `"You're bad at this," Kaito says. "But you don't stay down. That's not nothing." He tosses you a protein bar from his jacket. "Train. Then try me again."`,
        `It stings. It also feels like the start of something.`,
      ],
      end: '1',
    },
    c1walk: {
      ch: '1', title: 'Dinner at Clinic 9', art: 'char:ines',
      text: [
        `"Coward," Kaito calls after you. It bounces off.`,
        `Ines has instant noodles waiting in the break room and a blood sample kit she pretends not to be excited about. "Your mana count went up twelve percent since yesterday," she says. "That is not a thing that happens."`,
        { if: (s) => s.flags.toldInes, t: `"My brother's did, though," she adds, quietly. Then she changes the subject so fast it leaves skid marks.` },
        `You eat. She talks. It is the most normal evening you've had in a long time.`,
      ],
      end: '1',
    },

    /* ---------------- CHAPTER 2 ---------------- */
    c2a: {
      ch: '2', title: 'Lost & Found', art: 'char:oye',
      eff: { met: 'oye' },
      text: [
        `The pawnshop wedged between a noodle bar and a closed bank is called LOST & FOUND. You came in to sell a cracked crystal. The owner looks at your shadow instead of your crystal.`,
        `"That's not a lamp you're carrying, friend." Round glasses, locs tied back with copper wire, a smile like a closing deal. "That's a leash. Who's holding the other end is the interesting question."`,
        `Oyelaran Adeyemi. Everyone calls him Oye. He sells gate intel to guilds who don't ask where it comes from.`,
        `"There's a red gate in the old rail yard. Unregistered. Rich. I need someone who doesn't show up on Association scans." He slides a map across the counter. "Forty percent to me. Or you could be boring and report it."`,
      ],
      choices: [
        { t: 'Take the job (illegal, rich)', to: 'c2r1', eff: { aff: { oye: 2 }, set: ['redPath'] } },
        { t: 'Report it to the Association', to: 'c2l1', eff: { aff: { oye: -1 }, set: ['legalPath'] } },
        { t: 'First, make him explain the "leash"', check: { stat: 'INT', dc: 14 }, to: 'c2lore', fail: 'c2lorefail' },
      ],
    },
    c2lore: {
      ch: '2', title: 'The Leash', art: 'lantern',
      eff: { aff: { oye: 1 }, set: ['lanternLore'] },
      text: [
        `You don't let him change the subject. Eventually he sighs and pours two cups of something that smells like smoke and oranges.`,
        `"Twelve lanterns. Old as the gates. Each picks a bearer and feeds on their discipline. You do your work, it makes you stronger. You stop..." He taps the rim of his cup. "It eats you instead. Bearers who fall too far don't die. They become wardens. Things that live inside red gates."`,
        `"How do you know that?" He smiles. "I sold one, once. Long story. Bad ending."`,
        `He slides the map back toward you. "So. Rail yard?"`,
      ],
      choices: [
        { t: 'Take the job', to: 'c2r1', eff: { aff: { oye: 1 }, set: ['redPath'] } },
        { t: 'Report it', to: 'c2l1', eff: { set: ['legalPath'] } },
      ],
    },
    c2lorefail: {
      ch: '2', title: 'Smooth Talker', art: 'char:oye',
      text: [`Every question you ask, he answers with a better one. Ten minutes later you know nothing and somehow owe him a favor.`, `"So," he says. "Rail yard?"`],
      choices: [
        { t: 'Take the job', to: 'c2r1', eff: { aff: { oye: 1 }, set: ['redPath'] } },
        { t: 'Report it', to: 'c2l1', eff: { set: ['legalPath'] } },
      ],
    },
    c2r1: {
      ch: '2', title: 'The Rail Yard', art: 'gate:B:7741',
      text: [
        `The red gate hangs between two derailed freight cars, pulsing like an infected wound. No barricade, no Association tape. Nobody knows it's here except you and a pawnbroker.`,
        `Inside: a cathedral built out of rusted trains, carriages stacked into arches and spires. A departure board flickers with stations that don't exist.`,
        `NOW BOARDING: NOBODY. NOW BOARDING: NOBODY.`,
      ],
      fight: { enemy: 'matron', win: 'c2r2', lose: 'c2r2lose' },
    },
    c2r2: {
      ch: '2', title: 'Covenant Seal', art: 'gate:B:7741',
      eff: { set: ['knowsCovenant', 'beatMatron'], xp: 80, gold: 120, shade: { rank: 'B', seed: 77410, source: 'The Hollow Matron' } },
      text: [
        `The Matron comes apart into ash and ticket stubs. The Lantern drinks something from the air, and a new shape stirs in your shadow. You can bind it later.`,
        `Behind her throne of seats: a sigil burned into the steel. A hand holding a key. The Covenant Guild's mark.`,
        `"Someone opened this gate on purpose," you say. On the comms, Oye goes very quiet. "Covenant," he says. "Of course it's Covenant. Get out of there, {name}. Now."`,
      ],
      end: '2',
    },
    c2r2lose: {
      ch: '2', title: 'Dragged Out', art: 'char:oye',
      eff: { aff: { oye: -1 }, gold: -60, set: ['knowsCovenant'] },
      text: [
        `You wake up on the floor of LOST & FOUND, wrapped in a moving blanket. Oye is counting money that used to be yours.`,
        `"Rescue fee," he says. "Sixty. I'm being generous." He holds up a photo from his phone: a sigil burned into the gate's steel. A hand holding a key. "Someone opened that gate on purpose. Covenant Guild. Remember the name."`,
      ],
      end: '2',
    },
    c2l1: {
      ch: '2', title: 'Raid Roster', art: 'char:kaito',
      text: [
        `The Association thanks you for your report and assigns you to the clearing raid... as a porter.`,
        { if: (s) => s.aff.kaito >= 2, t: `The raid leader is Kaito. He sees your name on the roster and, for the first time, actually smiles. "Stay behind me. Or don't. I want to see what ERROR does."` },
        { if: (s) => s.aff.kaito < 2, t: `The raid leader is Kaito. He sees your name on the roster and groans out loud. "Stay behind me and carry the bags, salvager."` },
        `His squad: Rin, a quiet archer with silver nails; two brothers who never stop arguing. Inside the red gate, a cathedral of rusted trains. A departure board reads NOW BOARDING: NOBODY.`,
        `Then the Matron unfolds from the dark, and the brothers stop arguing.`,
      ],
      fight: { enemy: 'matron', win: 'c2l2', lose: 'c2l2', allies: ['kaito'] },
    },
    c2l2: {
      ch: '2', title: 'Rin', art: 'char:kaito',
      text: [
        { if: (s) => s.lastFight === 'win', t: `The Matron reels. Then she does something cruel: she grabs Rin and drags her toward a carriage full of black water.` },
        { if: (s) => s.lastFight !== 'win', t: `The Matron throws you into a wall. While you're down, she grabs Rin and drags her toward a carriage full of black water.` },
        `Kaito is ten meters away, mid-swing, fighting the boss. He can't reach Rin. You can, maybe.`,
      ],
      choices: [
        { t: 'Dive for Rin', check: { stat: 'AGI', dc: 14 }, to: 'c2l3saved', fail: 'c2l3hurt' },
        { t: 'Help Kaito finish the Matron', to: 'c2l3dead' },
      ],
    },
    c2l3saved: {
      ch: '2', title: 'Caught', art: 'char:kaito',
      eff: { aff: { kaito: 3 }, set: ['rinSaved', 'knowsCovenant'], xp: 80, gold: 60, shade: { rank: 'B', seed: 77410, source: 'The Hollow Matron' } },
      text: [
        `You catch Rin's wrist a hand-width from the water. Behind you, Kaito's blade finds the Matron's spine. She comes apart into ash and ticket stubs.`,
        `Later, outside, Kaito finds you. He doesn't say thank you. He just stands next to you a long time, and then says, "She's my cousin. Nobody else would have jumped."`,
        `In the debris you spot a sigil burned into the steel: a hand holding a key. The Association agent photographs it, then quietly deletes the photo. You saw. Covenant Guild.`,
      ],
      end: '2',
    },
    c2l3hurt: {
      ch: '2', title: 'Too Slow', art: 'char:kaito',
      eff: { aff: { kaito: -1 }, set: ['rinHurt', 'knowsCovenant'], xp: 50 },
      text: [
        `You get a hand on her ankle, but the water gets the rest. When Kaito drags her out, she's breathing. Barely. She'll live. She won't draw a bow again.`,
        `Kaito won't look at you. "You tried," he says, like the words are broken glass.`,
        `In the debris: a sigil burned into steel. A hand holding a key. The Association agent deletes the photo. You saw anyway. Covenant Guild.`,
      ],
      end: '2',
    },
    c2l3dead: {
      ch: '2', title: 'The Cost', art: 'vista:rain',
      eff: { aff: { kaito: -3 }, set: ['rinDead', 'knowsCovenant'], xp: 80, shade: { rank: 'B', seed: 77410, source: 'The Hollow Matron' } },
      text: [
        `Together you bring the Matron down. It's fast. Clean. Efficient.`,
        `When you turn around, the carriage is just still water.`,
        `Kaito doesn't scream. That's the worst part. He walks out of the gate, past the medics, past you, and keeps walking.`,
        `Later, in the report, a sigil gets redacted. A hand holding a key. You remember it. Covenant Guild opened that gate, and Rin paid for it.`,
      ],
      end: '2',
    },

    /* ---------------- CHAPTER 3 ---------------- */
    c3a: {
      ch: '3', title: 'Collectors', art: 'char:ines',
      text: [
        `Clinic 9 has its door kicked in when you arrive.`,
        { if: (s) => s.dread >= 2, t: `You're late. You've been late a lot lately. Ines is on the floor holding a split lip, and she looks at you like she stopped expecting you to show up.` },
        { if: (s) => s.dread < 2, t: `Ines is standing between three people in Covenant grey and a locked medicine cabinet, chin up, hands shaking.` },
        `The leader is a broad woman with brass rings on every finger. "Haldis Rook. Covenant Collections. Miss Valcourt owes eleven thousand for her brother's care, and the Guild has decided it's due tonight."`,
        `Rook notices you. Notices your shadow. Her smile changes. "Oh. Seraphine will want to meet you."`,
      ],
      choices: [
        { t: 'Pay part of it yourself (300G)', req: (s, g) => g.gold >= 300, reqLabel: 'Needs 300G', to: 'c3paid', eff: { gold: -300, aff: { ines: 3 } } },
        { t: 'Fight them off', to: 'c3fight' },
        { t: 'Find a loophole in the contract', check: { stat: 'INT', dc: 16 }, to: 'c3talk', fail: 'c3fight' },
        { t: 'This isn\'t your problem. Leave.', to: 'c3left', eff: { aff: { ines: -4 }, set: ['abandonedInes'] } },
      ],
    },
    c3paid: {
      ch: '3', title: 'Down Payment', art: 'char:ines',
      eff: { set: ['paidDebt'] },
      text: [
        `You transfer everything you've saved. Rook counts it twice. "That buys a month." She leaves a card on the counter: a hand holding a key.`,
        `Ines stares at you. "That was your rent," she says. "That was your whole... you idiot." She hugs you so hard your ribs creak.`,
      ],
      next: 'c3b',
    },
    c3talk: {
      ch: '3', title: 'Fine Print', art: 'char:ines',
      eff: { aff: { ines: 2, oye: 1 }, set: ['outsmartedRook'] },
      text: [
        `You read the contract twice. Clause 14(c): Covenant can't collect on a patient's debt while the patient is in a gate-induced coma, because the Guild is legally liable for the gate.`,
        `"Your Guild opened the gate that put Teo in that bed," you say. "Collect, and I send this to every news site in the city."`,
        `Rook's smile doesn't move. Her eyes do. "Clever," she says, and leaves. Ines looks at you like you just pulled a sword out of a stone.`,
      ],
      next: 'c3b',
    },
    c3fight: {
      ch: '3', title: 'Collections', art: 'char:ines',
      text: [`Rook sends her two goons out to the street with a flick of her fingers. "Let's do this outside. I hate paperwork."`],
      fight: { enemy: 'enforcer', win: 'c3won', lose: 'c3lost' },
    },
    c3won: {
      ch: '3', title: 'Message Sent', art: 'char:ines',
      eff: { aff: { ines: 2 }, set: ['foughtCovenant'], xp: 90 },
      text: [
        `Rook goes down on the wet pavement and stays down. Her goons decide they have somewhere else to be.`,
        `"You just declared war on the biggest guild in the city," Ines says, pressing ice to your knuckles. "For me." She doesn't sound angry. She sounds like nobody has done that before.`,
      ],
      next: 'c3b',
    },
    c3lost: {
      ch: '3', title: 'Repossessed', art: 'vista:rain',
      eff: { aff: { ines: -1 }, set: ['foughtCovenant', 'lostTeoFile'] },
      text: [
        `You're on the pavement. Rook steps over you, holding a thick folder: Teo Valcourt's medical file.`,
        `"Collateral," she says. "Seraphine will be in touch."`,
        `Ines helps you up. She doesn't blame you. Somehow that's worse.`,
      ],
      next: 'c3b',
    },
    c3left: {
      ch: '3', title: 'Walking Away', art: 'vista:rain',
      text: [
        `You turn around and walk out. Behind you, something glass breaks.`,
        `The Lantern is very quiet for the rest of the night. It doesn't feel like approval.`,
        `[SYSTEM] Bond weakened: Ines Valcourt.`,
      ],
      end: '3',
    },
    c3b: {
      ch: '3', title: 'Teo', art: 'char:teo',
      eff: { met: 'teo' },
      text: [
        `She takes you to the back room. A young man in a hospital bed, wired to a dozen machines. Same dark hair. Same scar through the eyebrow, mirrored.`,
        `"Teo. My little brother. Three years ago a red gate opened in our building. He went in to get the neighbors out." She swallows. "His eyes glowed blue the week before. Just like yours."`,
        { if: (s) => s.flags.toldInes, t: `"When you told me about the lantern, I almost threw up. He had one too. It went in with him. It never came out."` },
        { if: (s) => s.flags.lanternLore, t: `You remember what Oye said. Bearers who fall too far become wardens. Something inside a red gate is wearing Teo's discipline like a coat.` },
        `"Promise me something," she says. "If you ever find that gate again..."`,
      ],
      choices: [
        { t: '"I\'ll bring him back."', to: 'c3end', eff: { aff: { ines: 2 }, set: ['promiseTeo'] } },
        { t: 'Hold her hand. Say nothing.', to: 'c3end', eff: { aff: { ines: 1 } } },
      ],
    },
    c3end: {
      ch: '3', title: 'Promises', art: 'char:teo',
      text: [
        { if: (s) => s.flags.promiseTeo, t: `She laughs, wet and shaky. "Don't promise things you can't do." But she doesn't let go of your hand.` },
        { if: (s) => !s.flags.promiseTeo, t: `You sit with her until the machines are the only sound left.` },
        `On the way home, a black car keeps pace with you for three blocks. The window rolls down an inch. A gloved hand drops an envelope at your feet. Inside: a glass key and an address at the top of the Covenant Tower.`,
      ],
      end: '3',
    },

    /* ---------------- CHAPTER 4 ---------------- */
    c4a: {
      ch: '4', title: 'The Glass Tower', art: 'char:seraphine',
      eff: { met: 'seraphine' },
      text: [
        { if: (s) => s.flags.foughtCovenant, t: `You don't go willingly. Four Covenant hunters meet you at your door, very politely, and very armed.` },
        { if: (s) => !s.flags.foughtCovenant, t: `The glass key opens a private elevator. It rises so fast your ears pop.` },
        `The top of Covenant Tower is one room, all glass, the whole city glittering underneath. Seraphine Holt is pouring tea. Silver hair to her waist, a red suit, eyes the color of a closing gate.`,
        `"Bearer number twelve," she says warmly. "Do you know how long I've been looking for one of you who didn't fall?"`,
        `She tells you everything. Covenant seeds red gates. The gates feed the Warden of Ash, the thing your predecessor became. Covenant harvests what leaks out: power, crystals, money. "We don't control it," she admits. "Yet. With a living bearer, we could."`,
        `She slides a contract across the table. "Join us. Ines Valcourt's debt disappears tonight. You get an A-Rank license and a salary that would make your foreman cry."`,
      ],
      choices: [
        { t: 'Sign it', to: 'c4signed', eff: { set: ['signed'], gold: 500, aff: { ines: -3, oye: 1 } } },
        { t: 'Tear it up', to: 'c4refused', eff: { set: ['refused'], aff: { ines: 1 } } },
        { t: 'Pretend to sign (become a spy)', check: { stat: 'WIL', dc: 16 }, to: 'c4spy', fail: 'c4caught' },
      ],
    },
    c4signed: {
      ch: '4', title: 'Signature', art: 'char:seraphine',
      text: [
        `The pen is heavy. The ink is red. Seraphine smiles like a door locking.`,
        `By morning, Clinic 9's debt is gone and your account has more zeroes than you've ever seen. Ines calls you eleven times. You don't pick up.`,
        `[SYSTEM] Warning: the Lantern dislikes leashes held by other hands.`,
      ],
      next: 'c4b',
    },
    c4refused: {
      ch: '4', title: 'Torn', art: 'char:seraphine',
      text: [
        `You tear it in half. Then in quarters, because it felt good.`,
        `Seraphine sips her tea. "That's fine. The Warden is waking either way. You'll come back to me when it's eating your city." She rings a little bell. "See our guest out."`,
      ],
      next: 'c4b',
    },
    c4spy: {
      ch: '4', title: 'Double Agent', art: 'char:seraphine',
      eff: { set: ['spy'], gold: 250 },
      text: [
        `You sign a name that isn't quite yours, with a hand that doesn't shake. Seraphine reads you for a long moment, and believes you.`,
        `Over the next weeks you learn the Tower's schedules, its codes, and one thing she didn't tell you: the Warden's gate is scheduled to open downtown in nine days. On purpose.`,
      ],
      next: 'c4b',
    },
    c4caught: {
      ch: '4', title: 'Seen Through', art: 'char:seraphine',
      text: [`Your hand hesitates for half a second. Seraphine sighs. "Pity." The glass wall behind you peels away and starts walking.`],
      fight: { enemy: 'sentinel', win: 'c4escaped', lose: 'c4captured' },
    },
    c4escaped: {
      ch: '4', title: 'Thirty Floors', art: 'vista:tower',
      eff: { set: ['refused', 'escapedTower'], xp: 100 },
      text: [`The Sentinel shatters. You take the stairs, all of them, and spill out into the street at dawn. Behind you, Covenant Tower blinks every alarm it has.`],
      next: 'c4b',
    },
    c4captured: {
      ch: '4', title: 'Cell 0', art: 'vista:tower',
      eff: { set: ['refused', 'captured'], dread: 1 },
      text: [
        `You wake in a glass cell. Three days pass. Seraphine visits once to tell you the Warden's gate opens in a week.`,
        { if: (s) => s.aff.oye >= 2, t: `On the fourth night, the lights die. A familiar voice whispers through the vent: "Lost and found, friend. Mostly found." Oye gets you out.` },
        { if: (s) => s.aff.oye < 2, t: `On the fourth night, a guard falls asleep with the keycard on his belt. You get yourself out. Nobody came.` },
      ],
      next: 'c4b',
    },
    c4b: {
      ch: '4', title: 'Kaito\'s Choice', art: 'char:kaito',
      text: [
        `Kaito is waiting on a rooftop near your apartment. Ironbough's crest on his jacket. Covenant's key pinned under it.`,
        `"My father signed with Seraphine last night," he says. "Ironbough is Covenant now. I'm supposed to bring you in."`,
        { if: (s) => s.flags.rinDead, t: `"She killed Rin," you say. "Her gate did." He flinches like you hit him.` },
        { if: (s) => s.flags.rinSaved, t: `"Rin's alive because of you," he says. "So I'm not doing that."` },
      ],
      next: (s) => (s.aff.kaito >= 4 ? 'c4kally' : s.aff.kaito <= 0 ? 'c4kfight' : 'c4kleave'),
    },
    c4kally: {
      ch: '4', title: 'Brothers in Arms', art: 'char:kaito',
      eff: { set: ['kaitoAlly'], aff: { kaito: 1 } },
      text: [
        `He tears the key off his jacket and flicks it off the roof. It's a long way down.`,
        `"When the Warden's gate opens," he says, "you're not going in alone. Don't argue. I already decided."`,
      ],
      end: '4',
    },
    c4kfight: {
      ch: '4', title: 'Heir of Ironbough', art: 'char:kaito',
      text: [`"I don't like you enough to say no to my father." Gold light crawls up his arms. "Sorry, {name}."`],
      fight: { enemy: 'kaito_duel', win: 'c4kwin', lose: 'c4klose' },
    },
    c4kwin: {
      ch: '4', title: 'Mercy', art: 'char:kaito',
      eff: { aff: { kaito: 2 }, xp: 120 },
      text: [
        `He lies on the gravel, gasping. You could hand him to the Association. You could do worse.`,
        `You offer him a hand instead. He stares at it for a long time. "...Why?" "Because the Warden is the enemy. Not you." He takes it.`,
      ],
      end: '4',
    },
    c4klose: {
      ch: '4', title: 'Let Go', art: 'char:kaito',
      eff: { dread: 1 },
      text: [
        `You end up face-down on the gravel with his boot between your shoulders. Then, inexplicably, the weight lifts.`,
        `"I'll tell them you got away," he says. "Don't make me a liar twice." He's gone before you can stand.`,
      ],
      end: '4',
    },
    c4kleave: {
      ch: '4', title: 'Undecided', art: 'char:kaito',
      text: [
        `He looks at you for a long time. "I don't know what I'm going to do," he says honestly. "Ask me again when the sky opens."`,
        `He leaves the key on the ledge. You don't know if that means anything.`,
      ],
      end: '4',
    },

    /* ---------------- CHAPTER 5 ---------------- */
    c5a: {
      ch: '5', title: 'Skyfall', art: 'gate:S:99991',
      text: [
        `It happens at 4:12 p.m. on a Tuesday. The sky over downtown tears open like wet paper, and a gate the size of a stadium hangs above the financial district, dripping ash.`,
        `Every phone in the city screams. Covenant Tower is already evacuated. Of course it is.`,
        { if: (s) => s.aff.ines >= 4, t: `Ines is beside you with a med bag and a terrible expression. "Don't tell me to stay behind. He's my brother."` },
        { if: (s) => s.flags.kaitoAlly || s.aff.kaito >= 5, t: `Kaito lands on the roof next to you in a spray of gold light. "Told you. Not alone."` },
        { if: (s) => s.aff.oye >= 3, t: `Your phone buzzes. Oye: a photo of a hand-drawn map. "Teo drew this three years ago, before he went in. Its weak side is the lantern hand. You owe me one."` },
        { if: (s) => s.aff.ines < 4 && !s.flags.kaitoAlly && s.aff.kaito < 5 && s.aff.oye < 3, t: `Nobody calls. Nobody comes. It's just you, the Lantern, and the shadows you've bound.` },
        `Down below, people are still running out of the towers.`,
      ],
      choices: [
        { t: 'Go in now, before it gets stronger', to: 'c5b', eff: { set: ['wentNow'] } },
        { t: 'Get the civilians out first', check: { stat: 'WIL', dc: 17 }, to: 'c5civ', fail: 'c5civfail' },
      ],
    },
    c5civ: {
      ch: '5', title: 'Shepherd', art: 'vista:skyfall',
      eff: { set: ['savedCivilians'], xp: 100 },
      text: [`You hold the line at the bridge for forty minutes while the crowds get across. Ash things tear at your back. You don't move. When the last bus clears the river, you turn toward the gate. It's stronger now. So are you.`],
      next: 'c5b',
    },
    c5civfail: {
      ch: '5', title: 'Not Enough Hands', art: 'vista:skyfall',
      eff: { dread: 1 },
      text: [`You try. There are too many of them and only one of you. You get most of them out. Not all. You carry that through the gate with you.`],
      next: 'c5b',
    },
    c5b: {
      ch: '5', title: 'The Warden of Ash', art: 'gate:S:99991',
      text: [
        `Inside the gate is Teo and Ines's old apartment building, stretched up into the clouds, every window full of ash.`,
        `At the top, in the room where it all started, something waits with a lantern of its own. Its face is made of smoke. Its scar is mirrored.`,
        `[SYSTEM] Warden detected. Former bearer: 11 of 12.`,
      ],
      fight: { enemy: 'warden', win: 'c5win', lose: 'c5lose', allies: (s) => [s.aff.ines >= 4 && 'ines', (s.flags.kaitoAlly || s.aff.kaito >= 5) && 'kaito', s.aff.oye >= 3 && 'oye'].filter(Boolean) },
    },
    c5win: {
      ch: '5', title: 'The Warden\'s Face', art: 'char:teo',
      text: [
        `The Warden kneels. Its smoke thins, and underneath is a tired young man with a mirrored scar, holding a lantern that has gone completely dark.`,
        `"I stopped," Teo's voice says. "One missed day. Then a week. Then I couldn't remember why I started. It doesn't punish you all at once. It just... stops waiting."`,
        `Your Lantern pulls toward him, hungry. The System offers you a choice.`,
      ],
      choices: [
        { t: 'Bind the Warden as a shade', to: 'ep', eff: { set: ['boundWarden'], shade: { rank: 'S', seed: 99991, source: 'The Warden of Ash' }, aff: { ines: -5 } } },
        { t: 'Shatter its core to free Teo', to: 'ep', eff: { set: ['freedTeo'], aff: { ines: 5 } } },
        { t: 'Drag Teo out AND bind the husk', check: { stat: 'WIL', dc: 20 }, to: 'ep', fail: 'c5both', eff: { set: ['freedTeo', 'boundWarden'], shade: { rank: 'S', seed: 99991, source: 'The Warden of Ash' }, aff: { ines: 5 } } },
      ],
    },
    c5both: {
      ch: '5', title: 'Too Greedy', art: 'char:teo',
      eff: { set: ['freedTeo'], dread: 1 },
      text: [`You reach for both. The Lantern screams. You feel the husk tear loose and dissolve, and something of yours goes with it. But Teo's hand is in yours when you fall out of the sky.`],
      next: 'ep',
    },
    c5lose: {
      ch: '5', title: 'The Ashen Throne', art: 'gate:S:99991',
      eff: { set: ['lostWarden'], dread: 2 },
      text: [
        `You fall. The ash closes over you, warm and soft as a blanket. The Warden leans down, and for a second its face is almost kind.`,
        `"Rest," it says. "It's easier."`,
        `Then the Lantern burns, blue and furious, and throws you out of the gate the way a parent pulls a child out of a road. You land in the street. The gate closes overhead, unbeaten, and waiting.`,
      ],
      next: 'ep',
    },

    /* ---------------- EPILOGUE ---------------- */
    ep: {
      ch: 'E', title: 'Eleven Lights', art: 'lantern',
      text: [
        { if: (s) => s.flags.freedTeo, t: `Three days later, in Clinic 9, Teo Valcourt opens his eyes and asks for coffee. Ines cries so hard she has to sit on the floor.` },
        { if: (s) => s.flags.boundWarden && !s.flags.freedTeo, t: `A new shade stands behind you now, wrapped in ash, carrying a dark lantern. It obeys perfectly. Teo's machines in Clinic 9 flatline that same night, and Ines stops answering your calls.` },
        { if: (s) => s.flags.lostWarden, t: `The gate over downtown stays open, a scab on the sky. The city learns to live under it. You learn to train harder.` },
        { if: (s) => s.flags.kaitoAlly, t: `Kaito quits Ironbough on live television and founds a guild with exactly two members. You're the second.` },
        { if: (s) => !s.flags.kaitoAlly && s.aff.kaito <= 0, t: `Ironbough's new heir gives a speech about the dangers of unregistered bearers. He doesn't say your name. Everyone knows who he means.` },
        { if: (s) => s.aff.oye >= 3, t: `Oye sends you a gift: a framed departure board. NOW BOARDING: {name}.` },
        { if: (s) => s.flags.signed, t: `Seraphine sends flowers. The card reads: Good work, employee. Your contract renews automatically.` },
        { if: (s) => s.flags.spy, t: `You walk out of Covenant Tower for the last time with every file Seraphine ever hid. The Association raids the building at dawn.` },
        { if: (s) => !s.flags.signed && !s.flags.spy, t: `Somewhere in a glass tower, Seraphine Holt crosses a name off a list, and writes it on another one.` },
        `That night, the Lantern speaks for the first time in full sentences.`,
        `[SYSTEM] Lantern network: 1 of 12 burning. Eleven bearers remain. Some fell. Some are still falling. One is already awake, and it is not on your side.`,
        `END OF ACT I.`,
      ],
      eff: { set: ['actOneDone'], xp: 200 },
      end: 'E',
    },

    /* ---------------- PENALTY INTERLUDE ---------------- */
    hollow: {
      ch: 'H', title: 'The Hollow Hour', art: 'hollow',
      text: [
        `You fall asleep and wake up in your room. Except the room is grey, the clock reads 3:00 forever, and there is no sound at all.`,
        `[WARNING] Accumulated neglect has opened the Hollow Hour.`,
        `Someone is sitting on the end of your bed. Your clothes. Your posture. Your face, slack and patient.`,
        `"You keep skipping days," it says with your voice. "I'm what's left over. Let me have the rest."`,
      ],
      fight: { enemy: 'hollow', win: 'hollowwin', lose: 'hollowlose' },
    },
    hollowwin: {
      ch: 'H', title: 'Morning', art: 'vista:dawn',
      eff: { dreadSet: 1, set: ['survivedHollow'], xp: 60 },
      text: [`It breaks apart like wet newspaper. You wake up for real, sheets soaked, sun coming in. The Lantern is warm in a way it hasn't been for days.`, `[SYSTEM] Dread reduced. Don't let it come back.`],
      back: true,
    },
    hollowlose: {
      ch: 'H', title: 'It Kept Some', art: 'hollow',
      eff: { dreadSet: 2, goldPct: -0.2, affRandom: -1 },
      text: [`It wins. You wake up anyway, but slower, heavier, missing something you can't name. Your wallet is lighter. Someone you care about texted you three times last night, and you don't remember any of it.`, `[SYSTEM] Penalty applied. Dread remains.`],
      back: true,
    },
  };

  window.STORY = { CAST, ENEMIES, CHAPTERS, SCENES: S };
})();
