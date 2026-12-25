// Ages 10 to 13.
import type { Subject } from '../core/lesson';
import { c, n, type Draft } from './make';

export const builders: Record<Subject, Draft[]> = {
  maths: [
    {
      id: 'b-m-fractions', title: 'Adding fractions', emoji: '🍫', goal: 'Add fractions with different denominators.',
      cards: [
        { title: 'The bottom number is the size', text: 'In 3/4, the 4 tells you the size of each piece (quarters). The 3 tells you how many pieces you have.', pic: '🟫🟫🟫⬜  = 3/4' },
        { title: 'Sizes must match', text: 'You cannot add halves and quarters directly, because the pieces are different sizes. Change 1/2 into 2/4 first.', pic: '1/2 = 2/4' },
        { title: 'Then add the tops', text: '2/4 + 1/4 = 3/4. The size of the pieces stays the same, so the bottom number does not change.', pic: '2/4 + 1/4 = 3/4' },
      ],
      spot: {
        ask: 'Arun is working out 1/2 + 1/3.',
        steps: ['The pieces are different sizes, so I need the same size.', '6 works for both, because 2 and 3 both go into 6.', '1/2 is 3/6 and 1/3 is 2/6.', 'So 3/6 + 2/6 = 5/12.'],
        wrong: 3, look: 'Go through the steps slowly. In which one does the size of the pieces change when it should not?',
        fix: ['5/6', '5/36', '1/6'], fixHint: 'When you add pieces of the same size, does the size of a piece change?', fixed: 'Sixths plus sixths are still sixths. 3/6 + 2/6 = 5/6.',
      },
      quiz: [
        c('What is 1/4 + 2/4?', ['3/4', '3/8', '2/16'], 'The pieces are already the same size. What changes and what stays?', 'One quarter and two quarters make three quarters.', '🟫🟫🟫⬜'),
        c('Which fraction is equal to 1/2?', ['4/8', '2/8', '1/4'], 'In which fraction is the top exactly half of the bottom?', '4 is half of 8, so 4/8 is the same amount as 1/2.'),
        n('1/3 = ?/12. What is the missing number?', 12 / 3, '', 'The bottom number was multiplied to get to 12. What must you do to the top?', '3 × 4 = 12, so the top is 1 × 4 = 4.'),
        c('What is 1/2 + 1/4?', ['3/4', '2/6', '2/4'], 'Can you change the half into quarters first?', '1/2 = 2/4, and 2/4 + 1/4 = 3/4.'),
        c('Priya drinks 2/5 of a bottle, then 3/10. How much has she drunk?', ['7/10', '5/15', '5/10'], 'What piece size works for both fifths and tenths?', '2/5 = 4/10, and 4/10 + 3/10 = 7/10.', '🧃'),
      ],
      teach: { ask: 'Arun wrote 1/2 + 1/3 = 2/5. Explain to him what went wrong and how to do it.', ideas: [
        { has: /size|equal|same|common|denominator|bottom|sixth|\/6/, ask: 'What must be true about the pieces before I can add them?' },
        { has: /3\/6|2\/6|5\/6|change|convert|multiply|times|make|turn/, ask: 'How do I turn my fractions into ones that match?' },
        { has: /top|numerator|only|add|stay|keep/, ask: 'Once they match, which part do I add and which part stays?' },
      ] },
    },
    {
      id: 'b-m-percent', title: 'Percentages', emoji: '🏷️', goal: 'Find a percentage of an amount.',
      cards: [
        { title: 'Out of a hundred', text: 'Percent means "out of 100". 25% is 25 out of every 100, which is one quarter.', pic: '25% = 25/100 = 1/4' },
        { title: 'Start with 10%', text: 'To find 10%, divide by 10. 10% of ₹300 is ₹30. From there you can build others: 20% is twice as much.', pic: '10% of 300 = 30\n20% of 300 = 60' },
        { title: 'Discounts', text: 'A 20% discount means you take 20% away. A ₹300 bag costs ₹300 − ₹60 = ₹240.', pic: '🎒 ₹300 ➡️ ₹240' },
      ],
      spot: {
        ask: 'A ₹400 shirt has 30% off. Arun works out the price.',
        steps: ['10% of ₹400 is ₹40.', '30% is three times as much, so it is ₹120.', 'So I pay ₹120.'],
        wrong: 2, look: 'Think of what "30% off" means in a shop. Which step does not fit?',
        fix: ['I pay ₹280', 'I pay ₹520', 'I pay ₹370'], fixHint: 'The ₹120 is what the shop takes off. What is still left to pay?', fixed: '₹120 is the discount. You pay ₹400 − ₹120 = ₹280.',
      },
      quiz: [
        n('What is 10% of 250?', 250 / 10, '', 'How would you split it into ten equal parts?', '250 ÷ 10 = 25.'),
        n('What is 50% of 84?', 84 / 2, '', 'What simple fraction is the same as 50%?', '50% is one half, and half of 84 is 42.'),
        n('A class has 40 students. 25% walk to school. How many walk?', 40 / 4, 'students', 'Which fraction is 25% the same as?', '25% is one quarter, and 40 ÷ 4 = 10.', '🚶'),
        n('A ₹500 game has 20% off. What do you pay?', 500 - 100, '₹', 'First find the discount. Is that what you pay, or what you save?', '20% of 500 is 100, and 500 − 100 = 400.', '🎮'),
        c('Shop A: 50% off, then 50% off again. Is the item free?', ['No, you pay a quarter', 'Yes, it is free', 'No, you pay half'], 'Pick a price and try it. What is the second 50% taken from?', '₹100 becomes ₹50, then ₹25. The second cut is taken from the smaller price.', '🏷️🏷️'),
      ],
      teach: { ask: 'Teach Arun how to find the price of a ₹600 bag with 20% off.', ideas: [
        { has: /10 ?%|divide|\/ ?10|÷|60\b|out of 100|hundred|1\/5|fifth/, ask: 'How do I start finding the percentage of the price?' },
        { has: /120|twice|double|two times|times 2|x ?2|× ?2|1\/5|fifth/, ask: 'I have 10% now. How do I get the full discount from it?' },
        { has: /subtract|take away|minus|take off|left|−|480| - /, ask: 'Now I know the discount. What do I do with it to get the price?' },
      ] },
    },
    {
      id: 'b-m-area', title: 'Area and perimeter', emoji: '📐', goal: 'Know when to use area and when to use perimeter.',
      cards: [
        { title: 'Perimeter goes around', text: 'Perimeter is the distance around the edge. Think of a fence. Add all the sides.', pic: '🚧 around the edge' },
        { title: 'Area covers', text: 'Area is the space inside. Think of tiles on a floor. For a rectangle, multiply length by width.', pic: '🟩🟩🟩\n🟩🟩🟩' },
        { title: 'Units tell you which', text: 'A 5 m by 3 m room has a perimeter of 16 m and an area of 15 square metres. Fences are in metres. Floors are in square metres.', pic: '16 m  |  15 m²' },
      ],
      spot: {
        ask: 'A garden is 8 m long and 5 m wide. Arun needs to buy a fence to go around it.',
        steps: ['A fence goes around the edge.', 'So I need the perimeter.', '8 × 5 = 40, so I need 40 m of fence.'],
        wrong: 2, look: 'Say what each step is measuring. Which one does not measure the edge?',
        fix: ['8 + 5 + 8 + 5 = 26 m', '8 + 5 = 13 m', '8 × 5 × 2 = 80 m'], fixHint: 'Walk around the garden in your head. How many sides do you pass?', fixed: 'Multiplying gives the area. Going around passes four sides: 8 + 5 + 8 + 5 = 26 m.',
      },
      quiz: [
        n('A square tile has sides of 6 cm. What is its perimeter?', 6 * 4, 'cm', 'How many sides does a square have, and what do you do with them?', '6 + 6 + 6 + 6 = 24 cm.', '⬜'),
        n('A room is 7 m by 4 m. What is its area?', 7 * 4, 'square metres', 'Imagine rows of tiles. How many in a row, and how many rows?', '7 × 4 = 28 square metres.', '🟦🟦🟦'),
        c('You want to paint a wall. What do you need to know?', ['Its area', 'Its perimeter', 'Its age'], 'Does paint go around the edge or over the surface?', 'Paint covers the surface, so you need the area.', '🎨'),
        n('A rectangle has an area of 36 square cm. It is 9 cm long. How wide is it?', 36 / 9, 'cm', 'Length times width gives the area. Which part is missing?', '9 × 4 = 36, so it is 4 cm wide.'),
        c('A 6 by 2 garden and a 4 by 4 garden have the same perimeter. Which has more space?', ['The 4 by 4 garden', 'The 6 by 2 garden', 'They have the same space'], 'The edges match. What do you get if you work out the space inside each?', '4 × 4 = 16 and 6 × 2 = 12. The same fence can hold different areas.', '🌱'),
      ],
      teach: { ask: 'Arun mixes up area and perimeter. Explain the difference, with an example of when to use each.', ideas: [
        { has: /around|edge|border|outside|fence|all (the )?sides|boundary/, ask: 'What does perimeter measure?' },
        { has: /inside|cover|surface|space|tiles?|floor|paint|carpet|grass/, ask: 'What does area measure?' },
        { has: /add|plus|\+|multiply|times|×| x /, ask: 'How do I work each one out?' },
      ] },
    },
  ],
  science: [
    {
      id: 'b-s-food', title: 'Food chains', emoji: '🦅', goal: 'Predict what happens when a food chain changes.',
      cards: [
        { title: 'Energy moves along', text: 'Grass uses sunlight to make food. A grasshopper eats the grass. A frog eats the grasshopper. Energy moves along the chain.', pic: '☀️ ➡️ 🌱 ➡️ 🦗 ➡️ 🐸' },
        { title: 'Who is who', text: 'Plants are producers. Animals are consumers. An animal that hunts is a predator, and what it hunts is its prey.', pic: '🌱 producer\n🐸 consumer' },
        { title: 'One change spreads', text: 'If one living thing disappears, others change too. Fewer frogs can mean more grasshoppers, and then less grass.', pic: '🐸⬇️ 🦗⬆️ 🌱⬇️' },
      ],
      spot: {
        ask: 'Rice plants → insects → frogs → snakes. All the frogs are taken away. Zoya predicts what happens.',
        steps: ['Snakes lose their food, so there may be fewer snakes.', 'Nothing eats the insects now, so there may be fewer insects.', 'What happens to the insects will change the rice too.'],
        wrong: 1, look: 'For each animal, ask who eats it and what it eats. Which step does not follow?',
        fix: ['There may be more insects', 'There may be no insects at all', 'The insects will become frogs'], fixHint: 'If the hunter is gone, what happens to the animals it used to eat?', fixed: 'Frogs kept the insects down. Without them there may be more insects, and more rice gets eaten.',
      },
      quiz: [
        c('Which one is a producer?', ['A neem tree', 'A goat', 'A tiger'], 'Which one makes its own food?', 'Plants make food using sunlight.', '🌳 🐐 🐅'),
        c('Grass → deer → tiger. What does the arrow mean?', ['Energy goes to', 'Runs away from', 'Is bigger than'], 'What does the deer get when it eats the grass?', 'The arrow points to the one that gets the energy.', '🌿 ➡️ 🦌 ➡️ 🐅'),
        c('Where does nearly all the energy in this chain start?', ['The Sun', 'The soil', 'The tiger'], 'What do plants need to make their food?', 'Plants capture energy from sunlight.', '☀️'),
        c('Many deer die of a disease. What is likely to happen first?', ['Tigers have less food', 'The grass disappears', 'Tigers start eating grass'], 'Who depends on the deer?', 'Tigers eat deer, so they go hungry. The grass may even grow more.', '🦌⬇️'),
        c('Why are there usually fewer tigers than deer?', ['Energy is lost at every step', 'Tigers are bigger, so they hide', 'Deer are faster'], 'A deer uses energy to run and keep warm. How much is left for the tiger?', 'Most energy is used up at each step, so less is left for animals at the top.', '🐅'),
      ],
      teach: { ask: 'A farmer wants to remove all the frogs from the rice field. Explain to Zoya what might happen, and why.', ideas: [
        { has: /insect|bug|pest|grasshopper/, ask: 'Who did the frogs eat, and what happens to them?' },
        { has: /more|increase|grow|rise|too many|multiply/, ask: 'Would there be more of them, or fewer?' },
        { has: /rice|crop|plant|snake|farmer|harvest/, ask: 'Who else in the chain would feel the change?' },
      ] },
    },
    {
      id: 'b-s-fair', title: 'Fair tests', emoji: '🧪', goal: 'Plan an experiment that gives an answer you can trust.',
      cards: [
        { title: 'Change one thing', text: 'To test whether warm water dissolves sugar faster, change only the temperature.', pic: '🥶 💧  🔥 💧' },
        { title: 'Keep the rest the same', text: 'Use the same amount of water and sugar, and stir in the same way. Otherwise you cannot tell what made the difference.', pic: '⚖️ same, same, same' },
        { title: 'Measure and repeat', text: 'Measure the time. Then do it again. If you get similar results each time, you can trust them more.', pic: '📏 🔁' },
      ],
      spot: {
        ask: 'Zoya tests which paper towel soaks up more water.',
        steps: ['I test Brand A and Brand B.', 'I use a big sheet of A and a small sheet of B.', 'I dip each sheet for the same time.', 'I measure how much water each one soaked up.'],
        wrong: 1, look: 'Only the brand should be different. Which step breaks that?',
        fix: ['Use sheets of the same size', 'Use only Brand A', 'Use a different bucket each time'], fixHint: 'If the big one soaks up more, can you be sure it is the brand?', fixed: 'With different sizes, you cannot tell if the brand or the size mattered. Keep the size the same.',
      },
      quiz: [
        c('You test if light helps seeds to grow. What should you change?', ['Only the amount of light', 'The light and the water', 'Everything'], 'If you change two things, how will you know which one mattered?', 'Change just the thing you are testing.', '🌱💡'),
        c('In that test, what should you measure?', ['The height of the plants', 'The colour of the pot', 'The name of the seed'], 'What would show you that a plant grew more?', 'Height is a result you can measure and compare.', '📏'),
        c('Why repeat a test?', ['To see if the result happens again', 'To use up time', 'To change the answer'], 'What if something odd happened the first time?', 'If you get the same result again, it is less likely to be luck.', '🔁'),
        n('A ball bounces 42 cm, 44 cm and 46 cm. What is the average bounce?', (42 + 44 + 46) / 3, 'cm', 'Add the bounces. Then how many tests do you share them between?', '42 + 44 + 46 = 132, and 132 ÷ 3 = 44.', '⚽'),
        c('Your result does not match your guess. What should you do?', ['Report it and look into why', 'Change the numbers', 'Hide the result'], 'Is a surprising result a failure, or something to learn from?', 'Honest results matter, even surprising ones.', '🤔'),
      ],
      teach: { ask: 'Zoya wants to find out if a heavier ball rolls down a ramp faster. Tell her how to make it a fair test.', ideas: [
        { has: /only|one thing|weight|mass|heav/, ask: 'What is the one thing I should change?' },
        { has: /same|equal|keep|constant|height/, ask: 'What must stay the same each time?' },
        { has: /measure|time|repeat|again|stopwatch|average|record/, ask: 'How will I know which is faster, and how can I be sure?' },
      ] },
    },
    {
      id: 'b-s-water', title: 'Solid, liquid, gas', emoji: '🧊', goal: 'Explain changes of state using particles.',
      cards: [
        { title: 'Everything is made of particles', text: 'In a solid, particles are packed together and only shake. In a liquid, they slide past each other. In a gas, they fly apart.', pic: '🧊 💧 ♨️' },
        { title: 'Heat gives them energy', text: 'Heat makes particles move faster. Ice melts at 0 °C. Water boils at about 100 °C at sea level.', pic: '🔥 ➡️ 💨' },
        { title: 'Going back again', text: 'When water vapour in the air touches something cold, it turns back into drops. This is condensation.', pic: '🥤💦' },
      ],
      spot: {
        ask: 'A cold steel glass of water has drops on the outside. Zoya explains why.',
        steps: ['The air has water vapour in it.', 'The vapour touches the cold glass and cools.', 'The drops leaked out through the steel.'],
        wrong: 2, look: 'Imagine an empty glass that is just as cold. Which step would not fit?',
        fix: ['The vapour turned into liquid drops', 'The steel melted a little', 'The glass is sweating salt'], fixHint: 'What happens to particles of a gas when they lose energy?', fixed: 'The drops come from the air. Water vapour cools on the glass and condenses.',
      },
      quiz: [
        c('Which state keeps its own shape?', ['Solid', 'Liquid', 'Gas'], 'In which one are the particles packed tightly?', 'Particles in a solid stay in place, so it keeps its shape.', '🧊'),
        n('At what temperature does pure ice melt, in °C?', 0, '°C', 'Think about a cold winter day. When does water turn to ice?', 'Pure ice melts at 0 °C, the same temperature at which water freezes.', '🌡️'),
        c('Wet clothes dry on a line. What happened to the water?', ['It evaporated into the air', 'It went into the thread for ever', 'It disappeared completely'], 'Water does not vanish. Where could the particles go?', 'The water became vapour and mixed with the air.', '👕☀️'),
        c('Why do clothes dry faster on a hot, windy day?', ['Particles get more energy, and wind carries vapour away', 'Wind makes clothes lighter', 'Heat makes water heavier'], 'Think about heat, then about moving air. What does each one do to the water?', 'Heat helps particles escape, and the wind takes the damp air away.', '🌬️'),
        c('You weigh ice in a closed jar. It melts. What is the weight now?', ['The same', 'Less', 'More'], 'Did any particles get in or out of the jar?', 'The particles moved, but none were added or lost.', '⚖️'),
      ],
      teach: { ask: 'Your bathroom mirror goes foggy after a hot bath. Explain to Zoya why it happens.', ideas: [
        { has: /vapou?r|steam|gas|evaporat/, ask: 'What did the hot water put into the air?' },
        { has: /cold|cool|colder/, ask: 'What is it about the mirror that matters?' },
        { has: /condens|liquid|drop|turns? (back )?(in)?to|water again/, ask: 'What happens to it when it touches the mirror?' },
      ] },
    },
  ],
  humanities: [
    {
      id: 'b-h-main', title: 'Finding the main idea', emoji: '🔍', goal: 'Find the main idea of a text and the details that support it.',
      cards: [
        { title: 'What is it mostly about?', text: 'The main idea is the most important point. Ask: what does the writer want me to know?', pic: '🎯' },
        { title: 'Details hold it up', text: 'Details are facts and examples that support the main idea. They are like the legs of a table.', pic: '🪑' },
        { title: 'Test your idea', text: 'Check each sentence. If most of them fit your main idea, you have probably found it. If only one fits, it is a detail.', pic: '✅✅✅' },
      ],
      spot: {
        ask: 'Read: "Mangroves protect the coast. Their roots slow down storm waves. They hold the soil in place. Young fish hide among them." Meera finds the main idea.',
        steps: ['The roots slow down waves. That is a detail.', 'Young fish hide there. That is a detail.', 'So the main idea is that fish like to hide.'],
        wrong: 2, look: 'Test each step against all the sentences. Which one fits only a small part of the text?',
        fix: ['Mangroves are useful to the coast and its life', 'Storm waves are very strong', 'Soil is brown'], fixHint: 'Which idea covers the waves, the soil and the fish together?', fixed: 'The main idea must cover every sentence. Waves, soil and fish all show how useful mangroves are.',
      },
      quiz: [
        c('"Bees visit flowers for nectar. They carry pollen. This helps plants make seeds." What is the main idea?', ['Bees help plants to reproduce', 'Nectar is sweet', 'Flowers are colourful'], 'Which idea covers all three sentences?', 'Each sentence is a step in how bees help plants.', '🐝'),
        c('Which one is a detail, not a main idea?', ['The market opens at 6 am', 'Markets bring the village together', 'Markets are important to farmers'], 'Which one is a small fact that supports something bigger?', 'An opening time is one small fact.', '🧺'),
        c('Where is the main idea of a paragraph?', ['Often near the start, but not always', 'Always in the last word', 'Only in the title'], 'Can a writer put it in different places?', 'Many paragraphs start with it, but you still need to check.'),
        c('Which title fits: "Cycling saves fuel. It keeps you fit. It makes no smoke."?', ['Why cycling is a good choice', 'How to repair a tyre', 'The history of fuel'], 'What do all three facts have in common?', 'All three are benefits of cycling.', '🚲'),
        c('A summary should be...', ['short, and in your own words', 'longer than the text', 'copied from the first line'], 'What would help a friend who has two minutes?', 'A summary gives the main idea and key details in your own words.', '📝'),
      ],
      teach: { ask: 'Meera picks a fun fact and calls it the main idea. Teach her how to find the real main idea.', ideas: [
        { has: /mostly|whole|all|most|every|important|overall|entire/, ask: 'How much of the text should the main idea cover?' },
        { has: /detail|support|fact|example|evidence/, ask: 'Then what do we call the smaller facts?' },
        { has: /check|test|ask|read|look|compare|fit/, ask: 'How can I check that I found the right one?' },
      ] },
    },
    {
      id: 'b-h-sources', title: 'Clues from the past', emoji: '🏺', goal: 'Tell primary sources from secondary sources, and question both.',
      cards: [
        { title: 'Primary sources', text: 'These come from the time itself: a letter, a coin, a diary, a photograph or a building.', pic: '✉️ 🪙 📷' },
        { title: 'Secondary sources', text: 'These were made later by people who studied the past: a textbook, a documentary or a website.', pic: '📘 🎬' },
        { title: 'Ask questions of both', text: 'Who made it? When? Why? A king\'s own inscription may praise the king and leave out his failures.', pic: '❓👑' },
      ],
      spot: {
        ask: 'Meera studies a king who ruled about 900 years ago.',
        steps: ['I found a stone inscription from his time. It is a primary source.', 'My history textbook is a secondary source.', 'The king ordered the inscription, so everything in it must be true.'],
        wrong: 2, look: 'Ask who made each source and why. Which step trusts too quickly?',
        fix: ['It may praise him, so I should check other sources', 'It must all be false', 'It is a secondary source'], fixHint: 'A king would not pay for a list of his mistakes. So what should you do?', fixed: 'A primary source can still be one-sided. Compare it with other evidence.',
      },
      quiz: [
        c('Which one is a primary source about 1947?', ['A diary written in 1947', 'A film made in 2010', 'A textbook printed this year'], 'Which one was made at the time?', 'The diary was written while events were happening.', '📔'),
        c('What is a secondary source?', ['Something made later by someone who studied it', 'The second thing you find', 'A source that is always wrong'], 'Was the writer there, or did they learn about it later?', 'Secondary sources explain the past using other evidence.'),
        c('Two newspapers from the same day tell different stories. What should you do?', ['Compare them and look for more evidence', 'Pick the longer one', 'Ignore both'], 'Why might two writers see one event differently?', 'Comparing sources helps you find what is agreed and what is argued.', '🗞️🗞️'),
        c('An old photo shows smiling workers. A factory owner paid for it. What should you ask?', ['Why was this photo taken?', 'What camera was it?', 'Is the frame nice?'], 'Who paid, and what might they want people to believe?', 'The purpose can change what a source shows.', '📷🏭'),
        c('Can a primary source be wrong?', ['Yes, people make mistakes or take sides', 'No, never'], 'Have two people ever told you different versions of one event?', 'Being there does not make someone fair or accurate.'),
      ],
      teach: { ask: 'Explain to Meera how to decide whether to trust an old letter about a battle.', ideas: [
        { has: /who|writer|author|wrote|soldier|side/, ask: 'What should I find out about the person who wrote it?' },
        { has: /why|when|reason|purpose|bias|feel|want|time/, ask: 'Does it matter when and why they wrote it?' },
        { has: /other|compare|check|another|more|evidence|sources/, ask: 'Is one letter enough, or should I do something else as well?' },
      ] },
    },
    {
      id: 'b-h-indus', title: 'Cities of the Indus', emoji: '🧱', goal: 'Use evidence to work out how people lived.',
      cards: [
        { title: 'Planned cities', text: 'Over 4,000 years ago, cities such as Harappa and Mohenjo-daro had streets laid out in a grid and houses of baked brick.', pic: '🧱🏘️' },
        { title: 'Clever water systems', text: 'Many houses had wells and bathrooms. Covered drains ran along the streets and carried dirty water away.', pic: '🚿 ➡️ 🕳️' },
        { title: 'What we do not know', text: 'They left seals with writing on them, but nobody has been able to read it with certainty. So we learn mostly from objects and buildings.', pic: '🔏❓' },
      ],
      spot: {
        ask: 'Meera uses evidence from an Indus city.',
        steps: ['Bricks were of matching sizes, so people shared standards.', 'Covered drains suggest they cared about cleanliness.', 'We have read their books, so we know their kings\' names.'],
        wrong: 2, look: 'Which step claims something the evidence cannot show?',
        fix: ['Their writing has not been read with certainty', 'Their kings had no names', 'Their books were burnt last year'], fixHint: 'Think about the seals. How sure can anyone be about what they say?', fixed: 'The script is still not deciphered. We must not claim more than the evidence shows.',
      },
      quiz: [
        c('Streets in a grid suggest that...', ['the city was planned', 'the city grew by accident', 'nobody lived there'], 'Does a neat pattern usually happen by chance?', 'A regular grid needs planning and cooperation.', '🏙️'),
        c('Seals from the Indus were found in Mesopotamia (Iraq). What does this suggest?', ['The two places traded', 'The seals could swim', 'They were the same city'], 'How could an object travel so far?', 'Traders probably carried them, along with goods.', '🚢'),
        c('Why did many ancient cities grow near rivers?', ['Water for farming, drinking and travel', 'Rivers are pretty', 'Fish asked them to'], 'What does a big city need every day?', 'Rivers gave water, good soil and a way to move goods.', '🏞️'),
        c('Archaeologists find many toys in one room. What is the most careful conclusion?', ['Children may have lived or played there', 'It was certainly a toy shop', 'Adults did not exist'], 'Which answer says only what the evidence can support?', 'Careful historians say "may" when they are not certain.', '🧸'),
        c('Which evidence would best show what people ate?', ['Burnt grains and animal bones', 'A street plan', 'A brick'], 'Which one is left over from a meal?', 'Food remains tell us directly about diet.', '🌾🍖'),
      ],
      teach: { ask: 'Explain to Meera what we can learn about Indus people without reading their writing.', ideas: [
        { has: /drain|brick|street|house|well|bath|building|city|cities|grid/, ask: 'What can the buildings and streets tell us?' },
        { has: /seal|toy|pot|object|tool|bone|grain|bead|trade|weight/, ask: 'What other things did they leave behind?' },
        { has: /may|might|cannot|can't|not sure|unknown|suggest|probably|evidence|not know|don't know/, ask: 'How sure can we be about these ideas?' },
      ] },
    },
  ],
  social: [
    {
      id: 'b-o-scale', title: 'Map scale', emoji: '🧭', goal: 'Use a scale to find real distances.',
      cards: [
        { title: 'Maps shrink the world', text: 'A scale tells you how much smaller the map is. "1 cm = 5 km" means that 1 cm on the map is 5 km on the ground.', pic: '📏 1 cm = 5 km' },
        { title: 'Measure, then multiply', text: 'Two towns are 4 cm apart on the map. So they are 4 × 5 = 20 km apart.', pic: '4 cm ➡️ 20 km' },
        { title: 'Straight line or road?', text: 'A ruler measures a straight line. Real roads bend, so a journey is usually longer.', pic: '〰️ longer than ➖' },
      ],
      spot: {
        ask: 'On a map, 1 cm = 10 km. Dev measures 6 cm between two cities.',
        steps: ['Each centimetre stands for 10 km.', '6 × 10 = 60, so they are 60 km apart in a straight line.', 'The road must also be exactly 60 km.'],
        wrong: 2, look: 'Think about what a ruler can measure. Which step goes too far?',
        fix: ['The road is probably longer than 60 km', 'The road is 6 km', 'The road is always shorter'], fixHint: 'Think of a hill road. Does it go straight like a ruler?', fixed: 'The scale gives the straight-line distance. Roads bend, so they are usually longer.',
      },
      quiz: [
        n('Scale: 1 cm = 5 km. A river is 7 cm long on the map. How long is it?', 7 * 5, 'km', 'What does each centimetre stand for?', '7 × 5 = 35 km.', '🏞️'),
        n('Scale: 1 cm = 20 km. Two towns are 100 km apart. How far apart are they on the map?', 100 / 20, 'cm', 'How many lots of 20 fit into 100?', '100 ÷ 20 = 5 cm.', '🏙️'),
        c('Which map shows more detail of one street?', ['1 cm = 100 m', '1 cm = 100 km', '1 cm = 10 km'], 'Which map shrinks the place the least?', 'When 1 cm covers a small distance, you see more detail.', '🔎'),
        c('You walk from a school in the south to a hill in the north. Which way do you walk?', ['North', 'South', 'West'], 'Are you going towards the hill or away from it?', 'The hill is in the north, so you walk that way.', '⛰️'),
        c('Contour lines that are close together show...', ['a steep slope', 'flat land', 'deep water only'], 'Each line is a change in height. What if you cross many in a short walk?', 'Height changes quickly over a short distance, so the slope is steep.', '🗻'),
      ],
      teach: { ask: 'Explain to Dev how to use the scale to plan a trip, and what to be careful about.', ideas: [
        { has: /measure|ruler|cm|centimet/, ask: 'What do I do first on the map?' },
        { has: /multiply|times|×| x |stands for|scale/, ask: 'How do I change that into a real distance?' },
        { has: /road|bend|longer|straight|curve|turn|traffic|hill/, ask: 'Is the real journey exactly that long?' },
      ] },
    },
    {
      id: 'b-o-panchayat', title: 'Local government', emoji: '🏛️', goal: 'Know who solves which problem, and how people take part.',
      cards: [
        { title: 'Three levels', text: 'India has a central government, state governments and local governments. Each looks after different things.', pic: '🇮🇳 ➡️ 🗺️ ➡️ 🏘️' },
        { title: 'Close to home', text: 'In villages, the Gram Panchayat looks after things such as local roads, drains and water. In cities, the municipal body does this.', pic: '🚰 🛣️ 💡' },
        { title: 'Everyone has a voice', text: 'All registered voters of the village belong to the Gram Sabha. They can ask questions about plans and spending.', pic: '🙋‍♀️🙋' },
      ],
      spot: {
        ask: 'The street drain in Dev\'s village is broken. He plans what to do.',
        steps: ['A local drain is a local problem.', 'I should write to the Prime Minister to fix it.', 'Adults in my family can raise it at the Gram Sabha.'],
        wrong: 1, look: 'Match each step to the level of government. Which one does not fit the problem?',
        fix: ['Tell the Gram Panchayat', 'Tell the army', 'Tell another country'], fixHint: 'Who looks after drains and roads inside the village?', fixed: 'Local problems go first to the local government. That is the Gram Panchayat in a village.',
      },
      quiz: [
        c('Who defends the whole country?', ['The central government', 'The Gram Panchayat', 'A school'], 'Is this a job for one village or for all of India?', 'Defence is a job for the central government.', '🛡️'),
        c('Who looks after waste collection in a city?', ['The municipal body', 'The Supreme Court', 'The Navy'], 'Which one is closest to your street?', 'City services are run by the municipal corporation or council.', '🗑️'),
        n('What is the voting age in India?', 18, 'years', 'You need to be an adult. When does that happen by law?', 'Citizens can vote from the age of 18.', '🗳️'),
        c('Who can take part in the Gram Sabha?', ['All registered voters of the village', 'Only the richest people', 'Only the head of the village'], 'Is it a meeting for a few or for everyone?', 'The Gram Sabha includes every registered voter of the village.', '👥'),
        c('Why is it useful to have a local government?', ['People nearby know local problems best', 'It costs nothing', 'It makes all the laws of India'], 'Who would notice a broken tap first?', 'Local people see problems early, and can reach their members easily.', '🏘️'),
      ],
      teach: { ask: 'The village tap has been dry for a week. Explain to Dev who should be told, and how people can get it fixed.', ideas: [
        { has: /panchayat|local|municip|ward|sarpanch|council/, ask: 'Which level of government should hear about this?' },
        { has: /gram sabha|meeting|complain|write|letter|ask|raise|petition|tell|report/, ask: 'How can people bring it up?' },
        { has: /because|local|near|close|job|responsib|look after/, ask: 'Why is it their job and not someone else\'s?' },
      ] },
    },
    {
      id: 'b-o-price', title: 'Why prices change', emoji: '🍅', goal: 'Explain why a price goes up or down.',
      cards: [
        { title: 'Supply', text: 'Supply is how much sellers have to sell. Heavy rain ruins tomato crops, so the supply falls.', pic: '🌧️ 🍅⬇️' },
        { title: 'Demand', text: 'Demand is how much people want to buy. Before a festival, many people want sweets, so demand rises.', pic: '🪔 🍬⬆️' },
        { title: 'Price reacts', text: 'Less supply or more demand usually pushes the price up. More supply or less demand usually pushes it down.', pic: '🍅⬇️ ➡️ ₹⬆️' },
      ],
      spot: {
        ask: 'There is a great mango harvest this year. Dev predicts the price.',
        steps: ['There are many more mangoes to sell.', 'So the supply goes up.', 'So the price will probably go up too.'],
        wrong: 2, look: 'Imagine you are a seller with too many mangoes. Which step would surprise you?',
        fix: ['The price will probably go down', 'The price can never change', 'People will stop growing mangoes today'], fixHint: 'Every seller has lots of fruit that will spoil. What would they do to sell it?', fixed: 'Sellers compete to sell all those mangoes, so the price usually falls.',
      },
      quiz: [
        c('A storm stops fishing boats for a week. What probably happens to fish prices?', ['They rise', 'They fall', 'Nothing'], 'Is there more fish in the market, or less?', 'Supply falls while people still want fish.', '⛈️🐟'),
        c('Summer starts. What happens to demand for cold drinks?', ['It rises', 'It falls', 'It disappears'], 'What do people want when it is hot?', 'More people want to buy cold drinks.', '🥤☀️'),
        n('Tomatoes cost ₹40 a kg. The price doubles. What do 2 kg cost now?', 40 * 2 * 2, '₹', 'Find the new price for one kilo first. Then how many kilos?', 'The new price is ₹80 a kg, and 2 × 80 = ₹160.', '🍅'),
        c('Onions become very expensive. What might families do?', ['Buy fewer, or use something else', 'Buy many more', 'Stop eating completely'], 'What would you do if your money did not go as far?', 'When prices rise, people often buy less or switch.', '🧅'),
        c('Who can be hurt when crop prices fall very low?', ['Farmers', 'Nobody', 'Only shoppers'], 'Whose income comes from selling the crop?', 'A low price helps buyers, but farmers may not cover their costs.', '👨‍🌾'),
      ],
      teach: { ask: 'Flower prices jump before Diwali and fall afterwards. Explain why to Dev.', ideas: [
        { has: /demand|want|buy|everyone|more people|need/, ask: 'What changes about the people who buy flowers?' },
        { has: /supply|same|enough|sell|farmer|stock|grow/, ask: 'What about the number of flowers for sale?' },
        { has: /after|later|fall|less|down|drop/, ask: 'And why does it change when the festival is over?' },
      ] },
    },
  ],
};
