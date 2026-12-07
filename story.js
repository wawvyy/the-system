/* ============================================================
   THE SYSTEM — Story, Act I: "The Last Lantern"
   Part 1: cast, enemies, chapters, story items, Prologue, Chapter 1.
   Scene format:
     text: [string | { if: (s) => bool, t: string }]   ({name} = player)
     choices: [{ t, to, eff, req: (s, p, has) => bool, reqLabel, check: {stat, dc}, fail, failEff }]
     fight: { enemy, win, lose, allies }   next: id | (s) => id   end: chapterId
   eff keys: aff, set, met, gold, xp, dread, dreadSet, goldPct, affRandom,
             shade, item: [[key, qty]], gear: rank, take: key, sx: {STAT: n}
   ============================================================ */
(function () {
  'use strict';

  const CAST = {
    ines: { n: 'Ines Valcourt', role: 'Clinic medic · D-Rank healer', color: '#3fe0c5', seed: 1207, hair: 'bob', acc: 'scar' },
    kaito: { n: 'Kaito Brennan-Mori', role: 'Ironbough heir · C-Rank', color: '#ffc24d', seed: 8812, hair: 'spiky', acc: 'earring' },
    oye: { n: 'Oyelaran "Oye" Adeyemi', role: 'Broker · Lost & Found', color: '#ff8a3d', seed: 4419, hair: 'locs', acc: 'glasses' },
    seraphine: { n: 'Seraphine Holt', role: 'Covenant Guild master', color: '#ff3b5c', seed: 6603, hair: 'long', acc: 'none' },
    teo: { n: 'Teo Valcourt', role: 'Former bearer', color: '#8fd0ff', seed: 3131, hair: 'short', acc: 'none' },
    dmitri: { n: 'Dmitri Volkov', role: 'Salvage foreman', color: '#9fb4d4', seed: 5150, hair: 'short', acc: 'scar' },
    mendez: { n: 'Agent Lucía Mendez', role: 'Hunter Association', color: '#5ab8ff', seed: 2718, hair: 'long', acc: 'glasses' },
  };

  const ENEMIES = {
    ashmites: { n: 'Ashmite Swarm', hp: 34, atk: 5, rank: 'E', seed: 3110, w: { attack: 0.6, heavy: 0.15, guard: 0.25 }, intro: 'A carpet of grey, chittering bodies spills from the cracks.' },
    gutterhound: { n: 'Gutter Hound', hp: 44, atk: 6, rank: 'E', seed: 4242, w: { attack: 0.55, heavy: 0.25, guard: 0.2 }, intro: 'It climbs out of a washing machine drum, all ribs and wet fur, and it is far too big for the drum.' },
    kaito_spar: { n: 'Kaito Brennan-Mori', hp: 58, atk: 7, rank: 'C', who: 'kaito', w: { attack: 0.5, heavy: 0.2, guard: 0.3 }, intro: 'Kaito rolls his shoulders. "I will go easy. Probably."' },
    wraiths: { n: 'Platform Wraiths', hp: 62, atk: 8, rank: 'C', seed: 61616, w: { attack: 0.55, heavy: 0.2, guard: 0.25 }, intro: 'Commuters made of smoke drift off the platform toward you, still holding phantom coffee cups.' },
    matron: { n: 'The Hollow Matron', hp: 88, atk: 10, rank: 'B', seed: 77410, special: 'drain', w: { attack: 0.45, heavy: 0.2, guard: 0.15, special: 0.2 }, intro: 'Something tall unfolds from between the carriages, wearing a conductor\'s coat over too many ribs.' },
    mirefang: { n: 'Mirefang', hp: 72, atk: 10, rank: 'C', seed: 31337, special: 'drain', w: { attack: 0.5, heavy: 0.2, guard: 0.15, special: 0.15 }, intro: 'The pond stands up. It has a jaw like a bear trap and moss for eyes.' },
    enforcer: { n: 'Enforcer Haldis Rook', hp: 76, atk: 11, rank: 'C', who: 'enforcer', w: { attack: 0.5, heavy: 0.25, guard: 0.25 }, intro: 'Rook cracks her knuckles. Covenant brass gleams on every finger.' },
    sentinel: { n: 'Glass Sentinel', hp: 82, atk: 12, rank: 'B', seed: 55021, w: { attack: 0.5, heavy: 0.2, guard: 0.3 }, intro: 'The mirrored wall peels away and walks toward you.' },
    kaito_duel: { n: 'Kaito, Unrestrained', hp: 98, atk: 13, rank: 'B', who: 'kaito', w: { attack: 0.45, heavy: 0.3, guard: 0.25 }, intro: 'Gold light crawls up his arms. He is not holding back now.' },
    ashspawn: { n: 'Ash-Born Stairwarden', hp: 92, atk: 12, rank: 'A', seed: 80085, w: { attack: 0.45, heavy: 0.3, guard: 0.25 }, intro: 'It fills the stairwell from wall to wall: a knight made of burned furniture and somebody\'s doorbell.' },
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

  /* Story items. slot: weapon | armor | acc | cons | quest. r: rarity 0–4. */
  const ITEMS = {
    dmitri_hook: { n: 'Salvager\'s Hook', slot: 'weapon', r: 0, icon: 'axe', stats: { STR: 1 }, desc: 'Dmitri\'s old pry-hook. Ugly, heavy, and it has never once broken.' },
    clinic_kit: { n: 'Clinic 9 Field Kit', slot: 'cons', r: 1, icon: 'kit', use: 'heal', v: 45, desc: 'Ines packed it herself. Use in a fight to restore 45 HP. Some story choices can use it too.' },
    ironbough_jacket: { n: 'Ironbough Jacket', slot: 'armor', r: 1, icon: 'coat', stats: { VIT: 2, WIL: 1 }, desc: 'Kaito "forgot" it on a dumpster. The lining is warded.' },
    rail_map: { n: 'Rail Yard Map', slot: 'quest', r: 1, icon: 'scroll', desc: 'Oye\'s hand-drawn map of an unregistered red gate. Smells faintly of oranges.' },
    conductor_punch: { n: 'Conductor\'s Punch', slot: 'acc', r: 2, icon: 'charm', stats: { INT: 2, AGI: 1 }, perk: 'crit', desc: 'A ticket punch from the Hollow Matron\'s coat. It clicks when something is about to go wrong.' },
    rin_arrow: { n: 'Rin\'s Silver Arrowhead', slot: 'acc', r: 1, icon: 'amulet', stats: { AGI: 2 }, desc: 'Rin pressed it into your hand and wouldn\'t take it back.' },
    rook_rings: { n: 'Rook\'s Brass', slot: 'weapon', r: 1, icon: 'fist', stats: { STR: 2, VIT: 1 }, desc: 'Covenant knuckle-rings. Still warm.' },
    bloomroot: { n: 'Bloomroot', slot: 'quest', r: 2, icon: 'leaf', desc: 'A root that glows faintly blue. It only grows where a bearer once bled.' },
    glass_key: { n: 'Glass Key', slot: 'quest', r: 2, icon: 'key', desc: 'Opens a private elevator at the top of Covenant Tower.' },
    oye_lens: { n: 'Oye\'s Spare Lens', slot: 'acc', r: 1, icon: 'ring', stats: { INT: 2 }, desc: 'A monocle that sees mana seams. "Return it someday. Or don\'t."' },
    covenant_ledger: { n: 'Covenant Ledger', slot: 'quest', r: 3, icon: 'scroll', desc: 'Every gate Covenant ever seeded, in Seraphine\'s handwriting.' },
    gold_thread: { n: 'Gold Thread Cord', slot: 'acc', r: 2, icon: 'amulet', stats: { WIL: 2, STR: 1 }, perk: 'ward', desc: 'Kaito tied it around your wrist. "Ironbough tradition. Don\'t make it weird."' },
    ash_blade: { n: 'Stairwarden\'s Edge', slot: 'weapon', r: 2, icon: 'sword', stats: { STR: 3 }, perk: 'crit', desc: 'A blade pulled out of burned furniture. It hums near red gates.' },
    teo_lantern: { n: 'Teo\'s Dark Lantern', slot: 'acc', r: 3, icon: 'lantern', stats: { WIL: 3, INT: 2 }, perk: 'leech', desc: 'The eleventh lantern, gone dark. It still remembers how to burn.' },
  };

  const S = {
    /* ================= PROLOGUE ================= */
    p1: {
      ch: 'P', title: 'Night Shift', art: 'vista:nightshift',
      text: [
        `Gate 7-East closed six hours ago. The hunters got the glory, the news crews, the energy-drink sponsorships. You get the mop.`,
        `Salvager. E-Rank. The lowest license the Hunter Association prints. Your job is to walk into a dead gate after the real hunters leave and haul out whatever didn't dissolve: mana crystals, broken weapons, monster teeth worth eleven cents a kilo. Sometimes people.`,
        `The crew van smells like burnt coffee and wet rubber. Foreman Dmitri Volkov sits up front, a grey bear of a man with a scar that runs from his ear into his collar. He's been a salvager for twenty-two years. Nobody has ever asked him why he never ranked up, and he has never offered.`,
        `Next to you, Bae Ji-ho is eating a gas-station sandwich and complaining about his landlord. Bae is nineteen, terrible at saving money, and the only person on the crew who says good morning to you.`,
        `"Lower chamber's yours, {name}," Dmitri says without looking up from his tablet. "Bae, you're with me on the crystal seams. Clock out by four or I dock you both."`,
        `"Generous," Bae mutters.`,
        `"I heard that."`,
        `The gate itself is just a dark oval hanging over a parking structure, half-transparent now, like a soap bubble about to pop. You step through and the cold hits you first, then the silence. Dead gates are always quiet. That's the part nobody warns you about.`,
      ],
      next: 'p1x',
    },
    p1x: {
      ch: 'P', title: 'The Lower Chamber', art: 'gate:E:7700',
      text: [
        `The lower chamber is a cave of blue-black stone, ribbed like the inside of a whale. The hunters fought something big down here; the walls are scorched in long, clawed streaks, and there's a crater where something exploded.`,
        `You work the way you always work. Headlamp. Gloves. Bag. Pick up crystal, check for cracks, bag it. Pick up a tooth, check if it's worth anything, it isn't, bag it anyway. Your back aches by the second hour. Your mind wanders to rent, to the gym membership you stopped using, to the list of things you keep promising yourself you'll start on Monday.`,
        `At 3:12 a.m. your headlamp flickers.`,
        `Not dims. Flickers, in a rhythm, like a heartbeat. You tap it. It steadies. And in the moment of darkness before it came back, you saw it: cold blue light, leaking through a crack in the far wall where the cave-in is.`,
        `It isn't on the manifest. There's nothing behind that wall on the map the hunters filed. And the light is breathing.`,
      ],
      choices: [
        { t: 'Squeeze through the gap', to: 'p1y' },
        { t: 'Radio it in first', to: 'p1b', eff: { set: ['reported'] } },
        { t: 'Pry the rubble wider first', check: { stat: 'STR', dc: 10 }, to: 'p1hook', fail: 'p1y' },
      ],
    },
    p1b: {
      ch: 'P', title: 'Not Paid For That', art: 'char:dmitri',
      eff: { met: 'dmitri' },
      text: [
        `"Anomalous light, lower chamber," you report. "Behind the collapse."`,
        `Static. Then Dmitri: "Is it a crystal?"`,
        `"I don't think so."`,
        `"Then it's not on the manifest. Not paid for that." A pause, long enough that you think he's gone. Then, quieter: "Kid. If it's breathing, leave it alone. I mean it."`,
        `You look at the light. You think about every Monday you didn't start anything. The Association logs the radio call anyway; somewhere in a server farm, your name gets flagged for the first time in your life.`,
        `You squeeze through.`,
      ],
      next: 'p1y',
    },
    p1hook: {
      ch: 'P', title: 'Leverage', art: 'gate:E:7700',
      eff: { item: [['dmitri_hook', 1]], sx: { STR: 10 } },
      text: [
        `There's a pry-hook lying in the crater, half-buried: long iron, scarred handle, VOLKOV burned into the grip in neat Cyrillic. Dmitri's. He must have lost it on some job before you were born.`,
        `You jam it into the rubble and lean. Stone grinds. Your shoulders scream. Then the slab shifts and the gap opens to a proper doorway, and the cold blue light rolls out over your boots like fog.`,
        `You keep the hook. It feels right in your hand, like it was waiting for somebody to need it again.`,
      ],
      next: 'p1y',
    },
    p1y: {
      ch: 'P', title: 'The Passage', art: 'lantern',
      text: [
        `The passage behind the collapse is too smooth. Gate caves are rough, organic, grown. This was made. The walls are fused bone, polished to a shine, and there are letters cut into them, spiraling inward, in a script you have never seen and can somehow read.`,
        `THE FIRST WAS LIT BY A WEAVER WHO WOULD NOT REST.`,
        `THE SECOND BY A SOLDIER WHO WOULD NOT YIELD.`,
        `The list goes on. Twelve lines. Twelve people. The script gets shakier as it goes, like whoever carved it was running out of time.`,
        `THE ELEVENTH BY A BOY WHO RAN INTO A FIRE TO CARRY OUT HIS NEIGHBORS.`,
        `The twelfth line is blank.`,
        `The passage opens into a round room, and in the center of it, on a pedestal of fused bone, sits a black iron lantern.`,
      ],
      next: 'p2',
    },
    p2: {
      ch: 'P', title: 'The Lantern', art: 'lantern',
      text: [
        `It burns without a flame. The light inside is blue and patient, like it has been waiting a long time for someone specific, and is only mildly disappointed that it's you.`,
        `Carved around the pedestal: TWELVE WERE LIT. ELEVEN FELL. CARRY ME FURTHER THAN THEY DID.`,
        `Every instinct you have says turn around. Every salvager rule says unregistered artifacts are hazmat, call it in, do not touch.`,
        `You think about your apartment. The unopened gym bag. The online course you bought and watched one video of. The version of yourself you keep meaning to become.`,
        `You touch it. The cold goes all the way up your arm and into your teeth and behind your eyes, and for one second you can see every single day of your life laid out like tiles on a floor, and most of them are grey.`,
        `[NOTICE] You have been selected as a Player.`,
        `[NOTICE] Lantern 12 of 12: lit. Bearer registered: {name}.`,
        `Then the floor beneath the pedestal splits open, and the chittering starts. Hundreds of tiny grey bodies boil up out of the dark. Ashmites: gate scavengers, harmless alone, lethal in a swarm. They've been sleeping under the lantern, and you woke them up.`,
      ],
      fight: { enemy: 'ashmites', win: 'p2win', lose: 'p2lose' },
      eff: { set: ['hasLantern'], item: [['heal', 1]] },
    },
    p2win: {
      ch: 'P', title: 'Easy', art: 'lantern',
      text: [
        `It's easy. That's the terrifying part.`,
        `Your body moves before you tell it to. You crush them, kick them, swat them out of the air, and every one that dies leaves a puff of grey ash that the lantern drinks like breath. By the end you're standing in a drift of it, breathing hard, not a scratch on you.`,
        `[SYSTEM] Combat complete. Experience gained.`,
        `Somewhere above you, the cave groans. Dead gates collapse when the core goes, and you just took the core.`,
      ],
      next: 'p2b',
    },
    p2lose: {
      ch: 'P', title: 'Teeth', art: 'lantern',
      text: [
        `They're all over you. In your sleeves, your collar, your hair. You go down under the weight of them and the world becomes grey fur and tiny teeth.`,
        `Then the lantern flares. Blue light pours out of your own skin, and every ashmite touching you just stops, crumbles, gone. You lie in the ash for a long time, bleeding from a hundred little bites, listening to the cave groan above you.`,
        `[SYSTEM] The bearer is weak. This will be corrected.`,
        `Dead gates collapse when the core goes. You just took the core.`,
      ],
      next: 'p2b',
    },
    p2b: {
      ch: 'P', title: 'Collapse', art: 'gate:E:7700',
      text: [
        `You run. The lantern is gone from the pedestal; you don't remember picking it up, but you can feel it, a cold weight somewhere behind your ribs.`,
        `The lower chamber is coming apart. Ceiling plates of blue stone drop like guillotines. You hear Dmitri on the radio, swearing in two languages, telling everyone to get to the exit. And then you hear Bae.`,
        `"{name}? {name}, my leg's stuck, I can't —"`,
        `He's twenty meters off the exit path, pinned under a crystal seam that came down when the walls shook. The exit is shrinking. You can see the parking structure through it, the van, the sodium lights. Maybe fifteen seconds.`,
      ],
      choices: [
        { t: 'Lift the seam off him', check: { stat: 'STR', dc: 11 }, to: 'p2saved', fail: 'p2drag' },
        { t: 'Drag him out, leg and all', check: { stat: 'VIT', dc: 10 }, to: 'p2saved', fail: 'p2drag' },
        { t: 'Run. You can\'t save him.', to: 'p2ran', eff: { set: ['leftBae'], dread: 1 } },
      ],
    },
    p2saved: {
      ch: 'P', title: 'Fifteen Seconds', art: 'vista:nightshift',
      eff: { set: ['savedBae'], xp: 20 },
      text: [
        `It should be impossible. The seam is the size of a car door. You lift it anyway, and something cold and blue runs down your arms while you do. Bae scrambles out, and you haul him the rest of the way with one arm around his ribs.`,
        `You hit the concrete of the parking structure a second before the gate folds shut behind you with a sound like a church bell dropped down a well.`,
        `Bae is laughing and crying at the same time. Dmitri stands over you both, staring, not at Bae, but at you. At your eyes.`,
        `"Clinic," he says finally. "Both of you. Now." And then, so quietly only you can hear: "You touched it, didn't you."`,
        `It's not a question.`,
      ],
      next: 'p3',
    },
    p2drag: {
      ch: 'P', title: 'Almost', art: 'vista:nightshift',
      eff: { set: ['savedBae', 'hurtBae'], xp: 10 },
      text: [
        `You can't do it cleanly. You get him loose, but the seam comes down on both of you on the way out, and you feel his leg go wrong under your hands.`,
        `You hit the concrete with Bae screaming and your own shoulder dislocated, a second before the gate folds shut with a sound like a church bell dropped down a well.`,
        `He's alive. He'll limp for months. Dmitri stands over the two of you, staring, not at Bae, but at you. At your eyes.`,
        `"Clinic," he says. And then, so quietly only you can hear: "You touched it, didn't you."`,
      ],
      next: 'p3',
    },
    p2ran: {
      ch: 'P', title: 'The Right Call', art: 'vista:rain',
      text: [
        `You run. You tell yourself it's the right call. Two dead salvagers helps nobody.`,
        `You hit the parking structure concrete a second before the gate folds shut with a sound like a church bell dropped down a well. Dmitri goes back in. Of course he does. The gate is already closed; he just stands in the empty air where it was and doesn't move for a long time.`,
        `They find Bae four hours later, when the Association pries the residue open. He's alive. He lost the leg.`,
        `[SYSTEM] Noted.`,
        `The lantern doesn't say anything else. It doesn't have to.`,
      ],
      next: 'p3',
    },
    p3: {
      ch: 'P', title: 'Clinic 9', art: 'char:ines',
      eff: { met: 'ines' },
      text: [
        `You wake up to antiseptic and someone humming off-key. Clinic 9 is the kind of place salvagers end up: two rooms above a closed laundromat, a coffee machine older than you, a single medic who works every shift because nobody else will.`,
        `"Don't sit up."`,
        `The medic is maybe your age. Dark bob cut with kitchen scissors, a thin white scar through one eyebrow, latex gloves stained to the wrist, a hoodie with the sleeves shoved up. Her badge reads INES VALCOURT · CLINIC 9 · D-RANK (SUPPORT).`,
        { if: (s) => s.flags.savedBae, t: `"Your friend's in the next room. He'll be fine. He keeps telling everyone you lifted a crystal seam off him with your bare hands, which is obviously the morphine talking." She pauses. "Obviously."` },
        { if: (s) => s.flags.leftBae, t: `She doesn't mention the salvager they brought in after you. You can see him through the door crack: the sheet lies flat where his leg should be. She sees you looking and says nothing, which is worse than anything she could say.` },
        `She sits on the edge of a rolling stool and taps a tablet. "So. E-rank salvager. No gate-rank injuries on admission. Mana count of a houseplant." She turns the tablet so you can see the monitor recording from three hours ago. Your face, asleep. Your eyelids, glowing blue from underneath.`,
        `"Want to tell me what that is?"`,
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
        { if: (s) => s.flags.toldInes, t: `You tell her everything. The breathing light, the bone passage, the twelve lines, the lantern. You expect her to laugh, or call the Association, or both.` },
        { if: (s) => s.flags.toldInes, t: `She doesn't. She listens to the whole thing without interrupting, and when you get to the part about the eleventh line, A BOY WHO RAN INTO A FIRE, her hand tightens on the tablet until the plastic creaks.` },
        { if: (s) => s.flags.toldInes, t: `"A lantern," she says, like the word hurts. "Okay. Okay." She stands up too fast. "Come back tomorrow. I'll want bloodwork. Don't tell anyone else. I mean it, {name}. Not the Association. Not anyone."` },
        { if: (s) => !s.flags.toldInes && !s.flags.liedInes, t: `You tell her it's a new energy drink. She snorts despite herself. "Fine. Keep your secrets, glow-stick. But you come back tomorrow for bloodwork, and if your eyes start doing anything else, you call me before you call anyone." She writes her personal number on your wrist in pen.` },
        { if: (s) => s.flags.liedInes, t: `"I didn't give you anesthetic," she says flatly. "We don't have any. We haven't had any since March." She writes something on your chart, looks at you for a long moment, and doesn't say another word.` },
        `Dmitri drives you home. He doesn't talk until he's parked outside your building, engine running, wipers going.`,
        `"Twenty-two years ago I found a room like that," he says to the windshield. "I didn't go in. I've thought about it every day since." He reaches across you and opens your door. "Whatever it wants from you, kid, give it. Don't be me."`,
        `In your apartment, a blue window opens in the corner of your vision. Nobody else would be able to see it.`,
        `[DAILY QUESTS ASSIGNED] Complete them. The Lantern is watching.`,
        `[SYSTEM] Rewards for discipline: strength. Penalty for neglect: see Bearer 11.`,
        `For the first time in years, something is keeping score of you. You lie awake a long time, staring at the gym bag in the corner, until you finally get up and put on your shoes.`,
      ],
      eff: { item: [['clinic_kit', 1]] },
      end: 'P',
    },

    /* ================= CHAPTER 1 ================= */
    c1a: {
      ch: '1', title: 'Reassessment', art: 'vista:association',
      eff: { met: 'mendez' },
      text: [
        `Two weeks of quests later, your body feels like it belongs to someone who has their life together. The System told you to get reassessed. You don't argue with the System anymore; the one time you skipped a quest, you woke up at 3 a.m. with your heart racing and the taste of ash in your mouth.`,
        `The Hunter Association's central branch is all marble and ego: banners of S-Rank hunters three stories tall, a gift shop selling plush gate monsters, tourists taking selfies in front of a decommissioned gate frame. You take a number. You wait ninety minutes.`,
        `The reassessment reader is a crystal column taller than you. The technician, bored, waves you up. "Palm flat. Don't move."`,
        `You press your palm to it. The column lights up blue, then white, then flickers, stutters, and the little screen on its base prints:`,
        `RANK: ERROR`,
        `The technician hits it. It prints ERROR again. He calls a supervisor. The supervisor calls someone in a suit. A small crowd starts to form, the way crowds always do around anything going wrong.`,
      ],
      next: 'c1a2',
    },
    c1a2: {
      ch: '1', title: 'The Heir', art: 'char:kaito',
      eff: { met: 'kaito' },
      text: [
        `Behind you, someone laughs.`,
        `Tall, sharp tailored jacket with the Ironbough crest embroidered in gold thread, a gold stud in one ear, black hair styled to look like it isn't. He has the kind of face that has never been told no, and the kind of posture that comes from being told he's special since he could walk.`,
        `"Even the machine doesn't know what to do with you, salvager." He looks at the dirt under your nails, your thrift-store jacket. "Maybe it's an insult. The crystal's trying to be polite."`,
        `A couple of his guild-mates snicker. The clerk at the desk whispers his name to her coworker like a warning: Kaito Brennan-Mori. Heir to the Ironbough guild. C-Rank at nineteen. On billboards.`,
        `The System window opens, quiet as a breath.`,
        `[SYSTEM] Hostile intent: low. Ego: high. Recommended action: your call.`,
      ],
      choices: [
        { t: 'Fire back', check: { stat: 'WIL', dc: 12 }, to: 'c1a3', fail: 'c1a3', eff: { aff: { kaito: 1 }, set: ['wonBanter'] }, failEff: { set: ['lostBanter'] } },
        { t: 'Crush his handshake', check: { stat: 'STR', dc: 13 }, to: 'c1a3', fail: 'c1a3', eff: { set: ['impressedKaito'] }, failEff: { aff: { kaito: -1 } } },
        { t: 'Ignore him completely', to: 'c1a3', eff: { set: ['ignoredKaito'] } },
      ],
    },
    c1a3: {
      ch: '1', title: 'Agent Mendez', art: 'char:mendez',
      text: [
        { if: (s) => s.flags.wonBanter, t: `"At least the crystal had something to say about me," you tell him. "Must be hard, being exactly what everyone expected." Half the lobby hears it. Kaito's ears go red, and then, strangely, he grins, like it's been a long time since anyone bothered.` },
        { if: (s) => s.flags.lostBanter, t: `Your comeback comes out wrong. Somebody in the queue snickers. Kaito doesn't even bother answering; he just raises an eyebrow and lets the silence do it.` },
        { if: (s) => s.flags.impressedKaito, t: `He offers his hand, mocking. You take it, and squeeze. His knuckles pop. He hides the wince well. Not well enough. When you let go, he flexes his fingers and looks at you differently.` },
        { if: (s) => s.flags.ignoredKaito, t: `You don't even turn around. That seems to bother him more than anything you could have said.` },
        `"Everybody back off the reader, please." The woman in the suit has a lanyard, rectangular glasses, and silver streaks in her long black hair. AGENT L. MENDEZ · ANOMALIES DIVISION. She looks at the ERROR, then at you, the way a mechanic looks at an engine noise.`,
        `She takes you to a side office with no windows and a very good coffee machine. "It's happened twice before in the Association's history," she says. "Both times, the hunter in question turned out to be something new. One became S-Rank. The other..." She sips. "Let's talk about the first one."`,
        `She slides a form across the desk. PROBATIONARY HUNTER LICENSE. "Here's my offer. One solo E-gate, registered, monitored. You clear it, I upgrade you from salvager to hunter, provisional. You fail, you go back to sweeping. Either way, I learn something."`,
        `[SYSTEM] Quest offered: Clear a gate alone. Reward: a future.`,
      ],
      choices: [
        { t: 'Sign the probation form', to: 'c1g', eff: { set: ['probation'] } },
        { t: 'Ask what happened to the other one', check: { stat: 'INT', dc: 12 }, to: 'c1mendez', fail: 'c1g', failEff: { set: ['probation'] } },
      ],
    },
    c1mendez: {
      ch: '1', title: 'The Other One', art: 'char:mendez',
      eff: { set: ['probation', 'mendezLore'], aff: {} },
      text: [
        `You don't touch the pen. You ask about the second one.`,
        `Mendez's face doesn't change, but her coffee cup stops halfway to her mouth. "Three years ago. A kid from the east side. Registered as ERROR, same as you. He was brilliant for six weeks. Cleared gates nobody his rank should have survived."`,
        `"And then?"`,
        `"And then he stopped showing up. Missed check-ins. Missed training. His mana readings started dropping, then they started going strange. Red." She sets the cup down. "And then a red gate opened in his apartment building, and he went in to get the neighbors out, and he never came back out. The building is still sealed. His body is in a clinic on the east side. His mind is not."`,
        `She slides the form closer. "So when I say I want to see what you are, {name}, understand that I mean it. I don't want to watch it happen twice."`,
        `You sign.`,
      ],
      next: 'c1g',
    },
    c1g: {
      ch: '1', title: 'Gate E-0419', art: 'gate:E:4190',
      text: [
        `Gate E-0419 opened inside a 24-hour laundromat called SUDSY'S. The Association has taped it off; a bored officer waves you through. The gate itself hangs between two industrial dryers, a ripple of pale green light that smells like fabric softener and sewage.`,
        `Mendez's voice crackles in your earpiece. "Cameras are on you. Nobody's coming in after you unless your vitals flatline. Good luck."`,
        `Inside, the laundromat goes on forever. Rows of machines stretch into fog, doors hanging open like mouths, soap suds drifting through the air like snow. Somewhere deep in the rows, a machine is running a spin cycle, thumping, thumping, thumping, but none of these machines have power.`,
        `You find the first clue that you aren't alone: a trail of wet pawprints, each one the size of a dinner plate, leading toward the thumping.`,
        `You find the second clue when the thumping stops.`,
      ],
      choices: [
        { t: 'Follow the tracks head-on', to: 'c1gfight' },
        { t: 'Circle around, find high ground', check: { stat: 'AGI', dc: 12 }, to: 'c1gambush', fail: 'c1gfight' },
      ],
    },
    c1gambush: {
      ch: '1', title: 'High Ground', art: 'gate:E:4190',
      eff: { sx: { AGI: 10 } },
      text: [
        `You climb the row of stacked dryers and move across the tops, quiet, in the fog. From up here you can see it: hunched over the thumping machine, pulling something out of the drum and eating it. Long body. Too many ribs. Wet grey fur.`,
        `You get to drop on it first. That counts for a lot.`,
      ],
      next: 'c1gfight',
    },
    c1gfight: {
      ch: '1', title: 'Spin Cycle', art: 'gate:E:4190',
      text: [`It turns its head all the way around to look at you. It has a dog's face, mostly. The rest of it didn't get the memo.`],
      fight: { enemy: 'gutterhound', win: 'c1gwin', lose: 'c1glose' },
    },
    c1gwin: {
      ch: '1', title: 'Provisional', art: 'char:mendez',
      eff: { gear: 'E', xp: 30 },
      text: [
        `The Gutter Hound collapses into a pile of grey laundry. The gate core is inside the machine it was eating from: a crystal the size of a fist, humming. When you pull it, the endless rows begin to fold up like a paper fan.`,
        `Outside, Mendez is waiting with two coffees. She hands you one. "Nine minutes, forty seconds," she says. "The Association record for an E-gate solo by a new hunter is fourteen."`,
        `She hands you a plastic card that's still warm from the printer. HUNTER · PROVISIONAL · RANK: UNDETERMINED. "Congratulations. You're officially a problem."`,
        `[SYSTEM] Title progress. Loot recovered.`,
      ],
      next: 'c1b',
    },
    c1glose: {
      ch: '1', title: 'Flatline', art: 'char:mendez',
      eff: { dread: 0 },
      text: [
        `It gets you down, and it gets its teeth around your arm, and your vitals flatline for exactly four seconds. Then the lantern burns, and the Hound comes apart into grey laundry around you, and you lie on the tile and wheeze.`,
        `Outside, Mendez has an Association medic waiting. She looks at your arm, then at her tablet, then at you. "Your vitals went to zero," she says. "Then they came back stronger than before. That's not how bodies work."`,
        `She hands you the card anyway. HUNTER · PROVISIONAL · RANK: UNDETERMINED. "You cleared it. Barely. Train."`,
      ],
      next: 'c1b',
    },
    c1b: {
      ch: '1', title: 'Back Alley', art: 'char:kaito',
      text: [
        `Kaito Brennan-Mori is waiting for you in the alley behind the Association, leaning against a dumpster with his arms folded, like he's been there an hour and would die before admitting it.`,
        `"Nine minutes forty," he says. "Mendez showed the clip to the whole Anomalies floor. My father watched it twice." He pushes off the dumpster. "An ERROR doesn't happen to salvagers. So either you're a fraud with a trick, or you're something new."`,
        `He drops his guild jacket on the dumpster lid. Under it he's wearing a training shirt with the sleeves cut off and about forty thousand dollars of Ironbough-forged wrist guards.`,
        `"Spar me. Right here. No mana weapons, no guild. Just you and me. Prove which one you are."`,
        `[SYSTEM] Optional battle. The bearer may decline.`,
      ],
      choices: [
        { t: 'Accept the spar', to: 'c1fight' },
        { t: 'Walk away. Ines is expecting you.', to: 'c1walk', eff: { aff: { kaito: -1, ines: 1 }, set: ['declinedKaito'] } },
      ],
    },
    c1fight: {
      ch: '1', title: 'Spar', art: 'char:kaito',
      text: [
        `He moves like someone who has trained since he could walk, every step clean, every guard textbook. You move like someone who has spent three years carrying rubble up stairs.`,
        `A small crowd gathers at the mouth of the alley. Someone starts filming.`,
      ],
      fight: { enemy: 'kaito_spar', win: 'c1win', lose: 'c1lose' },
    },
    c1win: {
      ch: '1', title: 'Not a Fraud', art: 'char:kaito',
      eff: { aff: { kaito: 2 }, set: ['beatKaito'], xp: 40, item: [['ironbough_jacket', 1]] },
      text: [
        `He ends up on his back in a puddle, staring at the sky like it personally insulted him. The crowd at the mouth of the alley goes very quiet, and then somebody whistles.`,
        `"Okay," Kaito says finally. "Okay. Not a fraud." He takes your hand to get up and doesn't let go right away. "Where did you learn to fight like that?"`,
        `"Laundromat."`,
        `He laughs, a real one, surprised out of him. "Ironbough runs raids every Thursday. If you ever want to see a real gate, a proper one, find me." He picks up his guild bag, hesitates, and walks off.`,
        `He leaves the jacket on the dumpster. A block later you realize it wasn't an accident. The inside of the collar has a note stitched into it in gold thread: STAY ANNOYING.`,
      ],
      next: 'c1end',
    },
    c1lose: {
      ch: '1', title: 'Stood Your Ground', art: 'char:kaito',
      eff: { aff: { kaito: 1 }, set: ['lostKaito'] },
      text: [
        `You hit the pavement. Then you hit it again. The third time, you get back up anyway, wobbling, fists still raised, and he stops.`,
        `"You're bad at this," Kaito says, not unkindly. He's barely breathing hard. "Your footwork's garbage. You telegraph everything. You fight like you're angry at the floor."`,
        `He tosses you a protein bar from his jacket. "But you don't stay down. That's not nothing. Most people in this city stay down." He picks up his bag. "Train. Then try me again."`,
        `It stings. It also feels like the start of something.`,
      ],
      next: 'c1end',
    },
    c1walk: {
      ch: '1', title: 'Dinner at Clinic 9', art: 'char:ines',
      text: [
        `"Coward," Kaito calls after you. It bounces off. You've been called worse by people who mattered more.`,
        `Ines has instant noodles waiting in the clinic break room and a blood sample kit she is visibly pretending not to be excited about. She draws three vials, runs them through a centrifuge that sounds like a dying lawnmower, and stares at the readout for a long time.`,
        `"Your mana count went up twelve percent since last week," she says. "In two weeks. That is not a thing that happens. Hunters spend years for twelve percent."`,
        { if: (s) => s.flags.toldInes, t: `"My brother's did, though," she adds, quietly, to the readout. Then she changes the subject so fast it leaves skid marks.` },
        `You eat noodles. She talks about her day: two broken arms, a salvager with a crystal splinter in his eye, a guy who tried to pet a gate dog. She's funny when she's tired. She's tired all the time.`,
        `It's the most normal evening you've had in a long time.`,
      ],
      next: 'c1end',
    },
    c1end: {
      ch: '1', title: 'The Window', art: 'lantern',
      text: [
        `That night, the System speaks to you in more than notices for the first time.`,
        `[SYSTEM] Bearer progress: acceptable.`,
        `[SYSTEM] Warning: other lanterns detected in this city. One is dark. One is held by someone who is not its bearer.`,
        `You sit up in bed. You type into the empty air, feeling stupid: Who?`,
        `[SYSTEM] Insufficient clearance. Continue your quests.`,
        `Outside your window, three blocks away, a black car with tinted windows has been parked under the same streetlight for two nights now. You noticed it yesterday. Tonight, its engine is running.`,
      ],
      end: '1',
    },
  };

  window.STORY = { CAST, ENEMIES, CHAPTERS, ITEMS, SCENES: S };
})();
