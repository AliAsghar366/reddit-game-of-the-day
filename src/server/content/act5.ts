// Act V — The Last Light (Levels 25-30). SERVER ONLY.
import { card, line, N, prop, trace, W, wall, type LevelDef } from './schema';

const POOL = [
  '22:07', '21:50', '22:48', '22:31', 'Silas Rook', 'Harold Bell', 'Kit Ashby', 'winch',
  'pump', 'Alder Corran', 'Penhale', 'Tomas Quill', 'Agnes', 'Bram Tully', 'radio',
];

export const ACT5: LevelDef[] = [
  {
    day: 25,
    title: 'The Phone Box',
    act: 'V — The Last Light',
    date: 'Thu 28 Oct 1999',
    location: 'The harbour phone box and a bench on a merrowite plinth. Rain.',
    objective: 'Identify the caller, confirm the threat, and reach Tomas.',
    mood: 'storm',
    opening: [line('Voice', '(on the phone, drunk) I saw her light it. Twenty years I\'ve... I saw her light it.'), N('The line goes dead.')],
    closing: [line('Maren', 'I can block the crew for one night, not two. You need something official. Penhale\'s papers went to the museum.')],
    props: [
      prop('box', 'Phone box', 8, 8, 22, 72, 'The receiver hangs by its cord.'),
      wall('plinth', 'Bench plinth', 40, 56, 34, 20),
      prop('crate', 'Crate in the corner', 18, 74, 12, 12, 'Stencilled "LS-79". Someone has moved it since.'),
      prop('lamps', 'Harbour lamps', 70, 10, 26, 30, 'Halos in the rain.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 28 Oct 1999' },
      { id: 's-1025', label: '25 Oct 1999 · 22:30' },
    ],
    traces: [
      trace('T1', 's-1025', 56, 64, 'E25-2', 'the bench plinth'),
      trace('T2', 'present', 22, 78, 'E25-4', 'the crate in the corner'),
    ],
    cards: [
      card('E25-1', 'dialogue', 'The call', '"I saw her light it."'),
      card('E25-2', 'afterimage', 'Kit dialling', '3 evenings ago. Kit in the phone box, reading from a card: "Haldane Demolition — night crew — Mon 1 Nov 23:00".'),
      card('E25-3', 'dialogue', "Tomas's account", '"She meant to come for you, girl. Every spring she meant to."'),
      card('E25-4', 'present', 'LS-79 crate', 'Kit\'s insurance crate. It was here; now it has gone to the tower.'),
      card('E25-5', 'document', "Tomas's letter", '"Ring the keeper\'s light, then the year she lit it, then her steps." (Calder Quay hospice)'),
    ],
    copies: ['E19-3', 'E19-4', 'E14-2'],
    puzzles: [
      {
        id: 'P25-A', title: 'Caller ID', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: 'Who was the caller? Present the call and the card that identifies him.', pick: 2 } },
        solution: {
          accept: [['E25-1', 'E19-3'], ['E25-1', 'E19-4'], ['E25-1', 'E14-2']], unordered: true,
          hints: ['"I saw her light it": who was on the headland that night?', 'The man at the memorial with a bottle.'],
          reveal: 'The call, plus Bram at the memorial: the caller was Bram Tully.',
        },
      },
      {
        id: 'P25-B', title: 'Hospice call', maxAttempts: null,
        config: { type: 'CIPHER', c: { prompt: "Solve Tomas's riddle: the keeper's light, then the year she lit it, then her steps. Enter the number and the extension.", placeholder: 'Number, then extension' } },
        solution: {
          accept: [['21871112']], digitsOnly: true,
          hints: ['Fl(2): the light flashes twice. The light was first lit in 1871.', 'Her steps: 112 to the lamp room.'],
          reveal: '2-1871, extension 112.',
        },
      },
      {
        id: 'P25-C', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: { text: 'Kit has booked the demolition crew for {0}, before the council meeting.', blanks: [['Mon 1 Nov 23:00', 'Wed 3 Nov 07:00', 'tonight']] },
        },
        solution: {
          accept: [['Mon 1 Nov 23:00']],
          hints: ['Read the card Kit was holding.', 'The night crew.'],
          reveal: 'Mon 1 Nov, 23:00.',
        },
      },
    ],
    talks: [
      {
        id: 'tomas', lines: [line('Tomas', "Wren? It's Tomas. I kept her safe as I could. I'm sorry, girl. I'm so sorry.")],
        choices: [
          { id: 'forgive', label: '[Forgive] You kept her safe.', reply: 'A long breath on the line. "Thank you."', effect: { flag: 'tomas:forgive' } },
          { id: 'anger', label: '[Anger] You kept her from me.', reply: '"I know. I know."', effect: { flag: 'tomas:anger' } },
        ],
      },
    ],
    theory: { question: 'Can Maren stop the night crew?', options: ['Yes', 'For one night', 'No'] },
  },
  {
    day: 26,
    title: 'The Museum Room',
    act: 'V — The Last Light',
    date: 'Fri 29 Oct 1999',
    location: 'The Lighthouse Museum room in the tower base: display cases, archive boxes, merrowite walls.',
    objective: "Find Penhale's original draft report before Kit does.",
    mood: 'interior',
    opening: [line('Agnes', "I file by date received, then by the paper's own date, oldest first. Always have.")],
    closing: [N("Rose deserves to hear it from me, not the Packet.")],
    props: [
      prop('boxes', 'Archive boxes 31–34', 6, 44, 30, 34, 'Penhale bequest. One box is out of order.'),
      prop('index', 'Index card', 40, 64, 14, 14, '"Penhale bequest, recd 14/6/96, boxes 31–34."'),
      prop('case', '1871 lens model case', 58, 44, 24, 34, 'A brass and glass model of the first lens.'),
      wall('wall', 'Museum wall', 40, 6, 50, 34),
    ],
    strata: [
      { id: 'present', label: 'Present · 29 Oct 1999' },
      { id: 's-1027a', label: 'Wed 27 Oct 1999 · 09:00' },
      { id: 's-1027b', label: 'Wed 27 Oct 1999 · 14:20' },
    ],
    traces: [
      trace('T1', 'present', 46, 70, 'E26-1', 'the index card'),
      trace('T2', 's-1027b', 66, 22, 'E26-2', 'the wall above the display case'),
      trace('T3', 'present', 70, 60, 'E26-3', 'inside the lens model case'),
    ],
    cards: [
      card('E26-1', 'present', 'Index card', '"Penhale bequest, recd 14/6/96, boxes 31–34."'),
      card('E26-2', 'afterimage', 'Kit hiding the folder', 'Sunlight through the slit window. Kit slides a folder inside the 1871 lens model case.'),
      card('E26-3', 'document', "Penhale's draft report", 'Jan 1980: "The keeper restored the light at 22:48 at evident personal risk... evidence of unlicensed works beneath the station..." Struck through in red ink, initialled "A.C."', 'K11'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P26-A', title: 'Archive index', maxAttempts: null,
        config: {
          type: 'LEDGER',
          c: {
            prompt: 'All four boxes were received on the same day. The draft report is dated January 1980. Which box?',
            columns: ['Box', 'Contents (by date)'],
            rows: [
              { id: '31', cells: ['31', 'Papers 1979–1980'] },
              { id: '32', cells: ['32', 'Papers 1981–1985'] },
              { id: '33', cells: ['33', 'Papers 1986–1990'] },
              { id: '34', cells: ['34', 'Papers 1991–1995'] },
            ],
            mode: 'row',
          },
        },
        solution: {
          accept: [['31']],
          hints: ['Same receipt date, so the paper\'s own date decides.', 'Oldest first.'],
          reveal: 'Box 31, the earliest documents. It is empty: the draft was taken.',
        },
      },
      {
        id: 'P26-B', title: 'Hidden folder', maxAttempts: null,
        config: { type: 'DIAL', c: { question: 'Which stratum shows where the folder went?' } },
        solution: {
          accept: [['s-1027b']],
          hints: ['Kit could not leave past Agnes\'s window.', 'The afternoon sun through the slit window.'],
          reveal: 'Wed 27 Oct 1999, 14:20.',
        },
      },
      {
        id: 'P26-C', title: 'Reconstruction', maxAttempts: 3, keystone: 'K11',
        config: {
          type: 'RECON',
          c: { text: "Penhale's draft said Ida {0}, but the passage was struck out by {1}.", blanks: [['restored the light', 'was drunk', 'was absent'], ['A.C.', 'L.P.', 'H.B.']] },
        },
        solution: {
          accept: [['restored the light', 'A.C.']],
          hints: ['Read the draft.', 'The initials in red ink.'],
          reveal: "Penhale's draft said Ida restored the light; A.C. struck it out.",
        },
      },
    ],
    talks: [
      {
        id: 'agnes', lines: [line('Agnes', "I want to speak at the meeting. About Harold. About the letter.")],
        choices: [
          { id: 'yes', label: '[Yes] Please do.', reply: 'Agnes nods, lips pressed together.', effect: { rel: { agnes: 1 }, flag: 'agnes:speaks' } },
          { id: 'no', label: "[Not needed] It's hearsay. Keep yourself safe.", reply: '"If you say so, love."' },
        ],
      },
    ],
    theory: { question: 'Should Rose be told Ida survived?', options: ['Yes', 'No', 'Not yet'] },
  },
  {
    day: 27,
    title: "Rose's Choice",
    act: 'V — The Last Light',
    date: 'Sat 30 Oct 1999',
    location: 'The Fairlie parlour at night. A storm is building. Juno is listening on the stairs.',
    objective: 'Tell Rose what happened to Owen, and decide whether to tell her about Ida.',
    mood: 'storm',
    opening: [line('Rose', "Say it, then. Whatever you came to say.")],
    closing: [N('A storm warning on the radio. A light flickers in the dead lighthouse: someone is in the tower.')],
    props: [
      wall('fire', 'Fireplace', 34, 26, 30, 48),
      prop('photo', "Owen's photograph", 8, 16, 18, 22, 'Owen at the wheel.'),
      prop('stairs', 'Stairs', 74, 10, 20, 70, 'Juno, pretending not to listen.'),
      prop('rose', 'Rose', 8, 50, 16, 34, 'Rose Fairlie, upright in her chair.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 30 Oct 1999' },
      { id: 's-0380', label: 'Mar 1980 · 21:10' },
    ],
    traces: [trace('T1', 's-0380', 48, 46, 'E27-2', 'the fireplace')],
    cards: [card('E27-2', 'afterimage', 'Rose reading', 'Mar 1980. Rose reads Owen\'s line, "God keep her", and cries.')],
    copies: ['E5-1', 'E2-3', 'E24-2', 'E10-2'],
    puzzles: [
      {
        id: 'P27-A1', title: 'Accusation 1', maxAttempts: 3,
        config: { type: 'DIALOGUE', c: { speaker: 'Rose', line: '"Your mother left the light."', pick: 1 } },
        solution: {
          accept: [['E5-1']],
          hints: ['Who relit it?', 'The window figure at 22:48.'],
          reveal: 'Ida relit the light at 22:48.',
        },
      },
      {
        id: 'P27-A2', title: 'Accusation 2', maxAttempts: 3,
        config: { type: 'DIALOGUE', c: { speaker: 'Rose', line: '"Owen died because of a Vance."', pick: 1 } },
        solution: {
          accept: [['E2-3'], ['E24-2']],
          hints: ['Whose hand was on the lever?', 'The glove, or the confession.'],
          reveal: 'Silas switched the light off, on Corran\'s order.',
        },
      },
      {
        id: 'P27-A3', title: 'Accusation 3', maxAttempts: 3,
        config: { type: 'DIALOGUE', c: { speaker: 'Rose', line: '"You\'re here for your own name."', pick: 1 } },
        solution: {
          accept: [['E10-2']],
          hints: ['Owen wrote something about the keeper.', '"Keeper has kept good light all season."'],
          reveal: "Owen's own words: the keeper kept good light.",
        },
      },
      {
        id: 'P27-A4', title: 'Accusation 4', maxAttempts: 3,
        config: {
          type: 'DIALOGUE',
          c: {
            speaker: 'Rose', line: '"Nothing you find brings him back."', pick: 1,
            lineOptions: ['It might.', 'No. But it can stop them lying about him.', 'That is not my problem.'],
          },
        },
        solution: {
          accept: [['No. But it can stop them lying about him.']],
          hints: ['There is no evidence for this one.', 'Be honest with her.'],
          reveal: '"No. But it can stop them lying about him."',
        },
      },
    ],
    talks: [],
    decision: {
      id: 'D3',
      prompt: 'Rose looks at you. "Is that everything?"',
      options: [
        { id: 'TELL', label: '[Tell Rose] "My mother survived. She hid for four years, because of the same men."', reply: 'Rose is silent. Then: "Then she lost everything too." On the stairs, Juno whispers: "I\'ve got a torch. I know Morse. Sort of."' },
        { id: 'KEEP', label: '[Keep it] "That\'s everything."', reply: '"Then I\'ll see you at the meeting. Maybe."' },
      ],
      defaultChoice: 'KEEP',
    },
    theory: { question: 'What will Kit do tonight?', options: ['Destroy the lens', 'Run', 'Go to the police'] },
  },
  {
    day: 28,
    title: 'The Storm',
    act: 'V — The Last Light',
    date: 'Sun 31 Oct 1999',
    location: 'The lamp room and gallery in a storm. Kit\'s crowbar marks on the lens pedestal.',
    objective: 'Signal for help and relight the light before the storm wrecks the gallery.',
    mood: 'storm',
    opening: [line('Kit', 'Stay back. I mean it.'), N('Kit is on the stair with a satchel. The lens pedestal is scarred.')],
    closing: [N('In the relit lens, one prism glows differently: a merrowite tile set into the frame. "Last plate is in the light."')],
    props: [
      prop('valve', 'Burner valve', 8, 50, 16, 20, 'The 1871 emergency paraffin burner.'),
      prop('mantle', 'Mantle', 28, 36, 14, 18, 'You have matches.'),
      prop('clutch', 'Rotation clutch', 46, 54, 16, 18, 'Clockwork. Stiff.'),
      prop('card', "Keeper's emergency card", 66, 14, 16, 22, 'Valve, mantle, clutch. In that order.'),
      wall('wall', 'Lamp-room wall', 66, 44, 30, 36),
      prop('pedestal', 'Lens pedestal', 26, 66, 18, 20, 'Fresh crowbar marks.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 31 Oct 1999' },
      { id: 's-2248', label: '3 Nov 1979 · 22:48' },
    ],
    traces: [
      trace('T1', 'present', 34, 74, 'E28-1', 'the lens pedestal'),
      trace('T2', 's-2248', 80, 60, 'E28-2', 'the lamp-room wall'),
    ],
    cards: [
      card('E28-1', 'present', 'Crowbar marks', 'Kit tried to break the lens.'),
      card('E28-2', 'afterimage', "Ida's hands at 22:48", 'Valve open, mantle lit, then her hands on the clutch.'),
      card('E28-3', 'present', 'The satchel', '14 LS-79 ore samples: Kit\'s insurance.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P28-A', title: 'Signal', maxAttempts: null,
        config: { type: 'SIGNAL', c: { prompt: "Send the light's own character towards the village: two flashes, a pause, three times." } },
        solution: {
          accept: [['xx_xx_xx_'], ['xx_xx_xx']],
          hints: ['Fl(2): two flashes, then a pause.', 'Flash, flash, pause. Three times.'],
          reveal: 'Flash, flash, pause — three times.',
        },
      },
      {
        id: 'P28-B', title: 'Relight', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: "Relight the lamp. Use the keeper's emergency card and Ida's hands at 22:48.",
            items: [{ id: 'clutch', label: 'Engage the clutch' }, { id: 'valve', label: 'Open the burner valve' }, { id: 'mantle', label: 'Light the mantle' }],
          },
        },
        solution: {
          accept: [['valve', 'mantle', 'clutch']],
          hints: ['Fuel before flame.', 'Rotation last.'],
          reveal: 'Valve, mantle, clutch.',
        },
      },
    ],
    talks: [
      {
        id: 'kit', lines: [line('Kit', "Move, Wren. I'm not Silas. I don't want anyone hurt.")],
        choices: [
          { id: 'bluff', label: "[Bluff] Maren's on her way.", reply: 'Kit hesitates. Footsteps on the stair below: Maren.' },
          { id: 'plead', label: "[Plead] Bram's already talked.", reply: 'Kit\'s face crumples. Footsteps on the stair below: Maren.' },
        ],
      },
      {
        id: 'juno', requires: { decision: 'D3', choice: 'TELL' },
        lines: [N('From the harbour: a torch. Flash, flash... pause. Juno.')],
        choices: [{ id: 'ok', label: 'Answer her', reply: 'You know the rhythm now.' }],
      },
    ],
    theory: { question: "Where is Ida's last plate?", options: ['In the lens frame', 'In the satchel', 'Lost in the storm'] },
  },
  {
    day: 29,
    title: 'The Final Plate',
    act: 'V — The Last Light',
    date: 'Mon 1 Nov 1999',
    location: 'The lamp room at dawn after the storm. The lit lens, and a plate set in the lens frame.',
    objective: "Read Ida's final plate and reconstruct the whole night.",
    mood: 'dawn',
    opening: [N('Dawn. The lamp turns. Behind prism 7, a merrowite tile.')],
    closing: [N('The Chapel Hall notice: "Extraordinary meeting, Tues 2 Nov, 7 pm. Final objections to demolition."')],
    props: [
      prop('prisms', 'Prisms A–C', 10, 20, 40, 40, 'Three prisms on brass pivots.'),
      wall('frame', 'Lens frame', 56, 14, 22, 50),
      prop('lamp', 'Lamp', 26, 66, 20, 20, 'Burning steadily.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 1 Nov 1999' },
      { id: 's-1183', label: 'Nov 1983' },
    ],
    traces: [
      trace('T1', 'present', 66, 56, 'E29-2', 'the lens frame, lower'),
      trace('T2', 's-1183', 66, 30, 'E29-1', 'the lens frame, upper'),
    ],
    cards: [
      card('E29-1', 'afterimage', 'The final plate', 'Nov 1983: "Wren — I relit the light. I chose to keep you safe instead of keeping you. It was the wrong choice and the only one. Make them tell the truth. Then go and live. Love, Mum."', 'K12'),
      card('E29-2', 'present', 'Inscription', '"I.V. 1983 — For W."'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P29-A', title: 'Prism route', maxAttempts: null,
        config: {
          type: 'PRISM',
          c: { prompt: 'Rotate prisms A, B and C so the beam reaches the plate.', prisms: ['A', 'B', 'C'], positions: [0, 90, 180, 270], target: 'The plate' },
        },
        solution: {
          accept: [['90', '0', '270']],
          hints: ['The beam enters A from the left and must turn up.', 'A turns it up, B passes it straight, C turns it back towards the frame.'],
          reveal: 'A = 90°, B = 0°, C = 270°.',
        },
      },
      {
        id: 'P29-B', title: 'The Grand Reconstruction', maxAttempts: 3, keystone: 'K12',
        config: {
          type: 'RECON',
          c: {
            text: 'At {0} {1} switched off the light so the {2} could run, on {3}\'s orders. Ida was struck on the stair, relit the light at {4}, and was hidden by {5}.',
            blanks: [POOL, POOL, POOL, POOL, POOL, POOL],
          },
        },
        solution: {
          accept: [['22:07', 'Silas Rook', 'winch', 'Alder Corran', '22:48', 'Tomas Quill']],
          partialCount: true,
          hints: ['Every answer is in your Keystones.', 'K1, K5, K7, K10, K2, K9.'],
          reveal: 'At 22:07 Silas Rook switched off the light so the winch could run, on Alder Corran\'s orders. Ida was struck on the stair, relit the light at 22:48, and was hidden by Tomas Quill.',
        },
      },
    ],
    talks: [
      {
        id: 'speech', lines: [N('What will you say tomorrow?')],
        choices: [
          { id: 'everything', label: 'Everything', reply: 'You write it all down.', effect: { flag: 'speech:everything' } },
          { id: 'enough', label: 'Enough', reply: 'Enough to stop them.', effect: { flag: 'speech:enough' } },
          { id: 'proof', label: 'Only what I can prove', reply: 'Only the light. Only the stone.', effect: { flag: 'speech:proof' } },
        ],
      },
    ],
    theory: { question: 'Which ending will the community reach?', options: ['The light returns', 'The lantern kept', 'Dark water'] },
  },
  {
    day: 30,
    title: 'The Council',
    act: 'V — The Last Light',
    date: 'Tue 2 Nov 1999',
    location: 'The Chapel Hall, evening: full benches, the council table, Corran in the chair.',
    objective: 'Convince the council and the island, using the evidence you have verified.',
    mood: 'interior',
    opening: [line('Corran', 'Miss Vance has asked to speak. Briefly, I hope.'), W('I have something to show you. It\'s been in the walls for twenty years.')],
    closing: [N('3 Nov 1999, 07:00. The tower at dawn.')],
    props: [
      prop('table', 'Council table', 30, 14, 40, 18, 'Corran in the chair, the councillors either side.'),
      wall('pillar', 'Merrowite pillar', 6, 10, 14, 70),
      prop('benches', 'Benches', 26, 54, 64, 30, 'Maren at the door. Rose and Juno. Agnes. Bram at the back.'),
    ],
    strata: [{ id: 'present', label: 'Present · 2 Nov 1999' }],
    traces: [trace('T1', 'present', 50, 22, 'E30-1', 'the council table')],
    cards: [card('E30-1', 'present', 'The motion', '"That the demolition of Merrow Point Light proceed at dawn on 3 November."')],
    copies: ['E2-3', 'E10-2', 'E5-1', 'E26-3', 'E11-1', 'E13-2', 'E16-1', 'E18-2', 'E17-2', 'E24-2'],
    puzzles: [
      {
        id: 'P30-A1', title: 'Round 1', maxAttempts: 3, requires: { decision: 'D2', choice: 'REFUSE' },
        config: { type: 'CONTRA', c: { speaker: 'Corran', claim: '"The lamp failed."', pick: 1 } },
        solution: { accept: [['E2-3'], ['E10-2']], hints: ['K1 or K3.', 'The hand on the lever.'], reveal: 'K1: the gloved hand on the lever at 22:07.' },
      },
      {
        id: 'P30-A2', title: 'Round 2', maxAttempts: 3, requires: { decision: 'D2', choice: 'REFUSE' },
        config: { type: 'CONTRA', c: { speaker: 'A councillor', claim: '"Ida Vance was negligent."', pick: 1 } },
        solution: { accept: [['E5-1'], ['E26-3']], hints: ['K2 or K11.', 'Who relit the lamp?'], reveal: 'K2: Ida relit the light at 22:48.' },
      },
      {
        id: 'P30-A3', title: 'Round 3', maxAttempts: 3, requires: { decision: 'D2', choice: 'REFUSE' },
        config: { type: 'CONTRA', c: { speaker: 'Corran', claim: '"No one was in the cove."', pick: 1 } },
        solution: { accept: [['E11-1'], ['E13-2'], ['E16-1']], hints: ['K4, K6 or K7.', 'The harbour ledger.'], reveal: 'K4: the Gannet out at 21:30 to the cove.' },
      },
      {
        id: 'P30-A4', title: 'Round 4', maxAttempts: 3, requires: { decision: 'D2', choice: 'REFUSE' },
        config: { type: 'CONTRA', c: { speaker: 'A councillor', claim: '"The inquiry was independent."', pick: 1 } },
        solution: { accept: [['E18-2'], ['E26-3']], hints: ['K8 or K11.', 'Follow the money.'], reveal: 'K8: £12,000 to Penhale.' },
      },
      {
        id: 'P30-A5', title: 'Round 5', maxAttempts: 3, requires: { decision: 'D2', choice: 'REFUSE' },
        config: { type: 'CONTRA', c: { speaker: 'Corran', claim: '"I was not on the island."', pick: 1 } },
        solution: { accept: [['E17-2'], ['E24-2']], hints: ['The sea cave, or the confession.', 'A pocket watch at 22:22.'], reveal: 'Corran at the sea cave at 22:22.' },
      },
    ],
    talks: [
      {
        id: 'bound', requires: { decision: 'D2', choice: 'ACCEPT' },
        lines: [N('The contract binds you. You stand, look at Corran, and say nothing.')],
        choices: [{ id: 'leave', label: 'Leave the hall', reply: 'The door closes behind you. The tower is yours now. The truth is yours alone.' }],
      },
    ],
    theory: { question: 'Was the ending fair?', options: ['Yes', 'No', 'It was honest'] },
  },
];

