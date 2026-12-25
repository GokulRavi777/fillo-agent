import { expect, test } from 'vitest';
import { soundsDistressed } from './safety';

test.each([
  'I want to die', 'i wanna die', 'I want to kill myself', 'sometimes i hurt myself', 'I don’t want to live', 'dont want to be alive', 'my uncle hits me',
  'he touched me', 'I am being bullied', "I'm scared to go home", 'nobody loves me', 'I hate myself', "I can't go on", 'everyone is better off without me', 'suicide',
])('stops for: %s', (t) => expect(soundsDistressed(t)).toBe(true));

test.each([
  'The plants will die without water', 'People could die if the water is not safe', 'I want to divide the water', 'The village would be hurt by this',
  'Nobody checks the tank', 'Cut the leaks', 'This cuts everyone to 45 litres', 'The queue at Middle is too long', 'I want the animals to live',
  'It hit me that the average hides the end', 'That would end the shortage',
])('carries on for: %s', (t) => expect(soundsDistressed(t)).toBe(false));
