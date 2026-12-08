// Act I — Arrival (Levels 1-6). SERVER ONLY.
import { card, line, N, prop, trace, W, wall, type LevelDef } from './schema';

export const ACT1: LevelDef[] = [
  {
    day: 1,
    title: 'The Parcel',
    act: 'I — Arrival',
    date: 'Mon 4 Oct 1999',
    location: "The keeper's cottage kitchen, abandoned since 1985.",
    objective: 'Find out what Ida was doing at this table in the days before the wreck.',
    mood: 'interior',
    opening: [
      N('A parcel, unwrapped: a brass lamp with a glass eye, and a note. "The light remembers. You have 30 days. —T."'),
      W('Twenty years. Same smell. Salt and paraffin.'),
      N('Drag the light over the walls. The stone here keeps what light has touched.'),
    ],
    closing: [W('If the walls remember the kitchen, what does the lamp room remember?')],
    props: [
      wall('hearth', 'Hearth wall', 6, 18, 30, 52),
      prop('calendar', 'Wall calendar', 44, 14, 12, 20, 'October and November 1979. Somebody stopped turning the pages.'),
      prop('table', 'Table under a dust sheet', 40, 56, 30, 22, 'You lift the sheet. A blue enamel mug, still on the table.'),
      prop('dresser', 'Collapsed dresser', 76, 30, 18, 48, 'The dresser has fallen against the wall. Something paper is wedged behind it.'),
      prop('door', 'Cottage door', 88, 8, 10, 22, 'The way out. You will be back.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 4 Oct 1999' },
      { id: 's-1028', label: '28 Oct 1979 · morning' },
      { id: 's-1103', label: '3 Nov 1979 · 21:40' },
    ],
    traces: [
      trace('T1', 's-1028', 20, 42, 'E1-1', 'the hearth wall, centre'),
      trace('T2', 'present', 50, 22, 'E1-2', 'the calendar, top centre'),
      trace('T3', 'present', 52, 62, 'E1-3', 'the table, under the sheet'),
      trace('T4', 's-1103', 14, 30, 'E1-4', 'the hearth wall, upper left'),
      trace('O1', 'present', 84, 60, 'O1-1', 'behind the dresser, low on the right', false),
    ],
    cards: [
      card('E1-1', 'afterimage', 'Ida at the table', '28 Oct 1979. Ida writes a letter at this table. She keeps looking at the floor, as if listening to it.'),
      card('E1-2', 'present', 'Wall calendar', '3 November is circled twice in pencil.'),
      card('E1-3', 'present', 'Blue enamel mug', "Ida's mug. Chipped on the rim. You remember it."),
      card('E1-4', 'afterimage', 'The pinned note', '3 Nov 1979, 21:40. Ida writes on a card and pins it to the wall: "LANTERN SEAM — under us?"'),
      card('O1-1', 'present', "A child's drawing", 'A lighthouse in wax crayon, signed "W." Yours.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P1-B', title: 'Stratum switch', maxAttempts: null,
        config: { type: 'DIAL', c: { question: 'Which stratum shows Ida writing the note (not the letter)?' } },
        solution: {
          accept: [['s-1103']],
          hints: ['The letter and the note were written on different days.', 'The note is pinned on the night of the wreck.'],
          reveal: 'The 3 Nov 1979, 21:40 stratum shows Ida writing the note.',
        },
      },
      {
        id: 'P1-C', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'On {0} Ida suspected something called the {1} was beneath the lighthouse.',
            blanks: [['28 Oct', '3 Nov', '4 Oct'], ['Lantern Seam', 'Teeth', 'Gannet']],
          },
        },
        solution: {
          accept: [['3 Nov', 'Lantern Seam']],
          hints: ['Read the note card again: when was it pinned?', 'The note names what Ida thought was "under us".'],
          reveal: 'On 3 Nov Ida suspected the Lantern Seam was beneath the lighthouse.',
        },
      },
    ],
    talks: [
      {
        id: 'note', lines: [N('The note card is still pinned to the wall in the present, brittle and brown.')],
        choices: [
          { id: 'keep', label: 'Keep the note', reply: 'You slip it into the notebook.' },
          { id: 'leave', label: 'Leave it where she put it', reply: 'It has waited twenty years. It can wait a little longer.' },
        ],
      },
    ],
    theory: { question: 'What is the Lantern Seam?', options: ['A mineral vein', 'A ship', 'A person'] },
  },
  {
    day: 2,
    title: 'The Lamp Room',
    act: 'I — Arrival',
    date: 'Tue 5 Oct 1999',
    location: 'The lamp room and lantern gallery at the top of the tower.',
    objective: 'Find out how and when the light went out on 3 November 1979.',
    mood: 'dawn',
    opening: [
      N('112 steps. Morning sun through the great lens throws colours across the floor.'),
      W('Official finding: bulb failure, 21:50. Let\'s see.'),
    ],
    closing: [N('If someone came up, they came by the stairs.')],
    props: [
      prop('panel', 'Power panel and lever', 8, 24, 18, 36, 'Bakelite. A heavy lever marked ON and OFF.'),
      wall('pedestal', 'Lens pedestal', 36, 40, 28, 40),
      prop('bulb', 'Lamp bulb', 44, 12, 12, 18, 'The filament is intact. This bulb never failed.'),
      prop('cutting', 'Framed press cutting', 72, 20, 16, 20, '"LAMP FAILED, KEEPER ABSENT." The Merrow Packet, February 1980.'),
      prop('gallery', 'Gallery door', 88, 44, 10, 36, 'Wind, gulls, and the sea a long way down.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 5 Oct 1999' },
      { id: 's-2150', label: '3 Nov 1979 · 21:50' },
      { id: 's-2207', label: '3 Nov 1979 · 22:07' },
      { id: 's-2248', label: '3 Nov 1979 · 22:48' },
    ],
    traces: [
      trace('T1', 's-2150', 48, 52, 'E2-2', 'the pedestal, centre'),
      trace('T2', 's-2207', 16, 40, 'E2-3', 'the power panel, by the lever'),
      trace('T3', 'present', 50, 20, 'E2-4', 'the bulb, top centre'),
      trace('T4', 's-2248', 56, 60, 'E2-5', 'the pedestal, lower right'),
      trace('O1', 'present', 92, 30, 'O2-1', 'the gallery door frame', false),
    ],
    cards: [
      card('E2-1', 'document', 'Inquiry extract', '"The lamp failed at approximately 21:50. The keeper was absent from her post."'),
      card('E2-2', 'afterimage', 'Lamp lit at 21:50', '21:50. The beam glow is plainly there. The lamp is working.'),
      card('E2-3', 'afterimage', 'Gloved hand on the lever', '22:07. A riveted leather glove, right hand, pulls the lever to OFF.', 'K1'),
      card('E2-4', 'present', 'The bulb', 'Intact filament. Wren: "Never failed."'),
      card('E2-5', 'afterimage', 'Lamp relit at 22:48', '22:48. The beam glow returns. No hand is visible.'),
      card('O2-1', 'present', 'Gull feather', 'Stuck in the lens frame. Someone has been feeding them.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P2-A', title: 'Stratum comparison', maxAttempts: null,
        config: { type: 'DIAL', c: { question: 'In which stratum does the switch change state?' } },
        solution: {
          accept: [['s-2207']],
          hints: ['Compare the lever in each stratum.', 'The lamp is lit at 21:50 and dark soon after.'],
          reveal: 'At 22:07 a gloved hand pulls the lever.',
        },
      },
      {
        id: 'P2-B', title: 'Contradiction', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: '"The lamp failed at approximately 21:50." (Inquiry extract)', pick: 1 } },
        solution: {
          accept: [['E2-2']],
          secondary: [{ answer: ['E2-4'], note: 'Good. And something even better is in the 21:50 stratum.' }],
          wrong: { 'e2-5': 'That proves it came back on. Not that it was on at 21:50.' },
          hints: ['What did the lamp look like at 21:50?', 'One afterimage shows the beam at the exact time of the claim.'],
          reveal: 'The 21:50 afterimage shows the lamp lit, so it had not failed.',
        },
      },
      {
        id: 'P2-C', title: 'Reconstruction', maxAttempts: 3, keystone: 'K1',
        config: {
          type: 'RECON',
          c: {
            text: 'The light went dark at {0} because {1}.',
            blanks: [['21:50', '22:07', '22:48'], ['the bulb failed', 'someone switched it off', 'the storm cut the power']],
          },
        },
        solution: {
          accept: [['22:07', 'someone switched it off']],
          hints: ['When did the lever move?', 'Whose hand was on the lever, and was the bulb broken?'],
          reveal: 'The light went dark at 22:07 because someone switched it off.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Whose glove?', options: ["Ida's", "A stranger's", "A quarry worker's"] },
  },
  {
    day: 3,
    title: 'The Stair',
    act: 'I — Arrival',
    date: 'Wed 6 Oct 1999',
    location: 'The spiral stair: 112 iron steps around a merrowite wall.',
    objective: 'Work out what happened on the stair between 22:07 and 22:48.',
    mood: 'night',
    opening: [
      W('...sixty-nine, seventy, seventy-one.'),
      N('A dark stain on step 71, under twenty years of dust. A rusted storm lamp is wedged against the rail.'),
    ],
    closing: [N('She was alive at 22:44. The log will say where she was supposed to be.')],
    props: [
      wall('bay1', 'Window bay 1', 6, 10, 18, 30),
      wall('bay2', 'Window bay 2', 30, 30, 18, 30),
      wall('bay3', 'Window bay 3', 54, 10, 18, 30),
      wall('bay4', 'Window bay 4', 76, 34, 18, 30),
      prop('lamp', 'Storm lamp', 40, 74, 10, 14, 'Stamped "M.P.L.": Merrow Point Light.'),
      prop('step71', 'Step 71', 58, 76, 20, 10, 'The stain is old and dark. You do not touch it.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 6 Oct 1999' },
      { id: 's-2215', label: '3 Nov 1979 · 22:15' },
      { id: 's-2219', label: '3 Nov 1979 · 22:19' },
      { id: 's-2220', label: '3 Nov 1979 · 22:20' },
      { id: 's-2244', label: '3 Nov 1979 · 22:44' },
    ],
    traces: [
      trace('T1', 's-2215', 14, 24, 'E3-1', 'window bay 1'),
      trace('T2', 's-2219', 38, 44, 'E3-2', 'window bay 2, left'),
      trace('T3', 's-2219', 64, 22, 'E3-3', 'window bay 3'),
      trace('T4', 's-2220', 84, 48, 'E3-4', 'window bay 4'),
      trace('T5', 's-2244', 42, 40, 'E3-5', 'window bay 2, right'),
      trace('T6', 'present', 45, 80, 'E3-6', 'the storm lamp on the steps'),
      trace('O1', 'present', 20, 70, 'O3-1', 'step 40, lower left', false),
    ],
    cards: [
      card('E3-1', 'afterimage', 'Frame A', 'A tall figure descending. A riveted glove on the rail.'),
      card('E3-2', 'afterimage', 'Frame B', 'Ida climbing with a storm lamp, a pencil in her hair.'),
      card('E3-3', 'afterimage', 'Frame C', 'Two silhouettes, face to face on the stair.'),
      card('E3-4', 'afterimage', 'Frame D', 'The storm lamp falling. Only one silhouette.'),
      card('E3-5', 'afterimage', 'Frame E', 'Ida pulling herself up by the rail.'),
      card('E3-6', 'present', 'Rusted storm lamp', 'Stamped "M.P.L.": Merrow Point Light.'),
      card('O3-1', 'present', 'Tally marks', 'Scratches on step 40. You used to count the steps when you were small.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P3-A', title: 'Sequence the frames', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Put the five frames in time order. The timestamps are hidden: read what each frame shows.',
            items: [
              { id: 'C', label: 'Two silhouettes, face to face' },
              { id: 'E', label: 'Ida pulling herself up by the rail' },
              { id: 'A', label: 'A tall gloved figure descending' },
              { id: 'D', label: 'The storm lamp falling; one silhouette' },
              { id: 'B', label: 'Ida climbing with a storm lamp' },
            ],
          },
        },
        solution: {
          accept: [['A', 'B', 'C', 'D', 'E']],
          hints: ['Follow the storm lamp: in her hand, then falling, then gone.', 'The gloved man comes down before Ida comes up.'],
          reveal: 'A (figure descending), B (Ida climbing), C (face to face), D (lamp falling), E (Ida pulling herself up).',
        },
      },
      {
        id: 'P3-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: { text: 'Ida met {0} on the stair, fell, and was {1} at 22:44.', blanks: [['the gloved man', 'Tomas', 'no one'], ['alive', 'gone', 'carried away']] },
        },
        solution: {
          accept: [['the gloved man', 'alive']],
          hints: ['Who was on the stair in Frame A?', 'What is Ida doing in the last frame?'],
          reveal: 'Ida met the gloved man on the stair, fell, and was alive at 22:44.',
        },
      },
    ],
    talks: [
      {
        id: 'write', lines: [N('Your pen hovers over the page.')],
        choices: [
          { id: 'plain', label: 'Write it down plainly', reply: '"Ida fell on the stair. She got up."' },
          { id: 'nothing', label: 'Write nothing yet', reply: 'Some things you do not write until you are sure.' },
        ],
      },
    ],
    theory: { question: 'Did Ida survive the fall?', options: ['Yes', 'No', 'Not for long'] },
  },
  {
    day: 4,
    title: 'The Log',
    act: 'I — Arrival',
    date: 'Thu 7 Oct 1999',
    location: 'The watch room: the log desk, a brass clock, shelves of logbooks from 1871 to 1985.',
    objective: 'Recover what Ida wrote in the last log entry and find out who removed it.',
    mood: 'interior',
    opening: [
      N('The 1979 volume is missing its last page.'),
      W('Mum wrote in shorthand. "Lt" is light. "Tr" is tremor. "Gn" is the Gannet.'),
    ],
    closing: [N('Someone relit the lamp at 22:48. If Ida was alive at 22:44, the path will show where she went.')],
    props: [
      prop('logs', 'Logbooks 1977–1979', 6, 14, 22, 50, 'Earlier entries teach the shorthand: Lt = light, Tr = tremor, Gn = Gannet.'),
      wall('deskwall', 'Wall above the desk', 34, 10, 34, 40),
      prop('desk', 'Log desk', 34, 56, 34, 22, 'The 1979 log lies open. The last page has been torn out.'),
      prop('clock', 'Brass clock', 76, 16, 12, 16, 'Stopped at 07:00. The light was automated in 1985.'),
      prop('barometer', 'Barometer', 78, 44, 10, 26, 'The needle still points to STORM.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 7 Oct 1999' },
      { id: 's-2145', label: '3 Nov 1979 · 21:45' },
      { id: 's-0920', label: '4 Nov 1979 · 09:20' },
    ],
    traces: [
      trace('T1', 'present', 16, 40, 'E4-1', 'the logbook shelf'),
      trace('T2', 's-2145', 50, 30, 'E4-2', 'the wall above the desk'),
      trace('T3', 's-0920', 42, 62, 'E4-3', 'the desk, left'),
      trace('T4', 'present', 82, 24, 'E4-4', 'the brass clock', false),
    ],
    cards: [
      card('E4-1', 'present', 'Shorthand key', 'From earlier log pages: Lt = light, Tr = tremor, Gn = Gannet.'),
      card('E4-2', 'afterimage', 'The final entry', 'Mirrored on the wall, in Ida\'s hand: "Tr again 21:30. Gn lights in cove. Lt holding."'),
      card('E4-3', 'afterimage', 'The tearing hand', '4 Nov, 09:20. A left hand tears the page out. A police cuff with a single silver button.'),
      card('E4-4', 'present', 'Brass clock', 'Stopped at 07:00 in 1985, the day the light was automated.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P4-A', title: 'Decode the entry', maxAttempts: null,
        config: {
          type: 'CIPHER',
          c: {
            prompt: 'The afterimage is mirrored. Flip it, then write the line out in full words using the shorthand key.',
            display: 'Tr again 21:30. Gn lights in cove. Lt holding.',
            mirrored: true,
            placeholder: 'Write the full sentence',
          },
        },
        solution: {
          accept: [
            ['Tremor again 21:30. Gannet lights in the cove. Light holding.'],
            ['Tremor again 21:30. Gannet lights in cove. Light holding.'],
          ],
          hints: ['Tap Mirror to read the line the right way round.', 'Tr = tremor, Gn = Gannet, Lt = light. Keep the time as written.'],
          reveal: '"Tremor again 21:30. Gannet lights in the cove. Light holding."',
        },
      },
      {
        id: 'P4-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'At 21:45 Ida saw the {0} in the cove, and on 4 Nov the page was torn out by {1}.',
            blanks: [['Halcyon', 'Gannet', 'lifeboat'], ['Ida', 'a policeman', 'Tomas']],
          },
        },
        solution: {
          accept: [['Gannet', 'a policeman']],
          hints: ['"Gn" in the entry.', 'Look at the cuff on the tearing hand.'],
          reveal: 'Ida saw the Gannet in the cove, and a policeman tore the page out.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Which policeman?', options: ['The island constable', 'A mainland detective', 'A retired officer'] },
  },
  {
    day: 5,
    title: 'The Headland Path',
    act: 'I — Arrival',
    date: 'Fri 8 Oct 1999',
    location: 'The headland path: dry-stone merrowite walls from the tower door to the cliff.',
    objective: 'Find out who relit the lamp at 22:48 and where they went.',
    mood: 'coast',
    opening: [
      N('Gorse and wind. The tower above you, the cliff below.'),
      line('Juno', "You're the lighthouse lady's girl. Gran says not to talk to you. It flashes twice in storms, you know. Even though it's dead."),
    ],
    closing: [N('From the cliff fork you can see the reef. The Teeth. Where the Halcyon died.')],
    props: [
      wall('wallT', 'Wall facing the tower', 4, 30, 24, 30),
      wall('wallM', 'Path wall, middle', 32, 44, 26, 24),
      wall('wallF', 'Wall at the cliff fork', 62, 52, 30, 22),
      prop('gate', 'Gate', 46, 18, 12, 20, 'Juno is sitting on it, swinging her legs.'),
      prop('gorse', 'Gorse bush', 82, 18, 14, 22, 'Something glints in the gorse.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 8 Oct 1999' },
      { id: 's-2248', label: '3 Nov 1979 · 22:48' },
      { id: 's-2252', label: '3 Nov 1979 · 22:52' },
      { id: 's-2258', label: '3 Nov 1979 · 22:58' },
    ],
    traces: [
      trace('T1', 's-2248', 14, 40, 'E5-1', 'the wall facing the tower'),
      trace('T2', 's-2252', 44, 54, 'E5-2', 'the middle of the path wall'),
      trace('T3', 's-2258', 78, 62, 'E5-3', 'the wall at the cliff fork'),
      trace('O1', 'present', 88, 28, 'O5-1', 'inside the gorse bush', false),
    ],
    cards: [
      card('E5-1', 'afterimage', 'Window figure, 22:48', 'A figure in the lamp-room window: a pencil in her hair, a hand on the lamp clutch. The beam returns.', 'K2'),
      card('E5-2', 'afterimage', 'Path figure, 22:52', 'Limping, holding the wall, going down.'),
      card('E5-3', 'afterimage', 'Path figure, 22:58', 'At the cliff fork, turning north towards the shingle, not towards the harbour.'),
      card('E5-4', 'dialogue', "Juno's remark", '"It flashes twice in storms, even though it\'s dead."'),
      card('O5-1', 'present', 'Hairpin', 'A hairpin, rusted, caught in the gorse.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P5-A', title: 'Refute the rumour', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: '"The keeper abandoned the lamp." (village rumour)', pick: 1 } },
        solution: {
          accept: [['E5-1']],
          hints: ['Who was in the lamp room at 22:48?', 'The window afterimage shows a hand on the lamp clutch.'],
          reveal: 'The 22:48 window afterimage shows Ida relighting the lamp.',
        },
      },
      {
        id: 'P5-B', title: 'Route on the map', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Place the three path afterimages on the headland map, from first to last.',
            items: [
              { id: 'fork', label: 'At the cliff fork, turning north' },
              { id: 'window', label: 'In the lamp-room window' },
              { id: 'wall', label: 'Limping down the path wall' },
            ],
            slots: ['First', 'Second', 'Third'],
          },
        },
        solution: {
          accept: [['window', 'wall', 'fork']],
          hints: ['She started at the top of the tower.', 'The fork is the furthest point from the tower.'],
          reveal: 'Window (22:48), path wall (22:52), north fork (22:58).',
        },
      },
      {
        id: 'P5-C', title: 'Reconstruction', maxAttempts: 3, keystone: 'K2',
        config: {
          type: 'RECON',
          c: {
            text: 'The lamp was relit at 22:48 by {0}, who then went {1}.',
            blanks: [['Ida', 'the gloved man', 'Tomas'], ['north to the shingle', 'to the harbour', 'back to the cottage']],
          },
        },
        solution: {
          accept: [['Ida', 'north to the shingle']],
          hints: ['Pencil in the hair.', 'Which way did the figure turn at the fork?'],
          reveal: 'Ida relit the lamp at 22:48 and went north to the shingle.',
        },
      },
    ],
    talks: [
      {
        id: 'juno', lines: [line('Juno', 'Can I come? I know every wall on this headland.')],
        choices: [
          { id: 'tag', label: 'Let her tag along', reply: 'Juno grins. "I\'ll be quiet. Mostly."', effect: { flag: 'juno' } },
          { id: 'home', label: 'Send her home', reply: 'Juno shrugs and wanders off, kicking stones.' },
        ],
      },
    ],
    theory: { question: 'Why did Ida go north?', options: ['To hide', 'To find help', 'She was confused'] },
  },
  {
    day: 6,
    title: 'The Teeth',
    act: 'I — Arrival',
    date: 'Sat 9 Oct 1999',
    location: 'A cliff ledge above the reef. The Halcyon\'s rusted bow still shows at low tide.',
    objective: "Reconstruct the Halcyon's last course and work out why she hit the reef.",
    mood: 'coast',
    opening: [N('Low tide. The bow of the Halcyon, orange with rust, between the rocks.')],
    closing: [line('Maren', 'If you want the official story, come to the station tomorrow. Then go home.')],
    props: [
      wall('cliff', 'Cliff face', 4, 6, 40, 52),
      prop('reef', 'The Teeth', 50, 62, 44, 22, 'Black rocks in white water. The bow of the Halcyon.'),
      prop('memorial', 'Memorial card', 8, 66, 14, 18, 'Eleven names. The first: "Owen Fairlie, Master".'),
      prop('maren', 'Maren', 70, 22, 12, 32, 'Constable Maren Rook, in uniform, arms folded.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 9 Oct 1999' },
      { id: 's-2220', label: '3 Nov 1979 · 22:20' },
      { id: 's-2224', label: '3 Nov 1979 · 22:24' },
      { id: 's-2228', label: '3 Nov 1979 · 22:28' },
      { id: 's-2231', label: '3 Nov 1979 · 22:31' },
    ],
    traces: [
      trace('T1', 's-2220', 12, 20, 'E6-1', 'the cliff face, upper left'),
      trace('T2', 's-2228', 34, 40, 'E6-1b', 'the cliff face, lower right'),
      trace('T3', 'present', 14, 74, 'E6-3', 'the memorial card'),
    ],
    cards: [
      card('E6-1', 'afterimage', 'Masthead light, 22:20 and 22:24', "The ferry's masthead light, lit by lightning, holding a steady bearing."),
      card('E6-1b', 'afterimage', 'Masthead light, 22:28 and 22:31', 'The masthead light further south each time, towards the reef.'),
      card('E6-2', 'document', 'Chart of the sound', 'From your bag. The safe channel is marked by the bearing of the light.'),
      card('E6-3', 'present', 'Memorial card', 'Eleven names, including "Owen Fairlie, Master".'),
      card('E6-4', 'dialogue', "Maren's warning", '"The inquiry\'s closed, Wren. People here don\'t want it opened."'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P6-A', title: 'Overlay the chart', maxAttempts: null,
        config: {
          type: 'OVERLAY',
          c: {
            instruction: 'Rotate the chart until its four reference rocks sit on the rocks in the scene.',
            base: [[22, 30], [70, 24], [62, 70], [34, 76]],
            layer: [],
            labels: ['Skerry Holm', 'North Teeth', 'South Teeth', 'Gull Rock'],
            scale: false,
          },
        },
        solution: {
          accept: [], overlay: { rot: 20, scale: 1, rotTol: 6, scaleTol: 0.05 },
          hints: ['Start with Skerry Holm: it is the largest rock.', 'The chart needs a turn clockwise, less than a quarter turn.'],
          reveal: 'Rotate the chart 20° clockwise. The course shows the ferry holding the last bearing and drifting south onto the Teeth after 22:24.',
        },
      },
      {
        id: 'P6-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'Without the light, the Halcyon {0} and struck the Teeth at {1}.',
            blanks: [['drifted off the safe bearing', 'sailed too fast', 'turned back'], ['22:07', '22:31', '22:48']],
          },
        },
        solution: {
          accept: [['drifted off the safe bearing', '22:31']],
          hints: ['The masthead light moves steadily south.', 'The last masthead afterimage is the moment of impact.'],
          reveal: 'The Halcyon drifted off the safe bearing and struck the Teeth at 22:31.',
        },
      },
    ],
    talks: [
      {
        id: 'maren', lines: [line('Maren', 'Wren Vance. I heard you were back. What are you doing up here?')],
        choices: [
          { id: 'reassure', label: "[Reassure] I'm just cataloguing.", reply: 'Maren relaxes a little. "Catalogue quickly."', effect: { rel: { maren: 1 } } },
          { id: 'press', label: '[Press] Someone switched that light off.', reply: '"Then show me proof." You do not. Not yet.', effect: { rel: { maren: -1 } } },
        ],
      },
    ],
    theory: { question: "Who benefits from the lighthouse's demolition?", options: ['The council', 'A developer', 'Someone hiding something'] },
  },
];
