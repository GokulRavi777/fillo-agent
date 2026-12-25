// Ages 6 to 9. Short sentences that can be read aloud.
import type { Subject } from '../core/lesson';
import { c, n, type Draft } from './make';

export const explorers: Record<Subject, Draft[]> = {
  maths: [
    {
      id: 'e-m-ten', title: 'Make a ten', emoji: '🔟', goal: 'Add numbers by making a ten first.',
      cards: [
        { title: 'Ten is a friendly number', text: 'It is easy to add to 10. 10 and 3 more is 13.', pic: '🔵🔵🔵🔵🔵\n🔵🔵🔵🔵🔵\n➕ 🟠🟠🟠' },
        { title: 'Break a number', text: 'For 9 + 4, take 1 from the 4. Give it to the 9. Now you have 10 and 3.', pic: '9 + 4\n➡️ 10 + 3' },
        { title: 'Now add', text: '10 + 3 is 13. So 9 + 4 is 13 too.', pic: '🎉 13' },
      ],
      spot: {
        ask: 'Arun is adding 8 + 5. One step is wrong.',
        steps: ['8 needs 2 more to make 10.', 'I take 2 from the 5. Now 4 are left.', 'I add 10 and what is left.'],
        wrong: 1, look: 'Try each step with your fingers. Which one does not match?',
        fix: ['3 are left', '5 are left', '2 are left'], fixHint: 'Hold up 5 fingers. Fold down 2. What do you see?', fixed: '5 take away 2 is 3. So 8 + 5 is 10 + 3. That is 13.',
      },
      quiz: [
        n('What is 7 + 5?', 7 + 5, '', 'How many more does 7 need to make a ten?', '7 + 3 is 10. Then 2 more is 12.', '🍎🍎🍎🍎🍎🍎🍎\n🍏🍏🍏🍏🍏'),
        c('Which number makes 10 with 6?', ['4', '3', '5'], 'Start at 6. Count on to 10. How many jumps?', '6 + 4 is 10.', '6 + ❓ = 10'),
        n('What is 9 + 6?', 9 + 6, '', 'Can the 9 borrow a little from the 6?', '9 + 1 is 10. Then 5 more is 15.'),
        c('Which is the same as 8 + 4?', ['10 + 2', '10 + 4', '10 + 3'], 'Give some of the 4 to the 8. What is left?', '8 takes 2 from the 4. Then 2 are left.'),
        n('Ria has 8 shells. She finds 7 more. How many shells now?', 8 + 7, 'shells', 'Can you make a ten first?', '8 + 2 is 10. Then 5 more is 15.', '🐚🐚🐚🐚🐚🐚🐚🐚\n➕ 7'),
      ],
      teach: { ask: 'Arun asks: how do I add 9 + 5 quickly?', options: ['Take 1 from the 5 to make 10, then add the rest.', 'Just guess a big number.', 'Take 5 away from 9.'], hint: 'Which way uses a friendly ten?' },
    },
    {
      id: 'e-m-groups', title: 'Equal groups', emoji: '🧺', goal: 'Use times to count equal groups.',
      cards: [
        { title: 'Same in each group', text: 'Here are 3 bags. Each bag has 2 mangoes. The groups are equal.', pic: '🥭🥭  🥭🥭  🥭🥭' },
        { title: 'Add them up', text: '2 + 2 + 2 is 6. There are 6 mangoes.', pic: '2 + 2 + 2 = 6' },
        { title: 'Say it with times', text: '3 groups of 2 is 3 × 2. That is 6. Times is a quick way to add equal groups.', pic: '3 × 2 = 6' },
      ],
      spot: {
        ask: 'There are 4 autos. Each auto has 3 wheels. Arun counts the wheels.',
        steps: ['There are 4 groups.', 'Each group has 3 wheels.', 'So I add 4 + 3 to get 7 wheels.'],
        wrong: 2, look: 'Draw the autos and all their wheels. Which step does not match your picture?',
        fix: ['4 × 3 is 12 wheels', '4 − 3 is 1 wheel', '4 + 4 is 8 wheels'], fixHint: 'Count 3 wheels for each auto. How do you count equal groups?', fixed: '4 groups of 3 is 3 + 3 + 3 + 3. That is 12 wheels.',
      },
      quiz: [
        n('5 hands. Each hand has 5 fingers. How many fingers?', 5 * 5, 'fingers', 'Can you count in fives, one hand at a time?', '5 × 5 is 25.', '🖐️🖐️🖐️🖐️🖐️'),
        c('Which picture shows equal groups?', ['🍬🍬  🍬🍬  🍬🍬', '🍬  🍬🍬  🍬🍬🍬', '🍬🍬🍬  🍬'], 'Count each group. Are they all the same?', 'Every group has 2 sweets.'),
        n('4 plates. 2 dosas on each plate. How many dosas?', 4 * 2, 'dosas', 'What do you get if you add 2 for every plate?', '4 × 2 is 8.', '🍽️🍽️🍽️🍽️'),
        c('What is the same as 3 + 3 + 3 + 3?', ['4 × 3', '3 × 3', '4 + 3'], 'How many threes can you see?', 'There are four threes. That is 4 × 3.'),
        n('6 bikes. Each has 2 wheels. How many wheels?', 6 * 2, 'wheels', 'Can you count in twos for each bike?', '6 × 2 is 12.', '🚲🚲🚲🚲🚲🚲'),
      ],
      teach: { ask: 'Arun asks: when can I use times?', options: ['When every group has the same number.', 'When every group is different.', 'Only when I take things away.'], hint: 'Think of the bags of mangoes. What was the same?' },
    },
    {
      id: 'e-m-half', title: 'Halves and quarters', emoji: '🍕', goal: 'Share one thing into fair, equal parts.',
      cards: [
        { title: 'One half', text: 'Cut a roti into 2 equal parts. Each part is one half.', pic: '🌓' },
        { title: 'One quarter', text: 'Cut it into 4 equal parts. Each part is one quarter.', pic: '🟦🟦\n🟦🟦' },
        { title: 'Parts must be equal', text: 'If one part is bigger, they are not halves. Fair parts are the same size.', pic: '⚖️' },
      ],
      spot: {
        ask: 'Arun shares 1 pizza with 4 friends.',
        steps: ['I cut the pizza into 4 parts.', 'One part is big and three are small.', 'Every friend gets one quarter.'],
        wrong: 1, look: 'Think of every friend. Which step makes it unfair?',
        fix: ['All the parts must be the same size', 'There must be a big part for me', 'There must be more cheese'], fixHint: 'What makes a share fair for everyone?', fixed: 'Quarters are 4 equal parts. If the sizes are different, they are not quarters.',
      },
      quiz: [
        c('A chapati is cut into 2 equal parts. What is each part?', ['One half', 'One quarter', 'One whole'], 'Look at the parts. How many are there?', '2 equal parts are halves.', '🌓'),
        n('How many quarters make one whole?', 4, 'quarters', 'Draw a square. Cut it down, then across. What can you count?', '4 quarters make 1 whole.', '🟨🟨\n🟨🟨'),
        n('What is half of 10 marbles?', 10 / 2, 'marbles', 'Share them between two friends. What does each one get?', '5 and 5 make 10.', '🔵🔵🔵🔵🔵🔵🔵🔵🔵🔵'),
        c('Which is bigger?', ['Half of a cake', 'One quarter of the same cake'], 'Which cake is cut into fewer parts?', 'Fewer parts means each part is bigger.', '🎂'),
        n('What is one quarter of 8 laddoos?', 8 / 4, 'laddoos', 'Share them between four friends. What does each one get?', '2 + 2 + 2 + 2 is 8.', '🟠🟠🟠🟠🟠🟠🟠🟠'),
      ],
      teach: { ask: 'Arun asks: what is a half?', options: ['One of 2 equal parts.', 'The biggest part.', 'Any small piece.'], hint: 'Think of the fair roti. How many parts did it have?' },
    },
  ],
  science: [
    {
      id: 'e-s-living', title: 'Is it alive?', emoji: '🐞', goal: 'Tell living things from things that are not living.',
      cards: [
        { title: 'Living things grow', text: 'A puppy grows into a dog. A seed grows into a tree. They are alive.', pic: '🐶 ➡️ 🐕' },
        { title: 'They need food and water', text: 'Animals eat. Plants make food with sunlight. All living things need water.', pic: '🐮 🌿 💧' },
        { title: 'They make more', text: 'Cats have kittens. Plants make seeds. A stone never makes a baby stone.', pic: '🐱🐱  🪨' },
      ],
      spot: {
        ask: 'Zoya looks at a toy car.',
        steps: ['The car moves when I push it.', 'The car does not eat or grow.', 'It moves, so the car is alive.'],
        wrong: 2, look: 'Think of what living things do. Which step forgets that?',
        fix: ['The car is not alive', 'The car is a baby car', 'The car is asleep'], fixHint: 'Does it eat, grow or make more?', fixed: 'Moving is not enough. The car does not grow, eat or make more, so it is not alive.',
      },
      quiz: [
        c('Which one is alive?', ['A mango tree', 'A rock', 'A chair'], 'Which one can grow?', 'A tree grows, needs water and makes seeds.', '🌳 🪨 🪑'),
        c('Which one is not alive?', ['A cloud', 'A fish', 'A mushroom'], 'Which one does not eat or have babies?', 'A cloud moves and changes, but it does not eat or make baby clouds.', '☁️ 🐟 🍄'),
        c('What do all living things need?', ['Water', 'Shoes', 'Toys'], 'What would a plant and a dog both need?', 'Every living thing needs water.'),
        c('A plant does not walk. Is it alive?', ['Yes, it grows', 'No, it stays still'], 'What happens to a seed after some weeks?', 'Living things do not have to walk. Plants grow and make seeds.', '🌱'),
        c('A robot talks and walks. Why is it not alive?', ['It does not grow or have babies', 'It is too loud', 'It is made last year'], 'Think of what living things do. What is missing?', 'A robot needs power, but it does not grow or make baby robots.', '🤖'),
      ],
      teach: { ask: 'Zoya asks: how can I tell if something is alive?', options: ['See if it grows, needs food and water, and makes more.', 'See if it is big.', 'See if it makes a noise.'], hint: 'Think of the puppy and the stone. What was different?' },
    },
    {
      id: 'e-s-plants', title: 'What plants need', emoji: '🌻', goal: 'Say what helps a plant to grow well.',
      cards: [
        { title: 'Sunlight', text: 'Green leaves catch sunlight. They use it to make food.', pic: '☀️ ➡️ 🍃' },
        { title: 'Water and air', text: 'Roots drink water from the soil. Leaves take in air.', pic: '💧 🌬️' },
        { title: 'All together', text: 'A plant needs light, water and air. If one is missing, it gets weak.', pic: '☀️ + 💧 + 🌬️ = 🌻' },
      ],
      spot: {
        ask: 'Zoya keeps a green plant in a dark cupboard.',
        steps: ['I water the plant.', 'Air can get into the cupboard.', 'It has everything it needs to grow well.'],
        wrong: 2, look: 'Think of what plants need. Which step is not true?',
        fix: ['It still needs sunlight', 'It still needs a blanket', 'It still needs milk'], fixHint: 'It is dark in there. What can the leaves not catch?', fixed: 'Without light the leaves cannot make enough food. The plant turns pale and weak.',
      },
      quiz: [
        c('Which part drinks water from the soil?', ['Roots', 'Flowers', 'Fruit'], 'Which part is under the ground?', 'Roots take in water from the soil.', '🌱'),
        c('Where do leaves get energy to make food?', ['The sun', 'The moon', 'The wind'], 'What shines on the leaves in the day?', 'Leaves use sunlight to make food.', '🍃'),
        c('A plant has dry soil and droopy leaves. What does it need first?', ['Water', 'More soil on top', 'A bigger pot'], 'Touch the soil. What is missing?', 'Dry soil means the roots have nothing to drink.', '🥀'),
        c('Two plants are the same. One is by a window and one is in a box. Which grows better?', ['The one by the window', 'The one in the box'], 'Which plant can catch light?', 'It gets sunlight, so it can make food.', '🪟 📦'),
        c('Why test two plants and change only one thing?', ['So we know what made the difference', 'So we use more pots', 'So it takes longer'], 'If you change many things, can you tell which one mattered?', 'That is a fair test. Only one thing is different.'),
      ],
      teach: { ask: 'Zoya asks: what should I give my plant?', options: ['Light, water and air.', 'Only water.', 'Sweets and juice.'], hint: 'We found more than one thing. Can you remember them all?' },
    },
    {
      id: 'e-s-day', title: 'Day and night', emoji: '🌗', goal: 'Explain why we have day and night.',
      cards: [
        { title: 'Earth is a ball', text: 'We live on Earth. It is round, like a big ball.', pic: '🌍' },
        { title: 'Earth spins', text: 'Earth turns slowly, like a top. One full turn takes one day, 24 hours.', pic: '🌍 🔄' },
        { title: 'Light on one side', text: 'The Sun lights one side of Earth. That side has day. The other side has night.', pic: '☀️ ➡️ 🌗' },
      ],
      spot: {
        ask: 'Zoya tells why it gets dark.',
        steps: ['The Sun shines on one side of Earth.', 'At night the Sun switches off.', 'In the morning we see the Sun again.'],
        wrong: 1, look: 'Think of the children on the other side of Earth. Which step cannot be true for them?',
        fix: ['Our side of Earth turns away from the Sun', 'The Sun goes to sleep', 'The Moon eats the Sun'], fixHint: 'The Sun keeps shining. So what is moving?', fixed: 'The Sun always shines. Earth spins, so our side turns away and it gets dark.',
      },
      quiz: [
        c('What makes day and night?', ['Earth spinning', 'Clouds moving', 'The Sun switching off'], 'Think of a top. What turns?', 'Earth spins, so we face the Sun and then turn away.', '🌍'),
        n('How many hours are in one full day and night?', 24, 'hours', 'A clock goes round two times. What do you get?', 'One full spin takes about 24 hours.', '🕛'),
        c('It is day in India. What is it on the other side of Earth?', ['Night', 'Day', 'Always evening'], 'Can the Sun light both sides at one time?', 'The far side faces away from the Sun.', '🇮🇳 ☀️'),
        c('You shine a torch on a ball. How much of the ball is lit?', ['One side', 'All of it', 'None of it'], 'Try it! Look at the back of the ball. What do you see?', 'Light hits only the side that faces the torch.', '🔦⚽'),
        c('Why does the Sun seem to move across the sky?', ['Because we are turning', 'Because it flies around us', 'Because the wind pushes it'], 'In a moving bus, trees seem to move. What is really moving?', 'We are on a spinning Earth, so the Sun only seems to move.'),
      ],
      teach: { ask: 'Zoya asks: where does the Sun go at night?', options: ['Nowhere. Our side of Earth turns away from it.', 'It hides in the sea.', 'It switches off.'], hint: 'The torch stayed on. What did the ball do?' },
    },
  ],
  humanities: [
    {
      id: 'e-h-story', title: 'Story order', emoji: '📖', goal: 'Put a story in order: beginning, middle, end.',
      cards: [
        { title: 'Beginning', text: 'A story starts by telling who and where. A thirsty crow sits near a pot.', pic: '🐦 🏺' },
        { title: 'Middle', text: 'Then there is a problem. The water is too low. The crow drops in stones.', pic: '🪨 ➡️ 🏺' },
        { title: 'End', text: 'At the end the problem is solved. The water rises and the crow drinks.', pic: '💧 😊' },
      ],
      spot: {
        ask: 'Meera tells the story of the thirsty crow in order.',
        steps: ['First, a thirsty crow found a pot.', 'Next, the crow drank and flew away.', 'Last, the crow dropped stones in the pot.'],
        wrong: 1, look: 'Act out the story. Which part comes too soon?',
        fix: ['Next, the crow dropped stones in the pot', 'Next, the crow went to school', 'Next, the pot flew away'], fixHint: 'The water was too low. What did the crow need to do before it could drink?', fixed: 'The stones come in the middle. They make the water rise. Then the crow can drink.',
      },
      quiz: [
        c('Which part tells us who is in the story?', ['The beginning', 'The end', 'The last page'], 'When do you first meet the crow?', 'The beginning tells us who and where.'),
        c('What was the crow\'s problem?', ['The water was too low', 'The pot was red', 'It was raining'], 'Why could the crow not drink?', 'Its beak could not reach the water.', '🏺'),
        c('Which word tells you something happens last?', ['Finally', 'First', 'Once'], 'Which word would you say at the end?', 'Finally tells us it is the last part.'),
        c('Put these in order: eat the mango, pick the mango, wash the mango. What comes first?', ['Pick the mango', 'Eat the mango', 'Wash the mango'], 'What must you do before you have a mango?', 'Pick it, wash it, then eat it.', '🥭'),
        c('How did the crow solve the problem?', ['By thinking and trying', 'By crying', 'By breaking the pot'], 'What did it do with the stones?', 'It used an idea, and it kept trying.', '🐦💡'),
      ],
      teach: { ask: 'Meera asks: how do I tell a story well?', options: ['Say the beginning, then the middle, then the end.', 'Start with the end.', 'Say the parts in any order.'], hint: 'What helps your friend follow the story?' },
    },
    {
      id: 'e-h-past', title: 'Long ago and now', emoji: '🪔', goal: 'Compare life long ago with life now.',
      cards: [
        { title: 'Life changes', text: 'Long ago, people used oil lamps at night. Now many homes have electric lights.', pic: '🪔 ➡️ 💡' },
        { title: 'Some things stay', text: 'Families told stories long ago. They still tell stories now.', pic: '👵 👧' },
        { title: 'How do we know?', text: 'Old things, old pictures and grandparents give us clues about the past.', pic: '🏺 🖼️ 👴' },
      ],
      spot: {
        ask: 'Meera looks at a very old village picture. It was made before phones.',
        steps: ['I see a bullock cart, so people used carts.', 'I see a well, so people took water from it.', 'I see no phone, so someone hid the phone.'],
        wrong: 2, look: 'The picture is very old. Which step forgets that?',
        fix: ['Phones were not made yet', 'The phone was too big', 'The phone was asleep'], fixHint: 'Think about when the picture was made. What was new and what was not?', fixed: 'The picture is older than phones. We should not expect to see today\'s things in it.',
      },
      quiz: [
        c('Which one is from long ago?', ['An oil lamp for the whole house', 'A tablet', 'A metro train'], 'Which one works with no electricity?', 'People used oil lamps before electric lights.', '🪔 📱 🚇'),
        c('Who can tell you about life 50 years ago?', ['A grandparent', 'A baby', 'A puppy'], 'Who was already here at that time?', 'Older people remember the past.', '👵'),
        c('What stayed the same?', ['Families eat together', 'Everyone uses a phone', 'Every home has a fridge'], 'Which one could people do without machines?', 'People ate with their families long ago too.', '🍛'),
        c('How did people send news far away long ago?', ['With letters', 'With video calls', 'With text messages'], 'Which way needs no phone?', 'People wrote letters. They took days to arrive.', '✉️'),
        c('You find an old coin. What is it?', ['A clue about the past', 'A new toy', 'A sweet'], 'Who might have used it, and when?', 'Old things help us learn how people lived.', '🪙'),
      ],
      teach: { ask: 'Meera asks: how can I learn about long ago?', options: ['Look at old things and ask older people.', 'Just make it up.', 'Look only at new things.'], hint: 'Think of the clues we used. Where did they come from?' },
    },
    {
      id: 'e-h-fair', title: 'Kind and fair', emoji: '🤝', goal: 'Think about how others feel before you choose.',
      cards: [
        { title: 'Look at faces', text: 'A sad face or a quiet voice can tell you how someone feels.', pic: '😀 😟' },
        { title: 'Swap places', text: 'Ask yourself: how would I feel if it happened to me?', pic: '🔄 🧒' },
        { title: 'Fair is not always the same', text: 'A small child may need a stool to see. A tall child does not. Each gets what they need.', pic: '🧍 🪜🧒' },
      ],
      spot: {
        ask: 'A new girl sits alone at lunch. Meera thinks about it.',
        steps: ['She is new, so she may not know anyone.', 'She is quiet, so she must be rude.', 'I can ask if she wants to sit with us.'],
        wrong: 1, look: 'Swap places with the girl. Which step is not fair to her?',
        fix: ['She may be shy or sad', 'She must be angry with me', 'She does not like food'], fixHint: 'How might you feel on your first day?', fixed: 'Being quiet does not mean being rude. She may feel shy. We can ask kindly.',
      },
      quiz: [
        c('Your friend drops his ice cream. What is kind?', ['Help him and share', 'Laugh', 'Walk away'], 'What would you want if it was yours?', 'Helping shows that you care.', '🍦😢'),
        c('Two children want one swing. What is fair?', ['Take turns', 'The bigger child gets it', 'No one plays ever'], 'How can both of them play?', 'Taking turns lets both children play.', '🛝'),
        c('Ravi cannot see the board. Who should sit in front?', ['Ravi, so he can see', 'The fastest runner', 'The loudest child'], 'Who needs the seat the most?', 'Fair means people get what they need.', '👓'),
        c('You broke a toy by mistake. What do you do?', ['Tell the truth and say sorry', 'Hide it', 'Blame the cat'], 'What would help the other child trust you?', 'Being honest helps to fix things.', '🧸'),
        c('How can you learn how someone feels?', ['Ask and listen', 'Guess and run', 'Shout'], 'What is the best way to find out?', 'Asking kindly is better than guessing.', '👂'),
      ],
      teach: { ask: 'Meera asks: what should I do before I choose?', options: ['Think how the other person would feel.', 'Think only about me.', 'Choose as fast as I can.'], hint: 'We swapped places with the new girl. What did that help us see?' },
    },
  ],
  social: [
    {
      id: 'e-o-helpers', title: 'People who help us', emoji: '👩‍🚒', goal: 'Know who helps in a community, and how.',
      cards: [
        { title: 'We live together', text: 'A community is a place where people live, work and help each other.', pic: '🏘️' },
        { title: 'Many jobs', text: 'Farmers grow food. Doctors help sick people. Sanitation workers keep streets clean.', pic: '👩‍🌾 👨‍⚕️ 🧹' },
        { title: 'We need each other', text: 'A doctor needs food from the farmer. The farmer may need the doctor. Every job matters.', pic: '👩‍🌾 🔁 👨‍⚕️' },
      ],
      spot: {
        ask: 'Dev thinks about helpers in his town.',
        steps: ['Farmers grow our food.', 'Sanitation workers clean the streets.', 'We could stop cleaning and nothing would change.'],
        wrong: 2, look: 'Think of your street after one week. Which step cannot be right?',
        fix: ['Waste would pile up and make people sick', 'The streets would shine', 'The food would grow faster'], fixHint: 'What happens if no one takes the rubbish away?', fixed: 'Every job matters. Clean streets keep us healthy.',
      },
      quiz: [
        c('There is a fire. Who do you need?', ['Firefighters', 'A baker', 'A tailor'], 'Who has a big red truck with water?', 'Firefighters put out fires. In India, call 112 or 101.', '🔥'),
        c('Who brings letters and parcels?', ['The postal worker', 'The dentist', 'The pilot'], 'Who comes to your door with a bag of letters?', 'Postal workers bring the post.', '📮'),
        c('Where do you go to borrow books?', ['A library', 'A bank', 'A petrol pump'], 'Which place has shelves full of stories?', 'Libraries lend books to everyone.', '📚'),
        c('How can children help their community?', ['Put litter in the bin', 'Leave the tap running', 'Break the swings'], 'Which one makes things better for others?', 'Small actions help everyone.', '🗑️'),
        c('A teacher and a bus driver both work. Which job matters?', ['Both jobs matter', 'Only the teacher', 'Only the driver'], 'What would happen if one of them stopped?', 'Children need a way to get to school, and someone to teach them.', '👩‍🏫 🚌'),
      ],
      teach: { ask: 'Dev asks: why do we need so many jobs?', options: ['Each person does something the others need.', 'So no one can rest.', 'Because one person can do it all.'], hint: 'What did the farmer and the doctor do for each other?' },
    },
    {
      id: 'e-o-map', title: 'Reading a map', emoji: '🗺️', goal: 'Use directions on a simple map.',
      cards: [
        { title: 'A map is a view from above', text: 'A map shows a place as a bird would see it.', pic: '🐦 👀 🗺️' },
        { title: 'Four directions', text: 'On most maps, up is north and down is south. Right is east. Left is west.', pic: '⬆️ North\n⬅️ West   East ➡️\n⬇️ South' },
        { title: 'Little pictures', text: 'Maps use small pictures. A tree can mean a park. A key tells you what each one means.', pic: '🌳 = park' },
      ],
      spot: {
        ask: 'North is up on this map. The school is right above the park. The shop is to the right of the park.',
        steps: ['The school is north of the park.', 'The shop is west of the park.', 'The key tells me the tree means a park.'],
        wrong: 1, look: 'Point with your finger: up, down, left, right. Which step does not match?',
        fix: ['The shop is east of the park', 'The shop is south of the park', 'The shop is above the school'], fixHint: 'Hold up your right hand. Which direction is on that side of the map?', fixed: 'Right is east on this map. So the shop is east of the park.',
      },
      quiz: [
        c('On most maps, which way is north?', ['Up', 'Down', 'Left'], 'Where does the N arrow point?', 'Most maps put north at the top.', '🧭'),
        c('What does a map key do?', ['Tells what the pictures mean', 'Opens a door', 'Shows the time'], 'You see a small tree on a map. How do you know what it means?', 'The key explains each little picture.', '🗺️'),
        c('You walk north and then turn back the way you came. Which way are you going?', ['South', 'East', 'North'], 'What is the opposite of up on the map?', 'South is the opposite of north.', '⬆️⬇️'),
        c('The Sun comes up in the morning. Which side is that?', ['East', 'West', 'North'], 'It goes down in the west. What is on the other side?', 'The Sun rises in the east.', '🌅'),
        c('Which one is like a map?', ['A drawing of your room from above', 'A photo of your face', 'A song'], 'Which one shows where things are?', 'A map shows places from above.', '🛏️'),
      ],
      teach: { ask: 'Dev asks: how do I use a map?', options: ['Find north, then read the key.', 'Close my eyes and point.', 'Look only at the colours.'], hint: 'What two things helped us find the shop?' },
    },
    {
      id: 'e-o-needs', title: 'Needs and wants', emoji: '🛒', goal: 'Tell needs from wants when you choose.',
      cards: [
        { title: 'Needs', text: 'We need some things to live. Food, water, clothes and a safe home are needs.', pic: '🍚 💧 👕 🏠' },
        { title: 'Wants', text: 'Wants are nice to have. Toys and sweets are wants. We can live without them.', pic: '🧸 🍭' },
        { title: 'Needs come first', text: 'Money can run out. So we buy needs first. Then we see what is left.', pic: '💰 ➡️ 🍚 ➡️ 🧸' },
      ],
      spot: {
        ask: 'Dev has 50 rupees for the day. He has no food at home.',
        steps: ['Food is a need.', 'A toy car is a want.', 'I will buy the toy first and then see.'],
        wrong: 2, look: 'Think of Dev at night. Which step is a problem?',
        fix: ['Buy the food first', 'Buy two toys', 'Throw the money away'], fixHint: 'What can he not live without?', fixed: 'Needs come first. If some money is left, he can save it or buy a want.',
      },
      quiz: [
        c('Which one is a need?', ['Clean water', 'A video game', 'A balloon'], 'Which one can we not live without?', 'Everyone needs clean water to live.', '💧 🎮 🎈'),
        c('Which one is a want?', ['Ice cream', 'Medicine when you are sick', 'A warm coat in the snow'], 'Which one is only for fun?', 'Ice cream is nice, but we can live without it.', '🍨'),
        n('You have 20 rupees. Bread costs 15. How much is left?', 20 - 15, 'rupees', 'Start at 15. Count up to 20. How many jumps?', '20 take away 15 is 5.', '🍞'),
        c('You have a little money left. What is a smart idea?', ['Save it for later', 'Lose it', 'Spend it fast'], 'What if you need something next week?', 'Saving helps you when you need something later.', '🐷'),
        c('A coat is a want in the hot summer. When is it a need?', ['When it is very cold', 'When it is pretty', 'When it is new'], 'When would you be in danger without it?', 'A need can depend on where you are.', '🧥❄️'),
      ],
      teach: { ask: 'Dev asks: what should I buy first?', options: ['Things I need to live.', 'The shiniest thing.', 'Everything I see.'], hint: 'What did Dev have to buy before the toy?' },
    },
  ],
};
