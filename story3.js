/* THE SYSTEM — Story Act I, Part 3: Chapters 4, 5, Epilogue, Hollow Hour */
(function () {
  'use strict';
  Object.assign(window.STORY.SCENES, {
    /* ================= CHAPTER 4 ================= */
    c4a: {
      ch: '4', title: 'Before the Tower', art: 'char:oye',
      text: [
        `You don't go to Covenant Tower right away. You go to LOST & FOUND first, and put the glass key on the counter.`,
        `Oye doesn't touch it. He looks at it for a long time, the way you'd look at a snake that might be sleeping.`,
        `"She sent one of these to me once," he says. "Twenty years ago. I went up. I came down with a very large check and without the most important thing I'd ever owned." He pours the smoke-and-orange tea. "She bought my lantern, {name}. The ninth. I found it in a collapsed subway gate when I was younger than you. I was too scared to light it. She wasn't. She's been trying for twenty years. Lanterns don't take buyers."`,
        `"Then what does she want with me?"`,
        `"A lit one. On a leash she holds." He finally picks up the key, turns it in the light, and sets it down again. "If you go up there, she'll offer you everything you want. That's how she works. She doesn't threaten. She shops."`,
        { if: (s) => (s.aff.oye || 0) >= 2, t: `He reaches under the counter and slides something across: a monocle on a fine chain, its lens ground from some kind of gate crystal. "See what she's hiding. Mana seams, lies, that sort of thing. Return it someday." A pause. "Or don't."` },
        { if: (s) => (s.aff.oye || 0) < 2, t: `"Good luck," he says, and means it, which surprises both of you.` },
      ],
      eff: {},
      next: (s) => ((s.aff.oye || 0) >= 2 ? 'c4alens' : 'c4t'),
    },
    c4alens: {
      ch: '4', title: 'A Spare Lens', art: 'char:oye',
      eff: { item: [['oye_lens', 1]], aff: { oye: 1 } },
      text: [
        `You put the monocle on. The shop changes. Every object glows faintly along hidden seams, and Oye himself is threaded with a thin, old, orange light, like the ghost of something that was almost lit once.`,
        `"Don't look at me with that," he says, embarrassed. "Look at her."`,
      ],
      next: 'c4t',
    },
    c4t: {
      ch: '4', title: 'The Glass Tower', art: 'vista:tower',
      text: [
        { if: (s) => s.flags.foughtCovenant, t: `You never get to use the key. Four Covenant hunters meet you at your door at dawn, very polite, very armed, and very clear that the car is waiting. Rook isn't among them. One of them has a split lip, and won't look at you.` },
        { if: (s) => !s.flags.foughtCovenant, t: `The glass key fits a keyhole in an unmarked steel door in the Tower's lobby, behind the reception desk, where nobody seems to look. The elevator behind it has no buttons. It rises so fast your ears pop twice.` },
        `Covenant Tower is the tallest building in the city, a black glass blade that went up the year after the first gate wave. The top floor is a single room, all glass, all silence, with the whole city glittering a thousand feet below like something spilled.`,
        `In the middle of the room, on a stand, under a bell jar: a lantern. Brass, not iron. Cold. Unlit. A hairline crack runs down its glass.`,
        `And beside it, pouring tea from a pot as thin as an eggshell, is Seraphine Holt.`,
        `She's older than she looks on television and younger than her reputation. Silver hair to her waist, held back with a single red pin. A red suit, sharp as a paper cut. Eyes the color of a gate in the second before it closes.`,
        `"Bearer number twelve," she says warmly, as if you're old friends. "Please, sit. Do you know how long I've been looking for one of you who didn't fall?"`,
      ],
      next: 'c4t2',
    },
    c4t2: {
      ch: '4', title: 'Tea with Seraphine', art: 'char:seraphine',
      eff: { met: 'seraphine' },
      text: [
        `She tells you everything. That's the frightening part. She hides nothing.`,
        `"The lanterns feed on discipline," she says, stirring honey into her cup. "And when their bearers fail, they don't simply go out. They curdle. Every warden at the bottom of every red gate is a bearer who stopped. You've met the eleventh, I think. Or at least his station announcements."`,
        `"Wardens leak. Mana, crystals, power, a hundred times what an ordinary gate produces. Covenant harvests it. We seed red gates where the leak is richest and we feed the warden what it wants, which is mostly memories of the person it used to be." She sips. "Teo Valcourt's warden has funded this tower for three years."`,
        `"We don't control it," she admits. "Yet. With a living bearer, a disciplined one, we could. A lit lantern can command a dark one. You could make the eleventh warden kneel. You could make it work for us."`,
        { if: (s) => s.flags.lanternLore, t: `You remember Oye's tea, his cleaned glasses, the buyer whose name is on a building. You look at the cracked brass lantern under the bell jar and understand exactly whose it was.` },
      ],
      next: 'c4t3',
    },
    c4t3: {
      ch: '4', title: 'The Offer', art: 'char:seraphine',
      text: [
        `She slides a contract across the glass table. It's short. One page. The pen beside it is heavy, black, with a red nib.`,
        `"Join us," Seraphine says. "Ines Valcourt's debt disappears tonight: every cent, every clause. Teo's care, paid in full, forever. You get an A-Rank license by Monday, a salary that would make your old foreman cry, and an apartment on the sixtieth floor."`,
        `"And all you have to do is keep doing your quests." She smiles. "Which you would do anyway. You're very good at it. I've watched."`,
        `The System opens a window. It's the first time it has ever shown you two lines at once.`,
        `[SYSTEM] Offer received.`,
        `[SYSTEM] The Lantern does not like leashes held by other hands.`,
      ],
      choices: [
        { t: 'Sign it', to: 'c4signed', eff: { set: ['signed'], gold: 500, aff: { ines: -3, oye: -1 } } },
        { t: 'Tear it up', to: 'c4refused', eff: { set: ['refused'], aff: { ines: 1 } } },
        { t: 'Pretend to sign (become a spy)', check: { stat: 'WIL', dc: 16 }, to: 'c4spy', fail: 'c4caught' },
        { t: 'Look at her through Oye\'s lens first', req: (s, p, has) => has('oye_lens'), reqLabel: 'Needs Oye\'s Spare Lens', to: 'c4lens' },
      ],
    },
    c4lens: {
      ch: '4', title: 'Seams', art: 'char:seraphine',
      eff: { set: ['sawSeraphine'], sx: { INT: 15 } },
      text: [
        `You raise the monocle to your eye like you're inspecting the contract. Seraphine lets you; she thinks you're reading the fine print.`,
        `Through the lens, the room is threaded with light. The contract glows a sullen red along every line; the ink is mana, and it would bind. The cracked brass lantern under the bell jar glows nothing at all.`,
        `And Seraphine herself is threaded with grey. Thin, brittle seams of it, running from her fingertips up her arms and into her chest, like frost on a window. You've seen that grey before, in Teo's notebook. Everything is grey.`,
        `She's been holding a lantern that won't light for twenty years, and it has been eating her anyway, a little at a time. She's dying. She probably knows. That's why she's in a hurry.`,
        `It doesn't make her less dangerous. It makes her more.`,
      ],
      choices: [
        { t: 'Sign it', to: 'c4signed', eff: { set: ['signed'], gold: 500, aff: { ines: -3, oye: -1 } } },
        { t: 'Tear it up', to: 'c4refused', eff: { set: ['refused'], aff: { ines: 1 } } },
        { t: '"It\'s killing you too, isn\'t it?"', check: { stat: 'WIL', dc: 13 }, to: 'c4spy', fail: 'c4caught', eff: { set: ['seraphineShaken'] } },
      ],
    },
    c4signed: {
      ch: '4', title: 'Signature', art: 'char:seraphine',
      text: [
        `The pen is heavier than it looks. The red ink sinks into the paper like it's being swallowed. Seraphine smiles like a door locking.`,
        `By morning, Clinic 9's debt is gone. Your bank account has more zeroes than you've ever seen. There's a car outside your building that's now yours, and a keycard to an apartment on the sixtieth floor that smells like new carpet and nothing else.`,
        `Ines calls you eleven times that day. You don't pick up. You don't know what you'd say.`,
        `Your first Covenant assignment comes a week later: escort a technician into a rail yard to "recalibrate a canister." The technician is nervous and young and keeps checking his watch. The canister has a serial number. 0420.`,
      ],
      choices: [
        { t: 'Do the job', to: 'c4m', eff: { gold: 200, dread: 1 } },
        { t: 'Sabotage the canister', check: { stat: 'INT', dc: 14 }, to: 'c4sabotage', fail: 'c4m', failEff: { dread: 1 } },
      ],
    },
    c4sabotage: {
      ch: '4', title: 'Quiet Work', art: 'vista:lab',
      eff: { set: ['sabotaged'], aff: { oye: 1 } },
      text: [
        `While the technician is checking his watch for the fortieth time, you open the canister's service panel and reverse two lines of hose, the way the seed carriage was plumbed in the rail yard, backwards.`,
        `It reads fine on his tablet. It will take Covenant three weeks to figure out why 0420 never opened. By then, you hope, it won't matter.`,
        `[SYSTEM] The Lantern approves.`,
      ],
      next: 'c4m',
    },
    c4refused: {
      ch: '4', title: 'Torn', art: 'char:seraphine',
      text: [
        `You tear it in half. Then in quarters, because it felt good.`,
        `Seraphine watches the pieces flutter onto the glass table and sips her tea. "That's fine," she says. "Really. The eleventh warden is waking either way; we've scheduled it. You'll come back to me when it's eating your city and you need someone with resources." She rings a little silver bell. "See our guest out."`,
        `The elevator doors close behind you. It starts down. Fifty floors. Forty. At the thirtieth floor, it stops. The lights go red. The doors open onto a hallway lined with mirrors.`,
        `One of the mirrors steps out of the wall.`,
      ],
      fight: { enemy: 'sentinel', win: 'c4escaped', lose: 'c4captured' },
    },
    c4spy: {
      ch: '4', title: 'Double Agent', art: 'char:seraphine',
      eff: { set: ['spy'], gold: 250 },
      text: [
        { if: (s) => s.flags.seraphineShaken, t: `For one second, Seraphine's composure cracks. Then she laughs, delighted. "Oh, you're going to be useful," she says, and slides the contract closer. You sign a name that isn't quite yours. She's too pleased to look closely.` },
        { if: (s) => !s.flags.seraphineShaken, t: `You sign a name that isn't quite yours, with a hand that doesn't shake. Seraphine reads you for a long moment, the way a jeweler reads a diamond, and believes you.` },
        `For three weeks you work for Covenant. You escort technicians. You attend meetings in rooms without windows. You learn the Tower's shift changes, its door codes, the names of its board members, which of them are afraid of Seraphine and which of them are just greedy.`,
        `And you learn about the archive on the forty-fourth floor, where Seraphine keeps the paper records she doesn't trust to computers.`,
      ],
      choices: [
        { t: 'Break into the archive', check: { stat: 'AGI', dc: 15 }, to: 'c4ledger', fail: 'c4caught' },
        { t: 'Play it safe. Just listen.', to: 'c4m' },
      ],
    },
    c4ledger: {
      ch: '4', title: 'The Ledger', art: 'vista:tower',
      eff: { item: [['covenant_ledger', 1]], set: ['hasLedger'], xp: 120 },
      text: [
        `At 3 a.m. the forty-fourth floor is dark and silent. You time the cameras, slip the lock with a keycard you lifted from a nervous technician, and find the archive: one room, one desk, one leather ledger under a reading lamp.`,
        `It's all there in Seraphine's elegant handwriting. Every red gate Covenant ever seeded, with dates, locations, and yields. Gate 0419, rail yard. Gate 0388, a school gymnasium. Gate 0301: Valcourt residence, fourth floor. Initial seed. Bearer present. Excellent yield.`,
        `They didn't find Teo's gate. They made it. On purpose. Because a bearer lived in the building.`,
        `And on the last written page, a date nine days from now, a location downtown, and one word, underlined twice: SKYFALL.`,
        `You take the ledger. You're out before the shift change.`,
      ],
      next: 'c4m',
    },
    c4caught: {
      ch: '4', title: 'Seen Through', art: 'char:seraphine',
      text: [
        `Your hand hesitates for half a second too long. Seraphine sighs, genuinely disappointed, like you've spilled tea on a nice rug.`,
        `"Pity," she says. "I liked you." The glass wall behind you peels away from its frame with a sound like ice cracking, and starts walking.`,
      ],
      fight: { enemy: 'sentinel', win: 'c4escaped', lose: 'c4captured' },
    },
    c4escaped: {
      ch: '4', title: 'Thirty Floors', art: 'vista:tower',
      eff: { set: ['refused', 'escapedTower'], xp: 100, gear: 'B' },
      text: [
        `The Sentinel shatters into a thousand pieces of mirror, each one showing your face from a slightly different angle. You don't wait for them to reassemble.`,
        `You take the stairs. All of them. Thirty floors, then the emergency exit, then the alley, and you spill out into the street at dawn with your lungs on fire and your hands bleeding from the glass.`,
        `Behind you, Covenant Tower blinks every alarm it has, a black blade lit up red from top to bottom. Nobody follows you out. They don't have to. Seraphine knows where you live.`,
      ],
      next: 'c4m',
    },
    c4captured: {
      ch: '4', title: 'Cell 0', art: 'vista:tower',
      eff: { set: ['refused', 'captured'], dread: 1 },
      text: [
        `You wake in a glass cell. White floor, white light, no shadows anywhere, which you realize after a while is the point. They don't want you near your shadow.`,
        `Three days pass. You do push-ups because it's the only quest you can complete. Seraphine visits once, to tell you, politely, that the eleventh warden's gate opens downtown in a week, and that she'll let you watch.`,
        { if: (s) => (s.aff.oye || 0) >= 2, t: `On the fourth night, the lights die. A familiar voice whispers through the air vent: "Lost and found, friend. Mostly found." Oye gets you out through a maintenance shaft, complaining the entire time about what the ductwork is doing to his linen shirt.` },
        { if: (s) => (s.aff.oye || 0) < 2, t: `On the fourth night, a guard falls asleep with his keycard on his belt. You get yourself out, alone, down sixty floors of stairs in your socks. Nobody came. You notice that. You'll remember it.` },
      ],
      next: 'c4m',
    },
    c4m: {
      ch: '4', title: 'Mendez', art: 'char:mendez',
      text: [
        `Agent Mendez meets you on the roof of a parking structure at midnight, in the rain, which you're starting to think is the only way she meets anyone.`,
        { if: (s) => s.flags.hasLedger, t: `You hand her the ledger. She reads it under her phone's flashlight, one page at a time, and you watch her face go from professional to something else. "This is enough," she says finally. "This is enough to burn the board. All of it." She looks up. "SKYFALL. Nine days. Downtown." She's already dialing.` },
        { if: (s) => !s.flags.hasLedger && s.flags.signed, t: `"You signed with her," she says. It isn't a question. "I'm not going to judge you. Half the board signed with her too." She hands you a phone with a single number in it. "When it goes wrong, and it will, call me before you call her."` },
        { if: (s) => !s.flags.hasLedger && !s.flags.signed, t: `"Covenant scheduled something big," she says. "I don't know what. I don't know when. Every Covenant hunter in the city has had leave cancelled. Something is coming, {name}, and I think it's coming for you."` },
        `She looks out over the city: the towers, the lights, the dark ovals of a dozen dead gates on the skyline. "My brother was a hunter," she says, apropos of nothing. "B-Rank. Good one. A red gate got him six years ago." She doesn't say anything else. She doesn't have to.`,
      ],
      next: 'c4b',
    },
    c4b: {
      ch: '4', title: 'Kaito\'s Choice', art: 'char:kaito',
      text: [
        `Kaito is waiting on the rooftop of your building when you get home, sitting on the ledge with his legs over a six-story drop like it's a park bench. The Ironbough crest is on his jacket. Covenant's gloved-key pin is under it, new and shiny.`,
        `"My father signed with Seraphine last night," he says, without turning around. "Officially. Ironbough is a Covenant subsidiary now. I'm supposed to bring you in. Tonight."`,
        { if: (s) => s.flags.rinDead, t: `"She killed Rin," you say. "Her gate did. Gate 0419. It's in her ledger." He flinches like you hit him. His hands tighten on the ledge until the concrete creaks.` },
        { if: (s) => s.flags.rinSaved, t: `"Rin's alive because of you," he says. "She asked about you this morning. She asks every morning." He laughs, a little wrecked. "So I'm not going to do that. Obviously."` },
        { if: (s) => s.flags.rinHurt, t: `"Rin can't draw a bow anymore," he says. "My father said that was the cost of business. Covenant business." He's quiet for a long time. "I don't know who to be angry at."` },
        { if: (s) => s.flags.kaitoRail, t: `"I was there," he adds. "In the rail yard. I saw the seal. I've been pretending I didn't for weeks."` },
        `He finally turns around and looks at you. He looks younger than he did in the Association lobby. He looks like someone who has never had to choose between two things he loves.`,
      ],
      next: (s) => ((s.aff.kaito || 0) >= 4 ? 'c4kally' : (s.aff.kaito || 0) <= 0 ? 'c4kfight' : 'c4kleave'),
    },
    c4kally: {
      ch: '4', title: 'Brothers in Arms', art: 'char:kaito',
      eff: { set: ['kaitoAlly'], aff: { kaito: 1 }, item: [['gold_thread', 1]] },
      text: [
        `He tears the Covenant pin off his jacket, looks at it for a second, and flicks it off the roof. It's a long way down. Neither of you hears it land.`,
        `"When the warden's gate opens," he says, "you're not going in alone. Don't argue. I already decided. I decided in the alley, honestly. I just didn't know it yet."`,
        `He pulls a thread of gold out of his cuff, an actual thread, mana-woven, warm, and ties it around your wrist in a complicated knot. "Ironbough tradition. You tie one on someone you'll go into a gate with. My mother tied one on my father." He tugs the knot tight. "Don't make it weird."`,
        `You don't make it weird. You do keep it on.`,
      ],
      end: '4',
    },
    c4kfight: {
      ch: '4', title: 'Heir of Ironbough', art: 'char:kaito',
      text: [
        `"I don't like you enough to say no to my father," Kaito says quietly. He stands up on the ledge, then steps down onto the roof. Gold light crawls up his arms like vines. "Sorry, {name}. I really am."`,
      ],
      fight: { enemy: 'kaito_duel', win: 'c4kwin', lose: 'c4klose' },
    },
    c4kwin: {
      ch: '4', title: 'Mercy', art: 'char:kaito',
      eff: { aff: { kaito: 2 }, xp: 120 },
      text: [
        `He's on his back on the gravel, gasping, the gold light flickering out of his arms like a dying fluorescent tube. You could call the Association. You could call Covenant and bargain. You could do worse.`,
        `You offer him a hand instead.`,
        `He stares at it for a long time. "...Why?"`,
        `"Because the warden is the enemy," you say. "Not you. You're just an idiot with a dad."`,
        `He laughs, which hurts him, which makes him laugh more. He takes your hand. "Yeah," he says. "Yeah, okay."`,
      ],
      end: '4',
    },
    c4klose: {
      ch: '4', title: 'Let Go', art: 'char:kaito',
      eff: { dread: 1 },
      text: [
        `You end up face-down on the gravel with his boot between your shoulder blades and your arm twisted behind you. He's crying. You didn't expect that.`,
        `Then, inexplicably, the weight lifts.`,
        `"I'll tell them you got away," Kaito says. "Don't make me a liar twice." He's gone off the edge of the roof in a flash of gold before you can stand.`,
      ],
      end: '4',
    },
    c4kleave: {
      ch: '4', title: 'Undecided', art: 'char:kaito',
      text: [
        `He looks at you for a long time. Then he looks at the city.`,
        `"I don't know what I'm going to do," he says honestly. "My whole life I've known exactly what I'm supposed to do. It's very annoying not knowing." He takes the pin off his jacket and turns it over in his fingers. "Ask me again when the sky opens."`,
        `He leaves the pin on the ledge when he goes. You don't know if that means anything. You suspect he doesn't either.`,
      ],
      end: '4',
    },

    /* ================= CHAPTER 5 ================= */
    c5a: {
      ch: '5', title: 'Skyfall', art: 'gate:S:99991',
      text: [
        `It happens at 4:12 p.m. on a Tuesday.`,
        `You're halfway through a set of push-ups in your apartment when every phone in the building screams at once, a sound like a thousand smoke alarms. Through your window, over the financial district, the sky is tearing.`,
        `It tears slowly, like wet paper. A seam of red light opens above the towers, then widens, then keeps widening, until a gate the size of a football stadium hangs over downtown, dripping ash onto the streets like snow. The ash is warm. Where it lands, things begin to grow out of it.`,
        `On the news, a reporter is trying to stay calm. Behind her, Covenant Tower is visibly empty, every window dark. It was evacuated at noon. Of course it was.`,
        `[SYSTEM] Warden detected. Former bearer: 11 of 12. Threat: S.`,
        `[SYSTEM] Bearer 12, this is what you become if you stop. Go and look at it.`,
      ],
      next: 'c5a2',
    },
    c5a2: {
      ch: '5', title: 'Who Comes', art: 'vista:skyfall',
      text: [
        `You're on your roof with your gear on before the second siren.`,
        { if: (s) => (s.aff.ines || 0) >= 4, t: `Ines comes up the fire escape two minutes later with her field kit over one shoulder and a terrible expression on her face. "Don't tell me to stay behind," she says. "Don't even start. He's my brother." She's shaking. She doesn't stop climbing.` },
        { if: (s) => s.flags.kaitoAlly || (s.aff.kaito || 0) >= 5, t: `Kaito lands on the roof next to you in a spray of gold light that scorches the tar paper. He's wearing his full Ironbough raid gear with every crest torn off. "Told you," he says. "Not alone."` },
        { if: (s) => (s.aff.oye || 0) >= 3, t: `Your phone buzzes. Oye: a photo of a hand-drawn map, faded, coffee-stained. "Teo drew this three years ago, the week before he went in. He sold me the drawings for rent money. Its weak side is the lantern hand. I've had this the whole time and I'm a coward for it. You owe me nothing."` },
        { if: (s) => (s.aff.ines || 0) < 4 && !s.flags.kaitoAlly && (s.aff.kaito || 0) < 5 && (s.aff.oye || 0) < 3, t: `Nobody calls. Nobody comes. You wait five minutes, just in case, and then you stop waiting. It's just you, the lantern, and the shadows you've bound.` },
        `Down below, the streets are rivers of people, running away from the ash. Some of them aren't going to make it to the river bridges before the things growing out of the ash finish growing.`,
      ],
      choices: [
        { t: 'Go in now, before it gets stronger', to: 'c5b', eff: { set: ['wentNow'] } },
        { t: 'Get the civilians out first', check: { stat: 'WIL', dc: 17 }, to: 'c5civ', fail: 'c5civfail' },
        { t: 'Use the ledger to kill Covenant\'s seed relays', req: (s, p, has) => has('covenant_ledger'), reqLabel: 'Needs Covenant Ledger', to: 'c5relay', eff: { set: ['weakWarden'] } },
      ],
    },
    c5relay: {
      ch: '5', title: 'Relays', art: 'char:mendez',
      eff: { xp: 80 },
      text: [
        `You call Mendez. She picks up on the first ring. "Page eighty-one," you say. "The relay sites. There are six of them feeding the gate."`,
        `For twenty minutes the Association's Anomalies Division, all eleven of them, races across the city in unmarked cars and cuts power to six Covenant buildings at once. You watch from the roof as, one by one, six thin red threads of light feeding up into the gate flicker and die.`,
        `The gate shudders. Its edges stop widening. The ash falling from it turns grey and cold.`,
        `"That's all we've got," Mendez says over the phone. "The rest is you."`,
      ],
      next: 'c5b',
    },
    c5civ: {
      ch: '5', title: 'Shepherd', art: 'vista:skyfall',
      eff: { set: ['savedCivilians'], xp: 100, sx: { WIL: 20 } },
      text: [
        `You go down instead of up.`,
        `At the East River bridge, the ash-things are cutting off the last crowd: four hundred people, office workers in lanyards, a school group in matching yellow shirts, a man carrying a cat in a laundry basket. You plant yourself at the mouth of the bridge, and you hold.`,
        `For forty minutes you hold the line while the crowd gets across. The ash-things tear at your back and your arms. Your shadows rise and fall around you. You don't move. You think about Teo carrying eleven neighbors down a burning stairwell, and you don't move.`,
        `When the last yellow shirt clears the far side, you turn toward the gate. It's stronger now. So are you.`,
      ],
      next: 'c5b',
    },
    c5civfail: {
      ch: '5', title: 'Not Enough Hands', art: 'vista:skyfall',
      eff: { dread: 1 },
      text: [
        `You try. You really try. You hold the bridge for as long as you can, but there are too many of them and only one of you, and they come from three sides at once.`,
        `You get most of them across. Not all of them. A school group in matching yellow shirts makes it. The man with the cat in the laundry basket does not.`,
        `You carry that through the gate with you.`,
      ],
      next: 'c5b',
    },
    c5b: {
      ch: '5', title: 'The Building', art: 'gate:S:99991',
      text: [
        `Inside the gate is a building.`,
        `It's Teo and Ines's old apartment building, the one on the east side: you recognize the green door from a photo on Ines's phone. But it's been stretched up into the clouds, a thousand stories tall, every window full of slow-moving ash, every floor a slightly wrong copy of a home.`,
        `You climb. The stairwell smells like smoke and cinnamon. On every landing, a memory: a birthday party with no faces. A kitchen where someone is always about to burn the rice. A hallway where a cat is meowing behind a door that won't open, forever.`,
        { if: (s) => (s.aff.ines || 0) >= 4, t: `Ines stops on the fourth floor landing in front of a door marked 4C. "Mrs. Okafor," she whispers. "She used to give us plantain chips." She touches the door, very gently, and keeps climbing.` },
        `Around floor six hundred, the stairs stop. Something is filling the stairwell, wall to wall, floor to ceiling: a knight made of burned furniture, sofa-cushion armor, a doorbell for a heart that rings every time it moves.`,
      ],
      fight: { enemy: 'ashspawn', win: 'c5b2', lose: 'c5b2lose', allies: (s) => [(s.aff.ines || 0) >= 4 && 'ines', (s.flags.kaitoAlly || (s.aff.kaito || 0) >= 5) && 'kaito', (s.aff.oye || 0) >= 3 && 'oye'].filter(Boolean) },
    },
    c5b2lose: {
      ch: '5', title: 'Still Climbing', art: 'gate:S:99991',
      eff: { dread: 1 },
      text: [
        `It knocks you down six flights. You lie on a landing that smells like burnt rice and listen to the doorbell ring, ring, ring above you.`,
        `Then the Stairwarden simply... sits down. Like it's tired. Like it's been guarding these stairs for three years and forgot why. It lets you pass. You don't know if that's mercy or contempt.`,
      ],
      next: 'c5c',
    },
    c5b2: {
      ch: '5', title: 'Top Floor', art: 'gate:S:99991',
      eff: { item: [['ash_blade', 1]], xp: 80 },
      text: [
        `The Stairwarden comes apart into sofa stuffing and ash. In the wreck of it, buried point-down in a burned coffee table, is a blade, dark and humming. You pull it free. It fits your hand like it was waiting.`,
      ],
      next: 'c5c',
    },
    c5c: {
      ch: '5', title: 'Room 4C', art: 'hollow',
      text: [
        `At the very top of the building there's only one door. 4C, again. You open it.`,
        `It's a bedroom. Small, messy, real. Posters of S-Rank hunters on the walls, a gym bag in the corner, a desk with a spiral notebook open on it. The window shows not sky but the inside of the gate: red, slowly turning, like looking up from the bottom of a well.`,
        `Sitting on the edge of the bed is a figure made of ash. It's young. It has a scar through its eyebrow. It holds a lantern in its lap, iron like yours, and the lantern is burning with a light the color of a bruise.`,
        `"You're the twelfth," says the Warden of Ash, in a voice like Teo's, if Teo had been screaming for three years. "I tried to warn you. In the stations. On the announcements. Every night."`,
        `"Did you keep it up? The quests? Every single day?" It tilts its head. "Nobody does. Not forever. You'll miss one. Then you'll miss a week. And then you'll be up here with me, and Seraphine will sell tickets."`,
      ],
      choices: [
        { t: 'Read him his own notebook', req: (s) => !!s.met.teo, reqLabel: 'Requires knowing Teo', to: 'c5d', eff: { set: ['readNotebook'], sx: { WIL: 15 } } },
        { t: 'Hold out the bloomroot', req: (s, p, has) => has('bloomroot'), reqLabel: 'Needs Bloomroot', to: 'c5d', eff: { set: ['showedBloom'] } },
        { t: 'Draw your weapon', to: 'c5d' },
      ],
    },
    c5d: {
      ch: '5', title: 'The Warden of Ash', art: 'gate:S:99991',
      text: [
        { if: (s) => s.flags.readNotebook, t: `You pick up the notebook from the desk and you read it out loud. Day 1. Day 2. STR up again!! Ines says I'm eating like a horse. The Warden goes very still. When you get to Day 30, cleared a C-gate solo, the lantern was proud, its ash flickers, and for a second there's a face under it, young and startled.` },
        { if: (s) => s.flags.showedBloom, t: `You hold out the bloomroot. Its blue light falls across the ash-figure's face, and the Warden flinches like it's been splashed with cold water. "That's Ines's," it says. "She put that under my pillow. I felt it. I felt it." Its bruise-colored lantern gutters.` },
        `Then the Warden stands, and its ash billows out to fill the room, the building, the sky, and the voice that comes out of it isn't Teo's anymore.`,
        `"REST," it says. "IT'S EASIER."`,
      ],
      fight: {
        enemy: 'warden', win: 'c5win', lose: 'c5lose',
        mod: (s) => ({ hp: -((s.flags.weakWarden ? 25 : 0) + (s.flags.readNotebook ? 15 : 0) + (s.flags.showedBloom ? 20 : 0)) }),
        allies: (s) => [(s.aff.ines || 0) >= 4 && 'ines', (s.flags.kaitoAlly || (s.aff.kaito || 0) >= 5) && 'kaito', (s.aff.oye || 0) >= 3 && 'oye'].filter(Boolean),
      },
    },
    c5win: {
      ch: '5', title: 'The Warden\'s Face', art: 'char:teo',
      text: [
        `The Warden kneels. Its ash thins and falls like snow, and underneath it is a tired young man with a mirrored scar, holding a lantern that has gone completely dark.`,
        `"I stopped," Teo's real voice says. It's hoarse from disuse. "One missed day. Then a week. Then I couldn't remember why I started. That's the thing nobody tells you. It doesn't punish you all at once. It just... stops waiting for you."`,
        `"I'm so tired," he says. "Is my sister okay?"`,
        { if: (s) => (s.aff.ines || 0) >= 4, t: `Ines pushes past you and drops to her knees in the ash and grabs his face in both hands. "You idiot," she says. "You absolute idiot. Day sixty. You said you'd start again tomorrow." He starts to cry. So does she.` },
        `Your lantern pulls toward his, hungry. The dark lantern and everything in it is there for the taking: the strongest shade you could ever bind. The System opens a window you've never seen before. It has four lines.`,
      ],
      choices: [
        { t: 'Bind the Warden as a shade', to: 'ep', eff: { set: ['boundWarden'], shade: { rank: 'S', seed: 99991, source: 'The Warden of Ash' }, aff: { ines: -5 } } },
        { t: 'Shatter its core to free Teo', to: 'ep', eff: { set: ['freedTeo'], aff: { ines: 5 }, item: [['teo_lantern', 1]] } },
        { t: 'Anchor Teo with the bloomroot, then bind the husk', req: (s, p, has) => has('bloomroot'), reqLabel: 'Needs Bloomroot', to: 'ep', eff: { take: 'bloomroot', set: ['freedTeo', 'boundWarden'], shade: { rank: 'S', seed: 99991, source: 'The Warden of Ash' }, aff: { ines: 5 }, item: [['teo_lantern', 1]] } },
        { t: 'Drag Teo out AND bind the husk', check: { stat: 'WIL', dc: 20 }, to: 'ep', fail: 'c5both', eff: { set: ['freedTeo', 'boundWarden'], shade: { rank: 'S', seed: 99991, source: 'The Warden of Ash' }, aff: { ines: 5 }, item: [['teo_lantern', 1]] } },
      ],
    },
    c5both: {
      ch: '5', title: 'Too Greedy', art: 'char:teo',
      eff: { set: ['freedTeo'], dread: 1, item: [['teo_lantern', 1]] },
      text: [
        `You reach for both. The lantern screams, a sound you didn't know it could make. You feel the husk tear loose and dissolve between your fingers, and something of yours goes with it, something you'll spend weeks trying to name.`,
        `But Teo's hand is in yours when the gate collapses and you fall out of the sky together.`,
      ],
      next: 'ep',
    },
    c5lose: {
      ch: '5', title: 'The Ashen Throne', art: 'gate:S:99991',
      eff: { set: ['lostWarden'], dread: 2 },
      text: [
        `You fall. The ash closes over you, warm and soft as a blanket on a cold morning when you don't want to get up. The Warden leans down, and for a second its face is almost kind.`,
        `"Rest," it says. "Just one day. It's easier."`,
        `And it is. That's the horror of it. It is so much easier.`,
        `Then your lantern burns, blue and furious, and throws you out of the gate the way a parent yanks a child back from a road. You land hard in the street. Overhead, the gate closes, unbeaten, and waiting. Its red seam stays on the sky like a scar.`,
      ],
      next: 'ep',
    },

    /* ================= EPILOGUE ================= */
    ep: {
      ch: 'E', title: 'After', art: 'vista:dawn',
      text: [
        { if: (s) => !s.flags.lostWarden, t: `The gate over downtown folds shut at 9:41 p.m. The ash stops falling. The things growing out of it crumble into grey dust that the rain washes into the gutters by midnight.` },
        { if: (s) => s.flags.lostWarden, t: `The gate over downtown doesn't close. It hangs there, a red scar on the sky, and the city learns to live under it the way cities learn to live with anything. They call it the Wound. Tourists take pictures.` },
        { if: (s) => s.flags.savedCivilians, t: `The school group in the yellow shirts makes a card for "the hunter on the bridge." It reaches you through Agent Mendez, slightly crumpled. Someone drew you with a lantern for a head.` },
        { if: (s) => s.flags.hasLedger, t: `Three days later, the Association raids Covenant Tower with every hunter it has. Seven board members are arrested before lunch. The ledger is on every news channel for a week.` },
        { if: (s) => s.flags.signed && !s.flags.hasLedger, t: `Seraphine sends flowers to your sixtieth-floor apartment. White lilies. The card reads: Excellent work, employee. Your contract renews automatically.` },
        { if: (s) => !s.flags.signed && !s.flags.hasLedger, t: `Covenant Tower releases a statement praising "the brave hunters who responded to this tragic natural disaster." Seraphine Holt appears on television, calm and sorrowful in a black suit. Somewhere in that tower, she crosses a name off one list and writes it on another.` },
        `[SYSTEM] Gate closed. Bearer survived. Calculating.`,
      ],
      next: 'ep2',
    },
    ep2: {
      ch: 'E', title: 'The People You Kept', art: 'char:ines',
      text: [
        { if: (s) => s.flags.freedTeo, t: `Four days later, in the back room of Clinic 9, Teo Valcourt opens his eyes and asks, very politely, for coffee. Ines cries so hard she has to sit down on the floor. He doesn't remember most of the last three years. He remembers the notebook. He asks for a new one.` },
        { if: (s) => s.flags.freedTeo, t: `He gives you his dark lantern before you leave. "It won't light for me again," he says. "Maybe it'll do something for you. Maybe it'll remind you." It sits cold and heavy in your bag, the eleventh, and sometimes at night you think you hear it breathing.` },
        { if: (s) => s.flags.boundWarden && !s.flags.freedTeo, t: `A new shade stands behind you now, wrapped in ash, carrying a dark lantern. It obeys you perfectly. Teo's machines in Clinic 9 flatline that same night. Ines changes the locks on the clinic. She stops answering your calls. You don't blame her.` },
        { if: (s) => s.flags.lostWarden && !s.flags.freedTeo, t: `Teo's machines keep breathing in the back of Clinic 9. Ines keeps the bloomroot under his pillow, if she has one, and a notebook open on the bedside table. "He's still in there," she says. "We'll go back. When you're ready." She means we.` },
        { if: (s) => s.flags.kaitoAlly, t: `Kaito quits Ironbough on live television, in the middle of his father's press conference, and founds a guild with exactly two members. He lets you pick the name. He immediately hates the name. He keeps it.` },
        { if: (s) => !s.flags.kaitoAlly && (s.aff.kaito || 0) <= 0, t: `Ironbough's heir gives a speech about the dangers of unregistered bearers. He doesn't say your name. Everyone knows who he means. He doesn't look happy saying it.` },
        { if: (s) => !s.flags.kaitoAlly && (s.aff.kaito || 0) > 0, t: `Kaito sends you a single text the morning after: a photo of the Covenant pin, sitting in the bottom of a trash can. No caption. You understand anyway.` },
        { if: (s) => (s.aff.oye || 0) >= 3, t: `Oye sends you a gift, wrapped in newspaper: a framed departure board, salvaged from the rail yard gate. The letters have been rearranged. NOW BOARDING: {name}. ALL STOPS.` },
        { if: (s) => s.flags.savedBae, t: `Bae texts you a photo of himself back at work on the salvage crew, holding a crystal up to his headlamp, grinning. Dmitri is in the background, pretending not to be in the photo. He's wearing his old hook on his belt again. Or he would be, if you hadn't kept it.` },
      ],
      next: 'ep3',
    },
    ep3: {
      ch: 'E', title: 'Eleven Lights', art: 'lantern',
      text: [
        `That night, back in your apartment, you sit on the edge of your bed with your shoes still on, and the lantern speaks to you in full sentences for the first time.`,
        `[SYSTEM] Bearer 12. Assessment complete.`,
        `[SYSTEM] You did not fall. Most do. This is not praise. It is a fact, and facts can change.`,
        `[SYSTEM] Lantern network status: 1 of 12 burning. 1 dark, in your possession or at rest. 1 held by a buyer, unlit. 9 unaccounted for.`,
        `[SYSTEM] Of the nine: some fell. Some are still falling. One has just been lit, three days ago, in another city, by someone who is not on your side.`,
        `[SYSTEM] Your daily quests are assigned. Complete them.`,
        `You look at the quest list. Fifty push-ups. Read twenty pages. Call someone you care about. The same small, stupid, enormous things.`,
        `You put your shoes back on.`,
        `END OF ACT I · THE LAST LANTERN`,
      ],
      eff: { set: ['actOneDone'], xp: 200, gear: 'A' },
      end: 'E',
    },

    /* ================= PENALTY INTERLUDE ================= */
    hollow: {
      ch: 'H', title: 'The Hollow Hour', art: 'hollow',
      text: [
        `You fall asleep and wake up in your room. Except the room is grey, all of it, like a photo with the color drained out. The clock on the wall reads 3:00 and the second hand isn't moving. There is no sound at all, not traffic, not your heartbeat.`,
        `[WARNING] Accumulated neglect has opened the Hollow Hour.`,
        `On your desk, every quest you skipped is written on a sticky note, hundreds of them, layered like scales.`,
        `Someone is sitting on the end of your bed. Your clothes. Your posture. Your face, slack and patient, eyes the color of old dishwater.`,
        `"You keep skipping days," it says, with your voice. "That's fine. I don't mind. I'm what's left over when you skip them. I'm everything you were going to do on Monday." It stands. "Let me have the rest. It'll be so quiet."`,
      ],
      fight: { enemy: 'hollow', win: 'hollowwin', lose: 'hollowlose' },
    },
    hollowwin: {
      ch: 'H', title: 'Morning', art: 'vista:dawn',
      eff: { dreadSet: 1, set: ['survivedHollow'], xp: 60 },
      text: [
        `It breaks apart like wet newspaper, and the sticky notes on the desk all burn at once, without heat, in blue fire.`,
        `You wake up for real. Sheets soaked. Sun coming in. A bird outside, a car alarm somewhere, the beautiful obnoxious noise of a real morning.`,
        `The lantern is warm against your ribs in a way it hasn't been for days.`,
        `[SYSTEM] Dread reduced. Don't let it come back.`,
      ],
      back: true,
    },
    hollowlose: {
      ch: 'H', title: 'It Kept Some', art: 'hollow',
      eff: { dreadSet: 2, goldPct: -0.2, affRandom: -1 },
      text: [
        `It wins. It sits on your chest like a weighted blanket and you let it, because it's warm and it's quiet and it's so, so easy.`,
        `You wake up anyway, eventually. But slower. Heavier. Missing something you can't name. Your wallet is lighter, and you don't remember spending anything. Someone you care about texted you three times last night, and you don't remember any of it, and you didn't reply.`,
        `[SYSTEM] Penalty applied. Dread remains. Complete your quests.`,
      ],
      back: true,
    },
  });
})();
