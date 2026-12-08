// Act III — The Seam (Levels 13-18). SERVER ONLY.
import { card, line, N, prop, trace, wall, type LevelDef } from './schema';

export const ACT3: LevelDef[] = [
  {
    day: 13,
    title: 'The Quarry Office',
    act: 'III — The Seam',
    date: 'Sat 16 Oct 1999',
    location: 'The abandoned wing of the Corran quarry office: plan chests, a drafting table, a merrowite wall.',
    objective: 'Find out where the Lantern Seam is and whether Corran was mining it.',
    mood: 'interior',
    opening: [N('"Private – Corran Mineral Co." The window has been broken for years.')],
    closing: [N('The tunnel starts at the pithead.')],
    props: [
      prop('chests', 'Plan chests', 6, 50, 26, 30, 'The official 1976 survey. Quarrying stops at Boundary Stone 4.'),
      wall('wall', 'Office wall', 36, 6, 36, 46),
      prop('table', 'Drafting table', 40, 60, 28, 22, 'A brass ruler engraved "S.R."'),
      prop('window', 'Broken window', 78, 12, 16, 30, 'The headland, and the tower on it.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 16 Oct 1999' },
      { id: 's-0377', label: 'Mar 1977 · 22:00' },
      { id: 's-0779', label: 'Jul 1979 · 21:30' },
    ],
    traces: [
      trace('T1', 'present', 18, 62, 'E13-1', 'the plan chests'),
      trace('T2', 's-0377', 52, 26, 'E13-2', 'the wall, centre'),
      trace('T3', 's-0779', 64, 34, 'E13-3', 'the wall, right'),
      trace('O1', 'present', 54, 68, 'O13-1', 'the drafting table', false),
    ],
    cards: [
      card('E13-1', 'document', 'Official survey, 1976', 'The workings end at "Boundary Stone 4", 400 m from the headland.'),
      card('E13-2', 'afterimage', 'The secret map', 'A surveyor\'s map pinned to the wall: a tunnel from the pithead to "L.S. — under the Light", marked "Undercroft access 1979".', 'K6'),
      card('E13-3', 'afterimage', 'Corran at the map', 'Silas and Corran study the map. Corran taps it with his cane.'),
      card('O13-1', 'present', 'Engraved ruler', 'A brass ruler: "S.R."'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P13-A', title: 'Overlay the maps', maxAttempts: null,
        config: {
          type: 'OVERLAY',
          c: {
            instruction: 'Rotate and scale the afterimage map so the pithead, Boundary Stone 4 and the lighthouse sit on the official survey.',
            base: [[22, 72], [48, 52], [78, 26]],
            layer: [],
            labels: ['Pithead', 'Boundary Stone 4', 'Lighthouse'],
            scale: true,
          },
        },
        solution: {
          accept: [], overlay: { rot: -12, scale: 0.8, rotTol: 6, scaleTol: 0.06 },
          hints: ['The afterimage map is drawn larger than the survey.', 'Shrink it a little and turn it slightly anticlockwise.'],
          reveal: 'Scale 0.8, rotation −12°. The tunnel runs past the legal boundary to directly under the tower.',
        },
      },
      {
        id: 'P13-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K6',
        config: {
          type: 'RECON',
          c: {
            text: "Corran's men tunnelled from the {0} to the {1}, beyond the legal boundary.",
            blanks: [['pithead', 'harbour', 'cottage'], ['lighthouse undercroft', 'sea cave', 'Chapel Hall']],
          },
        },
        solution: {
          accept: [['pithead', 'lighthouse undercroft']],
          hints: ['Where does the tunnel line start on the map?', '"Undercroft access 1979".'],
          reveal: "Corran's men tunnelled from the pithead to the lighthouse undercroft.",
        },
      },
    ],
    talks: [],
    theory: { question: 'What was the ore worth to Corran?', options: ['A fortune', 'Enough to save the quarry', 'Nothing: it was about power'] },
  },
  {
    day: 14,
    title: 'The Pithead',
    act: 'III — The Seam',
    date: 'Sun 17 Oct 1999',
    location: 'The pithead and quarry floor: a winding frame, a sealed tunnel mouth, scattered broken crates.',
    objective: 'Work out how much ore was taken from the Lantern Seam, and when.',
    mood: 'night',
    opening: [N('A Land Rover is parked on the ridge. A glint of binoculars.')],
    closing: [N('The tunnel gate is locked.')],
    props: [
      wall('faceA', 'Quarry face A', 4, 10, 28, 46),
      wall('faceB', 'Quarry face B', 36, 10, 28, 46),
      wall('faceC', 'Quarry face C', 68, 10, 28, 46),
      prop('gate', 'Tunnel gate', 40, 62, 18, 26, 'Locked. Needs a key, or another way in.'),
      prop('lid', 'Crate lid', 8, 70, 18, 14, 'Stencilled "LS-79".'),
      prop('glint', 'Binocular glint', 82, 64, 12, 12, "Someone's watching."),
    ],
    strata: [
      { id: 'present', label: 'Present · 17 Oct 1999' },
      { id: 's-1027', label: '27 Oct 1979 · 23:00' },
      { id: 's-1030', label: '30 Oct 1979 · 23:00' },
      { id: 's-1103', label: '3 Nov 1979 · 21:45' },
    ],
    traces: [
      trace('T1', 's-1027', 16, 30, 'E14-1a', 'quarry face A'),
      trace('T2', 's-1030', 50, 28, 'E14-1b', 'quarry face B'),
      trace('T3', 's-1103', 82, 32, 'E14-1c', 'quarry face C'),
      trace('T4', 's-1103', 74, 44, 'E14-2', 'quarry face C, lower'),
      trace('T5', 'present', 16, 76, 'E14-3', 'the crate lid'),
      trace('T6', 'present', 88, 70, 'E14-4', 'the binocular glint', false),
    ],
    cards: [
      card('E14-1a', 'afterimage', 'Crates, 27 Oct', '6 crates stencilled LS-79 under the arc lamps.'),
      card('E14-1b', 'afterimage', 'Crates, 30 Oct', '9 crates stencilled LS-79.'),
      card('E14-1c', 'afterimage', 'Crates, 3 Nov', '14 crates: the final slab, cut into 14.'),
      card('E14-2', 'afterimage', 'Three workers', 'Tall (Silas), short and bearded (Bram), lean and clean-shaven (Kit).'),
      card('E14-3', 'present', 'Crate lid', '"LS-79" stencil.'),
      card('E14-4', 'present', 'Tyre marks', 'Land Rover tyre marks on the ridge. Someone is watching you.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P14-A', title: 'Count the crates', maxAttempts: null,
        config: {
          type: 'LEDGER',
          c: {
            prompt: 'How many LS-79 crates were moved across the three nights?',
            columns: ['Night', 'Crates'],
            rows: [
              { id: 'n1', cells: ['27 Oct', 'see afterimage'] },
              { id: 'n2', cells: ['30 Oct', 'see afterimage'] },
              { id: 'n3', cells: ['3 Nov', 'see afterimage'] },
            ],
            mode: 'number',
          },
        },
        solution: {
          accept: [['29']],
          hints: ['Read each night\'s crate card.', '6 + 9 + 14.'],
          reveal: '6 + 9 + 14 = 29 crates.',
        },
      },
      {
        id: 'P14-B', title: 'Work stages', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Order the stages of the night work.',
            items: [
              { id: 'crate', label: 'Crate' },
              { id: 'winch', label: 'Winch to the tunnel cart' },
              { id: 'drill', label: 'Drill' },
              { id: 'cut', label: 'Cut' },
            ],
          },
        },
        solution: {
          accept: [['drill', 'cut', 'crate', 'winch']],
          hints: ['You cannot cut before you drill.', 'The winch moves full crates.'],
          reveal: 'Drill, cut, crate, winch.',
        },
      },
      {
        id: 'P14-C', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: { text: 'On 3 November the crew moved {0} crates, the most of any night, and there were {1} men.', blanks: [['6', '9', '14'], ['2', '3', '4']] },
        },
        solution: {
          accept: [['14', '3']],
          hints: ['The 3 Nov crate card.', 'Count the workers.'],
          reveal: 'On 3 November the crew moved 14 crates, and there were 3 men.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Who is watching Wren?', options: ['Kit Ashby', 'Corran', 'Maren'] },
  },
  {
    day: 15,
    title: 'The Tunnel',
    act: 'III — The Seam',
    date: 'Mon 18 Oct 1999',
    location: 'The tunnel: 600 m of rough merrowite with rails, a collapsed side passage and three junctions.',
    objective: "Follow the 1979 crew's route to the undercroft.",
    mood: 'dark',
    opening: [N('Total darkness, except inside the Lens.')],
    closing: [N('The iron door opens into the undercroft beneath the tower.')],
    props: [
      wall('j1', 'Junction 1', 4, 20, 26, 44),
      wall('j2', 'Junction 2', 36, 20, 26, 44),
      wall('j3', 'Junction 3', 68, 20, 26, 44),
      prop('cable', 'Cable run', 6, 70, 88, 8, 'A heavy cable pinned to the wall, leading towards the lighthouse.'),
      prop('door', 'Iron door', 82, 4, 14, 14, 'Rust and rivets. Beyond it: the undercroft.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 18 Oct 1999' },
      { id: 's-2150', label: '3 Nov 1979 · 21:50' },
      { id: 's-0379', label: 'Mar 1979 · 02:00' },
    ],
    traces: [
      trace('T1', 's-2150', 20, 40, 'E15-1', 'junction 1'),
      trace('T2', 'present', 50, 34, 'E15-2', 'junction 2, chalk marks'),
      trace('T3', 'present', 40, 74, 'E15-3', 'the cable run'),
    ],
    cards: [
      card('E15-1', 'afterimage', 'Crew lamp at the junctions', 'The crew\'s lamp at 21:50: J1 right, J2 left, J3 straight on.'),
      card('E15-2', 'present', 'Chalk marks', '"LS →" in the same hand as the "S.R." ruler.'),
      card('E15-3', 'present', 'Cable run', 'A heavy power cable leading towards the lighthouse.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P15-A', title: 'Junction path', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Follow the crew\'s lamp in the 21:50 stratum: which way at each junction?',
            items: [{ id: 'straight', label: 'Straight on' }, { id: 'right', label: 'Right' }, { id: 'left', label: 'Left' }],
            slots: ['Junction 1', 'Junction 2', 'Junction 3'],
          },
        },
        solution: {
          accept: [['right', 'left', 'straight']],
          hints: ['Dial to 21:50 and sweep each junction.', 'The lamp card lists all three.'],
          reveal: 'Right, left, straight on.',
        },
      },
      {
        id: 'P15-B', title: 'Route marker', maxAttempts: null,
        requires: { decision: 'D1', choice: 'HOLD' },
        config: {
          type: 'PRISM',
          c: {
            prompt: 'Rotate the mirror shard so the Lens beam lights the reflective marker around the corner (to the north-east).',
            prisms: ['Mirror shard'],
            positions: [0, 45, 90, 135],
            target: 'Reflective marker',
          },
        },
        solution: {
          accept: [['45']],
          hints: ['The marker is up and to the right.', 'Halfway between flat and upright.'],
          reveal: 'Position 3: 45°, north-east.',
        },
      },
      {
        id: 'P15-B2', title: 'Points lever', maxAttempts: null,
        requires: { decision: 'D1', choice: 'TRUST' },
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Maren takes the jammed lever. Put the actions in order.',
            items: [{ id: 'release2', label: 'Tap the release again' }, { id: 'brace', label: 'Maren braces the lever' }, { id: 'release1', label: 'Tap the release' }],
          },
        },
        solution: {
          accept: [['brace', 'release1', 'release2']],
          hints: ['Someone has to hold it first.', 'Then the release, twice.'],
          reveal: 'Maren braces the lever, then you tap the release twice.',
        },
      },
      {
        id: 'P15-C', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: { text: 'The crew followed the tunnel to the undercroft, running a {0} towards the lighthouse.', blanks: [['power cable', 'water pipe', 'signal wire']] },
        },
        solution: {
          accept: [['power cable']],
          hints: ['What is pinned to the tunnel wall?', 'Heavy, and it leads to the tower.'],
          reveal: 'A power cable.',
        },
      },
    ],
    talks: [
      {
        id: 'maren', requires: { decision: 'D1', choice: 'TRUST' },
        lines: [line('Maren', 'If my dad did this...')],
        choices: [
          { id: 'reassure', label: "[Reassure] Then it's his, not yours.", reply: 'Maren nods once, in the dark.', effect: { rel: { maren: 1 } } },
          { id: 'press', label: '[Press] He did. You saw it.', reply: 'Maren says nothing for the rest of the tunnel.', effect: { rel: { maren: -1 } } },
        ],
      },
    ],
    theory: { question: 'What was the cable for?', options: ['Power for machinery', 'Lighting the tunnel', 'A signal'] },
  },
  {
    day: 16,
    title: 'The Undercroft',
    act: 'III — The Seam',
    date: 'Tue 19 Oct 1999',
    location: 'The generator room below the tower: a diesel generator, a switchboard, a winch frame, and the cut face of the Lantern Seam.',
    objective: 'Prove how the crew\'s equipment was powered, and why the lamp had to go dark.',
    mood: 'dark',
    opening: [N('Where the seam was, there is a hole the size of a room.')],
    closing: [N('A draught from below: steps cut down to the sea.')],
    props: [
      wall('switch', 'Switchboard', 6, 12, 26, 40),
      prop('gen', 'Generator plate', 38, 50, 20, 20, 'Maximum output: 15 kW.'),
      prop('motor', 'Lamp motor card', 38, 18, 18, 18, 'Lamp motor and lamp load: 8 kW.'),
      prop('winch', 'Winch plate', 62, 46, 18, 20, 'Winch: 11 kW.'),
      prop('seam', 'Seam face', 62, 8, 32, 32, 'The cut face of the Lantern Seam.'),
      prop('corner', 'Swept corner', 84, 68, 12, 18, 'Swept clean. Fresh boot prints, size 10.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 19 Oct 1999' },
      { id: 's-2152', label: '3 Nov 1979 · 21:52' },
      { id: 's-1015', label: '15 Oct 1979 · 23:30' },
    ],
    traces: [
      trace('T1', 's-2152', 18, 30, 'E16-1', 'the switchboard'),
      trace('T2', 'present', 46, 60, 'E16-2', 'the generator plate'),
      trace('T3', 'present', 46, 26, 'E16-3', 'the lamp motor card'),
      trace('T4', 'present', 90, 76, 'E16-4', 'the swept corner'),
      trace('O1', 'present', 78, 24, 'O16-1', 'the seam face', false),
    ],
    cards: [
      card('E16-1', 'afterimage', 'The splice', '21:52. Bram splices a cable into the lamp circuit; Silas watches; Kit carries the cable.', 'K7'),
      card('E16-2', 'present', 'Generator plate', 'Maximum output: 15 kW.'),
      card('E16-3', 'present', 'Load ratings', 'Lamp motor and lamp: 8 kW. Winch: 11 kW.'),
      card('E16-4', 'present', 'Swept corner', 'A cable stub removed recently. Size 10 boot prints with a heel cleat.'),
      card('O16-1', 'present', 'Drill core', 'A cut drill core of seam stone. It glows faintly when you move the Lens past it.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P16-A', title: 'Load calculation', maxAttempts: null,
        config: {
          type: 'LEDGER',
          c: {
            prompt: 'Can the generator run the lamp and the winch at the same time?',
            columns: ['Machine', 'Load'],
            rows: [
              { id: 'gen', cells: ['Generator (maximum)', '15 kW'] },
              { id: 'lamp', cells: ['Lamp motor and lamp', '8 kW'] },
              { id: 'winch', cells: ['Winch', '11 kW'] },
            ],
            mode: 'choice',
            choices: ['Yes, with power to spare', 'Yes, just', 'No: 19 kW is more than 15 kW'],
          },
        },
        solution: {
          accept: [['No: 19 kW is more than 15 kW']],
          hints: ['Add the two loads.', 'Compare with the maximum output.'],
          reveal: 'No: 8 + 11 = 19 kW, more than 15 kW. The lamp had to be cut for the winch to run.',
        },
      },
      {
        id: 'P16-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K7',
        config: {
          type: 'RECON',
          c: {
            text: 'The light was switched off so the generator could power the {0}, and so the {1} was dark.',
            blanks: [['winch', 'pump', 'radio'], ['cove', 'harbour', 'Chapel Hall']],
          },
        },
        solution: {
          accept: [['winch', 'cove']],
          hints: ['What could not run while the lamp was on?', 'Where was the Gannet loading?'],
          reveal: 'The light was switched off to power the winch, and so the cove was dark.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Whose fresh boot prints?', options: ['Kit Ashby', 'Bram Tully', 'Corran'] },
  },
  {
    day: 17,
    title: 'The Sea Cave',
    act: 'III — The Seam',
    date: 'Wed 20 Oct 1999',
    location: 'The Corran Cove sea cave: an iron mooring ring, a rusted crane arm, the sea booming.',
    objective: 'Reconstruct the loading of the Gannet and identify everyone present.',
    mood: 'night',
    opening: [N('The steps end at the waterline. The cave mouth faces west.')],
    closing: [N('That evening, a folded note under your door: "Dinner tomorrow. Corran House, 7 pm. — A.C."')],
    props: [
      wall('wallL', 'Cave wall, left', 4, 10, 28, 50),
      wall('wallR', 'Cave wall, right', 66, 10, 30, 50),
      prop('ring', 'Mooring ring', 36, 64, 12, 14, "The Gannet's rope, still knotted, rotted."),
      prop('crane', 'Crane arm', 36, 12, 26, 20, 'Rusted solid.'),
      prop('mouth', 'Cave mouth', 52, 44, 14, 36, 'Open sea, and Skerry Holm.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 20 Oct 1999' },
      { id: 's-2140', label: '3 Nov 1979 · 21:40' },
      { id: 's-2210', label: '3 Nov 1979 · 22:10–22:40' },
      { id: 's-2222', label: '3 Nov 1979 · 22:22' },
    ],
    traces: [
      trace('T1', 's-2210', 16, 30, 'E17-1', 'the left cave wall'),
      trace('T2', 's-2222', 80, 34, 'E17-2', 'the right cave wall'),
      trace('T3', 's-2140', 58, 56, 'E17-3', 'the cave mouth'),
      trace('T4', 'present', 42, 70, 'E17-4', 'the mooring ring'),
    ],
    cards: [
      card('E17-1', 'afterimage', 'Loading frames', 'Six frames, 22:10 to 22:40: crates going aboard the Gannet.'),
      card('E17-2', 'afterimage', 'Corran at the cave', '22:22. Camel coat, silver-topped cane, checking a pocket watch.'),
      card('E17-3', 'afterimage', 'The beam sweep', '21:40. The lighthouse beam sweeps the cave mouth every 15 seconds. The cave was visible from Skerry Holm.'),
      card('E17-4', 'present', 'Mooring ring', "The Gannet's rope, still knotted, rotted."),
      card('E17-5', 'document', 'Newspaper clipping', 'Merrow Packet, Nov 1979. Corran: "I was in Aldbridge on business that week."'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P17-A', title: 'Loading sequence', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: "Order the six loading frames by the number of crates on the Gannet's deck.",
            items: [
              { id: '9', label: '9 crates on deck' },
              { id: '0', label: 'Empty deck' },
              { id: '14', label: '14 crates on deck' },
              { id: '3', label: '3 crates on deck' },
              { id: '12', label: '12 crates on deck' },
              { id: '6', label: '6 crates on deck' },
            ],
          },
        },
        solution: {
          accept: [['0', '3', '6', '9', '12', '14']],
          hints: ['The deck fills up over time.', 'Fewest first.'],
          reveal: '22:10 (0), 22:16 (3), 22:22 (6), 22:28 (9), 22:34 (12), 22:40 (14).',
        },
      },
      {
        id: 'P17-B', title: 'Contradiction', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: 'Corran: "I was in Aldbridge on business that week."', pick: 1 } },
        solution: {
          accept: [['E17-2']],
          hints: ['Who is checking a pocket watch?', 'The right-hand cave wall at 22:22.'],
          reveal: 'Corran was at the cave at 22:22.',
        },
      },
      {
        id: 'P17-C', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'Alder Corran watched the loading at {0}, while the Halcyon {1}.',
            blanks: [['22:22', '21:40', '22:48'], ['drifted towards the Teeth', 'waited in harbour', 'had already sunk']],
          },
        },
        solution: {
          accept: [['22:22', 'drifted towards the Teeth']],
          hints: ['When was Corran at the cave?', 'The Halcyon struck at 22:31.'],
          reveal: 'Corran watched at 22:22 while the Halcyon drifted towards the Teeth.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Will Corran try to stop Wren?', options: ['With money', 'With threats', 'He will not bother'] },
  },
  {
    day: 18,
    title: 'Corran House',
    act: 'III — The Seam',
    date: 'Thu 21 Oct 1999',
    location: 'Corran House: the study, mahogany, a model of the quarry, a desk with a ledger safe.',
    objective: 'Find proof that Corran bought the inquiry, before he returns.',
    mood: 'interior',
    opening: [
      line('Corran', 'The storm took those people, Miss Vance. Storms are no one\'s fault.'),
      N('Corran excuses himself to take a call. The study door is open.'),
    ],
    closing: [line('Corran', "Do come to the Saltmere on Saturday. I'd like to make you an offer.")],
    props: [
      wall('fire', 'Fireplace', 6, 20, 28, 50),
      prop('safe', 'Ledger safe', 40, 50, 18, 26, 'A three-number dial.'),
      prop('model', 'Quarry model', 62, 56, 30, 22, 'The tunnel in polished brass. The vanity of the man.'),
      prop('door', 'Study door', 84, 8, 12, 40, 'Footsteps in the hall.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 21 Oct 1999' },
      { id: 's-0380', label: 'Mar 1980 · 23:10' },
      { id: 's-1179', label: 'Nov 1979 · 18:00' },
    ],
    traces: [
      trace('T1', 's-0380', 20, 40, 'E18-1', 'the fireplace'),
      trace('T2', 'present', 76, 64, 'O18-1', 'the quarry model', false),
    ],
    cards: [
      card('E18-1', 'afterimage', 'Corran at the safe', 'Mar 1980. Corran writes in a ledger by firelight, then turns the safe dial: 11, 03, 79.'),
      card('E18-2', 'document', 'Payment ledger', '"£12,000 to L. Penhale, 14 Mar 1980, consultancy."', 'K8'),
      card('E18-4', 'dialogue', "Corran's remark", '"Storms are no one\'s fault."'),
      card('O18-1', 'present', 'Brass plaque', '"Lantern Seam 1979."'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P18-A', title: 'The safe', maxAttempts: null,
        config: { type: 'CIPHER', c: { prompt: 'Read the dial numbers from the afterimage and enter the combination.', placeholder: '__-__-__' } },
        solution: {
          accept: [['110379']], digitsOnly: true,
          hints: ['Hold the Lens still on the fireplace in March 1980.', 'It is a date you know well.'],
          reveal: '11-03-79: the night of the wreck, backwards.',
        },
      },
      {
        id: 'P18-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K8',
        config: {
          type: 'RECON',
          c: { text: 'Corran paid {0} £{1} after the inquiry.', blanks: [['Penhale', 'Harold Bell', 'Silas'], ['12,000', '20,000', '1,200']] },
        },
        solution: {
          accept: [['Penhale', '12,000']],
          hints: ['Open the safe and read the ledger.', '"L. Penhale, consultancy."'],
          reveal: 'Corran paid Penhale £12,000.',
        },
      },
    ],
    talks: [
      {
        id: 'dinner', lines: [line('Corran', 'More wine? You must tell me what you have been doing on my headland.')],
        choices: [
          { id: 'polite', label: '[Polite] Cataloguing the lighthouse.', reply: 'Corran smiles. "How thorough."', effect: { flag: 'tone:polite' } },
          { id: 'probing', label: '[Probing] What was under the lighthouse, Mr Corran?', reply: 'Corran\'s smile does not move. "Rock."', effect: { flag: 'tone:probing' } },
          { id: 'accusing', label: '[Accusing] You were in the cave that night.', reply: 'A pause. "You should be careful what you say on an island."', effect: { flag: 'tone:accusing' } },
        ],
      },
    ],
    theory: { question: 'What will Corran offer?', options: ['Money', 'The cottage', 'A job'] },
  },
];

