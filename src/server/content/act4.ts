// Act IV — The Survivors (Levels 19-24). SERVER ONLY.
import { card, line, N, prop, trace, W, wall, type LevelDef } from './schema';

export const ACT4: LevelDef[] = [
  {
    day: 19,
    title: 'The Memorial',
    act: 'IV — The Survivors',
    date: 'Fri 22 Oct 1999',
    location: 'The Halcyon memorial on the harbour wall: a merrowite stone with eleven names.',
    objective: 'Understand who survived the wreck, and why Bram leaves flowers.',
    mood: 'coast',
    opening: [line('Juno', 'Agnes sent these. Survivor stories from the Packet. She says you\'ll want them.')],
    closing: [N('The matchbook: K.A. meets someone at the Saltmere on Saturdays. The day Corran asked you to come.')],
    props: [
      wall('stone', 'Memorial stone', 30, 10, 30, 56),
      prop('flowers', 'Flowers', 34, 70, 20, 14, 'Fresh. Someone comes every week.'),
      prop('bench', 'Bench', 66, 64, 26, 16, 'A matchbook has been dropped under it.'),
      prop('bram', 'Bram', 76, 18, 14, 36, '"Go away, Vance girl."'),
    ],
    strata: [
      { id: 'present', label: 'Present · 22 Oct 1999' },
      { id: 's-1181', label: 'Nov 1981 · unveiling' },
      { id: 's-1996', label: 'Nov 1996 · 23:00' },
    ],
    traces: [
      trace('T1', 'present', 44, 30, 'E19-1', 'the memorial stone, names'),
      trace('T2', 's-1996', 48, 54, 'E19-3', 'the base of the stone'),
      trace('T3', 'present', 78, 74, 'E19-4', 'under the bench'),
    ],
    cards: [
      card('E19-1', 'present', 'Eleven names', 'Including "Owen Fairlie, Master".'),
      card('E19-2', 'document', 'Survivor accounts', 'Four accounts from the Merrow Packet. One: "The light went out and the skipper swore and held course."'),
      card('E19-3', 'afterimage', 'Bram at night', 'Nov 1996. Bram kneels at the stone, a bottle beside him.'),
      card('E19-4', 'present', 'Matchbook', '"Saltmere Hotel". Inside: "K.A. — Sat".'),
    ],
    copies: ['E14-2', 'E16-1'],
    puzzles: [
      {
        id: 'P19-A', title: 'Match the accounts', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Match each survivor account to where that survivor was on the ferry.',
            items: [
              { id: 'a3', label: '"Spray in my face, and the black rocks coming at the bow."' },
              { id: 'a1', label: '"The skipper was beside me at the wheel when the light went."' },
              { id: 'a4', label: '"I watched our wake. The light behind us was gone."' },
              { id: 'a2', label: '"I could see the skipper\'s back through the glass."' },
            ],
            slots: ['Bridge', 'Saloon', 'Foredeck', 'Stern'],
          },
        },
        solution: {
          accept: [['a1', 'a2', 'a3', 'a4']],
          hints: ['Who could see the skipper, and from where?', 'The bow is at the front; the wake is at the back.'],
          reveal: 'Bridge: beside the skipper. Saloon: saw his back. Foredeck: the rocks at the bow. Stern: the wake.',
        },
      },
      {
        id: 'P19-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: { text: 'Bram leaves flowers because he {0}.', blanks: [['was on the crew that night', 'lost family on the ferry', 'is paid to']] },
        },
        solution: {
          accept: [['was on the crew that night']],
          hints: ['Where have you seen a short, bearded man before?', 'The pithead workers and the splice.'],
          reveal: 'Bram was on the crew that night.',
        },
      },
    ],
    talks: [
      {
        id: 'bram', lines: [line('Bram', 'Go away, Vance girl.')],
        choices: [
          { id: 'reassure', label: "[Reassure] I'm not here to hurt you.", reply: 'Bram looks at you, then away. He drops something as he goes.', effect: { rel: { bram: 1 } } },
          { id: 'press', label: '[Press] You were there.', reply: 'Bram goes white. He hurries off, and drops something.', effect: { rel: { bram: -1 } } },
        ],
      },
    ],
    theory: { question: 'Will Bram talk?', options: ['Yes, soon', 'Only when it is too late', 'Never'] },
  },
  {
    day: 20,
    title: 'The Offer',
    act: 'IV — The Survivors',
    date: 'Sat 23 Oct 1999',
    location: 'The Saltmere Hotel lounge: a fire, a bar with a merrowite top, Corran and Kit at a corner table.',
    objective: 'Read the offer carefully and decide.',
    mood: 'interior',
    opening: [line('Corran', 'The cottage, Miss Vance. Freehold. Your mother\'s home, yours. All I ask is in clause four.')],
    closing: [N('That night a letter arrives from the Calder Quay hospice: "Gull Hollow. Look by the hearth. Forgive me. — T.Q."')],
    props: [
      prop('contract', 'Contract', 40, 60, 22, 22, 'Five clauses.'),
      wall('bar', 'Bar top', 6, 40, 30, 20),
      prop('fire', 'Fire', 70, 22, 22, 30, 'The fire crackles. Corran waits.'),
      prop('kit', 'Kit Ashby', 72, 60, 14, 26, 'Thin, clean-shaven, glasses. He will not meet your eye.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 23 Oct 1999' },
      { id: 's-1016', label: '16 Oct 1999 · 20:30' },
    ],
    traces: [
      trace('T1', 's-1016', 20, 48, 'E20-2', 'the bar top'),
      trace('T2', 'present', 48, 68, 'E20-1', 'the contract, clause 4'),
      trace('T3', 'present', 54, 74, 'E20-3', 'the contract, clause 5'),
    ],
    cards: [
      card('E20-1', 'document', 'Clause 4', '"The Vendor shall surrender all plates, instruments and devices relating to Merrow Point Light."'),
      card('E20-2', 'afterimage', 'Kit sketching the Lens', '16 Oct. Kit sketches the Lens. Beside it, in his hand: "destroy".'),
      card('E20-3', 'document', 'Clause 5', 'The gift is conditional on the demolition proceeding "or such alternative works as the Council may approve".'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P20-A', title: 'The trap clause', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: 'Corran: "There\'s nothing hidden in it."', pick: 2 } },
        solution: {
          accept: [['E20-1', 'E20-2']], unordered: true,
          hints: ['One clause, and one afterimage.', 'What does Kit plan to do with the Lens?'],
          reveal: 'Clause 4 plus Kit\'s note "destroy": the offer is a way to destroy the Lens.',
        },
      },
      {
        id: 'P20-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: { text: 'The offer is really meant to get {0} destroyed.', blanks: [['the Lens and the plates', 'the cottage', 'the memorial']] },
        },
        solution: {
          accept: [['the Lens and the plates']],
          hints: ['Clause 4.', '"All plates, instruments and devices."'],
          reveal: 'The offer is meant to get the Lens and the plates destroyed.',
        },
      },
    ],
    talks: [],
    decision: {
      id: 'D2',
      prompt: 'Corran slides the pen across the table.',
      options: [
        { id: 'REFUSE', label: "[Refuse] My mother's memory isn't for sale.", reply: 'Corran: "Then I\'m sorry for what happens."' },
        { id: 'ACCEPT', label: '[Accept] Sign.', reply: "Wren: \"It's what she'd want. Isn't it?\"" },
      ],
      defaultChoice: 'REFUSE',
    },
    theory: { question: 'Should Wren have taken the deal?', options: ['Yes', 'No', 'It depends what happens next'] },
  },
  {
    day: 21,
    title: 'Gull Hollow',
    act: 'IV — The Survivors',
    date: 'Sun 24 Oct 1999',
    location: "Gull Hollow: Tomas Quill's empty cottage on the north shore. Two blue mugs on the shelf.",
    objective: 'Find out who else lived at Gull Hollow.',
    mood: 'interior',
    opening: [W('Two mugs.'), N('Blue enamel. Chipped on the rim.')],
    closing: [N('Three miles. She was three miles away.')],
    props: [
      wall('hearth', 'Hearth', 30, 16, 34, 50),
      prop('shelf', 'Shelf mugs', 6, 18, 18, 18, 'Two blue enamel mugs. One has "I.V." scratched on the base.'),
      prop('bed', 'Box bed', 70, 30, 26, 46, 'Under the pillow: a child\'s drawing of a lighthouse.'),
      prop('chairs', 'Two chairs', 8, 62, 18, 22, 'Two chairs by the fire.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 24 Oct 1999' },
      { id: 's-1179', label: 'Nov 1979' },
      { id: 's-0680', label: 'Jun 1980' },
      { id: 's-0381', label: 'Mar 1981' },
      { id: 's-1183', label: 'Nov 1983' },
    ],
    traces: [
      trace('T1', 's-1179', 40, 30, 'E21-1', 'the hearth, upper left'),
      trace('T2', 's-0680', 54, 40, 'E21-2', 'the hearth, right'),
      trace('T3', 's-0381', 44, 54, 'E21-3', 'the hearth, centre'),
      trace('T4', 's-1183', 56, 22, 'E21-4', 'the hearth, top right'),
      trace('T5', 'present', 14, 26, 'E21-5', 'the shelf'),
      trace('O1', 'present', 84, 52, 'O21-1', 'the box bed', false),
    ],
    cards: [
      card('E21-1', 'afterimage', 'Bandaged woman', 'Nov 1979. A bandaged woman in the box bed.'),
      card('E21-2', 'afterimage', 'Woman reading', 'Jun 1980. The same woman reads by the lamp, drinking from a blue mug.'),
      card('E21-3', 'afterimage', 'Woman with a tile', 'Mar 1981. The woman polishes a stone tile, a pencil in her hair. Ida.', 'K9'),
      card('E21-4', 'afterimage', 'Tomas alone', 'Nov 1983. Tomas alone, head in his hands.'),
      card('E21-5', 'present', 'Second blue mug', '"I.V." scratched on the base.'),
      card('O21-1', 'present', "Your drawing", 'The same crayon lighthouse as the one behind the dresser. She kept one of yours.'),
    ],
    copies: ['E1-3'],
    puzzles: [
      {
        id: 'P21-A', title: 'Identity proof', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: 'Notebook: "Ida drowned on 3 November 1979."', pick: 2 } },
        solution: {
          accept: [['E21-2', 'E21-3'], ['E21-2', 'E21-5'], ['E21-3', 'E21-5']], unordered: true,
          hints: ['Look for the things that were only Ida\'s.', 'The blue mug, the pencil in the hair, the initials.'],
          reveal: 'Any two of: the woman with the blue mug (1980), the woman with a pencil in her hair (1981), the "I.V." mug.',
        },
      },
      {
        id: 'P21-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K9',
        config: {
          type: 'RECON',
          c: { text: 'Ida lived at Gull Hollow until at least {0}, hidden by {1}.', blanks: [['1979', '1981', '1983'], ['Tomas Quill', 'Agnes', 'Maren']] },
        },
        solution: {
          accept: [['1983', 'Tomas Quill']],
          near: [{ answer: ['1981', 'Tomas Quill'], message: 'Look at the last stratum again.' }],
          hints: ['Dial through every stratum to the last one.', 'Whose cottage is this?'],
          reveal: 'Ida lived at Gull Hollow until at least 1983, hidden by Tomas Quill.',
        },
      },
    ],
    talks: [
      {
        id: 'feel', lines: [N('What do you write?')],
        choices: [
          { id: 'furious', label: 'Furious', reply: 'You press so hard the pencil snaps.', effect: { flag: 'feel:furious' } },
          { id: 'numb', label: 'Numb', reply: 'You write nothing for a long time.', effect: { flag: 'feel:numb' } },
          { id: 'relieved', label: 'Relieved', reply: '"She lived." You underline it twice.', effect: { flag: 'feel:relieved' } },
        ],
      },
    ],
    theory: { question: "Why didn't Ida come back for Wren?", options: ['She was afraid', 'She was protecting Wren', 'She could not remember'] },
  },
  {
    day: 22,
    title: 'The North Shingle',
    act: 'IV — The Survivors',
    date: 'Mon 25 Oct 1999',
    location: 'The north shingle: a long grey beach below the headland, large merrowite boulders.',
    objective: 'Find out how Ida reached Gull Hollow.',
    mood: 'dawn',
    opening: [line('Juno', 'Gran made tea. Thermos. Don\'t tell her I said you\'re all right.')],
    closing: [line('Juno', "There's a ladder to the loft at Gull Hollow. I wasn't snooping. Much.")],
    props: [
      wall('b1', 'Boulder 1', 4, 40, 20, 30),
      wall('b2', 'Boulder 2', 28, 46, 20, 28),
      wall('b3', 'Boulder 3', 52, 40, 20, 30),
      wall('b4', 'Boulder 4', 76, 46, 20, 28),
      prop('float', 'Fishing float', 40, 80, 12, 10, '"Kittiwake – T.Q."'),
    ],
    strata: [
      { id: 'present', label: 'Present · 25 Oct 1999' },
      { id: 's-0605', label: '4 Nov 1979 · 06:05' },
      { id: 's-0610', label: '4 Nov 1979 · 06:10' },
      { id: 's-0620', label: '4 Nov 1979 · 06:20' },
      { id: 's-0900', label: '4 Nov 1979 · 09:00' },
      { id: 's-1200', label: '4 Nov 1979 · 12:00' },
      { id: 's-1630', label: '4 Nov 1979 · 16:30' },
    ],
    traces: [
      trace('T1', 's-0610', 14, 52, 'E22-1', 'boulder 1'),
      trace('T2', 's-0605', 38, 58, 'E22-2', 'boulder 2'),
      trace('T3', 's-0620', 62, 52, 'E22-3', 'boulder 3'),
      trace('T4', 'present', 46, 84, 'E22-4', 'the fishing float'),
      trace('O1', 'present', 86, 80, 'O22-1', 'the tideline, right', false),
    ],
    cards: [
      card('E22-1', 'afterimage', 'Ida between the boulders', '06:10. Ida lying between the boulders.'),
      card('E22-2', 'afterimage', 'A boat beaching', "06:05. A small boat beaching: the Kittiwake."),
      card('E22-3', 'afterimage', 'Tomas carrying Ida', '06:20. Tomas carries Ida up towards Gull Hollow.'),
      card('E22-4', 'present', 'Fishing float', '"Kittiwake – T.Q."'),
      card('O22-1', 'present', 'Flare casing', 'A lifeboat flare casing, 1979 pattern.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P22-A', title: 'Dawn strata', maxAttempts: null,
        config: { type: 'DIAL', c: { question: 'This face of the boulders is in shadow all day. Which strata hold the rescue? (Choose every one.)', multi: true } },
        solution: {
          accept: [['s-0605', 's-0610', 's-0620']], unordered: true,
          hints: ['Only light writes on the stone. In daylight this face is shaded.', 'The beam Ida relit swept the shingle until dawn.'],
          reveal: '06:05, 06:10 and 06:20: the strata lit by the lighthouse beam. The light Ida relit recorded her own rescue.',
        },
      },
      {
        id: 'P22-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'Ida was found at {0} by {1} and carried to {2}.',
            blanks: [['06:10', '22:58', '12:00'], ['Tomas', 'Silas', 'Harold'], ['Gull Hollow', 'the harbour', 'the lighthouse']],
          },
        },
        solution: {
          accept: [['06:10', 'Tomas', 'Gull Hollow']],
          hints: ['When was she lying between the boulders?', 'Whose float is it?'],
          reveal: 'Ida was found at 06:10 by Tomas and carried to Gull Hollow.',
        },
      },
    ],
    talks: [],
    theory: { question: 'What was Ida doing with the stone tiles?', options: ['Recording messages', 'Selling them', 'Hiding evidence'] },
  },
  {
    day: 23,
    title: 'The Plates',
    act: 'IV — The Survivors',
    date: 'Tue 26 Oct 1999',
    location: 'The Gull Hollow loft: a bench, lens-grinding tools, nine polished merrowite plates in a rack.',
    objective: "Put Ida's plates in order and read her messages.",
    mood: 'interior',
    opening: [N('Nine plates. On each, a stratum of Ida holding a handwritten card to the stone.')],
    closing: [N('Plate 2 names Silas. Silas drank himself to death in 1991. Men like that leave something behind.')],
    props: [
      wall('rack', 'Plate rack', 8, 14, 52, 50),
      prop('letters', 'Letters', 66, 20, 26, 20, 'Tied with string. Dozens, never posted.'),
      prop('bench', 'Bench and tools', 64, 52, 30, 26, 'Lens-grinding tools. A blueprint of the Lens.'),
      prop('lamp', 'Paraffin lamp', 22, 70, 12, 16, 'Still half full.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 26 Oct 1999' },
      { id: 's-plates', label: '1980–1983 (plates)' },
    ],
    traces: [
      trace('T1', 's-plates', 32, 38, 'E23-1', 'the plate rack'),
      trace('T2', 'present', 78, 30, 'E23-2', 'the letters'),
      trace('O1', 'present', 80, 66, 'O23-1', 'the bench', false),
    ],
    cards: [
      card('E23-1', 'afterimage', "Ida's plates", 'Nine messages: "Wren, I\'m alive." "Silas Rook did it." "Corran was there." "Bell & Penhale lied." "Proof is in the stone." "They said they\'d hurt you." "When you are 18 I\'ll come." "I\'m sorry it\'s taking so long." "Last plate is in the light."'),
      card('E23-2', 'document', 'A letter, 1982', '"Every week I write, and every week I don\'t post it, because Silas would know."'),
      card('O23-1', 'present', 'Lens blueprint', 'The original drawing of the Lumen Lens, in Ida\'s hand.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P23-A', title: 'Plate order', maxAttempts: null,
        config: {
          type: 'SEQ',
          c: {
            instruction: 'Order the plates from oldest to newest. Older plates are fainter (brightness 1 is the faintest), and her bandage heals over time.',
            items: [
              { id: 'p5', label: '"Proof is in the stone." · brightness 5' },
              { id: 'p2', label: '"Silas Rook did it." · brightness 2 · bandaged' },
              { id: 'p8', label: '"I\'m sorry it\'s taking so long." · brightness 8' },
              { id: 'p1', label: '"Wren, I\'m alive." · brightness 1 · bandaged' },
              { id: 'p6', label: '"They said they\'d hurt you." · brightness 6' },
              { id: 'p3', label: '"Corran was there." · brightness 3' },
              { id: 'p9', label: '"Last plate is in the light." · brightness 9' },
              { id: 'p4', label: '"Bell & Penhale lied." · brightness 4' },
              { id: 'p7', label: '"When you are 18 I\'ll come." · brightness 7' },
            ],
          },
        },
        solution: {
          accept: [['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9']],
          hints: ['Faintest is oldest.', 'Brightness 1 to 9.'],
          reveal: 'Brightness 1 to 9, in order.',
        },
      },
      {
        id: 'P23-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'Ida stayed hidden because {0}, and her last plate is {1}.',
            blanks: [['she was threatened with harm to Wren', "she didn't care", 'she had lost her memory'], ['in the light (the lens)', 'in the sea', 'with Tomas']],
          },
        },
        solution: {
          accept: [['she was threatened with harm to Wren', 'in the light (the lens)']],
          hints: ['Plate 6.', 'Plate 9.'],
          reveal: 'Ida stayed hidden because she was threatened with harm to Wren, and her last plate is in the light.',
        },
      },
    ],
    talks: [
      {
        id: 'letters', lines: [N('The letters are all addressed to you.')],
        choices: [
          { id: 'now', label: 'Read all the letters now', reply: 'You read until the light goes.' },
          { id: 'later', label: 'Later', reply: 'You tie the string again, carefully.' },
        ],
      },
    ],
    theory: { question: 'Where in the light is the last plate?', options: ['In the lens frame', 'Under the lamp', 'In the gallery'] },
  },
  {
    day: 24,
    title: 'The Net Loft',
    act: 'IV — The Survivors',
    date: 'Wed 27 Oct 1999',
    location: 'The Rook net loft above the boatshed: nets, buoys, a merrowite chimney breast, a cot.',
    objective: 'Find what Silas left behind.',
    mood: 'night',
    opening: [line('Maren', "Dad's loft. I haven't been up here since the funeral.")],
    closing: [N('That night the phone box by the harbour rings as you pass.')],
    props: [
      wall('chimney', 'Chimney breast', 30, 8, 36, 64),
      prop('cot', 'Cot', 70, 56, 26, 24, 'Empty bottles under it.'),
      prop('nets', 'Nets', 4, 20, 22, 50, 'A photo is tucked into the mesh.'),
      prop('maren', 'Maren', 72, 14, 12, 36, 'Maren, very still.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 27 Oct 1999' },
      { id: 's-0390', label: 'Mar 1990 · 23:40' },
    ],
    traces: [
      trace('T1', 's-0390', 48, 40, 'E24-1', 'the chimney breast'),
      trace('O1', 'present', 14, 40, 'O24-1', 'the nets', false),
    ],
    cards: [
      card('E24-1', 'afterimage', 'Silas writing', 'Mar 1990. Silas writes at the cot by lamplight, then prises out a stone in the chimney breast: fifth row, third from the left.'),
      card('E24-2', 'document', "Silas's confession", '"I put the light out on Mr Corran\'s order. I struck the keeper on the stair. She did not drink. Harold Bell was paid by Mr Corran. Kit Ashby and Bram Tully were with me. God forgive me, the ferry."', 'K10'),
      card('E24-3', 'present', 'The other glove', 'The left glove of the riveted pair, tucked in with the confession.'),
      card('O24-1', 'present', 'Photograph', 'You and Maren, aged seven and nine, on the harbour wall.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P24-A', title: 'The loose stone', maxAttempts: null,
        config: { type: 'SWEEP', c: { prompt: 'Match the afterimage to the wall and tap the stone Silas prised out.', rows: 6, cols: 5, pattern: 'chimney' } },
        solution: {
          accept: [['r5c3']],
          hints: ['Read the afterimage card.', 'Fifth row down, third from the left.'],
          reveal: 'Row 5, column 3.',
        },
      },
      {
        id: 'P24-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K10',
        config: {
          type: 'RECON',
          c: {
            text: 'Silas confessed that he acted on {0} orders, and that {1} were with him.',
            blanks: [["Alder Corran's", "Harold Bell's", 'his own'], ['Kit Ashby and Bram Tully', 'Tomas and Owen', 'no one']],
          },
        },
        solution: {
          accept: [["Alder Corran's", 'Kit Ashby and Bram Tully']],
          hints: ['Read the confession.', '"On Mr Corran\'s order."'],
          reveal: "Silas acted on Alder Corran's orders, with Kit Ashby and Bram Tully.",
        },
      },
    ],
    talks: [
      {
        id: 'maren', requires: { decision: 'D1', choice: 'TRUST' },
        lines: [line('Maren', '(reading) "...God forgive me, the ferry." Dad.')],
        choices: [
          { id: 'hand', label: "[Reassure] Hold Maren's hand.", reply: 'She lets you.', effect: { rel: { maren: 1 } } },
          { id: 'space', label: '[Leave] Give her space.', reply: 'You go down the ladder and wait by the boat.' },
        ],
      },
      {
        id: 'handover', requires: { decision: 'D1', choice: 'HOLD' },
        lines: [N('You read it alone. Then Maren comes up the ladder.'), line('Maren', 'What is that?')],
        choices: [
          { id: 'give', label: 'Hand it to her.', reply: 'She reads it twice. "You knew. You knew at the boatshed."', effect: { rel: { maren: -1 } } },
        ],
      },
    ],
    theory: { question: 'Will Kit and Bram face justice?', options: ['Both', 'Only Kit', 'Neither'] },
  },
];
