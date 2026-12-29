// Knasengelska: every word and phrase, and everything that is said out loud.
// Prickan the ladybird speaks Swedish, Twinkle the unicorn speaks (Australian) English.
(function (root) {
  // id | picture | Swedish | English | silly picture | silly Swedish | silly English | what to do when (phrases) or own question (words)
  const T = {
    hej: { icon: '👋', sv: 'Hej och hej då!', phrase: true, items: `
hello|👋|Hej!|Hello!|🦆|Ankan säger hej till sin egen rumpa!|The duck says hello to its own bum!|Du träffar en ny kompis. Vad säger du?
bye|🚗👋|Hej då!|Goodbye!|🧦|Strumpan säger hej då och springer iväg!|The sock says goodbye and runs away!|Nu ska du åka hem. Vad säger du?
please|🙏|Snälla!|Please!|🐷|Grisen säger: Snälla, får jag bada i spagetti?|The pig says: Please, can I have a bath in spaghetti?|Du vill så gärna ha en glass. Vilket är det artiga ordet?
thanks|🎁|Tack så mycket!|Thank you!|🐸|Grodan säger tack så mycket för den stinkande osten!|The frog says thank you for the stinky cheese!|Du får en present. Vad säger du?
sorry|🙈|Förlåt!|Sorry!|🐘|Förlåt, säger elefanten. Jag satte mig på din tårta!|Sorry, says the elephant. I sat on your cake!|Du råkade knuffa någon. Vad säger du?
yes|👍|Ja, tack!|Yes, please!|🐵|Vill du ha en banan i örat? Ja, säger apan!|Do you want a banana in your ear? Yes, says the monkey!|Du vill ha glass. Vad svarar du?
no|👎|Nej, tack!|No, thank you!|🐱|Vill du bada? Nej, nej, nej, säger katten!|Do you want a bath? No, no, no, says the cat!|Du vill inte ha mer mat. Vad svarar du?
morning|🌅|God morgon!|Good morning!|🐓|God morgon, säger tuppen. Klockan är mitt i natten!|Good morning, says the rooster. It's the middle of the night!|Du har precis vaknat. Vad säger du?` },
    skola: { icon: '🎒', sv: 'På förskolan!', phrase: true, items: `
play|⚽|Får jag vara med?|Can I play too?|🐙|Får jag vara med, säger bläckfisken. Jag har åtta fötter!|Can I play too, says the octopus. I have eight feet!|Några barn spelar boll. Du vill också. Vad säger du?
turn|🛝|Nu är det min tur!|It's my turn!|🐢|Nu är det min tur, säger sköldpaddan. Klar om hundra år!|It's my turn, says the turtle. I'll be done in a hundred years!|Du har väntat på rutschkanan. Vad säger du?
help|🙋‍♀️|Kan du hjälpa mig?|Can you help me, please?|🦒|Kan du hjälpa mig, säger giraffen. Min halsduk är för kort!|Can you help me, please, says the giraffe. My scarf is too short!|Du får inte på dig jackan. Vad säger du?
toilet|🚽|Jag behöver gå på toaletten.|I need to go to the toilet.|🦄|Jag behöver gå på toaletten, säger enhörningen. Jag bajsar glitter!|I need to go to the toilet, says the unicorn. I do glitter poo!|Du är kissnödig. Vad säger du?
thirsty|🥤|Jag är törstig.|I'm thirsty.|🐟|Jag är törstig, säger fisken. Den dricker upp hela havet!|I'm thirsty, says the fish. It drinks the whole sea!|Du vill ha vatten. Vad säger du?
hungry|🍽️|Jag är hungrig.|I'm hungry.|🐛|Jag är hungrig, säger larven. Den äter upp soffan!|I'm hungry, says the caterpillar. It eats the sofa!|Magen kurrar. Vad säger du?
stop|✋|Sluta! Jag gillar inte det.|Stop it! I don't like it.|🦁|Sluta, jag gillar inte det, säger lejonet. Fjärilen kittlar mig på nosen!|Stop it, I don't like it, says the lion. The butterfly is tickling my nose!|Någon retas med dig. Vad säger du?
where|👩❓|Var är min mamma?|Where's my mum?|🐧|Var är min mamma, säger pingvinen. Hon har gömt sig i kylskåpet!|Where's my mum, says the penguin. She is hiding in the fridge!|Du letar efter mamma. Vad säger du?` },
    kompis: { icon: '👭', sv: 'Nya kompisar!', phrase: true, items: `
name|👧💬|Vad heter du?|What's your name?|🥔|Vad heter du, säger potatisen. Jag heter Prinsessan Pommes!|What's your name, says the potato. My name is Princess Chips!|Du vill veta vad din nya kompis heter. Vad säger du?
four|🎂|Jag är fyra år.|I'm four years old.|🦕|Jag är fyra år, säger dinosaurien. Fyra miljoner år!|I'm four years old, says the dinosaur. Four million years!|Någon undrar hur gammal du är. Du är fyra. Vad säger du?
withme|🧸👭|Vill du leka med mig?|Do you want to play with me?|👾|Vill du leka med mig, säger det lilla monstret. Vi kan leka med min snuva!|Do you want to play with me, says the little monster. We can play with my snot!|Du vill leka med någon. Vad frågar du?
look|👀|Titta på mig!|Look at me!|🐨|Titta på mig, säger koalan. Jag har kalsonger på huvudet!|Look at me, says the koala. I have undies on my head!|Du kan göra en kullerbytta och vill visa den. Vad säger du?
wait|🏃‍♀️|Vänta på mig!|Wait for me!|🐌|Vänta på mig, säger snigeln. Jag springer så fort jag kan!|Wait for me, says the snail. I'm running as fast as I can!|Kompisarna springer för fort. Vad ropar du?
hurt|🩹|Jag har ont.|It hurts.|🐊|Jag har ont, säger krokodilen. Jag bet mig själv i svansen!|It hurts, says the crocodile. I bit my own tail!|Du ramlade och slog knät. Vad säger du?
understand|🤷‍♀️|Jag förstår inte.|I don't understand.|🐔|Jag förstår inte, säger hönan. Varför bor det en ko i min säng?|I don't understand, says the chicken. Why is there a cow in my bed?|Någon pratar så att du inte fattar. Vad säger du?
friend|💞|Du är min kompis.|You are my friend.|🧀|Du är min kompis, säger musen till osten. Sen äter hon upp den!|You are my friend, says the mouse to the cheese. Then she eats it!|Du tycker om någon. Vad säger du?` },
    djur: { icon: '🦘', sv: 'Knasiga djur!', q: "Where's the {}?", items: `
dog|🐶|En hund.|Dog|🩲|Hunden har rosa kalsonger!|The dog is wearing pink undies!|
cat|🐱|En katt.|Cat|🎺|Katten spelar trumpet med rumpan!|The cat plays the trumpet with its bum!|
bird|🐦|En fågel.|Bird|👢|Fågeln flyger i stövlar!|The bird is flying in boots!|
fish|🐟|En fisk.|Fish|🚲|Fisken cyklar till affären!|The fish rides a bike to the shop!|
kangaroo|🦘|En känguru.|Kangaroo|🍕|Kängurun har en pizza i fickan!|The kangaroo has a pizza in its pocket!|
koala|🐨|En koala.|Koala|🧻|Koalan sover på toaletten!|The koala is sleeping on the toilet!|
ladybird|🐞|En nyckelpiga.|Ladybird|🎩|Nyckelpigan har tappat sina prickar i soppan!|The ladybird dropped her spots in the soup!|
unicorn|🦄|En enhörning.|Unicorn|🍩|Enhörningen har en munk på hornet!|The unicorn has a donut on her horn!|` },
    farg: { icon: '🌈', sv: 'Regnbågens färger!', q: 'Can you find {}?', items: `
red|#f0443e|Färgen röd.|Red|🐘|En röd elefant fastnade i en ketchupflaska!|A red elephant got stuck in the ketchup!|
orange|#ff9a2e|Färgen orange.|Orange|🐈|En orange katt simmar i juice!|An orange cat is swimming in juice!|
yellow|#ffd93b|Färgen gul.|Yellow|🐻|En gul björn har en banan som hatt!|A yellow bear is wearing a banana hat!|
green|#4cc46a|Färgen grön.|Green|🐷|En grön gris äter snorkråkor!|A green pig is eating boogers!|
blue|#3f9bf5|Färgen blå.|Blue|🐔|En blå höna la ett fyrkantigt ägg!|A blue chicken laid a square egg!|
purple|#9b5de5|Färgen lila.|Purple|🐮|En lila ko säger miau!|A purple cow says meow!|
pink|#ff7ab8|Färgen rosa.|Pink|🦖|En rosa dinosaurie dansar balett!|A pink dinosaur is dancing ballet!|
white|#ffffff|Färgen vit.|White|👻|Ett vitt spöke är rädd för en strumpa!|A white ghost is scared of a sock!|` },
    mat: { icon: '🍌', sv: 'Mums, mat!', q: "Where's the {}?", feed: true, items: `
apple|🍎|Ett äpple.|Apple|🕶️|Äpplet har solglasögon!|The apple is wearing sunglasses!|
banana|🍌|En banan.|Banana|📞|Bananen ringer! Hallå, vem är det?|The banana is ringing! Hello, who is it?|
water|💧|Vatten.|Water|🎤|Vattnet sjunger i duschen!|The water is singing in the shower!|
milk|🥛|Mjölk.|Milk|🐮|Mjölken säger mu!|The milk says moo!|
bread|🍞|Bröd.|Bread|🛌|Brödet ligger i sängen och snarkar!|The bread is in bed, snoring!|
egg|🥚|Ett ägg.|Egg|🛹|Ägget åker skateboard! Oj, oj, oj!|The egg is riding a skateboard! Uh oh!|
cheese|🧀|Ost.|Cheese|🦶|Osten luktar som pappas fötter!|The cheese smells like dad's feet!|
icecream|🍦|En glass.|Ice cream|👃|Jag har glass på näsan!|I have ice cream on my nose!|` },
    kropp: { icon: '👃', sv: 'Hela kroppen!', q: "Where's the {}?", items: `
nose|👃|En näsa.|Nose|🥕|Min näsa är en morot!|My nose is a carrot!|
mouth|👄|En mun.|Mouth|🐸|Det bor en groda i min mun!|There's a frog in my mouth!|
eye|👁️|Ett öga.|Eye|🍪|Jag har en kaka på ögat!|I have a cookie on my eye!|
ear|👂|Ett öra.|Ear|🍝|Det kommer spagetti ur mitt öra!|Spaghetti is coming out of my ear!|
hand|🖐️|En hand.|Hand|🧤|Min hand har fastnat i syltburken!|My hand is stuck in the jam jar!|
foot|🦶|En fot.|Foot|🤢|Din fot luktar fisk!|Your foot smells like fish!|
leg|🦵|Ett ben.|Leg|💃|Mitt ben dansar helt själv!|My leg is dancing all by itself!|
tongue|👅|En tunga.|Tongue|💙|Min tunga är blå!|My tongue is blue!|` },
    strand: { icon: '🏖️', sv: 'På stranden!', q: "Where's the {}?", feed: true, items: `
sun|☀️|En sol.|Sun|🕶️|Solen behöver solglasögon!|The sun needs sunglasses!|
hat|👒|En hatt.|Hat|🐔|Det sitter en höna på min hatt!|There's a chicken on my hat!|
sunscreen|🧴|Solkräm.|Sunscreen|🥪|Oj! Jag tog solkräm på mackan!|Oops! I put sunscreen on my sandwich!|
togs|🩱|En baddräkt.|Togs|🐘|Elefanten har lånat min baddräkt!|The elephant borrowed my togs!|Where are the togs?
wave|🌊|En våg.|Wave|👋|Vågen vinkar! Hej, hej!|The wave is waving! Hello, hello!|
shell|🐚|En snäcka.|Shell|💨|Snäckan pruttar när man lyssnar!|The shell farts when you listen!|
bucket|🪣|En hink.|Bucket|👑|Kungen har en hink på huvudet!|The king has a bucket on his head!|
crab|🦀|En krabba.|Crab|💇|Krabban klipper mitt hår!|The crab is cutting my hair!|` },
    kansla: { icon: '😜', sv: 'Hur känns det?', q: 'Who is {}?', items: `
happy|😄|Jag är glad.|I'm happy!|🥒|Gurkan är så glad att den hoppar!|The cucumber is so happy, it's jumping!|Who is happy?
sad|😢|Jag är ledsen.|I'm sad!|🧅|Löken är ledsen, för alla gråter när de ser den!|The onion is sad, because everyone cries around it!|Who is sad?
angry|😡|Jag är arg.|I'm angry!|🧁|Muffinsen är arg. Någon slickade på den!|The cupcake is angry. Somebody licked it!|Who is angry?
tired|🥱|Jag är trött.|I'm tired!|🛏️|Sängen är trött. Den vill sova i dig!|The bed is tired. It wants to sleep on you!|Who is tired?
scared|😱|Jag är rädd.|I'm scared!|👻|Spöket är rädd för en liten kanin!|The ghost is scared of a little bunny!|Who is scared?
hot|🥵|Jag är varm.|I'm hot!|⛄|Snögubben är varm. Nu är han en pöl!|The snowman is hot. Now he is a puddle!|Who is hot?
cold|🥶|Jag är kall.|I'm cold!|🍦|Glassen är kall. Den vill ha en mössa!|The ice cream is cold. It wants a beanie!|Who is cold?
silly|🤪|Jag är knasig.|I'm silly!|🤡|Du är knasig, jag är knasig, hela världen är knasig!|You are silly, I am silly, the whole world is silly!|Who is silly?` },
    gora: { icon: '💃', sv: 'Hoppa och dansa!', q: 'Who can {}?', items: `
run|🏃‍♀️|Att springa.|Run|🧀|Spring! Osten jagar oss!|Run! The cheese is chasing us!|
jump|🦘|Att hoppa.|Jump|🍮|Hoppa i puddingen!|Jump in the pudding!|
dance|💃|Att dansa.|Dance|🩲|Dansa med kalsongerna på huvudet!|Dance with undies on your head!|
sing|🎤|Att sjunga.|Sing|🐐|Geten kan sjunga opera!|The goat can sing opera!|
sleep|😴|Att sova.|Sleep|🦇|Kan du sova upp och ner?|Can you sleep upside down?|
eat|😋|Att äta.|Eat|👟|Ska vi äta en sko till lunch?|Shall we eat a shoe for lunch?|
swim|🏊‍♀️|Att simma.|Swim|🥣|Vi simmar i yoghurt!|We swim in yoghurt!|
fly|🧚‍♀️|Att flyga.|Fly|🐷|Titta, grisar kan flyga!|Look, pigs can fly!|` },
    rakna: { icon: '3️⃣', sv: 'Räkna nyckelpigor!', q: 'Can you find number {}?', items: `
one|1|Siffran ett.|One|🦷|En tand har sprungit bort!|One tooth ran away!|
two|2|Siffran två.|Two|🐔|Två hönor kör buss!|Two chickens are driving a bus!|
three|3|Siffran tre.|Three|🐵|Tre apor borstar tänderna med senap!|Three monkeys brush their teeth with mustard!|
four4|4|Siffran fyra.|Four|🧦|Fyra strumpor letar efter en fot!|Four socks are looking for a foot!|
five|5|Siffran fem.|Five|🐷|Fem grisar i en badbalja!|Five pigs in a bathtub!|
six|6|Siffran sex.|Six|🐸|Sex grodor pruttar i takt!|Six frogs are farting together!|
seven|7|Siffran sju.|Seven|🥞|Sju pannkakor på mitt huvud!|Seven pancakes on my head!|
eight|8|Siffran åtta.|Eight|🕷️|Åtta skor till en spindel!|Eight shoes for one spider!|` },
    resa: { icon: '✈️', sv: 'Ut och resa!', q: "Where's the {}?", items: `
plane|✈️|Ett flygplan.|Aeroplane|🐮|En ko kör flygplanet!|A cow is flying the aeroplane!|
suitcase|🧳|En resväska.|Suitcase|👵|Mormor bor i min resväska!|Grandma lives in my suitcase!|
house|🏠|Ett hus.|House|🍬|Mitt hus är gjort av godis!|My house is made of lollies!|
bed|🛏️|En säng.|Bed|🐊|Det sover en krokodil i min säng!|A crocodile is sleeping in my bed!|
car|🚗|En bil.|Car|🍌|Bilen kör på bananer!|The car runs on bananas!|
teddy|🧸|En nalle.|Teddy|💨|Nallen pruttade! Fy, nallen!|Teddy did a fart! Oh, teddy!|Where's teddy?
mum|👩|Mamma.|Mum|🥣|Mamma har gröt i håret!|Mum has porridge in her hair!|Where's mum?
dad|👨|Pappa.|Dad|🩰|Pappa dansar i rosa tutu!|Dad is dancing in a pink tutu!|Where's dad?` },
  };
  const WORDS = {}, THEMES = [];
  for (const [id, t] of Object.entries(T)) {
    const items = t.items.trim().split('\n').map(l => {
      const [w, pic, sv, en, prop, ss, se, x] = l.split('|');
      return WORDS[w] = { id: w, theme: id, pic, sv, en, prop, ss, se, sit: t.phrase ? x : '', q: t.phrase ? '' : x || t.q.replace('{}', en.toLowerCase()), phrase: !!t.phrase, feed: !!t.feed || id === 'farg' };
    });
    THEMES.push({ id, icon: t.icon, sv: t.sv, items });
  }
  const SV = {
    start: 'Hej! Jag heter Prickan. Och det här är Twinkle. Hon pratar bara engelska, den tokan!',
    home1: 'Tryck på en av mina prickar!', home2: 'Vilken prick vill du kittla idag?',
    say1: 'Nu säger du!', say2: 'Säg det med en pytteliten musröst!', say3: 'Säg det som ett stort lejon!', say4: 'Säg det med fingret på näsan!', say5: 'Säg det och hoppa!', say6: 'Viska det till en strumpa!',
    tap: 'Tryck på bilden, så händer något knasigt!',
    find1: 'Lyssna på Twinkle. Vilken är det?', find2: 'Vad säger Twinkle?',
    pop: 'Smäll rätt bubbla!',
    think: 'Jag tror att det här heter …', right: 'Har jag rätt?',
    wrongme: 'Hihihi! Jag är ju helt knasig! Det heter ju …', rightme: 'Ja! Till och med en nyckelpiga kan ha rätt ibland!',
    look: 'Titta en gång till! Det heter ju …', wasright: 'Jo, jag hade faktiskt rätt! Det heter …',
    that: 'Hoppsan! Det där är …', again: 'Lyssna en gång till!',
    who: 'Vem säger det på engelska? Tryck på mina kompisar och lyssna!',
    whosit: 'Tryck på mina kompisar och lyssna!',
    whook: "Tryck på den gröna knappen när du har hittat rätt!",
    feed: 'Twinkle är hungrig! Ge henne …', paint: 'Twinkle vill byta färg! Hon vill bli …',
    pick: 'Du får ett klistermärke! Vilket vill du ha?',
    band: 'Titta, regnbågen växer!', party: 'Hela regnbågen är klar! Nu blir det regnbågsfest!',
    book: 'Här är din klistermärkesbok! Dra klistermärkena dit du vill.', empty: 'Boken är tom. Kittla en prick, så får du ett klistermärke!',
    gift: 'Presenten öppnas när du har lärt dig lite fler ord!', mix: 'Nu blandar vi allt!',
  };
  const EN = {
    hi: "Hello! I'm Twinkle!", c1: 'Great job!', c2: 'Well done!', c3: 'Awesome!', c4: 'Yay! You did it!', c5: 'Good on you!', c6: 'Wow! Amazing!',
    oops: 'Oops! Try again!', yum: 'Yum, yum, yum! Oops, excuse me!', ta: 'Yippee! I love it!', party: 'Hooray! Rainbow party!', bye: 'Bye-bye! See you soon!',
  };
  // Every clip: [file, language, text]
  function clips() {
    const out = [];
    for (const [k, v] of Object.entries(SV)) out.push(['p_' + k, 'sv', v]);
    for (const [k, v] of Object.entries(EN)) out.push(['u_' + k, 'en', v]);
    for (const t of THEMES) out.push(['t_' + t.id, 'sv', t.sv]);
    for (const w of Object.values(WORDS)) {
      out.push([w.id + '_sv', 'sv', w.sv], [w.id + '_en', 'en', /[.!?]$/.test(w.en) ? w.en : w.en + '!'], [w.id + '_ss', 'sv', w.ss], [w.id + '_se', 'en', w.se]);
      out.push(w.phrase ? [w.id + '_si', 'sv', w.sit] : [w.id + '_q', 'en', w.q]);
    }
    return out;
  }
  const api = { THEMES, WORDS, SV, EN, clips };
  if (typeof module !== 'undefined') module.exports = api; else root.Knas = api;
})(this);
