// Kubhjälpen: a school for the cube. The child learns the pieces, the turns, the plan in seven steps and the tricks,
// watches mixed-up cubes being solved with every thought said out loud, and is led through the cube in the hand.
// Nothing leaves the device. What is learnt, the painted cube and the place in its solution are kept in localStorage.
(function () {
'use strict';
const C = window.Cube, $ = s => document.querySelector(s), app = $('#app');
const KEY = 'kub1';
let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const plain = s => s.replace(/<[^>]+>/g, '');
let t;
const tag = c => `<b class="tag c${c}">${t.name[c]}</b>`;
const STAGE_TRICKS = [[], [], ['T', 'T2'], ['RI', 'LI'], ['A'], ['S'], ['N'], ['M', 'M2']];
const ICON = ['', '➕', '📐', '🥪', '🌼', '🧭', '🔁', '🌀'];

// Everything that is said, in Swedish and in English.
const whole = (a, b, c, d, e) => ({ y: ['🧊⬅️', a], "y'": ['🧊➡️', b], y2: ['🧊🔄', c], x2: ['🧊🙃', d], x: ['🧊', e], "x'": ['🧊', e], z: ['🧊', e], "z'": ['🧊', e] });
const TXT = {
  sv: {
    name: ['VIT', 'RÖD', 'GRÖN', 'GUL', 'ORANGE', 'BLÅ'], many: ['vita', 'röda', 'gröna', 'gula', 'orange', 'blå'], and: ' och ',
    move: Object.assign({
      U: ['⬅️', 'Vrid ÖVERSTA lagret åt vänster'], "U'": ['➡️', 'Vrid ÖVERSTA lagret åt höger'], U2: ['↔️', 'Vrid ÖVERSTA lagret två gånger'],
      D: ['➡️', 'Vrid UNDERSTA lagret åt höger'], "D'": ['⬅️', 'Vrid UNDERSTA lagret åt vänster'], D2: ['↔️', 'Vrid UNDERSTA lagret två gånger'],
      R: ['⬆️', 'Vrid HÖGRA sidan uppåt'], "R'": ['⬇️', 'Vrid HÖGRA sidan neråt'], R2: ['↕️', 'Vrid HÖGRA sidan två gånger'],
      L: ['⬇️', 'Vrid VÄNSTRA sidan neråt'], "L'": ['⬆️', 'Vrid VÄNSTRA sidan uppåt'], L2: ['↕️', 'Vrid VÄNSTRA sidan två gånger'],
      F: ['↻', 'Vrid FRAMSIDAN som klockan'], "F'": ['↺', 'Vrid FRAMSIDAN mot klockan'], F2: ['🔃', 'Vrid FRAMSIDAN två gånger'],
      B: ['↺', 'Vrid BAKSIDAN åt vänster där uppe'], "B'": ['↻', 'Vrid BAKSIDAN åt höger där uppe'], B2: ['🔃', 'Vrid BAKSIDAN två gånger'],
    }, whole('Vänd HELA kuben åt vänster', 'Vänd HELA kuben åt höger', 'Vänd HELA kuben ett halvt varv', 'Vänd HELA kuben upp och ner', 'Tippa HELA kuben som på bilden')),
    short: { U: 'toppen vänster', "U'": 'toppen höger', U2: 'toppen två', D: 'botten höger', "D'": 'botten vänster', R: 'höger upp', "R'": 'höger ner', L: 'vänster ner', "L'": 'vänster upp', F: 'fram medsols', "F'": 'fram motsols' },
    stage: [null,
      ['Vita korset', 'Först gör vi ett vitt plus på toppen av kuben.',
        'Ett vitt plus på toppen. Varje vit kant ska också ha rätt färg på sidan: samma som mitten bredvid.',
        'Ta en vit kant i taget. Titta på dess andra färg. Flytta kanten till toppen, bredvid mitten med den färgen. Akta kanterna som redan är klara!'],
      ['Vita hörnen', 'Nu vänder vi kuben så att det vita är nere. Sedan sätter vi de vita hörnen på plats.',
        'Hela vita lagret klart. Första raden runt om har rätt färg. Det här kan du redan!',
        'Vänd det vita neråt. Leta efter ett hörn med vitt i toppen. Titta på hörnets två andra färger: där ska det bo. Ställ hörnet rakt ovanför sin plats. Gör hörntrixet tills det sitter rätt.'],
      ['Mellanlagret', 'Nu fyller vi raden i mitten. Det vita är nere hela tiden.',
        'Två hela rader klara runt om.',
        'Leta efter en kant i toppen UTAN gult. Vrid toppen tills kantens färg på sidan sitter ovanför samma färgs mitt. Titta sedan på kantens färg uppåt: är den mitten till höger eller till vänster? Dit ska kanten. Gör mittentrixet åt det hållet.'],
      ['Gula korset', 'Nu gör vi ett gult plus på toppen.',
        'Ett gult plus på toppen. Sidorna behöver inte passa än.',
        'Titta bara på toppen. Du ser en prick, ett L eller en linje av gult. Lägg L:et längst bak till vänster, eller linjen från vänster till höger. Gör plustrixet. Prick blir L, L blir linje, linje blir plus.'],
      ['Gula kanterna', 'Nu flyttar vi bitarna i det gula plusset så att de passar med sidorna.',
        'Kanterna i plusset har samma färg som mitten under.',
        'Vrid toppen tills minst två kanter passar. Håll de två som passar längst bak och till höger. Gör kanttrixet. Titta igen.'],
      ['Gula hörnen', 'Nu flyttar vi de sista hörnen till rätt plats.',
        'Varje hörn sitter i rätt hörn. Det får vara vridet åt fel håll.',
        'Ett hörn är på rätt plats om dess tre färger är samma som de tre mitten runt om. Hittar du ett sådant? Håll det uppe till höger framför dig. Hörnbytet flyttar runt de tre andra. Hittar du inget? Gör hörnbytet en gång och leta igen.'],
      ['Sista vridningen', 'Nu vrider vi de sista hörnen rätt. Kuben ser tokig ut en stund. Det ska den göra! Var extra noga nu.',
        'Hela kuben klar!',
        'Håll kuben helt still. Titta på hörnet uppe till höger framför dig. Gör vridtrixet tills gult pekar uppåt. Vrid sedan BARA toppen för att hämta nästa hörn. Kuben ser trasig ut under tiden. Lita på trixet!']],
    trick: {
      T: ['Hörntrixet från höger', 'Sätter ner hörnet som sitter uppe till höger framför dig. Gör det tills hörnet sitter rätt. Roligt att prova: gör trixet 6 gånger i rad, så är kuben precis som förut!'],
      T2: ['Hörntrixet framifrån', 'Samma sak som hörntrixet från höger, fast från framsidan. Ibland går det fortare.'],
      RI: ['Mittentrixet åt höger', 'Flyttar kanten som sitter uppe framför dig ner till höger i mellanlagret.'],
      LI: ['Mittentrixet åt vänster', 'Flyttar kanten som sitter uppe framför dig ner till vänster i mellanlagret.'],
      A: ['Plustrixet', 'Bygger det gula plusset. Prick blir L, L blir linje, linje blir plus.'],
      S: ['Kanttrixet', 'Flyttar runt kanterna i det gula plusset. De som redan passar håller du längst bak och till höger.'],
      N: ['Hörnbytet', 'Flyttar runt tre hörn i toppen. Hörnet uppe till höger framför dig står kvar.'],
      M: ['Vridtrixet', 'Vrider hörnet uppe till höger framför dig. Resten av kuben ser trasig ut tills alla hörn är klara.'],
      M2: ['Vridtrixet baklänges', 'Vrider hörnet åt andra hållet. Det är vridtrixet baklänges.'],
    },
    dir: ['UPPÅT', 'MOT MIG', 'ÅT HÖGER'], times: n => n === 1 ? 'en gång' : `${n} gånger`,
    why: {
      tip: () => 'Jag börjar alltid med den vita mitten uppåt. Därför tippar jag kuben först.',
      c1: p => `Jag letar efter kanten som är ${tag(0)} och ${tag(p.a)}. Den blinkar! Den ska upp på toppen, bredvid ${tag(p.a)} mitt. Jag tar kortaste vägen dit utan att förstöra kanterna som redan är klara.`,
      cy: () => 'Nästa vridning är på baksidan, och den ser jag inte. Jag vänder hela kuben så att den sidan kommer till höger.',
      flip: () => 'Det vita korset är klart! Nu vänder jag kuben upp och ner. Det vita ska vara NERE ända tills kuben är klar.',
      c2find: p => `Jag letar i översta lagret efter ett hörn med vitt på. Där är ett, det blinkar! Dess andra färger är ${tag(p.a)} och ${tag(p.b)}. Då ska det bo i hörnet mellan ${tag(p.a)} mitt och ${tag(p.b)} mitt.`,
      c2y: p => `Jag vänder hela kuben tills ${tag(p.a)} mitt och ${tag(p.b)} mitt är mot mig och till höger.`,
      c2u: () => 'Jag vrider toppen tills hörnet sitter rakt ovanför sin plats: uppe till höger, framför mig.',
      c2trick: p => `Nu tittar jag på den vita rutan på hörnet. Den pekar ${t.dir[p.dir]}. Då gör jag ${t.trick[p.trick][0].toLowerCase()} ${t.times(p.n)}. Då åker hörnet ner på sin plats.`,
      c2none: () => 'Jag hittar inget vitt hörn i översta lagret. Men ett hörn här nere sitter fel.',
      c2turn: () => 'Jag vänder kuben så att det felaktiga hörnet är nere till höger, framför mig.',
      c2kick: () => 'Jag lyfter upp det felaktiga hörnet till toppen med hörntrixet en gång. Sedan kan jag sätta det rätt.',
      c3find: p => `Jag letar i översta lagret efter en kant UTAN ${tag(p.y)}. Där är en, den blinkar! Den är ${tag(p.a)} på sidan och ${tag(p.b)} uppåt. Den ska ner i mellanlagret, mellan ${tag(p.a)} mitt och ${tag(p.b)} mitt.`,
      c3y: p => `Jag vänder hela kuben så att ${tag(p.a)} mitt är mot mig.`,
      c3u: p => `Jag vrider toppen tills kanten sitter ovanför ${tag(p.a)} mitt. Nu är det en rak linje i samma färg, från toppen och neråt.`,
      c3r: p => `Kantens färg uppåt är ${tag(p.b)}. ${tag(p.b)} mitt är till HÖGER. Dit ska kanten. Jag gör mittentrixet åt höger.`,
      c3l: p => `Kantens färg uppåt är ${tag(p.b)}. ${tag(p.b)} mitt är till VÄNSTER. Dit ska kanten. Jag gör mittentrixet åt vänster.`,
      c3none: p => `Alla kanter i översta lagret har ${tag(p.y)} på sig. Men en kant i mellanlagret sitter fel.`,
      c3turn: () => 'Jag vänder kuben så att den felaktiga kanten är framme till höger.',
      c3kick: () => 'Jag petar ut den felaktiga kanten till toppen med mittentrixet åt höger. Sedan kan jag sätta den rätt.',
      c4dot: p => `Jag tittar bara på toppen. Ingen kant har ${tag(p.y)} uppåt, bara mitten. Det kallas pricken.`,
      c4L: p => `Jag tittar bara på toppen. Två kanter har ${tag(p.y)} uppåt. Tillsammans med mitten blir det en vinkel, som ett L.`,
      c4LU: () => 'Jag vrider toppen så att L:et ligger längst bak och till vänster.',
      c4line: p => `Jag tittar bara på toppen. Två kanter har ${tag(p.y)} uppåt. Tillsammans med mitten blir det en rak linje.`,
      c4lineU: () => 'Jag vrider toppen så att linjen ligger från vänster till höger.',
      c4go: () => 'Nu gör jag plustrixet en gång. Prick blir L, L blir linje och linje blir plus.',
      c5look: p => `Plusset är klart, men kanterna ska också passa med sidorna. Jag vrider toppen tills så många kanter som möjligt har samma färg som mitten under. Då passar ${p.n} stycken.`,
      c5adj: () => 'Två kanter bredvid varandra passar. De blinkar!',
      c5y: () => 'Jag vänder hela kuben så att de två som passar är längst bak och till höger.',
      c5opp: () => 'Två kanter mitt emot varandra passar. De blinkar! Då spelar det ingen roll hur jag håller kuben.',
      c5go: () => 'Nu gör jag kanttrixet. Det flyttar runt kanterna i toppen utan att förstöra resten.',
      c6none: () => 'Jag letar efter ett hörn som sitter på rätt plats. Det får vara vridet, men dess tre färger ska vara samma som de tre mitten runt om. Jag hittar inget sådant.',
      c6one: () => 'Jag letar efter ett hörn på rätt plats: dess tre färger ska vara samma som de tre mitten runt om. Där är ett, det blinkar!',
      c6y: () => 'Jag vänder hela kuben så att det hörnet är uppe till höger, framför mig. Det ska stå kvar.',
      c6go: () => 'Nu gör jag hörnbytet. Det flyttar runt de tre andra hörnen.',
      c7first: p => `Nu ska hörnen vridas så att ${tag(p.y)} pekar uppåt. Jag vrider toppen tills ett felvänt hörn är uppe till höger, framför mig.`,
      c7next: () => 'Det hörnet är klart! Nu vrider jag BARA toppen tills nästa felvända hörn kommer fram till höger. Jag vänder INTE hela kuben. Resten ser trasigt ut, och det ska det göra.',
      c7twist: p => `Hörnet uppe till höger blinkar. Det har inte ${tag(p.y)} uppåt. Jag gör ${t.trick[p.trick][0].toLowerCase()}, så vrids det rätt. Jag håller kuben helt still.`,
      c7last: () => 'Alla hörn är rätt! Nu vrider jag bara toppen tills allt passar. KLART!',
    },
    title: 'Kubhjälpen', tagline: 'Lär dig lösa kuben!', other: '🌍 English', solvedN: n => `🏆 Lösta kuber: ${n}`, backTo: '⬅️ Tillbaka',
    menu: { parts: ['🧱', 'Kubens bitar', 'Mitten, kanter och hörn'], pad: ['🕹️', 'Vridningarna', 'Lär dig alla vridningar på lekkuben'], plan: ['🗺️', 'Planen', 'Sju steg från blandad till klar'], tricks: ['✨', 'Trixen', 'Alla trix du behöver kunna'], watch: ['🎲', 'Titta och lär', 'Jag löser en blandad kub och berättar hur jag tänker'], own: ['🎨', 'Lös min kub', 'Måla din kub, så hjälper jag dig'], tips: ['💡', 'Tips', 'Bra saker att veta'] },
    cont: '▶️ Fortsätt med min kub',
    partsIntro: 'Kuben är byggd av bitar. Vi flyttar BITAR, inte rutor! Tryck på knapparna.',
    parts: [['Mitten', 'Det finns 6 mittenbitar. De sitter fast och byter aldrig plats! Mitten bestämmer vilken färg hela sidan ska få.'], ['Kanter', 'Det finns 12 kanter. En kant har två färger. En kant som är vit och röd ska bo mellan vit mitt och röd mitt.'], ['Hörn', 'Det finns 8 hörn. Ett hörn har tre färger. Det ska bo mellan de tre mitten som har samma färger.']],
    padIntro: 'Varje sida har en bokstav från engelskan: R är höger (right), L är vänster (left), U är uppe (up), D är nere (down), F är fram (front) och B är bak (back). Ett litet streck, som R\', betyder åt andra hållet. Tryck och titta!',
    padWhole: 'Vänd hela kuben:', mix: '🔀 Blanda', reset: '✨ Ny kub', solveThis: '🧭 Visa hur man löser den', padSolved: 'Kuben är klar. Blanda den först!',
    planIntro: 'Vi löser kuben som man bygger ett hus: först golvet (det vita lagret), sedan väggarna (mellanlagret) och sist taket (det gula lagret). Vi förstör aldrig det som redan är klart. Trixen lånar bara bitar en kort stund och ställer tillbaka dem.',
    stepN: n => `Steg ${n}`, goal: '🎯 Målet', think: '🧠 Så tänker du', uses: '✨ Trix du behöver', noTrick: 'Inget trix. Bara tänka och prova!', practise: n => `🎲 Öva steg ${n} på en blandad kub`,
    tricksIntro: 'Ett trix är några vridningar som du lär dig utantill, som en ramsa. Säg ramsan högt medan du vrider!',
    letters: 'Bokstäver', rhyme: 'Ramsa', nextTurn: '▶️ Nästa vridning', againTrick: '🔁 En gång till', usedIn: n => `Används i steg ${n}`,
    tips: ['Mitten sitter alltid fast. Titta på mitten för att veta vilken färg en sida ska få.', 'Vi flyttar bitar, inte rutor. Titta på ALLA färger på en bit.', 'Håll kuben likadant medan du gör ett trix. Vänd den inte mitt i!', 'Säg trixet högt som en ramsa: höger upp, toppen vänster, höger ner, toppen höger.', 'Vrid alltid ett helt snäpp, så att kuben blir rak igen.', 'Ser kuben trasig ut mitt i ett trix? Gör klart trixet!', 'Blev det fel? Ingen fara. Det vita lagret kan du redan. Börja om därifrån.', 'Öva ett trix i taget tills fingrarna kan det själva.', 'Alla som kan lösa kuben har blandat till den tusen gånger först.'],
    watchTtl: 'Var ska vi börja?', watchText: 'Jag blandar en kub. Välj om vi löser hela kuben eller övar ett steg.', fromStart: '🎲 Hela kuben från början',
    paintTtl: '🎨 Måla din kub', of: n => `${n} av 2`,
    holdPaint: (a, b) => `Håll din kub så här: ${a} mitt uppåt och ${b} mitt mot dig.`, hold1: a => `Håll din kub med ${a} mitt uppåt. Vilken sida du vill får vara mot dig.`,
    hold2: (a, b) => `Vänd på kuben: nu ska ${a} mitt vara neråt och ${b} mitt åt vänster.`, needFront: 'Måla först mittenrutan på sidan som är mot dig.',
    paintHelp: 'Tryck på en färg. Tryck sedan på rutorna som har den färgen. Måla mittenrutorna också!', fixHelp: 'Ändra rutorna som inte ser ut som på din kub.',
    centre: 'Den mitten är redan rätt. Måla de andra rutorna!', back: '⬅️ Tillbaka', wipe: '🧽 Sudda', wipeSure: 'Sudda allt? Tryck igen', turnCube: 'Vänd kuben ➡️', done: '✅ Klar!',
    grey: 'Det finns grå rutor kvar. Måla dem också! Titta på båda sidorna.',
    tooMany: (o, u) => `Det är för många ${o} rutor och för få ${u}. Titta en gång till!`,
    wrong: 'Hmm, något stämmer inte. Titta noga på alla rutor en gång till! (Till en vuxen: om alla färger är rätt har en bit vridits eller satts fel i kuben.)',
    sayFix: 'Titta på din kub. Ändra rutorna som inte stämmer.',
    stageTtl: (n, s) => `Steg ${n}: ${s}`, stageOf: (n, s) => `Steg ${n} av 7: ${s}`, stageDone: n => `⭐ Steg ${n} klart! Bra jobbat!`, good: 'Bra jobbat! ',
    left: n => `${n} vridningar kvar`, turns: n => `${n} vridningar`, go: 'Kör! ▶️', backBtn: '👈 Backa', again: '🔁 Visa igen', did: '👍 Gjort!', next: 'Nästa ➡️', flip: '🔄 Se baksidan', oops: '😵 Det blev fel',
    after: (a, b) => `Efteråt: ${a} mitt uppåt, ${b} mitt mot dig.`, thinkTtl: 'Så tänker jag',
    oopsSay: 'Ser din kub inte ut som på bilden? Då målar vi om den.', oopsTtl: '😵 Blev det fel?',
    oopsText: 'Ser din kub inte ut som på bilden? Prova först att backa. Annars målar vi om kuben, så hittar jag en ny väg.', oopsNo: 'Nej, fortsätt', oopsYes: '🎨 Måla om',
    finTtl: '🎉 Du klarade kuben!', finText: 'Vilken kubmästare du är!', finWatch: '🎉 Kuben är klar!', finWatchText: 'Såg du hur jag tänkte? Nu kan du prova på din egen kub!', finBtn: '🏠 Till början', finMore: '🎲 En kub till', finSay: 'Hurra! Kuben är klar!',
  },
  en: {
    name: ['WHITE', 'RED', 'GREEN', 'YELLOW', 'ORANGE', 'BLUE'], many: ['white', 'red', 'green', 'yellow', 'orange', 'blue'], and: ' and ',
    move: Object.assign({
      U: ['⬅️', 'Turn the TOP layer to the left'], "U'": ['➡️', 'Turn the TOP layer to the right'], U2: ['↔️', 'Turn the TOP layer twice'],
      D: ['➡️', 'Turn the BOTTOM layer to the right'], "D'": ['⬅️', 'Turn the BOTTOM layer to the left'], D2: ['↔️', 'Turn the BOTTOM layer twice'],
      R: ['⬆️', 'Turn the RIGHT side up'], "R'": ['⬇️', 'Turn the RIGHT side down'], R2: ['↕️', 'Turn the RIGHT side twice'],
      L: ['⬇️', 'Turn the LEFT side down'], "L'": ['⬆️', 'Turn the LEFT side up'], L2: ['↕️', 'Turn the LEFT side twice'],
      F: ['↻', 'Turn the FRONT clockwise'], "F'": ['↺', 'Turn the FRONT anticlockwise'], F2: ['🔃', 'Turn the FRONT twice'],
      B: ['↺', 'Turn the BACK to the left at the top'], "B'": ['↻', 'Turn the BACK to the right at the top'], B2: ['🔃', 'Turn the BACK twice'],
    }, whole('Turn the WHOLE cube to the left', 'Turn the WHOLE cube to the right', 'Turn the WHOLE cube half way round', 'Turn the WHOLE cube upside down', 'Tip the WHOLE cube like in the picture')),
    short: { U: 'top left', "U'": 'top right', U2: 'top twice', D: 'bottom right', "D'": 'bottom left', R: 'right up', "R'": 'right down', L: 'left down', "L'": 'left up', F: 'front clockwise', "F'": 'front anticlockwise' },
    stage: [null,
      ['The white cross', 'First we make a white plus on top of the cube.',
        'A white plus on top. Each white edge must also have the right colour on its side: the same as the centre next to it.',
        'Take one white edge at a time. Look at its other colour. Move the edge to the top, next to the centre with that colour. Mind the edges that are already done!'],
      ['The white corners', 'Now we turn the cube so the white is at the bottom. Then we put the white corners in place.',
        'The whole white layer done. The first row all the way round has the right colour. You can already do this!',
        'Turn the white to the bottom. Look for a corner with white in the top layer. Look at the two other colours of the corner: that is where it lives. Put the corner right above its place. Do the corner trick until it sits right.'],
      ['The middle layer', 'Now we fill the row in the middle. The white stays at the bottom all the time.',
        'Two whole rows done all the way round.',
        'Look for an edge in the top layer WITHOUT yellow. Turn the top until the colour on the side of the edge sits above the centre of the same colour. Then look at the colour on top of the edge: is that centre to the right or to the left? That is where the edge goes. Do the middle trick that way.'],
      ['The yellow cross', 'Now we make a yellow plus on top.',
        'A yellow plus on top. The sides do not have to match yet.',
        'Look only at the top. You see a dot, an L or a line of yellow. Put the L at the back left, or the line from left to right. Do the plus trick. Dot becomes L, L becomes line, line becomes plus.'],
      ['The yellow edges', 'Now we move the pieces of the yellow plus so they match the sides.',
        'The edges of the plus have the same colour as the centre below them.',
        'Turn the top until at least two edges match. Hold the two that match at the back and on the right. Do the edge trick. Look again.'],
      ['The yellow corners', 'Now we move the last corners to the right places.',
        'Every corner sits in the right corner. It may be twisted the wrong way.',
        'A corner is in the right place if its three colours are the same as the three centres around it. Can you find one? Hold it at the top right in front of you. The corner swap moves the three others round. Can you not find one? Do the corner swap once and look again.'],
      ['The last twist', 'Now we twist the last corners the right way. The cube looks messy for a while. It is meant to! Be extra careful now.',
        'The whole cube solved!',
        'Hold the cube quite still. Look at the corner at the top right in front of you. Do the twist trick until yellow faces up. Then turn ONLY the top to fetch the next corner. The cube looks broken meanwhile. Trust the trick!']],
    trick: {
      T: ['The corner trick from the right', 'Puts down the corner that sits at the top right in front of you. Do it until the corner sits right. Fun to try: do the trick 6 times in a row, and the cube is just as it was!'],
      T2: ['The corner trick from the front', 'The same as the corner trick from the right, but from the front. Sometimes it is quicker.'],
      RI: ['The middle trick to the right', 'Moves the edge at the top in front of you down to the right in the middle layer.'],
      LI: ['The middle trick to the left', 'Moves the edge at the top in front of you down to the left in the middle layer.'],
      A: ['The plus trick', 'Builds the yellow plus. Dot becomes L, L becomes line, line becomes plus.'],
      S: ['The edge trick', 'Moves the edges of the yellow plus round. Hold the ones that already match at the back and on the right.'],
      N: ['The corner swap', 'Moves three corners in the top layer round. The corner at the top right in front of you stays.'],
      M: ['The twist trick', 'Twists the corner at the top right in front of you. The rest of the cube looks broken until every corner is done.'],
      M2: ['The twist trick backwards', 'Twists the corner the other way. It is the twist trick backwards.'],
    },
    dir: ['UP', 'TOWARDS ME', 'TO THE RIGHT'], times: n => n === 1 ? 'once' : `${n} times`,
    why: {
      tip: () => 'I always start with the white centre on top. So I tip the cube first.',
      c1: p => `I look for the edge that is ${tag(0)} and ${tag(p.a)}. It is flashing! It goes up on top, next to the ${tag(p.a)} centre. I take the shortest way there without breaking the edges that are already done.`,
      cy: () => 'The next turn is at the back, and I cannot see that. I turn the whole cube so that side comes to the right.',
      flip: () => 'The white cross is done! Now I turn the cube upside down. The white stays at the BOTTOM until the cube is solved.',
      c2find: p => `I look in the top layer for a corner with white on it. There is one, it is flashing! Its other colours are ${tag(p.a)} and ${tag(p.b)}. So it lives in the corner between the ${tag(p.a)} centre and the ${tag(p.b)} centre.`,
      c2y: p => `I turn the whole cube until the ${tag(p.a)} centre and the ${tag(p.b)} centre are facing me and on the right.`,
      c2u: () => 'I turn the top until the corner sits right above its place: at the top right, in front of me.',
      c2trick: p => `Now I look at the white square on the corner. It points ${t.dir[p.dir]}. So I do ${t.trick[p.trick][0].toLowerCase()} ${t.times(p.n)}. Then the corner drops into its place.`,
      c2none: () => 'I cannot find a white corner in the top layer. But a corner down here sits wrong.',
      c2turn: () => 'I turn the cube so the wrong corner is at the bottom right, in front of me.',
      c2kick: () => 'I lift the wrong corner up to the top with the corner trick once. Then I can put it right.',
      c3find: p => `I look in the top layer for an edge WITHOUT ${tag(p.y)}. There is one, it is flashing! It is ${tag(p.a)} on the side and ${tag(p.b)} on top. It goes down into the middle layer, between the ${tag(p.a)} centre and the ${tag(p.b)} centre.`,
      c3y: p => `I turn the whole cube so the ${tag(p.a)} centre is facing me.`,
      c3u: p => `I turn the top until the edge sits above the ${tag(p.a)} centre. Now there is a straight line of one colour, from the top down.`,
      c3r: p => `The colour on top of the edge is ${tag(p.b)}. The ${tag(p.b)} centre is on the RIGHT. That is where the edge goes. I do the middle trick to the right.`,
      c3l: p => `The colour on top of the edge is ${tag(p.b)}. The ${tag(p.b)} centre is on the LEFT. That is where the edge goes. I do the middle trick to the left.`,
      c3none: p => `Every edge in the top layer has ${tag(p.y)} on it. But an edge in the middle layer sits wrong.`,
      c3turn: () => 'I turn the cube so the wrong edge is at the front right.',
      c3kick: () => 'I push the wrong edge out to the top with the middle trick to the right. Then I can put it right.',
      c4dot: p => `I look only at the top. No edge has ${tag(p.y)} facing up, only the centre. That is called the dot.`,
      c4L: p => `I look only at the top. Two edges have ${tag(p.y)} facing up. With the centre they make a bend, like an L.`,
      c4LU: () => 'I turn the top so the L lies at the back and on the left.',
      c4line: p => `I look only at the top. Two edges have ${tag(p.y)} facing up. With the centre they make a straight line.`,
      c4lineU: () => 'I turn the top so the line lies from left to right.',
      c4go: () => 'Now I do the plus trick once. Dot becomes L, L becomes line and line becomes plus.',
      c5look: p => `The plus is done, but the edges must also match the sides. I turn the top until as many edges as possible have the same colour as the centre below. Then ${p.n} of them match.`,
      c5adj: () => 'Two edges next to each other match. They are flashing!',
      c5y: () => 'I turn the whole cube so the two that match are at the back and on the right.',
      c5opp: () => 'Two edges opposite each other match. They are flashing! Then it does not matter how I hold the cube.',
      c5go: () => 'Now I do the edge trick. It moves the edges on top round without breaking the rest.',
      c6none: () => 'I look for a corner that sits in the right place. It may be twisted, but its three colours must be the same as the three centres around it. I cannot find one.',
      c6one: () => 'I look for a corner in the right place: its three colours must be the same as the three centres around it. There is one, it is flashing!',
      c6y: () => 'I turn the whole cube so that corner is at the top right, in front of me. It will stay there.',
      c6go: () => 'Now I do the corner swap. It moves the three other corners round.',
      c7first: p => `Now the corners must be twisted so ${tag(p.y)} faces up. I turn the top until a corner that is the wrong way round is at the top right, in front of me.`,
      c7next: () => 'That corner is done! Now I turn ONLY the top until the next wrong corner comes to the front right. I do NOT turn the whole cube. The rest looks broken, and it is meant to.',
      c7twist: p => `The corner at the top right is flashing. It does not have ${tag(p.y)} facing up. I do ${t.trick[p.trick][0].toLowerCase()}, and it twists the right way. I hold the cube quite still.`,
      c7last: () => 'Every corner is right! Now I just turn the top until everything matches. DONE!',
    },
    title: 'Cube Helper', tagline: 'Learn to solve the cube!', other: '🌍 Svenska', solvedN: n => `🏆 Cubes solved: ${n}`, backTo: '⬅️ Back',
    menu: { parts: ['🧱', 'The pieces', 'Centres, edges and corners'], pad: ['🕹️', 'The turns', 'Learn every turn on the play cube'], plan: ['🗺️', 'The plan', 'Seven steps from mixed up to solved'], tricks: ['✨', 'The tricks', 'Every trick you need to know'], watch: ['🎲', 'Watch and learn', 'I solve a mixed-up cube and tell you how I think'], own: ['🎨', 'Solve my cube', 'Paint your cube, and I will help you'], tips: ['💡', 'Tips', 'Good things to know'] },
    cont: '▶️ Keep going with my cube',
    partsIntro: 'The cube is built of pieces. We move PIECES, not squares! Tap the buttons.',
    parts: [['Centres', 'There are 6 centre pieces. They are fixed and never change places! The centre decides which colour the whole side will get.'], ['Edges', 'There are 12 edges. An edge has two colours. An edge that is white and red lives between the white centre and the red centre.'], ['Corners', 'There are 8 corners. A corner has three colours. It lives between the three centres with the same colours.']],
    padIntro: 'Each side has a letter: R is right, L is left, U is up, D is down, F is front and B is back. A little mark, as in R\', means the other way. Tap and watch!',
    padWhole: 'Turn the whole cube:', mix: '🔀 Mix up', reset: '✨ New cube', solveThis: '🧭 Show how to solve it', padSolved: 'The cube is solved. Mix it up first!',
    planIntro: 'We solve the cube the way you build a house: first the floor (the white layer), then the walls (the middle layer) and last the roof (the yellow layer). We never break what is already done. The tricks only borrow pieces for a moment and put them back.',
    stepN: n => `Step ${n}`, goal: '🎯 The goal', think: '🧠 How to think', uses: '✨ Tricks you need', noTrick: 'No trick. Just think and try!', practise: n => `🎲 Practise step ${n} on a mixed-up cube`,
    tricksIntro: 'A trick is a few turns that you learn by heart, like a rhyme. Say the rhyme out loud while you turn!',
    letters: 'Letters', rhyme: 'Rhyme', nextTurn: '▶️ Next turn', againTrick: '🔁 Once more', usedIn: n => `Used in step ${n}`,
    tips: ['The centres are always fixed. Look at the centre to know which colour a side will get.', 'We move pieces, not squares. Look at ALL the colours on a piece.', 'Hold the cube the same way while you do a trick. Do not turn it round in the middle!', 'Say the trick out loud like a rhyme: right up, top left, right down, top right.', 'Always turn a whole click, so the cube is straight again.', 'Does the cube look broken in the middle of a trick? Finish the trick!', 'Did it go wrong? Never mind. You can already do the white layer. Start again from there.', 'Practise one trick at a time until your fingers know it by themselves.', 'Everyone who can solve the cube has mixed it up a thousand times first.'],
    watchTtl: 'Where shall we start?', watchText: 'I mix up a cube. Choose whether we solve the whole cube or practise one step.', fromStart: '🎲 The whole cube from the start',
    paintTtl: '🎨 Paint your cube', of: n => `${n} of 2`,
    holdPaint: (a, b) => `Hold your cube like this: ${a} centre on top and ${b} centre facing you.`, hold1: a => `Hold your cube with the ${a} centre on top. Any side you like can face you.`,
    hold2: (a, b) => `Turn the cube over: now the ${a} centre goes down and the ${b} centre to the left.`, needFront: 'First paint the centre square of the side facing you.',
    paintHelp: 'Tap a colour. Then tap the squares that have that colour. Paint the centre squares too!', fixHelp: 'Change the squares that do not look like your cube.',
    centre: 'That centre is already right. Paint the other squares!', back: '⬅️ Back', wipe: '🧽 Wipe', wipeSure: 'Wipe it all? Tap again', turnCube: 'Turn the cube ➡️', done: '✅ Done!',
    grey: 'There are grey squares left. Paint them too! Look at both sides.',
    tooMany: (o, u) => `There are too many ${o} squares and too few ${u}. Look once more!`,
    wrong: 'Hmm, something is not right. Look closely at all the squares once more! (For a grown-up: if every colour is right, a piece has been twisted or put back wrong in the cube.)',
    sayFix: 'Look at your cube. Change the squares that are not right.',
    stageTtl: (n, s) => `Step ${n}: ${s}`, stageOf: (n, s) => `Step ${n} of 7: ${s}`, stageDone: n => `⭐ Step ${n} done! Well done!`, good: 'Well done! ',
    left: n => `${n} turns left`, turns: n => `${n} turns`, go: 'Go! ▶️', backBtn: '👈 Back', again: '🔁 Show again', did: '👍 Done!', next: 'Next ➡️', flip: '🔄 See the back', oops: '😵 It went wrong',
    after: (a, b) => `Afterwards: ${a} centre on top, ${b} centre facing you.`, thinkTtl: 'How I think',
    oopsSay: 'Does your cube not look like the picture? Then we paint it again.', oopsTtl: '😵 Did it go wrong?',
    oopsText: 'Does your cube not look like the picture? Try going back first. Otherwise we paint the cube again, and I find a new way.', oopsNo: 'No, keep going', oopsYes: '🎨 Paint again',
    finTtl: '🎉 You solved the cube!', finText: 'What a cube master you are!', finWatch: '🎉 The cube is solved!', finWatchText: 'Did you see how I was thinking? Now you can try on your own cube!', finBtn: '🏠 To the start', finMore: '🎲 One more cube', finSay: 'Hooray! The cube is solved!',
  },
};
if (save.lang !== 'sv' && save.lang !== 'en') save.lang = /^sv/i.test(navigator.language || 'sv') ? 'sv' : 'en';
const setLang = () => { t = TXT[save.lang]; document.documentElement.lang = save.lang; document.title = t.title; };
setLang();
if (!save.seen) save.seen = {};
const seen = id => { if (!save.seen[id]) { save.seen[id] = 1; store(); } };

// Sound and voice. The voice is the device's own one for the language; a voice that would send the text away is never used.
let ac;
function beep(f, d, at) { if (save.mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), w = ac.currentTime + (at || 0); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.14, w); g.gain.exponentialRampToValueAtTime(.001, w + d); o.connect(g); g.connect(ac.destination); o.start(w); o.stop(w + d); } catch (e) {} }
const fanfare = () => [523, 659, 784, 1047].forEach((f, k) => beep(f, .3, k * .13));
const voice = () => { try { const vs = speechSynthesis.getVoices().filter(v => v.localService && v.lang.toLowerCase().startsWith(save.lang)); return vs.find(v => /au/i.test(v.lang)) || vs[0]; } catch (e) { return null; } };
function speak(s) { try { speechSynthesis.cancel(); const v = !save.mute && voice(); if (!v) return; const u = new SpeechSynthesisUtterance(plain(s).toLowerCase()); u.voice = v; u.lang = v.lang; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }
function speakStop() { try { speechSynthesis.cancel(); } catch (e) {} }
function rain(list, n) { for (let k = 0; k < n; k++) { const d = el('div', 'fall', list[k % list.length]); d.style.left = Math.random() * 96 + 'vw'; d.style.animationDuration = 2 + Math.random() * 2.5 + 's'; d.style.animationDelay = Math.random() * 1.2 + 's'; document.body.append(d); setTimeout(() => d.remove(), 6000); } }

// The cube on the screen: 54 stickers set in space. A turn is shown by swinging the stickers of one layer.
// hl: stickers that flash, to point at the piece that is spoken of.
const FACE_T = ['rotateX(90deg)', 'rotateY(90deg)', '', 'rotateX(-90deg)', 'rotateY(-90deg)', 'rotateY(180deg)'];
function cubeView(onTap) {
  const scene = el('div', 'scene'), cube = el('div', 'cube'); scene.append(cube);
  for (let f = 0; f < 6; f++) { const c = el('div', 'core'); c.style.transform = `${FACE_T[f]} translateZ(calc(var(--s) * 1.49))`; cube.append(c); }
  const base = [], st = C.GEO.map((g, i) => {
    const d = el(onTap ? 'button' : 'div', 'st'); d.dataset.i = i;
    base[i] = `${FACE_T[g.f]} translate3d(calc(var(--s) * ${g.c - 1}), calc(var(--s) * ${g.r - 1}), calc(var(--s) * 1.5))`;
    d.style.transform = base[i]; cube.append(d); return d;
  });
  if (onTap) cube.addEventListener('click', e => { const b = e.target.closest('.st'); if (b) onTap(+b.dataset.i); });
  let raf = 0, timer = 0, end = null;
  const draw = (s, lock, hl) => st.forEach((d, i) => { d.className = 'st c' + (s[i] < 0 ? 'x' : s[i]) + (lock && (lock === true ? i % 9 === 4 : lock.includes(i)) ? ' lock' : '') + (hl && hl.includes(i) ? ' hl' : ''); });
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); if (end) { const f = end; end = null; f(false); } };
  function play(m, before, done, hl) {
    stop(); draw(before, null, hl);
    const [a, l, d] = C.BASE[m[0]], n = m[1] === '2' ? 2 : 1, total = (a === 1 ? -90 : 90) * (m[1] === "'" ? -1 : 1) * d * n;
    const fn = 'rotate' + 'XYZ'[a], moving = []; C.GEO.forEach((g, i) => { if (l === null || g.p[a] === l) moving.push(i); });
    const T = (n === 2 ? 1300 : 900) * (l === null ? 1.3 : 1), t0 = performance.now() + 350;
    end = ok => { moving.forEach(i => { st[i].style.transform = base[i]; }); draw(C.turn(before, m), null, hl && hl.map(i => C.TO[m][i])); if (ok && done) done(); };
    const frame = now => {
      const k = Math.max(0, Math.min(1, (now - t0) / T)), e = k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2, pre = `${fn}(${(total * e).toFixed(2)}deg) `;
      moving.forEach(i => { st[i].style.transform = pre + base[i]; });
      if (k < 1) raf = requestAnimationFrame(frame); else { clearTimeout(timer); const f = end; end = null; f(true); }
    };
    raf = requestAnimationFrame(frame);
    timer = setTimeout(() => { cancelAnimationFrame(raf); if (end) { const f = end; end = null; f(true); } }, T + 1500);
  }
  return { scene, cube, draw, play, stop };
}

const MV = []; for (const f of 'URFDLB') for (const x of ['', '2', "'"]) MV.push(f + x);
const mixed = () => { let s = C.fresh(); for (let k = 0; k < 25; k++) s = C.turn(s, MV[Math.random() * 18 | 0]); return s; };
// A mixed-up cube on which the steps before step n are already done.
function mixedAt(n) {
  for (let k = 0; k < 40 && n > 1; k++) { const s0 = mixed(), sol = C.solve(s0), j = sol.findIndex(st => st.stage >= n); if (j < 0 || sol[j].stage !== n) continue; let s = s0; for (let i = 0; i < j; i++) s = C.turn(s, sol[i].m); return s; }
  return mixed();
}
// A screen with a way back at the top.
function page(cls, title, html, back) {
  speakStop(); app.className = cls || '';
  app.innerHTML = `<div class="top"><button class="ic" id="bHome">${back ? '⬅️' : '🏠'}</button><h2>${title}</h2><button class="ic" id="bMute"></button></div>${html}`;
  $('#bHome').onclick = back || home;
  const mute = () => { $('#bMute').textContent = save.mute ? '🔇' : '🔊'; }; mute();
  $('#bMute').onclick = () => { save.mute = !save.mute; store(); speakStop(); mute(); };
}
const lettersOf = (seq, at) => seq.split(' ').map((m, k) => `<span class="let${k === at ? ' on' : k < at ? ' was' : ''}">${m}</span>`).join('');

// ---- the first screen
function home() {
  speakStop(); app.className = '';
  const card = id => { const m = t.menu[id]; return `<button class="card" data-go="${id}"><span class="em">${m[0]}</span><b>${m[1]}${save.seen[id] ? ' <i class="tick">✔</i>' : ''}</b><small>${m[2]}</small></button>`; };
  app.innerHTML = `<div class="top"><span class="note">${save.solved ? t.solvedN(save.solved) : ''}</span><button class="lnk" id="bLang">${t.other}</button></div><h1>🧩 ${t.title}</h1><p class="say">${t.tagline}</p>
    <div class="homecols"><div id="cv"></div><div class="menu">${['parts', 'pad', 'plan', 'tricks', 'watch', 'own', 'tips'].map(card).join('')}</div></div>
    ${save.start ? `<button class="btn go" id="bOn">${t.cont}</button>` : ''}`;
  const v = cubeView(); v.draw(C.fresh()); v.cube.classList.add('spin'); $('#cv').append(v.scene);
  const go = { parts, pad: () => pad(), plan, tricks, watch, own: () => paint(), tips };
  app.querySelector('.menu').onclick = e => { const b = e.target.closest('.card'); if (b) { beep(660, .1); go[b.dataset.go](); } };
  if ($('#bOn')) $('#bOn').onclick = () => { beep(660, .1); walk(save.start, { own: true, intro: true }); };
  $('#bLang').onclick = () => { save.lang = save.lang === 'sv' ? 'en' : 'sv'; store(); setLang(); beep(660, .1); home(); };
}

// ---- the pieces: centres, edges and corners
function parts() {
  seen('parts');
  page('', `${t.menu.parts[0]} ${t.menu.parts[1]}`, `<p class="say">${t.partsIntro}</p><div id="cv"></div><div class="row" id="pick">${t.parts.map((p, k) => `<button class="btn ghost" data-k="${k}">${p[0]}</button>`).join('')}</div><div class="why"><p id="ptext"></p></div>`);
  const v = cubeView(), s = C.fresh(); $('#cv').append(v.scene);
  const sets = [i => i % 9 === 4, i => (i % 9) % 2 === 1, i => (i % 9) % 2 === 0 && i % 9 !== 4];
  const show = k => { v.draw(s, null, s.map((_, i) => i).filter(sets[k])); $('#ptext').textContent = t.parts[k][1]; speak(t.parts[k][1]); app.querySelectorAll('#pick button').forEach((b, j) => b.classList.toggle('ghost', j !== k)); };
  $('#pick').onclick = e => { const b = e.target.closest('button'); if (b) { beep(600, .08); show(+b.dataset.k); } };
  v.draw(s); speak(t.partsIntro);
}

// ---- the play cube: every turn on a button
function pad(start) {
  seen('pad');
  let s = start || C.fresh();
  const btn = m => `<button class="mv" data-m="${m}"><b>${m}</b> ${t.move[m][0]}</button>`;
  page('walk', `${t.menu.pad[0]} ${t.menu.pad[1]}`, `<div class="cols"><div class="colL"><div id="cv"></div><p class="say big" id="say"></p></div>
    <div class="colR"><p class="note">${t.padIntro}</p><div class="padgrid">${['U', 'D', 'R', 'L', 'F', 'B'].map(f => btn(f) + btn(f + "'")).join('')}</div>
    <p class="note">${t.padWhole}</p><div class="row">${['y', "y'", 'x2'].map(m => `<button class="mv" data-m="${m}">${t.move[m][0]}</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" id="bMix">${t.mix}</button><button class="btn ghost" id="bNew">${t.reset}</button></div><div class="row"><button class="btn" id="bSolve">${t.solveThis}</button></div><p class="msg" id="msg"></p></div></div>`);
  const v = cubeView(); $('#cv').append(v.scene); v.draw(s);
  app.querySelector('.colR').addEventListener('click', e => {
    const b = e.target.closest('.mv'); if (!b) return; const m = b.dataset.m, before = s; s = C.turn(s, m); $('#msg').textContent = '';
    $('#say').innerHTML = `<span class="let on">${/[xyz]/.test(m) ? '' : m}</span><span>${t.move[m][1]}</span>`; speak(t.move[m][1]); beep(620, .06);
    v.play(m, before, () => { if (C.solved(s) && !C.solved(before)) { fanfare(); rain(['⭐'], 12); } });
  });
  $('#bMix').onclick = () => { v.stop(); s = mixed(); v.draw(s); $('#say').textContent = ''; beep(500, .1); };
  $('#bNew').onclick = () => { v.stop(); s = C.fresh(); v.draw(s); $('#say').textContent = ''; beep(500, .1); };
  $('#bSolve').onclick = () => { if (C.solved(s)) { $('#msg').textContent = t.padSolved; return speak(t.padSolved); } v.stop(); walk(s, { intro: true, back: () => pad() }); };
}

// ---- the plan: the seven steps, each with its goal, how to think and its tricks
function goalOf(n) {
  const base = n === 1 ? C.fresh() : C.turn(C.fresh(), 'x2'), keep = new Set();
  const add = names => names.forEach(nm => C.P[nm].forEach(i => keep.add(i))), top = ['UF', 'UR', 'UB', 'UL'];
  if (n === 1) add(top); else { add(['DF', 'DR', 'DB', 'DL', 'DFR', 'DRB', 'DBL', 'DLF']); if (n > 2) add(['FR', 'FL', 'BR', 'BL']); if (n === 4) top.forEach(nm => keep.add(C.P[nm][0])); if (n > 4) add(top); if (n > 6) add(['UFR', 'URB', 'UBL', 'ULF']); }
  return base.map((c, i) => i % 9 === 4 || keep.has(i) ? c : -1);
}
function plan() {
  seen('plan');
  page('', `${t.menu.plan[0]} ${t.menu.plan[1]}`, `<div class="why"><p>${t.planIntro}</p></div><div class="menu steps">${t.stage.slice(1).map((sg, k) => `<button class="card" data-n="${k + 1}"><span class="em">${ICON[k + 1]}</span><b>${t.stepN(k + 1)}: ${sg[0]}${save.seen['s' + (k + 1)] ? ' <i class="tick">✔</i>' : ''}</b><small>${sg[2]}</small></button>`).join('')}</div>`);
  app.querySelector('.menu').onclick = e => { const b = e.target.closest('.card'); if (b) { beep(660, .1); step(+b.dataset.n); } };
  speak(t.planIntro);
}
function step(n) {
  seen('s' + n);
  const sg = t.stage[n], tr = STAGE_TRICKS[n];
  page('walk', `${ICON[n]} ${t.stageTtl(n, sg[0])}`, `<div class="cols"><div class="colL"><div id="cv"></div><button class="lnk" id="bFlip">${t.flip}</button></div>
    <div class="colR"><div class="why"><p><b>${t.goal}</b><br>${sg[2]}</p><p><b>${t.think}</b><br>${sg[3]}</p></div>
    <p class="note"><b>${t.uses}</b></p><div class="row">${tr.length ? tr.map(id => `<button class="btn ghost" data-t="${id}">✨ ${t.trick[id][0]}</button>`).join('') : `<span class="note">${t.noTrick}</span>`}</div>
    <div class="row"><button class="btn go" id="bTry">${t.practise(n)}</button></div><div class="row">${n > 1 ? `<button class="lnk" id="bPrev">⬅️ ${t.stepN(n - 1)}</button>` : ''}${n < 7 ? `<button class="lnk" id="bNextS">${t.stepN(n + 1)} ➡️</button>` : ''}</div></div></div>`, plan);
  const v = cubeView(); $('#cv').append(v.scene); v.draw(goalOf(n));
  $('#bFlip').onclick = () => v.cube.classList.toggle('back');
  app.querySelector('.colR').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) trick(b.dataset.t, () => step(n)); });
  $('#bTry').onclick = () => { beep(660, .1); walk(mixedAt(n), { intro: true, back: () => step(n), again: () => walk(mixedAt(n), { intro: true, back: () => step(n) }) }); };
  if ($('#bPrev')) $('#bPrev').onclick = () => step(n - 1);
  if ($('#bNextS')) $('#bNextS').onclick = () => step(n + 1);
  speak(sg[2] + ' ' + sg[3]);
}

// ---- the tricks, each shown turn by turn on a cube that the trick finishes
function tricks() {
  seen('tricks');
  page('', `${t.menu.tricks[0]} ${t.menu.tricks[1]}`, `<div class="why"><p>${t.tricksIntro}</p></div><div class="menu steps">${Object.keys(C.TRICKS).map(id => `<button class="card" data-t="${id}"><b>${t.trick[id][0]}${save.seen['t' + id] ? ' <i class="tick">✔</i>' : ''}</b><span class="seq">${lettersOf(C.TRICKS[id], -1)}</span><small>${t.usedIn(STAGE_TRICKS.findIndex(a => a.includes(id)))}</small></button>`).join('')}</div>`);
  app.querySelector('.menu').onclick = e => { const b = e.target.closest('.card'); if (b) { beep(660, .1); trick(b.dataset.t, tricks); } };
  speak(t.tricksIntro);
}
function trick(id, back) {
  seen('t' + id);
  const seq = C.TRICKS[id], ms = seq.split(' '), start = C.apply(C.turn(C.fresh(), 'x2'), C.inverse(seq));
  let j = 0, s = start;
  page('walk', `✨ ${t.trick[id][0]}`, `<div class="cols"><div class="colL"><div id="cv"></div></div>
    <div class="colR"><div class="why"><p>${t.trick[id][1]}</p></div><p class="note"><b>${t.letters}</b></p><p class="seq big" id="seq"></p><p class="note"><b>${t.rhyme}</b></p><p class="rhyme" id="rhyme"></p>
    <p class="say big" id="say"></p><div class="row"><button class="btn big go" id="bNext"></button></div></div></div>`, back);
  const v = cubeView(); $('#cv').append(v.scene);
  const show = () => {
    $('#seq').innerHTML = lettersOf(seq, j - 1);
    $('#rhyme').innerHTML = ms.map((m, k) => `<span class="${k === j - 1 ? 'on' : ''}">${t.short[m]}</span>`).join(', ');
    $('#bNext').textContent = j >= ms.length ? t.againTrick : t.nextTurn;
  };
  $('#bNext').onclick = () => {
    if (j >= ms.length) { v.stop(); j = 0; s = start; v.draw(s); $('#say').textContent = ''; beep(500, .1); return show(); }
    const m = ms[j], before = s; s = C.turn(s, m); j++; beep(620, .06); show();
    $('#say').innerHTML = `<span class="em">${t.move[m][0]}</span><span>${t.move[m][1]}</span>`; speak(t.short[m]);
    v.play(m, before, () => { if (j >= ms.length) { fanfare(); rain(['⭐'], 10); } });
  };
  v.draw(s); show(); speak(t.trick[id][1]);
}

// ---- tips
function tips() {
  seen('tips');
  page('', `${t.menu.tips[0]} ${t.menu.tips[1]}`, `<div class="why tips">${t.tips.map(x => `<p>💡 ${x}</p>`).join('')}</div>`);
}

// ---- watch and learn: choose where to start on a mixed-up cube
function watch() {
  seen('watch');
  page('', `${t.menu.watch[0]} ${t.menu.watch[1]}`, `<p class="say">${t.watchText}</p><div id="wpick" class="cols"><div class="row"><button class="btn big go" data-n="1">${t.fromStart}</button></div><div class="menu steps">${t.stage.slice(2).map((sg, k) => `<button class="card" data-n="${k + 2}"><span class="em">${ICON[k + 2]}</span><b>${t.stepN(k + 2)}: ${sg[0]}</b></button>`).join('')}</div></div>`);
  $('#wpick').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n; beep(660, .1); walk(mixedAt(n), { intro: true, back: watch, again: () => walk(mixedAt(n), { intro: true, back: watch }) }); };
  speak(t.watchText);
}

// ---- painting the cube. Three sides are seen at a time: first top, front and right, then the cube is held the other way round.
// Only the white centre is given: where the other colours sit differs from cube to cube, so the child paints those centres too.
const blank = () => C.fresh().map((c, i) => i === 4 ? 0 : -1);
function paint(init) {
  seen('own');
  const fix = !!init, p = init ? init.slice() : (save.paint && save.paint.length === 54 ? save.paint : blank());
  const idx = p.map((_, i) => i), other = C.turn(C.turn(idx, 'x2'), "y'");
  let v = 0, sel = 0, wipe = false;
  speakStop(); app.className = 'paint';
  app.innerHTML = `<div class="top"><button class="ic" id="bHome">🏠</button><h2>${t.paintTtl} <span id="pg"></span></h2><span class="ic" style="visibility:hidden"></span></div>
    <p class="say" id="hold"></p><div id="cv"></div><div class="pal" id="pal"></div><p class="msg" id="msg"></p>
    <div class="row"><button class="btn ghost" id="bPrev">${t.back}</button><button class="btn ghost" id="bWipe"></button><button class="btn big" id="bNext"></button></div>`;
  const view = cubeView(i => { const src = v ? other[i] : i; if (fix ? src % 9 === 4 : src === 4) return tell(t.centre); p[src] = sel; beep(500 + sel * 60, .06); keep(); tell(''); draw(); });
  $('#cv').append(view.scene);
  const keep = () => { if (!fix) { save.paint = p; store(); } };
  const tell = s => { $('#msg').textContent = s; if (s) speak(s.split('(')[0]); };
  // How to hold the cube, said with the colours of its own centres. f gives a colour its name.
  const holdText = f => v ? t.hold2(f(p[4]), f(p[22])) : p[22] < 0 ? t.hold1(f(p[4])) : t.holdPaint(f(p[4]), f(p[22]));
  function draw() {
    const s = v ? C.turn(C.turn(p, 'x2'), "y'") : p; view.draw(s, fix ? true : v ? [] : [4]);
    $('#pg').textContent = t.of(v + 1);
    $('#hold').innerHTML = `${holdText(tag)} ${fix ? t.fixHelp : t.paintHelp}`;
    $('#pal').innerHTML = t.name.map((n, c) => { const left = 9 - p.filter(x => x === c).length; return `<button class="c${c}${c === sel ? ' on' : ''}${left < 0 ? ' bad' : ''}" data-c="${c}" aria-label="${n}">${left > 0 ? left : left < 0 ? '!' : '✔'}</button>`; }).join('');
    $('#bPrev').style.visibility = v ? 'visible' : 'hidden';
    $('#bNext').textContent = v ? t.done : t.turnCube; $('#bNext').classList.toggle('go', !!v);
    $('#bWipe').textContent = wipe ? t.wipeSure : t.wipe;
  }
  $('#pal').onclick = e => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.c; beep(500 + sel * 60, .06); draw(); } };
  $('#bHome').onclick = home;
  $('#bPrev').onclick = () => { v = 0; tell(''); draw(); };
  $('#bWipe').onclick = () => { if (!wipe) { wipe = true; return draw(); } wipe = false; p.forEach((_, i) => { if (fix ? i % 9 !== 4 : i !== 4) p[i] = -1; }); keep(); draw(); };
  $('#bNext').onclick = () => {
    wipe = false;
    if (!v) { if (p[22] < 0) return tell(t.needFront); v = 1; beep(700, .1); tell(''); draw(); return speak(holdText(c => t.name[c])); }
    if (p.includes(-1)) return tell(t.grey);
    const n = [0, 0, 0, 0, 0, 0]; p.forEach(c => { n[c]++; });
    const over = t.many.filter((_, c) => n[c] > 9), under = t.many.filter((_, c) => n[c] < 9);
    if (over.length) return tell(t.tooMany(over.join(t.and), under.join(t.and)));
    const sol = C.solve(p);
    if (!sol) return tell(t.wrong);
    save.paint = null; if (!sol.length) { save.start = null; store(); return finished({ own: true }); }
    save.start = p; save.i = 0; store(); walk(p, { own: true, intro: true });
  };
  draw(); speak(fix ? t.sayFix : holdText(c => t.name[c]) + ' ' + t.paintHelp);
}

// ---- solving, one turn at a time, with the thought behind each turn.
// o.own: the cube in the child's hand, its place is kept. Otherwise a cube that only is on the screen.
function walk(start, o) {
  const sol = start && start.length === 54 ? C.solve(start) : null;
  if (!sol || !sol.length) { if (o.own) { save.start = null; store(); } return home(); }
  const states = [start]; sol.forEach(st => states.push(C.turn(states[states.length - 1], st.m)));
  const count = [0, 0, 0, 0, 0, 0, 0, 0]; sol.forEach(st => { count[st.stage]++; });
  // The thought that holds at each turn, and the piece that flashes, carried along through the turns.
  const whyAt = [], hlAt = []; { let w = null, hl = []; sol.forEach((st, k) => { if (k && sol[k - 1].stage !== st.stage) { w = null; hl = []; } if (st.why) { w = st.why; st.why.forEach(n => { if (n.hl) hl = n.hl; }); } whyAt.push(w); hlAt.push(hl); hl = hl.map(x => C.TO[st.m][x]); }); }
  let i = o.own ? Math.max(0, Math.min(save.i | 0, sol.length - 1)) : 0, said = null;
  speakStop(); app.className = 'walk';
  app.innerHTML = `<div class="top"><button class="ic" id="bHome">${o.back ? '⬅️' : '🏠'}</button><div class="chips" id="chips"></div><button class="ic" id="bMute"></button></div>
    <h2 id="ttl"></h2><div class="bar"><i id="bar"></i></div>
    <div class="cols"><div class="colL"><div id="cv"></div><p class="hold" id="hold"></p><div class="row"><button class="lnk" id="bFlip">${t.flip}</button>${o.own ? `<button class="lnk" id="bOops">${t.oops}</button>` : ''}</div></div>
    <div class="colR"><div class="why"><b>💭 ${t.thinkTtl}</b><div id="why"></div></div><p class="say big" id="say"></p><p class="trick" id="trick"></p>
    <div class="row"><button class="btn ghost" id="bBack">${t.backBtn}</button><button class="btn ghost" id="bAgain">${t.again}</button><button class="btn big go" id="bNext">${o.own ? t.did : t.next}</button></div><p class="note" id="cnt"></p></div></div><div id="card"></div>`;
  const view = cubeView(); $('#cv').append(view.scene);
  const card = (html, fn) => { const veil = el('div', 'veil', `<div class="sheet">${html}</div>`); $('#card').append(veil); veil.onclick = e => { const b = e.target.closest('button'); if (b) { veil.remove(); fn(b.dataset.k); } }; };
  const hold = s => { $('#hold').innerHTML = o.own ? t.after(tag(s[4]), tag(s[22])) : ''; };
  function show(withIntro) {
    const st = sol[i], sg = t.stage[st.stage]; if (o.own) { save.i = i; store(); }
    $('#chips').innerHTML = t.stage.slice(1).map((_, k) => `<span class="chip${k + 1 < st.stage ? ' ok' : k + 1 === st.stage ? ' now' : ''}">${k + 1 < st.stage ? '✔' : k + 1}</span>`).join('');
    $('#ttl').textContent = t.stageTtl(st.stage, sg[0]); $('#bar').style.width = (100 * i / sol.length) + '%';
    $('#cnt').textContent = t.left(sol.length - i); $('#bBack').disabled = !i; $('#bMute').textContent = save.mute ? '🔇' : '🔊';
    view.cube.classList.remove('back');
    if (withIntro && (!i || sol[i - 1].stage !== st.stage)) {
      view.stop(); view.draw(states[i]); $('#say').textContent = ''; $('#trick').textContent = ''; $('#why').innerHTML = ''; hold(states[i]); said = null;
      if (i) { fanfare(); rain(['⭐', '🌟'], 14); }
      speak((i ? t.good : '') + sg[1] + ' ' + sg[3]);
      return card(`${i ? `<div class="stars">${t.stageDone(sol[i - 1].stage)}</div>` : ''}<h2>${ICON[st.stage]} ${t.stageOf(st.stage, sg[0])}</h2><p>${sg[1]}</p><p class="cardthink"><b>${t.think}</b><br>${sg[3]}</p><p class="note">${t.turns(count[st.stage])}</p><button class="btn big go">${t.go}</button>`, () => show(false));
    }
    const [em, words] = t.move[st.m], w = whyAt[i], whyHtml = w ? w.map(n => `<p>${t.why[n.k](n)}</p>`).join('') : '';
    $('#why').innerHTML = whyHtml;
    $('#say').innerHTML = `<span class="em">${em}</span><span>${words}</span>`;
    $('#trick').innerHTML = st.trick ? `<b>${t.trick[st.trick][0]}</b> <span class="seq">${lettersOf(C.TRICKS[st.trick], st.ti)}</span>` : /[xyz]/.test(st.m) ? '' : `<span class="seq"><span class="let on">${st.m}</span></span>`;
    hold(states[i + 1]);
    // A thought is read out when it is new; inside a trick only the turn is said.
    speak((w !== said && whyHtml ? whyHtml.replace(/<\/p>/g, ' ') + ' ' : '') + words); said = w;
    view.play(st.m, states[i], null, hlAt[i]);
  }
  $('#bNext').onclick = () => { beep(720, .08); if (i + 1 >= sol.length) { if (o.own) { save.start = null; save.i = 0; store(); } return finished(o); } i++; show(true); };
  $('#bBack').onclick = () => { if (i) { i--; beep(400, .08); said = null; show(false); } };
  $('#bAgain').onclick = () => { said = null; show(false); };
  $('#bFlip').onclick = () => view.cube.classList.toggle('back');
  $('#bMute').onclick = () => { save.mute = !save.mute; store(); speakStop(); $('#bMute').textContent = save.mute ? '🔇' : '🔊'; };
  $('#bHome').onclick = () => { view.stop(); (o.back || home)(); };
  if (o.own) $('#bOops').onclick = () => { speak(t.oopsSay); card(`<h2>${t.oopsTtl}</h2><p>${t.oopsText}</p><div class="row"><button class="btn ghost" data-k="no">${t.oopsNo}</button><button class="btn" data-k="yes">${t.oopsYes}</button></div>`, k => { if (k === 'yes') { view.stop(); paint(states[i + 1]); } }); };
  show(o.intro);
}

function finished(o) {
  speakStop(); app.className = '';
  if (o.own) { save.solved = (save.solved | 0) + 1; store(); }
  app.innerHTML = `<h1>${o.own ? t.finTtl : t.finWatch}</h1><p class="say">${o.own ? t.finText : t.finWatchText}</p><div id="cv"></div><div class="grow"></div><div class="row">${o.again ? `<button class="btn big go" id="bMore">${t.finMore}</button>` : ''}<button class="btn big" id="bNew">${t.finBtn}</button></div><div class="grow"></div>`;
  const v = cubeView(); v.draw(C.fresh()); v.cube.classList.add('spin'); $('#cv').append(v.scene);
  fanfare(); rain(['🎉', '⭐', '🏆', '🧩', '🌈'], 40); speak(t.finSay);
  $('#bNew').onclick = home; if ($('#bMore')) $('#bMore').onclick = o.again;
}

home();
})();
