/* THE SYSTEM — Story Act I, Part 2: Chapters 2 and 3 */
(function () {
  'use strict';
  Object.assign(window.STORY.SCENES, {
    /* ================= CHAPTER 2 ================= */
    c2a: {
      ch: '2', title: 'Lost & Found', art: 'char:oye',
      eff: { met: 'oye' },
      text: [
        `Provisional hunters get paid per gate core, and the Association's buy-back rate is a joke. Everyone knows where you go instead.`,
        `LOST & FOUND is wedged between a noodle bar and a bank that closed during the first gate wave. The window display is a museum of other people's bad decisions: cracked hunter badges, a guild banner with the name scratched off, a jar of monster teeth labeled ASSORTED · NO REFUNDS. A bell made from a gate-crab's claw clacks when you open the door.`,
        `The man behind the counter doesn't look up from the pocket watch he's repairing. Round wire glasses, locs tied back with copper wire, a linen shirt with the sleeves rolled exactly twice. "Selling or buying?"`,
        `"Selling." You put the Gutter Hound's crystal on the counter.`,
        `He picks it up with tweezers, holds it to a lamp, turns it. Then, for the first time, he looks at you. Not at your face. At the floor behind you. At your shadow.`,
        `"Huh," he says. "That's not a lamp you're carrying, friend."`,
        `The crystal clicks back onto the counter. "That's a leash. And who's holding the other end is the interesting question."`,
      ],
      next: 'c2a2',
    },
    c2a2: {
      ch: '2', title: 'The Offer', art: 'char:oye',
      text: [
        `His name is Oyelaran Adeyemi. Everyone calls him Oye. He sells gate intel to guilds that don't ask where it comes from, and he buys things from hunters who don't ask what he does with them. He makes tea without asking if you want any. It smells like smoke and oranges.`,
        `"I'll give you twice the Association rate for the crystal," he says. "And I'll give you something better for free." He unrolls a hand-drawn map across the counter: the old freight rail yard on the north side, abandoned since the first gate wave. A red circle in the middle of it.`,
        `"A red gate opened there nine days ago. Unregistered. The Association's scanners don't see it; something is masking it. Rich, by the mana bleed. B-Rank boss, maybe." He taps the circle. "I need someone who doesn't show up on scanners either. Someone like you."`,
        `"Forty percent of whatever comes out goes to me. Or," he spreads his hands, "you could be boring and report it, and some guild takes the credit, and you get a thank-you email."`,
        `[SYSTEM] Red gates are not natural. Proceed with caution.`,
      ],
      choices: [
        { t: 'Take the job (illegal, rich)', to: 'c2r0', eff: { aff: { oye: 2 }, set: ['redPath'], item: [['rail_map', 1]] } },
        { t: 'Report it to the Association', to: 'c2l1', eff: { aff: { oye: -1 }, set: ['legalPath'] } },
        { t: 'First, make him explain the "leash"', check: { stat: 'INT', dc: 14 }, to: 'c2lore', fail: 'c2lorefail' },
      ],
    },
    c2lore: {
      ch: '2', title: 'The Leash', art: 'lantern',
      eff: { aff: { oye: 1 }, set: ['lanternLore'], sx: { INT: 10 } },
      text: [
        `You don't let him change the subject. You ask again, and again, and the fourth time he sighs, takes off his glasses, and cleans them on his shirt, which you will learn is what he does when he's about to tell the truth.`,
        `"Twelve lanterns. Old as the gates, maybe older. Nobody knows who made them. Each one picks a bearer and feeds on their discipline. You do your work, it makes you stronger: stronger than training, stronger than ranking up, stronger than anything. Every day you keep your word to yourself, it pays you back."`,
        `He puts the glasses back on. "And when you stop?"`,
        `He taps the rim of his cup. "It doesn't punish you all at once. That's the cruel part. It just gets... hungry. Miss a day, it nibbles. Miss a week, it bites. Bearers who fall too far don't die. They become wardens. Things that live at the bottom of red gates, made out of everything they used to be."`,
        `"How do you know all this?"`,
        `He smiles, and it doesn't reach his eyes. "I sold one, once. Long story. Bad ending. The buyer's name is on a building downtown." He slides the map toward you. "So. Rail yard?"`,
      ],
      choices: [
        { t: 'Take the job', to: 'c2r0', eff: { aff: { oye: 1 }, set: ['redPath'], item: [['rail_map', 1]] } },
        { t: 'Report it', to: 'c2l1', eff: { set: ['legalPath'] } },
      ],
    },
    c2lorefail: {
      ch: '2', title: 'Smooth Talker', art: 'char:oye',
      text: [
        `Every question you ask, he answers with a better one. What's your rank? What does the lantern say to you? Do you dream about fire? Ten minutes later you know nothing about him and he knows your shoe size, your landlord's name, and that you hate cilantro.`,
        `"Don't feel bad," he says, refilling your tea. "I've been doing this longer than you've been shaving." He slides the map back across the counter. "So. Rail yard?"`,
      ],
      choices: [
        { t: 'Take the job', to: 'c2r0', eff: { aff: { oye: 1 }, set: ['redPath'], item: [['rail_map', 1]] } },
        { t: 'Report it', to: 'c2l1', eff: { set: ['legalPath'] } },
      ],
    },

    /* ----- red path ----- */
    c2r0: {
      ch: '2', title: 'Who Comes Along', art: 'vista:railyard',
      text: [
        `Oye wants it done Friday night, when the rail yard's private security does their shift change. "I'll be on comms," he says. "I'm a lover, not a fighter. Mostly a lover of not dying."`,
        `You have three days. You think about who you could bring.`,
        { if: (s) => (s.aff.kaito || 0) >= 2, t: `Kaito would come. He'd complain the whole time, and it's illegal, and his father would disown him if he found out, which is probably exactly why he'd say yes.` },
        { if: (s) => (s.aff.ines || 0) >= 2, t: `Ines would patch you up after, but she'd never set foot inside. She doesn't go into gates. She has never told you why.` },
        `Or you go alone. Nobody to slow you down. Nobody to protect.`,
      ],
      choices: [
        { t: 'Text Kaito: "Want to break a law?"', req: (s) => (s.aff.kaito || 0) >= 2, reqLabel: 'Kaito bond: Friendly', to: 'c2r1', eff: { aff: { kaito: 1 }, set: ['kaitoRail'] } },
        { t: 'Ask Ines to stock you up', req: (s) => (s.aff.ines || 0) >= 1, reqLabel: 'Ines bond: Neutral+', to: 'c2rines', eff: { aff: { ines: 1 } } },
        { t: 'Go alone', to: 'c2r1', eff: { sx: { WIL: 10 } } },
      ],
    },
    c2rines: {
      ch: '2', title: 'Supplies', art: 'char:ines',
      eff: { item: [['clinic_kit', 1], ['heal', 1]] },
      text: [
        `Ines doesn't ask where you're going. She looks at your face, then at the rail yard dirt already on your boots from scouting, and goes very still.`,
        `"Is it red?" she asks.`,
        `You don't answer. She doesn't need you to. She packs a field kit in silence: compression bandages, two mana stims, a coagulant spray, a protein bar she pretends she didn't put in. She zips it shut and presses it into your chest harder than necessary.`,
        `"You come back," she says. "That's the deal. You come back and you tell me what's inside."`,
      ],
      next: 'c2r1',
    },
    c2r1: {
      ch: '2', title: 'The Rail Yard', art: 'gate:B:7741',
      text: [
        `The red gate hangs between two derailed freight cars, pulsing slowly like an infected wound. No Association barricade, no tape, no officers. The air around it shimmers with heat even though it's November.`,
        { if: (s) => s.flags.kaitoRail, t: `Kaito shows up in a black hoodie with the Ironbough crest picked off with a seam ripper. "If my father asks, I was at a library," he says, and steps through first, because of course he does.` },
        `"Comms check," says Oye in your ear. "If you die, I keep the map."`,
        `You step through.`,
        `Inside is a cathedral built out of trains. Rusted carriages stacked into arches and flying buttresses, freight cars welded into pews, a locomotive mounted on the far wall like an altar. Stained glass made of shattered signal lamps throws red light everywhere. Platforms stretch off in every direction, crowded with people who aren't there.`,
        `A departure board hangs from the ceiling, flickering, its letters clacking as they flip.`,
        `NOW BOARDING: NOBODY. NOW BOARDING: NOBODY. NOW BOARDING: {name}.`,
        `The crowd on the platform turns to look at you.`,
      ],
      fight: { enemy: 'wraiths', win: 'c2r1b', lose: 'c2r1lose', allies: (s) => (s.flags.kaitoRail ? ['kaito'] : []) },
    },
    c2r1lose: {
      ch: '2', title: 'Shaken', art: 'gate:B:7741',
      eff: { gold: -30 },
      text: [
        `The wraiths pour through you like cold water, and every one takes something: a memory, a breath, the loose bills from your pocket, which apparently ghosts can take. You stagger back against a carriage while they drift away, satisfied, toward the platform.`,
        `"You're alive," Oye says in your ear. "Good. Your heart rate is doing something I don't love. Keep moving."`,
      ],
      next: 'c2r1b',
    },
    c2r1b: {
      ch: '2', title: 'Announcements', art: 'gate:B:7741',
      text: [
        `Deeper in, the station starts talking.`,
        `"The 11:40 to Eastside is delayed," says a warm, recorded voice. "The 11:40 to Eastside is delayed. Passenger Valcourt, please report to the conductor. Passenger Valcourt, your connection is waiting."`,
        `Valcourt. You know that name.`,
        `"Did it just say —" Oye starts, and stops.`,
        `The announcements are coming from a side carriage off the main line, its windows painted over, a cable as thick as your arm running from it into the floor. The main line leads straight on, toward a throne built of passenger seats, where something tall is sitting very, very still.`,
      ],
      choices: [
        { t: 'Investigate the side carriage', check: { stat: 'INT', dc: 13 }, to: 'c2rside', fail: 'c2rsidefail' },
        { t: 'Ignore it. Go for the boss.', to: 'c2r1c' },
      ],
    },
    c2rside: {
      ch: '2', title: 'The Side Carriage', art: 'vista:lab',
      eff: { set: ['sawSeeder'], sx: { INT: 10 }, item: [['heal', 1]] },
      text: [
        `You find the latch the painted windows were hiding. Inside the carriage isn't gate-stuff at all: it's a lab. Folding tables, laptops in rugged cases, a cylinder the size of a fire extinguisher bolted to the floor, venting red mist into the cable. A label on the cylinder reads SEED CANISTER · LOT 0419 · PROPERTY OF COVENANT GUILD.`,
        `Someone left in a hurry. There's a cold coffee. A clipboard. You flip through it: graphs of mana output, timelines, and one line, underlined twice: Warden response strongest when stimulus mimics Subject V's memories. Recommend: station announcements.`,
        `Subject V. Valcourt.`,
        `"{name}," Oye says, very quietly. "Take a picture of that clipboard. Then get out of that carriage and never tell anyone I said the next part." A long breath. "Covenant isn't finding red gates. They're making them."`,
        `You pocket a mana stim from the table on your way out. Call it hazard pay.`,
      ],
      next: 'c2r1c',
    },
    c2rsidefail: {
      ch: '2', title: 'Locked', art: 'gate:B:7741',
      text: [
        `You can't find a way in. The windows are painted from the inside, the door is welded, and every time you get close, the announcements get louder, until the voice is screaming PASSENGER VALCOURT in your ear and you have to step back.`,
        `Something in the carriage hums, deep and mechanical. Not gate-sound. Machine-sound. You file it away for later.`,
      ],
      next: 'c2r1c',
    },
    c2r1c: {
      ch: '2', title: 'The Matron', art: 'gate:B:7741',
      text: [
        `The thing on the throne stands up.`,
        `It's tall, three meters at least, wearing a conductor's coat that hangs open over a cage of too many ribs. Its face is a ticket-punch mask. Its hands are long and gentle, and it holds them out to you, palms up, like it's asking for your ticket.`,
        `"All aboard," it says, in the warm recorded voice of the station. "All aboard. All aboard. Nobody gets off."`,
      ],
      fight: { enemy: 'matron', win: 'c2r2', lose: 'c2r2lose', allies: (s) => (s.flags.kaitoRail ? ['kaito'] : []) },
    },
    c2r2: {
      ch: '2', title: 'Covenant Seal', art: 'gate:B:7741',
      eff: { set: ['knowsCovenant', 'beatMatron'], xp: 80, gold: 120, item: [['conductor_punch', 1]], shade: { rank: 'B', seed: 77410, source: 'The Hollow Matron' } },
      text: [
        `The Matron comes apart into ash and ticket stubs. The cathedral shudders; stained glass shatters into red rain. Your lantern drinks something out of the air, and a new shape stirs in your shadow, tall and patient. You can bind it later.`,
        `In the ash where the Matron stood: a brass ticket punch, still warm. You pocket it.`,
        `Behind the throne of seats, burned into the steel of the locomotive-altar, is a sigil you'll see again and again: a gloved hand holding a key. The Covenant Guild's mark. Under it, smaller, a serial number: 0419.`,
        { if: (s) => s.flags.kaitoRail, t: `Kaito sees the sigil and goes white. "That's... my father's guild has a contract with Covenant," he says. "A big one. Signed last month." He doesn't say anything else for the rest of the night.` },
        `"Someone opened this gate on purpose," you say.`,
        `On the comms, Oye's voice is very flat and very careful. "Covenant," he says. "Of course it's Covenant. Get out of there, {name}. Now. And burn that map."`,
      ],
      next: 'c2rend',
    },
    c2r2lose: {
      ch: '2', title: 'Dragged Out', art: 'char:oye',
      eff: { aff: { oye: -1 }, gold: -60, set: ['knowsCovenant'] },
      text: [
        `The last thing you remember is the Matron leaning down, gently, to punch a hole in your chest.`,
        `You wake up on the floor of LOST & FOUND, wrapped in a moving blanket, with a mana stim's needle still in your thigh. Oye is sitting on the counter counting money that used to be yours.`,
        `"I came in after you," he says, not looking up. "I want you to understand what a profound violation of my personal brand that was." He tucks the bills into his shirt. "Rescue fee. Sixty. I'm being generous."`,
        `He turns his phone around to show you a photo he took on the way out: a sigil burned into the gate's steel. A gloved hand holding a key.`,
        `"Someone opened that gate on purpose. Covenant Guild. Remember the name."`,
      ],
      next: 'c2rend',
    },
    c2rend: {
      ch: '2', title: 'Forty Percent', art: 'char:oye',
      text: [
        `Back at LOST & FOUND, Oye locks the door, flips the sign to CLOSED, and pours two glasses of something that isn't tea.`,
        `"Covenant Guild," he says. "Biggest guild in the city. Seraphine Holt runs it. You've seen her on the news. Silver hair, red suit, charity galas for gate orphans." He drinks. "She's the buyer I mentioned. The lantern I sold, twenty years ago. She's had it ever since, and she's never been able to light it."`,
        { if: (s) => s.flags.sawSeeder, t: `You show him the clipboard photo. Subject V. He reads it three times. "Valcourt," he says. "There's a medic on the east side named Valcourt. Her brother was a bearer. Did you know that?" You didn't. You do now.` },
        `"Here's my advice, free, which is unlike me," Oye says. "Stay small. Stay off scanners. Don't let her know you exist."`,
        `You think about the black car outside your apartment. The engine, running.`,
        `"I think it's too late for that," you say.`,
        `Oye looks at you for a long moment, then pushes your forty percent back across the counter. All of it. "Then you'll need this more than I do."`,
      ],
      eff: { aff: { oye: 1 }, gold: 80 },
      end: '2',
    },

    /* ----- legal path ----- */
    c2l1: {
      ch: '2', title: 'Raid Roster', art: 'char:mendez',
      text: [
        `Agent Mendez reads your report in silence, then makes three phone calls in a language you don't speak. When she hangs up, she looks tired.`,
        `"Unregistered red gate. Masked from our scanners. Somebody went to a lot of trouble." She stamps something. "Thank you for doing this the right way, {name}. Almost nobody does."`,
        `The Association assigns the clearing raid to the Ironbough guild, because Ironbough has the contract for the north side. And they assign you to the raid as a porter, because Mendez wants eyes inside and you're the only person she trusts who isn't on a payroll.`,
        { if: (s) => (s.aff.kaito || 0) >= 2, t: `The raid leader is Kaito. He sees your name on the roster and, for the first time since you've known him, actually smiles. "Stay behind me," he says. "Or don't. I want to see what ERROR does in a real gate."` },
        { if: (s) => (s.aff.kaito || 0) < 2, t: `The raid leader is Kaito. He sees your name on the roster and groans out loud. "A porter. Great. Stay behind me, carry the bags, and if you touch anything, I'm leaving you inside."` },
      ],
      next: 'c2l1a',
    },
    c2l1a: {
      ch: '2', title: 'Squad Four', art: 'char:kaito',
      text: [
        `Kaito's squad meets at dawn in the Ironbough garage. You learn them fast.`,
        `Rin is Kaito's cousin, a quiet archer with silver nail polish and a bow taller than she is. She shakes your hand properly and asks your name twice to make sure she has it right.`,
        `Dario and Matteo Ferrante are brothers, both D-Rank tanks, both enormous, and they have been arguing about the same football match for four years. Within ten minutes you know way too much about a disputed penalty kick.`,
        `Kaito briefs them with a tablet and a seriousness you haven't seen from him. Formation, fallback points, signals. He's good at this. Not just strong: good. He checks every strap on Rin's quiver twice and pretends he isn't.`,
        `"Porter," he says to you last, tossing you the supply pack. "Rule one: you stay alive. Rule two: you stay alive. Rule three —"`,
        `"Stay alive?"`,
        `"Rule three: don't touch anything that talks." He pauses. "Gates that talk are the bad ones."`,
      ],
      next: 'c2l1b',
    },
    c2l1b: {
      ch: '2', title: 'The Cathedral', art: 'gate:B:7741',
      text: [
        `Inside, the red gate is a cathedral built out of trains. Rusted carriages stacked into arches, freight cars welded into pews, a locomotive mounted on the far wall like an altar. The departure board overhead flips its letters with a sound like teeth.`,
        `NOW BOARDING: NOBODY. NOW BOARDING: NOBODY.`,
        `"It's talking," says Matteo.`,
        `"Rule three," says Kaito, and draws his sword.`,
        `On the platforms, commuters made of smoke turn to look at you all at once.`,
      ],
      fight: { enemy: 'wraiths', win: 'c2l1c', lose: 'c2l1c', allies: ['kaito'] },
    },
    c2l1c: {
      ch: '2', title: 'Passenger Valcourt', art: 'gate:B:7741',
      text: [
        { if: (s) => s.lastFight === 'win', t: `Squad Four cuts through the wraiths like a machine, and you're part of it. You catch Dario's eye after you put down a wraith that was coming for his back; he gives you a thumbs-up and then immediately resumes the penalty kick argument.` },
        { if: (s) => s.lastFight !== 'win', t: `You go down under the wraiths, and it's Rin who pulls you out, three arrows in three seconds, cool as anything. "Stay behind Kaito," she says. "He hates it, but he's good at it."` },
        `Deeper in, the station starts talking. "The 11:40 to Eastside is delayed. Passenger Valcourt, please report to the conductor. Passenger Valcourt, your connection is waiting."`,
        `"Who's Valcourt?" asks Matteo. Nobody knows. You file it away; you've heard that name before.`,
        `At the end of the main line, on a throne built of passenger seats, something tall is waiting. It stands up as you approach. Conductor's coat. A cage of too many ribs. A ticket-punch mask.`,
        `"All aboard," it says sweetly. "All aboard. Nobody gets off."`,
      ],
      fight: { enemy: 'matron', win: 'c2l2', lose: 'c2l2', allies: ['kaito'] },
    },
    c2l2: {
      ch: '2', title: 'Rin', art: 'char:kaito',
      text: [
        { if: (s) => s.lastFight === 'win', t: `The Matron reels, ichor pouring from its ribs. Then it does something cruel and clever: it reaches past Kaito, past the brothers, and snatches Rin up by the bow.` },
        { if: (s) => s.lastFight !== 'win', t: `The Matron throws you into a carriage wall so hard the steel dents. While you're down, it reaches past Kaito, past the brothers, and snatches Rin up by the bow.` },
        `It drags her toward a carriage full of black water that wasn't there a second ago. Its doors are open. A sign above them reads TERMINAL.`,
        `Kaito is ten meters away, locked blade-to-claw with the Matron's other arm. The brothers are pinned under a collapsed arch. Rin is screaming his name.`,
        `He can't reach her. You can. Maybe.`,
      ],
      choices: [
        { t: 'Dive for Rin', check: { stat: 'AGI', dc: 14 }, to: 'c2l3saved', fail: 'c2l3hurt' },
        { t: 'Throw her Ines\'s field kit and pull', req: (s, p, has) => has('clinic_kit'), reqLabel: 'Needs Clinic 9 Field Kit', to: 'c2l3saved', eff: { take: 'clinic_kit', aff: { ines: 1 } } },
        { t: 'Help Kaito finish the Matron', to: 'c2l3dead' },
      ],
    },
    c2l3saved: {
      ch: '2', title: 'Caught', art: 'char:kaito',
      eff: { aff: { kaito: 3 }, set: ['rinSaved', 'knowsCovenant'], xp: 80, gold: 60, item: [['rin_arrow', 1], ['conductor_punch', 1]], shade: { rank: 'B', seed: 77410, source: 'The Hollow Matron' } },
      text: [
        `You catch Rin's wrist a hand's width from the water. It's ice-cold and it pulls like a riptide, and you pull back harder, and something blue runs down your arm, and she comes free.`,
        `Behind you, Kaito's blade finds the Matron's spine. It comes apart into ash and ticket stubs and the whole cathedral shudders.`,
        `Later, outside, in the grey dawn, Kaito finds you sitting on the rail yard fence. He doesn't say thank you. He just stands next to you for a long time, and then says, "She's my cousin. She taught me to ride a bike. Nobody else would have jumped."`,
        `Rin presses a silver arrowhead into your hand and closes your fingers around it, and won't take it back.`,
        `In the debris near the throne you spot a sigil burned into the locomotive's steel: a gloved hand holding a key. The Association agent on site photographs it, then quietly deletes the photo while you're watching. Covenant Guild. You remember.`,
      ],
      next: 'c2lend',
    },
    c2l3hurt: {
      ch: '2', title: 'Too Slow', art: 'char:kaito',
      eff: { aff: { kaito: -1 }, set: ['rinHurt', 'knowsCovenant'], xp: 50, item: [['conductor_punch', 1]] },
      text: [
        `You get a hand on her ankle, but the water gets the rest. It closes over her like a mouth, and for three seconds she's gone, and then Kaito is there, having abandoned his fight entirely, hauling her out by the collar.`,
        `She's breathing. Barely. The black water left frost all the way up her right arm. She'll live. The medics are very gentle about telling her she won't draw a bow again.`,
        `Kaito won't look at you on the way out. "You tried," he says, like the words are broken glass he's handing you.`,
        `In the debris you see a sigil burned into steel: a gloved hand holding a key. The Association agent on site deletes the photo. You saw anyway. Covenant Guild.`,
      ],
      next: 'c2lend',
    },
    c2l3dead: {
      ch: '2', title: 'The Cost', art: 'vista:rain',
      eff: { aff: { kaito: -3 }, set: ['rinDead', 'knowsCovenant'], xp: 80, item: [['conductor_punch', 1]], shade: { rank: 'B', seed: 77410, source: 'The Hollow Matron' } },
      text: [
        `You go for the Matron. It's the efficient choice. With two of you on it, it's fast: three strikes, four, and it comes apart into ash and ticket stubs.`,
        `When you turn around, the TERMINAL carriage is just still black water.`,
        `Kaito doesn't scream. That's the worst part. He walks out of the gate, past the medics, past the brothers, past you, and keeps walking. Matteo goes after him. Dario sits down on the rail yard gravel and puts his face in his hands.`,
        `Later, in the official report, a sigil gets redacted. A gloved hand holding a key. You remember it anyway. Covenant Guild opened that gate, and Rin paid for it.`,
        `[SYSTEM] Noted.`,
      ],
      next: 'c2lend',
    },
    c2lend: {
      ch: '2', title: 'Redacted', art: 'char:mendez',
      text: [
        `Mendez meets you in a coffee shop that isn't on any Association expense account. She looks like she hasn't slept.`,
        `"The report came back with three pages blacked out," she says. "Above my clearance. Do you know how far above my clearance something has to be for me to not be able to read it?" She stirs her coffee for a long time without drinking it. "Covenant has friends on the Association board. More than friends."`,
        `"So we do nothing?"`,
        `"I didn't say that." She slides a business card across the table. Not hers. LOST & FOUND · BUY · SELL · ASK. "There's a broker on the north side who knows more about red gates than my whole division. I can't be seen with him. You can."`,
        { if: (s) => s.aff.oye < 0, t: `"We've met," you say. "He doesn't like me much." Mendez almost smiles. "He doesn't like anyone. Go anyway."` },
        `When you leave, the black car is parked across the street. Its engine is running. This time, the rear window is rolled down two inches, and someone inside is watching you.`,
      ],
      end: '2',
    },

    /* ================= CHAPTER 3 ================= */
    c3a: {
      ch: '3', title: 'Collectors', art: 'char:ines',
      text: [
        `Ines texts you at 6:02 p.m.: can u come by. not urgent.`,
        `At 6:09: actually kind of urgent`,
        `At 6:11 she stops answering.`,
        `Clinic 9 has its door kicked in when you arrive. The coffee machine is on the floor. The waiting room chairs are overturned, and somebody's blood is drying on the linoleum, not much of it, but enough.`,
        { if: (s) => s.dread >= 2, t: `You're late. You've been late a lot lately: missed quests, missed calls, missed days. Ines is sitting on the floor against the wall, holding a split lip together with two fingers, and she looks at you like she stopped expecting you to show up a while ago.` },
        { if: (s) => s.dread < 2, t: `Ines is standing between three people in Covenant grey and a locked medicine cabinet, chin up, hands shaking, a scalpel held low at her side like she's thought very carefully about how to use it.` },
        `The leader is a broad woman with a shaved head, a grey suit with the key-and-hand pin on the lapel, and brass rings on every finger, some of them on both knuckles. "Haldis Rook," she says, pleasantly. "Covenant Collections. Miss Valcourt owes the Guild eleven thousand four hundred for her brother's long-term care, and the Guild has decided that it's due tonight."`,
        `Rook notices you. Then she notices your shadow, the way Oye did, and her pleasant smile changes into something with more teeth. "Oh," she says. "Oh, Seraphine will want to meet you."`,
      ],
      choices: [
        { t: 'Pay part of it yourself (300G)', req: (s, p) => p.gold >= 300, reqLabel: 'Needs 300G', to: 'c3paid', eff: { gold: -300, aff: { ines: 3 } } },
        { t: 'Fight them off', to: 'c3fight' },
        { t: 'Find a loophole in the contract', check: { stat: 'INT', dc: 16 }, to: 'c3talk', fail: 'c3fight' },
        { t: 'This isn\'t your problem. Leave.', to: 'c3left', eff: { aff: { ines: -4 }, set: ['abandonedInes'] } },
      ],
    },
    c3paid: {
      ch: '3', title: 'Down Payment', art: 'char:ines',
      eff: { set: ['paidDebt'] },
      text: [
        `You open your banking app and transfer everything you've saved. Every gate core. Every quest reward. Rook watches the number come through on her phone and counts it twice.`,
        `"That buys a month," she says. "Interest compounds daily." She sets a business card on the counter, face up: a gloved hand holding a key. "Seraphine sends her regards. To both of you."`,
        `When they're gone, Ines stares at you. "That was your rent," she says. "That was your whole... you absolute idiot." She hugs you so hard your ribs creak, and doesn't let go for a long time, and you pretend not to notice that she's shaking.`,
      ],
      next: 'c3b',
    },
    c3talk: {
      ch: '3', title: 'Fine Print', art: 'char:ines',
      eff: { aff: { ines: 2, oye: 1 }, set: ['outsmartedRook'], sx: { INT: 15 } },
      text: [
        `"Can I see the contract?" you ask. Rook shrugs and hands you a tablet. Thirty-one pages. She's counting on nobody ever reading it. You read it.`,
        `Clause 14(c), sub-paragraph two: the Guild cannot collect on a care debt while the patient remains in a gate-induced coma, if the Guild bears liability for the gate's emergence.`,
        `"Teo's coma came from a red gate," you say slowly. "Covenant seeds red gates. I've seen a seed canister with Covenant's serial on it." You hold up your phone. "Collect tonight, and I send these photos and clause 14(c) to every news site in the city. Then we find out what Covenant's liable for."`,
        `It's a bluff, mostly. But Rook's smile doesn't move, and her eyes do.`,
        `"Clever," she says. She takes the tablet back. "Seraphine likes clever." They leave without another word.`,
        `Ines looks at you like you just pulled a sword out of a stone. "Who taught you to read contracts?"`,
        `"A pawnbroker," you say, which only makes it weirder.`,
      ],
      next: 'c3b',
    },
    c3fight: {
      ch: '3', title: 'Collections', art: 'char:ines',
      text: [
        `Rook sighs like you've disappointed her personally. She sends her two goons to stand by the door with a flick of her fingers, then shrugs off her jacket and folds it neatly over a chair.`,
        `"Outside," she says. "I hate getting blood on medical equipment. It's unprofessional."`,
      ],
      fight: { enemy: 'enforcer', win: 'c3won', lose: 'c3lost' },
    },
    c3won: {
      ch: '3', title: 'Message Sent', art: 'char:ines',
      eff: { aff: { ines: 2 }, set: ['foughtCovenant'], xp: 90, item: [['rook_rings', 1]] },
      text: [
        `Rook goes down on the wet pavement and stays down. Her brass rings come off in your hand when you pull her up by the collar; you keep them. Her goons decide they have somewhere else to be.`,
        `"Tell Seraphine," you say, "that the clinic is closed for collections."`,
        `Rook spits blood and grins. "Oh, I'll tell her."`,
        `Inside, Ines presses an ice pack to your knuckles with hands that won't stop shaking. "You just declared war on the biggest guild in the city," she says. "For me." She doesn't sound angry. She sounds like nobody has ever done that before, and she doesn't know what to do with it.`,
      ],
      next: 'c3b',
    },
    c3lost: {
      ch: '3', title: 'Repossessed', art: 'vista:rain',
      eff: { aff: { ines: -1 }, set: ['foughtCovenant', 'lostTeoFile'] },
      text: [
        `You end up on the pavement in the rain, Rook's knee on your back, her brass rings cold against your neck.`,
        `"You're strong," she says, almost admiringly. "Just not strong enough yet." She stands, walks back inside, and comes out holding a thick paper folder: TEO VALCOURT · LONG-TERM CARE.`,
        `"Collateral," she says. "Seraphine will be in touch."`,
        `Ines helps you up. She doesn't blame you. She doesn't say anything at all. Somehow that's worse.`,
      ],
      next: 'c3b',
    },
    c3left: {
      ch: '3', title: 'Walking Away', art: 'vista:rain',
      eff: { item: [['glass_key', 1]] },
      text: [
        `You turn around and walk out. Behind you, something glass breaks, and someone says your name once, not loud, like they knew you wouldn't turn around.`,
        `The lantern is very quiet for the rest of the night. It doesn't feel like approval.`,
        `[SYSTEM] Bond weakened: Ines Valcourt.`,
        `Three blocks from home, the black car pulls up beside you and keeps pace. The rear window rolls down an inch. A gloved hand drops an envelope at your feet and the car is gone before you can see a face.`,
        `Inside: a key made of glass, warm as skin, and a card with an address at the very top of Covenant Tower. On the back, in elegant handwriting: You walk away from the right things. Let's talk. — S.`,
      ],
      end: '3',
    },
    c3b: {
      ch: '3', title: 'Teo', art: 'char:teo',
      eff: { met: 'teo' },
      text: [
        `When the clinic is quiet again, Ines takes you to the back room, the one with the lock and the PRIVATE sign you never asked about.`,
        `A young man lies in a hospital bed, wired to a dozen machines that breathe and beep in the dark. Same dark hair as Ines. Same scar through the eyebrow, mirrored, on the other side.`,
        `"Teo," she says. "My little brother. He's twenty-two now. He was nineteen when he went in."`,
        `"Three years ago a red gate opened in our building. Fourth floor, Mrs. Okafor's apartment. Teo went in to get the neighbors out. He carried out eleven people. He went back for Mrs. Okafor's cat." She laughs, and it breaks halfway. "He never came back out. The Association found him in the stairwell the next morning. Breathing. Empty."`,
        `She touches his hand. "His eyes glowed blue the week before. Just like yours. I thought it was a fever."`,
        { if: (s) => s.flags.toldInes, t: `"When you told me about the lantern, the day we met," she says, "I went home and threw up. He had one too. He told me about it. I thought he was joking." She swallows. "It went in with him. It never came out."` },
        { if: (s) => s.flags.lanternLore, t: `You remember what Oye said. Bearers who fall too far become wardens. Something at the bottom of a red gate is wearing Teo's discipline like a coat.` },
        { if: (s) => s.flags.sawSeeder, t: `Subject V, the clipboard said. Warden response strongest when stimulus mimics Subject V's memories. Covenant isn't just making red gates. They're feeding something that used to be him.` },
      ],
      next: 'c3b2',
    },
    c3b2: {
      ch: '3', title: 'The Notebook', art: 'char:teo',
      text: [
        `Ines takes a spiral notebook out of the bedside drawer. Its cover is soft from handling. "He kept this. I've read it a hundred times. I don't understand most of it."`,
        `It's a quest log. Day 1: 50 push-ups. Read 20 pages. Called Mom. Day 2: same. The handwriting is neat, cheerful, a checkmark next to everything. Day 14: STR up again!! Ines says I'm eating like a horse. Day 30: cleared a C-gate solo. Kept it secret. The lantern was proud. I think. Can lanterns be proud?`,
        `You turn the pages. Day 41: skipped. Tired. Day 42: skipped. Day 43: did half. It's fine. Day 47: it whispered tonight. I couldn't make out the words.`,
        `The checkmarks get fewer. The gaps get longer. The handwriting gets smaller, tighter, until it's barely legible.`,
        `Day 58: I keep meaning to start again on Monday. It's been four Mondays. Day 60: the lantern is so hungry. Everything is grey. I can hear something at the bottom of my building, calling with my voice.`,
        `The last entry is just one line, pressed so hard the pen tore the paper: I'm sorry, Ines. I'll start again tomorrow.`,
        `You close the notebook. You think about every Monday you didn't start anything. You think about how close you've come, some nights, to just skipping one day.`,
        `[SYSTEM] Bearer 11. Status: Warden.`,
      ],
      next: 'c3c',
    },
    c3c: {
      ch: '3', title: 'Bloomroot', art: 'char:ines',
      text: [
        `"There's one thing," Ines says, when she can talk again. "One time, his readings moved."`,
        `"Two years ago, a hunter brought in a root from a C-gate in Kessler Park, the old greenhouse. Bloomroot. It glows. It only grows where something with a lantern once bled. I put it under his pillow because I'd run out of real ideas." She almost laughs. "His brain activity spiked for eleven minutes. Then the root died, and he went back to flat."`,
        `"The greenhouse gate is still open. It's C-Rank. I can't go in. I'm a support class; I'd be dead in a minute." She looks at you. "I can't ask you to do this."`,
        `"You're not asking," you say.`,
      ],
      choices: [
        { t: 'Go to the greenhouse gate tonight', to: 'c3d', eff: { set: ['wentBloom'] } },
        { t: 'Bring Ines. She knows the plant.', req: (s) => (s.aff.ines || 0) >= 3, reqLabel: 'Ines bond: Friendly (3+)', to: 'c3d', eff: { set: ['wentBloom', 'inesBloom'], aff: { ines: 1 } } },
        { t: 'Not yet. You\'re not strong enough.', to: 'c3end', eff: { aff: { ines: -1 } } },
      ],
    },
    c3d: {
      ch: '3', title: 'The Greenhouse', art: 'gate:C:3133',
      text: [
        `The Kessler Park greenhouse gate has been open so long the city put a bench next to it. Inside, the glass dome of the old conservatory has grown to the size of a stadium, and the plants have grown with it: ferns like trees, orchids like satellite dishes, vines as thick as subway cars, all of it breathing slow, wet breaths.`,
        { if: (s) => s.flags.inesBloom, t: `Ines walks a step behind you with her field kit strapped across her chest and her jaw set. She hasn't been inside a gate in three years. She doesn't say anything about it. She just reaches over and grips your sleeve once, hard, and lets go.` },
        `You find the bloomroot at the bottom of a sunken garden, glowing faint blue under the surface of a black pond, exactly where something must have bled long ago. You can see it, roots and all, the light pulsing slow like a heartbeat.`,
        `You kneel to reach for it.`,
        `The pond stands up.`,
      ],
      fight: { enemy: 'mirefang', win: 'c3dwin', lose: 'c3dlose', allies: (s) => (s.flags.inesBloom ? ['ines'] : []) },
    },
    c3dwin: {
      ch: '3', title: 'Blue Light', art: 'char:teo',
      eff: { item: [['bloomroot', 1]], set: ['gotBloomroot'], xp: 70, gear: 'C' },
      text: [
        `Mirefang collapses back into the pond with a sound like a sigh. When the water stills, the bloomroot is floating on the surface, waiting for you.`,
        `Back at the clinic, Ines slides it under Teo's pillow with hands that won't stop shaking. The monitors stay flat for one minute. Two.`,
        `At minute three, the EEG twitches. A little spike, then another, then a rolling wave of green lines. Ines makes a sound you've never heard a person make.`,
        `Teo's lips move. No sound. Then, so faint you almost miss it, a whisper: "...the 11:40... to Eastside..."`,
        `The spike lasts nine minutes. Then it flattens. But the bloomroot is still glowing, this time, and Ines is still holding his hand, and something in the room has changed.`,
        `"He's in there," she says. "He's in there."`,
      ],
      next: 'c3end',
    },
    c3dlose: {
      ch: '3', title: 'Pulled Under', art: 'gate:C:3133',
      eff: { aff: { ines: -1 }, dread: 1 },
      text: [
        `Mirefang drags you under the black water, and for a long, cold time there's nothing but pressure and the taste of rot and the bloomroot's blue light, just out of reach.`,
        `When you come back to yourself you're lying on the bench outside the gate with a park ranger shining a light in your eyes. Your hands are empty.`,
        `You go back to Clinic 9 and tell Ines. She nods, very calmly, and says, "It's okay. It was a long shot." Then she goes into the back room and closes the door, and you hear her through it for a long time.`,
      ],
      next: 'c3end',
    },
    c3end: {
      ch: '3', title: 'Promises', art: 'char:teo',
      eff: { item: [['glass_key', 1]] },
      text: [
        `Before you leave, Ines catches your arm at the door.`,
        `"Promise me something," she says. "If you ever find that gate again. His gate."`,
        `You think about the notebook. Day 60: I'll start again tomorrow.`,
        `You promise. You don't know if it's a promise you can keep. You make it anyway.`,
        `On the way home, the black car is waiting at the end of your street with its headlights off. When you get close, the rear window rolls down an inch. A gloved hand drops an envelope at your feet, and the car glides away into the rain before you can see a face.`,
        `Inside: a key made of glass, warm as skin, and a card with an address at the very top of Covenant Tower. On the back, in elegant handwriting: I have something that belongs to the Valcourts. Come and talk. — S.`,
      ],
      end: '3',
    },
  });
})();
