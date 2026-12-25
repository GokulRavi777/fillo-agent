// Ages 14 to 18.
import type { Subject } from '../core/lesson';
import { c, n, type Draft } from './make';

export const leaders: Record<Subject, Draft[]> = {
  maths: [
    {
      id: 'l-m-linear', title: 'Linear equations', emoji: '⚖️', goal: 'Turn a real situation into an equation and solve it.',
      cards: [
        { title: 'An equation is a balance', text: 'Both sides are equal. Whatever you do to one side, you must do to the other side as well.', pic: '2x + 3 = 11' },
        { title: 'Undo in reverse', text: 'In 2x + 3 = 11, x was multiplied by 2 and then 3 was added. Undo the 3 first: 2x = 8. Then undo the 2: x = 4.', pic: '− 3, then ÷ 2' },
        { title: 'From words to symbols', text: 'An auto charges ₹30 plus ₹15 per km. For d km the fare is 30 + 15d. If you paid ₹105, then 30 + 15d = 105, so d = 5.', pic: '🛺 30 + 15d' },
      ],
      spot: {
        ask: 'Arun solves 3(x − 2) = 15.',
        steps: ['Multiply out the bracket: 3x − 2 = 15.', 'Add 2 to both sides: 3x = 17.', 'Divide both sides by 3: x = 17/3.'],
        wrong: 0, look: 'Check each line by asking how it follows from the line before. Which one breaks the balance first?',
        fix: ['3x − 6 = 15', '3x + 2 = 15', 'x − 6 = 15'], fixHint: 'The 3 multiplies the whole bracket. What happens to each term inside it?', fixed: '3(x − 2) = 3x − 6. Then 3x = 21 and x = 7. Check: 3(7 − 2) = 15.',
      },
      quiz: [
        n('Solve 4x + 5 = 29.', (29 - 5) / 4, '', 'Which operation happened last to x, so that you can undo it first?', '4x = 24, so x = 6.'),
        n('Solve 5x − 7 = 2x + 8.', (8 + 7) / (5 - 2), '', 'Can you collect the x terms on one side first?', '3x = 15, so x = 5.'),
        c('A gym costs ₹500 to join and ₹300 a month. Which equation gives the total cost C after m months?', ['C = 500 + 300m', 'C = 800m', 'C = 300 + 500m'], 'Which cost is paid once, and which is paid again and again?', 'The joining fee is fixed and the monthly fee is multiplied by m.', '🏋️'),
        n('Using that gym, after how many months is the total ₹2,900?', (2900 - 500) / 300, 'months', 'Take away the part that is paid only once. What is left to share out?', '2900 − 500 = 2400, and 2400 ÷ 300 = 8.'),
        n('Three consecutive whole numbers add up to 72. What is the smallest?', (72 - 3) / 3, '', 'If the smallest is x, how would you write the other two?', 'x + (x + 1) + (x + 2) = 3x + 3 = 72, so x = 23.'),
      ],
      teach: { ask: 'Arun says 2(x + 5) = 18 becomes 2x + 5 = 18. Explain his mistake and how to solve it correctly.', ideas: [
        { has: /both|each|whole|everything|bracket|distribut|5 (too|as well|also)|2 ?[x×*] ?5|10/, ask: 'What should the 2 do to the terms in the bracket?' },
        { has: /subtract|minus|take|−|undo|divide|÷|other side|both sides|9/, ask: 'After the bracket is right, how do I get x alone?' },
        { has: /\b4\b|check|substitut|put .*back/, ask: 'What do you get for x, and how could I check it?' },
      ] },
    },
    {
      id: 'l-m-average', title: 'When averages mislead', emoji: '📊', goal: 'Choose between mean and median, and defend the choice.',
      cards: [
        { title: 'Mean', text: 'Add all the values and divide by how many there are. One extreme value can pull the mean a long way.', pic: '(2 + 3 + 4 + 31) ÷ 4 = 10' },
        { title: 'Median', text: 'Put the values in order and take the middle one. With an even number of values, take the mean of the two in the middle.', pic: '2, 3 | 4, 31 ➡️ 3.5' },
        { title: 'Which one is honest?', text: 'For incomes or house prices, the median often describes a typical person better, because a few very large values do not move it much.', pic: '🏠🏠🏠🏰' },
      ],
      spot: {
        ask: 'Five workers earn ₹12, ₹13, ₹14, ₹15 and ₹96 thousand a month. The company says typical pay is high. Arun checks.',
        steps: ['The total is 150, so the mean is 150 ÷ 5 = 30 thousand.', 'The middle value in order is 14 thousand, so that is the median.', 'The mean is higher, so a typical worker earns 30 thousand.'],
        wrong: 2, look: 'The sums may be fine. Which step says something about the workers that the list does not support?',
        fix: ['Most workers earn close to the median', 'Most workers earn more than the mean', 'The median must be a mistake'], fixHint: 'Count how many of the five earn at least the mean. What does that tell you?', fixed: 'Only one worker earns more than 30 thousand. The one large salary pulls the mean up, so the median describes the group better.',
      },
      quiz: [
        n('Find the mean of 6, 8, 10 and 16.', (6 + 8 + 10 + 16) / 4, '', 'What is the total, and how many values share it?', '40 ÷ 4 = 10.'),
        n('Find the median of 9, 3, 7, 21, 5.', 7, '', 'Did you put them in order first?', 'In order: 3, 5, 7, 9, 21. The middle value is 7.'),
        c('A cricketer scores 5, 8, 10, 12 and 115. Which number best describes a usual innings?', ['The median, 10', 'The mean, 30', 'The highest, 115'], 'How many innings were near each of these numbers?', 'Four of the five scores are far below 30. One huge score pulls the mean up.', '🏏'),
        n('The mean of 5 tests is 72. After a sixth test, the mean is 74. What was the sixth mark?', 74 * 6 - 72 * 5, '', 'What was the total after five tests, and what is it after six?', '74 × 6 = 444 and 72 × 5 = 360. The difference is 84.', '📝'),
        c('A factory needs the total weight of 1,000 parcels. Which average is more useful?', ['The mean', 'The median', 'Neither can help'], 'Which average is built from a total?', 'Mean × number of parcels gives the total. The median cannot do that.', '📦'),
      ],
      teach: { ask: 'A news report says "the average family in this town earns ₹2 lakh a month". Explain to Arun why you would ask which average they used.', ideas: [
        { has: /mean/, ask: 'Which kind of average might they have used?' },
        { has: /rich|high|extreme|outlier|few|large|big|pull/, ask: 'What could push that number up?' },
        { has: /median|middle|typical|most famil|usual/, ask: 'What would describe a typical family better?' },
      ] },
    },
    {
      id: 'l-m-change', title: 'Percentage change', emoji: '📈', goal: 'Work with percentage increase, decrease and reversing.',
      cards: [
        { title: 'Compare with the start', text: 'Percentage change = change ÷ original × 100. From 80 to 100 is a rise of 20 on 80, which is 25%.', pic: '20 ÷ 80 = 25%' },
        { title: 'Use a multiplier', text: 'A 12% rise means multiply by 1.12. A 12% fall means multiply by 0.88. Several changes in a row multiply together.', pic: '× 1.12   × 0.88' },
        { title: 'Going backwards', text: 'If the price after a 25% rise is ₹500, the original is 500 ÷ 1.25 = ₹400. Taking 25% off ₹500 gives ₹375, which is not right.', pic: '500 ÷ 1.25' },
      ],
      spot: {
        ask: 'A phone costs ₹20,000. The price rises by 10%, then falls by 10%. Arun works out the final price.',
        steps: ['After the rise it costs 20,000 × 1.10 = ₹22,000.', 'The fall is 10% of ₹22,000, which is ₹2,200.', '+10% and −10% cancel out, so it costs ₹20,000 again.'],
        wrong: 2, look: 'Compare the numbers in all the steps. Which step does not agree with the others?',
        fix: ['It costs ₹19,800', 'It costs ₹20,200', 'It costs ₹24,200'], fixHint: 'Use the size of the fall that was found already. What is left of the raised price?', fixed: '22,000 − 2,200 = ₹19,800. The fall is taken from a bigger amount, so the two do not cancel.',
      },
      quiz: [
        n('A population grows from 400 to 500. What is the percentage increase?', (500 - 400) / 400 * 100, '%', 'What was the change, and which amount do you compare it with?', '100 ÷ 400 = 0.25, which is 25%.'),
        n('A ₹1,500 jacket is reduced by 40%. What is the new price?', 1500 - 600, '₹', 'If 40% goes, what percentage stays?', '60% of 1,500 = 900.', '🧥'),
        n('After a 20% rise, a bus pass costs ₹360. What did it cost before?', 360 / 1.2, '₹', 'The new price is what percentage of the old one?', '360 ÷ 1.20 = 300. Check: 300 + 60 = 360.', '🚌'),
        c('A share falls by 50%. What rise brings it back to where it was?', ['100%', '50%', '75%'], 'Pick a price and halve it. How far must it climb, compared with where it is now?', '₹200 falls to ₹100. It must rise by ₹100, which is 100% of ₹100.', '📉📈'),
        n('₹10,000 earns 10% interest a year, added each year. How much is there after 2 years?', 12100, '₹', 'In the second year, is the interest worked out on the same amount?', '10,000 × 1.1 × 1.1 = 12,100.', '🏦'),
      ],
      teach: { ask: 'A shop raises prices by 20%, then offers "20% off everything". Explain to Arun whether customers pay the old price.', ideas: [
        { has: /no\b|not|less|lower|cheaper|differ|below/, ask: 'So is the final price the same as the old one?' },
        { has: /bigger|higher|new price|raised|increased|larger|120|different (amount|base|number)|original/, ask: 'What amount is the second 20% taken from?' },
        { has: /\d/, ask: 'Can you show me with an example price?' },
      ] },
    },
  ],
  science: [
    {
      id: 'l-s-force', title: 'Force and motion', emoji: '🚀', goal: 'Use Newton\'s laws to explain and calculate motion.',
      cards: [
        { title: 'No net force, no change', text: 'An object stays still, or keeps moving at a steady speed in a straight line, unless a net force acts on it.', pic: '🏒 ➡️ ➡️' },
        { title: 'F = ma', text: 'A net force causes acceleration. Force (N) = mass (kg) × acceleration (m/s²). The same force gives a heavier object a smaller acceleration.', pic: 'F = m × a' },
        { title: 'Use the net force', text: 'If you push with 50 N and friction is 20 N the other way, the net force is 30 N. That is the force to use in F = ma.', pic: '50 ➡️ ⬅️ 20' },
      ],
      spot: {
        ask: 'A 10 kg box is pushed with 60 N. Friction is 20 N. Zoya finds the acceleration.',
        steps: ['The push and friction act in opposite directions.', 'F = ma, so a = F ÷ m.', 'a = 60 ÷ 10 = 6 m/s².'],
        wrong: 2, look: 'Think about every force on the box. Which step leaves something out?',
        fix: ['a = 40 ÷ 10 = 4 m/s²', 'a = 80 ÷ 10 = 8 m/s²', 'a = 10 ÷ 60 m/s²'], fixHint: 'What is the net force when friction acts against the push?', fixed: 'The net force is 60 − 20 = 40 N, so a = 40 ÷ 10 = 4 m/s².',
      },
      quiz: [
        n('What net force gives a 5 kg trolley an acceleration of 3 m/s²?', 5 * 3, 'N', 'Which two quantities do you multiply?', 'F = ma = 5 × 3 = 15 N.', '🛒'),
        n('A net force of 24 N acts on 8 kg. What is the acceleration?', 24 / 8, 'm/s²', 'How can you rearrange F = ma?', 'a = F ÷ m = 24 ÷ 8 = 3 m/s².'),
        c('A car moves at a steady 60 km/h on a straight road. What is the net force on it?', ['Zero', 'Forwards', 'Backwards'], 'Is its velocity changing?', 'No acceleration means the forces are balanced. The engine\'s push equals drag and friction.', '🚗'),
        c('Why do passengers lean forward when a bus brakes?', ['Their bodies tend to keep moving', 'A forward force pushes them', 'The brakes pull them'], 'What were their bodies doing before the bus slowed down?', 'This is inertia. The bus slows, but the bodies tend to keep their motion.', '🚌'),
        c('A book rests on a table. What is the Newton\'s third law partner of the table\'s push on the book?', ['The book\'s push on the table', 'The book\'s weight', 'Friction on the table'], 'Third law pairs act on two different objects. Which two are involved here?', 'If A pushes B, then B pushes A. The weight is Earth\'s pull, so it belongs to another pair.', '📕'),
      ],
      teach: { ask: 'Zoya says: "A moving object always needs a force to keep it moving." Explain why this is wrong.', ideas: [
        { has: /friction|drag|air resistance/, ask: 'Then why does a rolling ball on the ground stop?' },
        { has: /steady|constant|same speed|keep(s)? moving|first law|inertia|no (net )?force|zero/, ask: 'What would happen if no force acted on it at all?' },
        { has: /accelerat|change|speed up|slow|direction|net/, ask: 'So what does a net force really do?' },
      ] },
    },
    {
      id: 'l-s-balance', title: 'Balancing equations', emoji: '⚗️', goal: 'Balance a chemical equation and explain why it must balance.',
      cards: [
        { title: 'Atoms are not lost', text: 'In a chemical reaction atoms are rearranged. None are created or destroyed, so the mass stays the same.', pic: '⚛️ in = ⚛️ out' },
        { title: 'Count each element', text: 'In H₂ + O₂ → H₂O, there are 2 oxygen atoms on the left but only 1 on the right. It is not balanced yet.', pic: 'O: 2 ≠ 1' },
        { title: 'Change the big numbers only', text: 'Put numbers in front: 2H₂ + O₂ → 2H₂O. Never change the small numbers, because that would make a different substance.', pic: '2H₂ + O₂ → 2H₂O' },
      ],
      spot: {
        ask: 'Zoya balances N₂ + H₂ → NH₃.',
        steps: ['Left has 2 nitrogen atoms and right has 1.', 'I write 2NH₃ to balance the nitrogen.', 'Right now has 6 hydrogen atoms, so I change H₂ to H₆.'],
        wrong: 2, look: 'Remember which numbers may be changed. Which step makes a different substance?',
        fix: ['Write 3H₂', 'Write 6H₂', 'Write H₂ + H₄'], fixHint: 'Each molecule of hydrogen brings two atoms. How many molecules bring six?', fixed: 'N₂ + 3H₂ → 2NH₃. There are 2 nitrogen and 6 hydrogen atoms on each side.',
      },
      quiz: [
        n('How many oxygen atoms are in 3CO₂?', 3 * 2, 'atoms', 'How many are in one molecule, and how many molecules are there?', '3 molecules × 2 atoms = 6.'),
        c('Which equation is balanced?', ['2Mg + O₂ → 2MgO', 'Mg + O₂ → MgO', 'Mg + O₂ → 2MgO'], 'Count magnesium and then oxygen on both sides. Which one matches?', 'There are 2 Mg and 2 O on each side.', '🔥'),
        n('CH₄ + ?O₂ → CO₂ + 2H₂O. What is the missing number?', (2 + 2) / 2, '', 'Count all the oxygen atoms on the right. How many oxygen molecules bring that many?', 'The right side has 2 + 2 = 4 oxygen atoms, which is 2 molecules of O₂.'),
        n('12 g of carbon reacts completely with 32 g of oxygen to make carbon dioxide only. What mass is made?', 12 + 32, 'g', 'Does any matter disappear in a reaction?', 'Mass is conserved: 12 + 32 = 44 g.', '⚖️'),
        c('Wood burns and leaves a little ash. Where did the rest of the mass go?', ['Into gases such as carbon dioxide', 'It was destroyed', 'It turned into heat'], 'What leaves a fire that you cannot easily weigh?', 'The gases carry the atoms away. If you trapped them, the mass would match.', '🪵🔥'),
      ],
      teach: { ask: 'Zoya wants to balance H₂ + O₂ → H₂O by writing H₂O₂. Explain why she cannot, and what to do.', ideas: [
        { has: /different|another|peroxide|not water|new substance|changes? (the )?(substance|molecule|compound|formula)/, ask: 'What happens to the substance if I change a small number?' },
        { has: /front|coefficient|big number|2 ?h2o|2 ?h₂o|2 ?h2|2 ?h₂|before/, ask: 'Which numbers am I allowed to change?' },
        { has: /atoms?|both sides|same|equal|conserv|mass/, ask: 'What must match on the two sides, and why?' },
      ] },
    },
    {
      id: 'l-s-genes', title: 'Inheritance', emoji: '🧬', goal: 'Predict traits using dominant and recessive alleles.',
      cards: [
        { title: 'Two copies', text: 'You get one copy of most genes from each parent. Different versions of a gene are called alleles.', pic: '👩 A + 👨 a = Aa' },
        { title: 'Dominant and recessive', text: 'In Mendel\'s peas, tall (T) is dominant and short (t) is recessive. TT and Tt are tall. Only tt is short.', pic: 'TT 🌿 Tt 🌿 tt 🌱' },
        { title: 'Punnett square', text: 'Cross Tt with Tt. The four equally likely results are TT, Tt, Tt and tt. So 3 in 4 are expected to be tall.', pic: 'TT | Tt\nTt | tt' },
      ],
      spot: {
        ask: 'Two tall pea plants, both Tt, are crossed. Zoya predicts the results.',
        steps: ['Each parent can pass on T or t.', 'The combinations are TT, Tt, Tt and tt.', 'Both parents are tall, so every new plant will be tall.'],
        wrong: 2, look: 'Compare each step with the list of combinations. Which one does not agree with it?',
        fix: ['About 1 in 4 is expected to be short', 'All of them will be short', 'Exactly half will be short'], fixHint: 'Which of the four combinations gives a short plant?', fixed: 'tt plants are short, and tt is one of the four combinations. Two tall parents can have a short offspring.',
      },
      quiz: [
        c('Which plant is short?', ['tt', 'Tt', 'TT'], 'When does a recessive trait show?', 'A recessive trait shows only when both alleles are recessive.', '🌱'),
        n('Tt is crossed with tt. What percentage are expected to be tall?', 50, '%', 'Draw the square. How many of the four boxes contain a T?', 'Two of the four boxes are Tt, so half are expected to be tall.'),
        c('Two brown-eyed parents have a blue-eyed child. In a simple one-gene model, what does this suggest?', ['Both parents carry a recessive allele', 'The child is not theirs', 'Eye colour is random'], 'Where did the child\'s two recessive alleles come from?', 'Each parent passed on a hidden recessive allele. Real eye colour involves several genes, so this model is a simplification.', '👁️'),
        c('A Tt × Tt cross gives only 4 plants, and all are tall. Is the 3 in 4 prediction wrong?', ['No, small samples vary by chance', 'Yes, it must be wrong', 'Yes, there should be exactly 1 short'], 'If you toss a coin four times, do you always get two heads?', 'The square gives probabilities. With hundreds of plants, the share gets close to 3 in 4.', '🎲'),
        c('Which one is mostly learned, not inherited?', ['Speaking Tamil', 'Blood group', 'Natural hair colour'], 'Which one would change if a baby grew up somewhere else?', 'The ability to learn language is inherited, but the language itself is learned.', '🗣️'),
      ],
      teach: { ask: 'Explain to Zoya how two tall pea plants can have a short offspring.', ideas: [
        { has: /recessive|hidden|carry|carrier|tt\b|allele|heterozyg/, ask: 'What could each tall parent be hiding?' },
        { has: /each|both|one from|parent|pass|inherit/, ask: 'How does the offspring get its two copies?' },
        { has: /1 in 4|quarter|25|chance|probab|one in four|1\/4/, ask: 'How often would you expect it to happen?' },
      ] },
    },
  ],
  humanities: [
    {
      id: 'l-h-argument', title: 'Building an argument', emoji: '🗣️', goal: 'Write an argument with a claim, evidence and reasoning.',
      cards: [
        { title: 'Claim', text: 'A claim is a clear position someone could disagree with. "Our school should start later" is a claim. "Schools exist" is not.', pic: '🎯' },
        { title: 'Evidence and reasoning', text: 'Evidence is what you can point to. Reasoning explains how it supports the claim. Without reasoning, evidence is just a list.', pic: '📊 ➡️ 💭 ➡️ 🎯' },
        { title: 'The other side', text: 'A strong argument states the best objection fairly and then answers it. Ignoring it makes the argument weaker.', pic: '⚖️' },
      ],
      spot: {
        ask: 'Meera argues that the town should build a library.',
        steps: ['Claim: our town should build a public library.', 'Evidence: in our survey, 7 in 10 students had no quiet place to study.', 'Reasoning: libraries are good because they are good for people.', 'Objection: it costs money, but a shared building serves many families.'],
        wrong: 2, look: 'Ask what each step adds. Which one only repeats itself?',
        fix: ['A library gives those students the quiet place they lack', 'Everyone knows that libraries are great', 'Libraries are good, and that is a fact'], fixHint: 'How could you connect the survey result to the thing Meera wants?', fixed: 'Reasoning must link the evidence to the claim. "Good because good" is circular.',
      },
      quiz: [
        c('Which one is a claim you could argue for?', ['Homework should be limited to one hour', 'Homework is given on Mondays', 'Homework is a word'], 'Which one could a reasonable person disagree with?', 'It takes a position. The others are only statements of fact.'),
        c('"Everybody I know agrees, so it is true." What is the problem?', ['A few people agreeing does not prove it', 'It is too long', 'It has no title'], 'Could everyone you know be mistaken, or be alike?', 'Popularity among friends is weak evidence.', '👥'),
        c('"We cannot trust her view on traffic. She failed maths." What is wrong here?', ['It attacks the person, not the argument', 'It uses too much evidence', 'It is a strong objection'], 'Does it say anything about traffic?', 'This is an ad hominem. It avoids the argument itself.'),
        c('What is the best way to treat a strong objection?', ['State it fairly and answer it', 'Leave it out', 'Make fun of it'], 'What would a careful reader think if you hid it?', 'Answering the best objection makes your case more convincing.'),
        c('Which evidence best supports "The new crossing made the road safer"?', ['Accidents there fell from 14 to 5 in similar periods', 'The crossing is painted white', 'The mayor likes it'], 'Which one measures safety before and after?', 'It compares the same thing over similar times. Other causes should still be checked.', '🚸'),
      ],
      teach: { ask: 'Meera wrote: "Phones should be banned in class because phones are bad." Help her to make this a strong argument.', ideas: [
        { has: /evidence|study|survey|data|example|fact|research|statistic/, ask: 'What could I point to that supports it?' },
        { has: /because|reason|explain|link|so that|why|distract|attention/, ask: 'How do I show that my support leads to my claim?' },
        { has: /other side|objection|counter|disagree|however|some people|but|emergency|against/, ask: 'What might someone who disagrees say, and how would I reply?' },
      ] },
    },
    {
      id: 'l-h-bias', title: 'Judging a source', emoji: '🧐', goal: 'Decide how far to trust a source, and say why.',
      cards: [
        { title: 'Who, why, when, how', text: 'Who made it? Why? When? How do they know? These four questions work for a website, a speech or an AI answer.', pic: '❓❓❓❓' },
        { title: 'Loaded words', text: '"Protesters gathered" and "a mob swarmed" can describe the same event. Word choice shows a point of view.', pic: '📰 vs 📰' },
        { title: 'Read sideways', text: 'Do not stay on one page. Open other sources and see what they say about the claim and about who made it.', pic: '↔️ 🔎' },
      ],
      spot: {
        ask: 'Meera checks this online claim: "Our memory drink doubles your marks! 100% proven."',
        steps: ['The company that sells it wrote the page, so it gains from the claim.', 'It says "proven" but does not link to any study.', 'The page looks professional, so the claim is reliable.'],
        wrong: 2, look: 'Which step uses something that anyone could buy or copy?',
        fix: ['Design tells us little, so look for independent evidence', 'The page needs more pictures', 'It must be true if many people shared it'], fixHint: 'If looks do not prove anything, what kind of support would?', fixed: 'A neat design is cheap. Independent studies would be real evidence.',
      },
      quiz: [
        c('Which phrase is the most loaded?', ['The reckless scheme', 'The new plan', 'The proposal'], 'Which one tells you how to feel?', '"Reckless" and "scheme" both judge the plan.', '📰'),
        c('An AI chatbot gives you a quotation with no source. What should you do?', ['Search for the original source', 'Use it, because AI is accurate', 'Change a few words and use it'], 'Can an AI produce something that sounds right but is not?', 'AI systems can invent convincing quotations. Always trace them.', '🤖'),
        c('A biased source is...', ['still useful, if you allow for the bias', 'always useless', 'always lying'], 'Could a one-sided speech still tell you something about the speaker?', 'Bias tells you about a viewpoint. You just need to weigh it.'),
        c('A study of sugar is paid for by a sweets company. What is fair to say?', ['Look at it more carefully and compare others', 'It must be false', 'It must be true'], 'Does the funding prove the result, disprove it, or raise a question?', 'Funding is a reason to check the methods and look for independent studies.', '🍬'),
        c('Two reports share the same mistake in the same words. What does that suggest?', ['One may have copied the other', 'The mistake must be true', 'They are independent'], 'How likely is it that two people make the same slip separately?', 'Copied reports count as one source, not two.', '📑📑'),
      ],
      teach: { ask: 'A friend sends you a shocking message: "Schools will close for 2 months! Forward to all!" Explain to Meera how to decide whether to believe it.', ideas: [
        { has: /who|source|came from|author|official|website/, ask: 'What should I find out about where it came from?' },
        { has: /check|compare|other|news|search|confirm|verify|another/, ask: 'How could I confirm it somewhere else?' },
        { has: /why|forward|shock|emotion|fear|panic|share|purpose|scare|wait/, ask: 'Why might someone write it in such a shocking way?' },
      ] },
    },
    {
      id: 'l-h-1857', title: 'Causes in history: 1857', emoji: '📜', goal: 'Separate long-term causes from triggers.',
      cards: [
        { title: 'Events have many causes', text: 'The Revolt of 1857 began among sepoys at Meerut in May 1857 and spread across much of northern and central India.', pic: '🗺️ 1857' },
        { title: 'Long-term causes', text: 'Heavy land revenue, the takeover of kingdoms such as Awadh, unequal treatment of sepoys and fears about religion built up over years.', pic: '🪵🪵🪵' },
        { title: 'The trigger', text: 'Rumours that new rifle cartridges were greased with cow and pig fat offended Hindu and Muslim soldiers. It was a spark on dry wood.', pic: '✨ ➡️ 🔥' },
      ],
      spot: {
        ask: 'Meera explains why the Revolt of 1857 happened.',
        steps: ['Many rulers and landholders had lost power and land.', 'Sepoys were angry about pay, promotion and treatment.', 'The cartridges were the only cause. Without them nobody was unhappy.'],
        wrong: 2, look: 'Compare the steps with each other. Which one ignores the rest?',
        fix: ['The cartridges set off anger that had built up for years', 'The cartridges had nothing to do with it', 'The revolt had no causes'], fixHint: 'Think of a spark and dry wood. What part did each one play?', fixed: 'The cartridges were a trigger. The long-term causes explain why the revolt spread so far.',
      },
      quiz: [
        c('Which one is a long-term cause?', ['Years of heavy land revenue', 'A rumour in early 1857', 'The march from Meerut to Delhi'], 'Which one built up slowly?', 'Land revenue caused hardship over many years.', '🌾'),
        c('Why did the rebels turn to Bahadur Shah Zafar?', ['His name could unite many groups', 'He had the largest army', 'He was the British governor'], 'He had little real power. So what did he stand for?', 'As the Mughal emperor, he was a symbol that many people recognised.', '👑'),
        c('What changed in 1858?', ['The Crown took over from the Company', 'India became independent', 'The Mughal Empire grew'], 'Who was ruling before, and who lost that role?', 'The Government of India Act 1858 ended East India Company rule.', '📜'),
        c('Some call it a "mutiny" and others the "First War of Independence". Why does the name matter?', ['Each name carries a point of view', 'Names never matter', 'Only one name is legal'], 'What does each name say about who was right?', '"Mutiny" suggests disobedient soldiers. "War of Independence" suggests a national struggle.', '🏷️'),
        c('Which question best tests whether something was a real cause?', ['Would it have happened the same way without it?', 'Did it happen first?', 'Is it easy to remember?'], 'Does coming before something always mean causing it?', 'Asking "what if not?" helps, although historians still debate the answers.'),
      ],
      teach: { ask: 'Meera says: "The cartridges caused the revolt. That is all." Help her to give a better explanation.', ideas: [
        { has: /trigger|spark|immediate|set off|last straw|start/, ask: 'Then what part did the cartridges play?' },
        { has: /land|revenue|tax|awadh|annex|pay|promotion|kingdom|treat|economic|religio|doctrine/, ask: 'What else had been making people angry?' },
        { has: /long|years|built up|many causes|together|already|before|several/, ask: 'How do the different causes fit together?' },
      ] },
    },
  ],
  social: [
    {
      id: 'l-o-market', title: 'Supply and demand', emoji: '🏪', goal: 'Predict how a market reacts to a change or a policy.',
      cards: [
        { title: 'Two curves', text: 'When the price rises, buyers usually want less and sellers offer more. Where the two match is the equilibrium price.', pic: '📉 ✖️ 📈' },
        { title: 'Move or shift', text: 'A change in the price itself moves us along a curve. A change in something else, such as income or weather, shifts the whole curve.', pic: '↘️ or ➡️' },
        { title: 'Limits on prices', text: 'A maximum price set below equilibrium makes goods cheaper for some, but can cause a shortage because sellers offer less.', pic: '🚫₹⬆️' },
      ],
      spot: {
        ask: 'A frost destroys part of the coffee crop. Dev predicts the effect.',
        steps: ['Less coffee can be offered at every price, so supply shifts left.', 'With less supply and the same demand, the price rises.', 'Because the price rises, the whole demand curve shifts left.'],
        wrong: 2, look: 'Remember the difference between moving and shifting. Which step mixes them up?',
        fix: ['Buyers move along the same demand curve and buy less', 'The demand curve shifts right', 'Buyers do not react to the price'], fixHint: 'Did buyers\' tastes or incomes change, or only the price?', fixed: 'A price change alone moves buyers along the demand curve. The curve itself stays where it is.',
      },
      quiz: [
        c('Bus fares rise sharply. What happens to demand for cycles?', ['It shifts right', 'It shifts left', 'It stays the same'], 'If one way of travelling costs more, what do people turn to?', 'Cycles are a substitute for the bus, so more people want them at every price.', '🚲'),
        c('A maximum rent is set below the equilibrium. What is likely?', ['A shortage of homes to rent', 'Too many homes to rent', 'No effect'], 'At a lower rent, who wants more and who offers less?', 'More people want homes while fewer are offered.', '🏠'),
        n('At ₹50, buyers want 80 kg and sellers offer 110 kg. How large is the surplus?', 110 - 80, 'kg', 'How much of what is offered finds no buyer?', '110 − 80 = 30 kg is unsold, which pushes the price down.', '🥔'),
        c('Which one shifts the supply of rice to the right?', ['A better seed that raises yields', 'A higher price of rice', 'A drought'], 'Which one lets farmers offer more at every price?', 'Better technology shifts supply. A higher price only moves along the curve.', '🌾'),
        c('Salt becomes 10% dearer and people buy almost the same amount. Demand for salt is...', ['price inelastic', 'price elastic', 'zero'], 'Did buyers react a lot or only a little?', 'A small reaction to a price change means that demand is inelastic.', '🧂'),
      ],
      teach: { ask: 'The state fixes a very low maximum price for onions to help poor families. Explain to Dev what might go wrong, and who still gains.', ideas: [
        { has: /shortage|run out|not enough|queue|empty|scarc/, ask: 'What could happen to the amount of onions in the shops?' },
        { has: /farmer|seller|supply|grow less|offer less|producer/, ask: 'How would sellers and farmers react?' },
        { has: /some|gain|benefit|cheaper|afford|famil|poor|help/, ask: 'Who would still be better off?' },
      ] },
    },
    {
      id: 'l-o-rights', title: 'Rights and limits', emoji: '⚖️', goal: 'Apply Fundamental Rights to a real case.',
      cards: [
        { title: 'Fundamental Rights', text: 'Part III of India\'s Constitution protects rights such as equality, freedom of speech and freedom of religion.', pic: '📘🇮🇳' },
        { title: 'Rights have limits', text: 'Freedom of speech can be limited by law on stated grounds, such as public order or defamation. The limits must be reasonable.', pic: '🗣️ + ⚖️' },
        { title: 'Going to court', text: 'If the State violates a Fundamental Right, people can go to a High Court or directly to the Supreme Court under Article 32.', pic: '🏛️' },
      ],
      spot: {
        ask: 'A town council bans every public meeting for ever, to "avoid noise". Dev thinks it through.',
        steps: ['People have a right to assemble peacefully without arms.', 'The State can place reasonable restrictions on that right.', 'So any restriction is fine, even a total ban for ever.'],
        wrong: 2, look: 'One word in the limits matters a lot. Which step forgets it?',
        fix: ['The limit must be reasonable, and this ban goes too far', 'The council can never make any rule', 'Rights apply only in the capital'], fixHint: 'Think of a much smaller rule that would solve the noise. What does that say about the ban?', fixed: 'Restrictions must be reasonable. A rule on timing or loudness may be. A total, permanent ban is very hard to justify.',
      },
      quiz: [
        c('Which Article lets people go directly to the Supreme Court to enforce Fundamental Rights?', ['Article 32', 'Article 370', 'Article 1'], 'Dr Ambedkar called it the heart and soul of the Constitution. Which one is it?', 'Article 32 is the right to constitutional remedies.', '🏛️'),
        c('Education is a Fundamental Right for which age group?', ['6 to 14 years', '3 to 10 years', '18 to 25 years'], 'Think of the primary and middle school years. Who are they for?', 'Article 21A covers children from 6 to 14.', '🎒'),
        c('Someone spreads a harmful lie about a neighbour and claims "free speech". What is right?', ['Speech can be limited by defamation law', 'Free speech has no limits', 'Neighbours have no rights'], 'Do other people\'s rights matter too?', 'Defamation is one of the grounds on which speech can be reasonably restricted.', '🗣️'),
        c('A public well is closed to people of one caste. Which right is broken?', ['Equality and the ban on untouchability', 'The right to property', 'The right to vote'], 'Are people being treated the same?', 'Articles 15 and 17 forbid this.', '🚰'),
        c('What are Directive Principles?', ['Goals that guide the State, not enforceable in court', 'Rules for traffic police', 'Rights that only judges have'], 'Part IV tells governments what to aim for. Can you sue over them directly?', 'They guide law-making, but courts cannot enforce them directly.', '🧭'),
      ],
      teach: { ask: 'A school stops students from starting any newspaper. Explain to Dev how to think about whether this is fair.', ideas: [
        { has: /speech|express|right|freedom/, ask: 'Which right is involved here?' },
        { has: /reason|limit|restrict|proportion|too far|harm|safe/, ask: 'When can a right be limited?' },
        { has: /instead|rule|review|smaller|other way|could|alternative|allow/, ask: 'Is there a smaller step the school could take?' },
      ] },
    },
    {
      id: 'l-o-develop', title: 'Measuring development', emoji: '🌍', goal: 'Judge what a development measure shows and what it hides.',
      cards: [
        { title: 'Income per person', text: 'Total income divided by population gives per capita income. It is useful for comparing places, but it says nothing about how income is shared.', pic: '💰 ÷ 👥' },
        { title: 'More than money', text: 'The Human Development Index combines income, health (life expectancy) and education.', pic: '💰 ❤️ 📚' },
        { title: 'Will it last?', text: 'Growth that uses up groundwater or forests may not last. Sustainable development meets today\'s needs without harming the future.', pic: '🌳 ⏳' },
      ],
      spot: {
        ask: 'State A: income ₹2,00,000 a person, 70% of adults can read. State B: income ₹1,60,000 a person, 94% can read. Dev compares them.',
        steps: ['State A has the higher income per person.', 'State B has the higher literacy rate.', 'So State A is more developed in every way.'],
        wrong: 2, look: 'Use both kinds of data. Which step ignores one of them?',
        fix: ['It depends on which measures we use', 'State B has no income', 'Literacy does not matter'], fixHint: 'One state leads on money and the other on reading. Can one word describe both?', fixed: 'Each state leads on a different measure. That is why indices such as the HDI combine several.',
      },
      quiz: [
        n('A town of 2,000 people has a total income of ₹30 crore. What is the income per person in rupees? (1 crore = 1,00,00,000)', 300000000 / 2000, '₹', 'Write the crores out in full first. Then who do you share it between?', '30,00,00,000 ÷ 2,000 = 1,50,000.', '🏘️'),
        c('Two towns have the same income per person. In one, a few families own nearly everything. What does the average hide?', ['Inequality', 'Population', 'The weather'], 'Would most people in the two towns live equally well?', 'An average does not show how income is shared.', '⚖️'),
        c('Which one is not part of the HDI?', ['Number of cars', 'Life expectancy', 'Years of schooling'], 'The HDI looks at income, health and education. Which one does not fit?', 'Cars are not one of its measures.', '🚗'),
        c('Wheat output rises for 10 years, but the groundwater drops every year. This growth is...', ['not sustainable', 'sustainable', 'impossible'], 'What happens to the wheat when the wells run dry?', 'It depends on a resource that is being used up faster than it refills.', '🌾💧'),
        c('A dam gives power to a city but floods ten villages. What is the fairest way to judge it?', ['Look at who gains and who loses', 'Look only at the city', 'Look only at the cost of cement'], 'Do both groups see it as development?', 'The same project can be development for some people and a loss for others.', '🌊'),
      ],
      teach: { ask: 'Dev says: "The richest country must be the best place to live." Help him to think about it more carefully.', ideas: [
        { has: /shar|equal|average|few|poor|gap|distribut/, ask: 'Does a high average income tell me about everyone?' },
        { has: /health|education|school|life|hospital|literacy|safe|hdi|freedom/, ask: 'What else matters to people, besides money?' },
        { has: /future|environment|pollut|sustain|last|water|measure|compare|depends|several/, ask: 'So how should I compare countries fairly?' },
      ] },
    },
  ],
};
