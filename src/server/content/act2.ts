// Act II — The Inquiry (Levels 7-12). SERVER ONLY.
import { card, line, N, prop, trace, W, wall, type LevelDef } from './schema';

export const ACT2: LevelDef[] = [
  {
    day: 7,
    title: "The Constable's Office",
    act: 'II — The Inquiry',
    date: 'Sun 10 Oct 1999',
    location: "The back room of the constable's office. A case box labelled HALCYON 1979.",
    objective: "Find the lie in Constable Harold Bell's 1979 statement.",
    mood: 'interior',
    opening: [
      line('Maren', "Ten minutes. I didn't let you in here."),
      N('Harold Bell\'s statement, four claims, typed and signed.'),
    ],
    closing: [N('The property list mentions "one letter, Lights Board, returned". Returned by whom? Agnes runs the post office.')],
    props: [
      prop('box', 'Case box HALCYON 1979', 8, 50, 24, 26, 'The statement, photographs of the wreck, a property list.'),
      wall('rear', 'Rear wall', 36, 8, 40, 44),
      prop('cabinet', 'Filing cabinet', 82, 30, 14, 50, 'Locked.'),
      prop('maren', 'Maren', 40, 60, 12, 30, 'Maren watches the door.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 10 Oct 1999' },
      { id: 's-1105', label: '5 Nov 1979 · 10:00' },
      { id: 's-1107', label: '7 Nov 1979 · 14:00' },
    ],
    traces: [
      trace('T1', 's-1105', 48, 30, 'E7-2', 'the rear wall, left of centre'),
      trace('T2', 's-1107', 66, 24, 'E7-3', 'the rear wall, right'),
    ],
    cards: [
      card('E7-1', 'document', 'Bell statement', '(a) "Lamp failed at 21:50." (b) "Keeper was absent, intoxicated." (c) "No vessels in Corran Cove." (d) "Keeper walked into the sea."'),
      card('E7-2', 'afterimage', 'Harold writing', 'Harold Bell writes the statement left-handed. A silver cuff button.'),
      card('E7-3', 'afterimage', 'The man with the cane', 'A man in a camel coat watches Harold write. Face out of frame. A silver-topped cane.'),
    ],
    copies: ['E2-2', 'E2-3', 'E4-2', 'E5-3'],
    puzzles: [
      {
        id: 'P7-A1', title: 'Claim (a)', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: '(a) "Lamp failed at 21:50."', pick: 1, allowNone: true } },
        solution: {
          accept: [['E2-2'], ['E2-3']],
          hints: ['You saw the lamp at 21:50 in the lamp room.', 'Either the lamp lit at 21:50, or the hand on the lever at 22:07.'],
          reveal: 'The lamp was lit at 21:50 (and switched off by hand at 22:07).',
        },
      },
      {
        id: 'P7-A2', title: 'Claim (b)', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: '(b) "Keeper was absent, intoxicated."', pick: 1, allowNone: true } },
        solution: {
          accept: [['NONE']],
          hints: ['Do you have any card about drink?', 'Not every lie can be disproved yet.'],
          reveal: 'No evidence yet. You will find it later.',
        },
      },
      {
        id: 'P7-A3', title: 'Claim (c)', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: '(c) "No vessels in Corran Cove."', pick: 1, allowNone: true } },
        solution: {
          accept: [['E4-2']],
          hints: ['What did Ida see from the watch room?', '"Gn lights in cove."'],
          reveal: "Ida's final log entry: Gannet lights in the cove.",
        },
      },
      {
        id: 'P7-A4', title: 'Claim (d)', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: '(d) "Keeper walked into the sea."', pick: 1, allowNone: true } },
        solution: {
          accept: [['E5-3']],
          hints: ['Where did the path figure go?', 'North to the shingle, alive.'],
          reveal: 'At 22:58 Ida turned north at the cliff fork, alive.',
        },
      },
      {
        id: 'P7-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'The statement was written by {0}, the same left-handed man who {1}.',
            blanks: [['Harold Bell', 'Maren', 'Silas'], ['tore the log page', 'switched off the light', 'found Ida']],
          },
        },
        solution: {
          accept: [['Harold Bell', 'tore the log page']],
          hints: ['Whose signature is on the statement?', 'Left hand, silver cuff button: where have you seen that?'],
          reveal: 'Harold Bell wrote it: the same left-handed man who tore the log page.',
        },
      },
    ],
    talks: [
      {
        id: 'maren', lines: [line('Maren', 'Found what you wanted?')],
        choices: [
          { id: 'show', label: '[Show evidence] The light was switched off by hand.', reply: 'Maren goes quiet. "That proves nothing about who."' },
          { id: 'thank', label: '[Thank her] Thanks for the ten minutes.', reply: '"Nine. Out."', effect: { rel: { maren: 1 } } },
        ],
      },
    ],
    theory: { question: 'Who is the man with the cane?', options: ['A councillor', 'A quarry owner', 'An inspector'] },
  },
  {
    day: 8,
    title: 'The Post Office',
    act: 'II — The Inquiry',
    date: 'Mon 11 Oct 1999',
    location: 'The post office: a counter, pigeonholes, a sorting wall of merrowite.',
    objective: "Prove that Ida's warning letter was posted and intercepted.",
    mood: 'interior',
    opening: [line('Agnes', "Wren Vance. You've your mother's way of standing in a doorway.")],
    closing: [line('Agnes', 'If you want the rest of the lie, it was told in the Chapel Hall. February 1980.')],
    props: [
      wall('sorting', 'Sorting wall', 6, 8, 40, 50),
      prop('sack', 'Mail sack', 52, 20, 12, 30, 'A 1979 "Merrow" postmark on a torn label.'),
      prop('counter', 'Counter', 40, 64, 46, 20, 'A brass bell. You ring it. Agnes sighs.'),
      prop('agnes', 'Agnes', 70, 26, 14, 34, 'Agnes Pryce, postmistress since 1971.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 11 Oct 1999' },
      { id: 's-1600', label: '22 Oct 1979 · 16:00' },
      { id: 's-1730', label: '22 Oct 1979 · 17:30' },
    ],
    traces: [
      trace('T1', 's-1600', 20, 30, 'E8-1', 'the sorting wall, left'),
      trace('T2', 's-1730', 38, 40, 'E8-2', 'the sorting wall, right'),
      trace('O1', 'present', 58, 34, 'O8-1', 'the mail sack', false),
    ],
    cards: [
      card('E8-1', 'afterimage', 'Ida posting the letter', '22 Oct 1979, 16:00. Ida hands Agnes a letter addressed to the Lights Board.'),
      card('E8-2', 'afterimage', 'The letter taken', '22 Oct 1979, 17:30. A left hand with a silver cuff button takes it from the sack.'),
      card('E8-3', 'document', "Ida's letter", '22 Oct 1979: "Persistent tremors beneath the tower... cracks in the undercroft... I believe there is unlicensed working beneath Merrow Point."'),
      card('E8-4', 'dialogue', "Agnes's admission", '"I found it in 1988, behind the sorting frame. I kept it. I was afraid."'),
      card('O8-1', 'present', 'Postmark', 'MERROW, 22 OCT 1979.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P8-A1', title: 'Present evidence', maxAttempts: 3,
        config: { type: 'DIALOGUE', c: { speaker: 'Agnes', line: '"Ida never posted any letter. I\'d remember."', pick: 1 } },
        solution: {
          accept: [['E8-1']],
          hints: ['Show her the moment it was handed over.', 'The 16:00 afterimage.'],
          reveal: 'Ida posting the letter at 16:00.',
        },
      },
      {
        id: 'P8-A2', title: 'Present evidence', maxAttempts: 3,
        config: { type: 'DIALOGUE', c: { speaker: 'Agnes', line: '"Then... it went out with the post. That\'s all."', pick: 1 } },
        solution: {
          accept: [['E8-2']],
          hints: ['Did it go out with the post?', 'The 17:30 afterimage.'],
          reveal: 'A left hand with a silver cuff button took it from the sack.',
        },
      },
      {
        id: 'P8-B', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'Ida warned the Lights Board about {0}, but the letter was taken by {1}.',
            blanks: [['unlicensed working beneath the tower', 'a drunk keeper', 'storm damage'], ['Harold Bell', 'Agnes', 'Corran']],
          },
        },
        solution: {
          accept: [['unlicensed working beneath the tower', 'Harold Bell']],
          hints: ['Read the letter.', 'Left hand, silver cuff button.'],
          reveal: 'Ida warned about unlicensed working beneath the tower; Harold Bell took the letter.',
        },
      },
    ],
    talks: [
      {
        id: 'agnes', lines: [line('Agnes', 'I should have given it to someone. I know.')],
        choices: [
          { id: 'reassure', label: "[Reassure] You didn't take it. He did.", reply: 'Agnes presses the letter into your hands.', effect: { rel: { agnes: 1 } } },
          { id: 'press', label: '[Press] You kept it eleven years.', reply: 'Agnes flinches, but gives you the letter.', effect: { rel: { agnes: -1 } } },
        ],
      },
    ],
    theory: { question: 'Was Harold acting alone?', options: ['Yes', 'No, someone paid him', 'He was ordered by the mainland'] },
  },
  {
    day: 9,
    title: 'The Inquiry Hall',
    act: 'II — The Inquiry',
    date: 'Tue 12 Oct 1999',
    location: 'The Chapel Hall: rows of chairs, a raised table, a merrowite pillar beside the witness chair.',
    objective: 'Find two points where the inquiry ignored or distorted evidence.',
    mood: 'interior',
    opening: [N('Notices for the demolition vote are pinned at the door. The transcript booklet is on the table.')],
    closing: [N("Rose Fairlie sat there in black. Owen's log came home to her.")],
    props: [
      prop('transcript', 'Transcript booklet', 8, 62, 18, 18, 'Six excerpts from the 1980 inquiry.'),
      wall('pillar', 'Merrowite pillar', 34, 8, 16, 70),
      prop('table', "Chair's table", 56, 30, 36, 18, 'Where Penhale sat.'),
      prop('chairs', 'Front row', 58, 62, 34, 18, 'One chair still has a black ribbon tied to it.'),
      prop('notice', 'Notice board', 6, 12, 20, 26, 'DEMOLITION OF MERROW POINT LIGHT. Final objections: Tues 2 Nov, 7 pm.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 12 Oct 1999' },
      { id: 's-1030', label: '14 Feb 1980 · 10:30' },
      { id: 's-1102', label: '14 Feb 1980 · 11:02' },
      { id: 's-1140', label: '14 Feb 1980 · 11:40' },
    ],
    traces: [
      trace('T1', 'present', 16, 70, 'E9-1', 'the transcript booklet'),
      trace('T2', 'present', 18, 66, 'E9-2', 'the transcript, next page'),
      trace('T3', 's-1102', 42, 30, 'E9-3', 'the pillar, upper'),
      trace('T4', 's-1140', 44, 60, 'E9-4', 'the pillar, lower'),
      trace('O1', 'present', 80, 70, 'O9-1', "the front row, Rose's seat", false),
    ],
    cards: [
      card('E9-1', 'document', 'Transcript: Penhale', '"No evidence of any vessel in Corran Cove."'),
      card('E9-2', 'document', 'Transcript: Ned Pryce', 'Harbourmaster: "The radio call came at 21:52."'),
      card('E9-3', 'afterimage', 'Corran in the front row', 'A flashbulb lights his face: Alder Corran, tapping a silver-topped cane.'),
      card('E9-4', 'afterimage', 'The glance', 'Penhale glances at Corran before giving the verdict.'),
      card('O9-1', 'present', 'Black ribbon', 'A mourning ribbon, tied to the chair Rose Fairlie sat in.'),
    ],
    copies: ['E4-2', 'E2-3', 'E7-3'],
    puzzles: [
      {
        id: 'P9-A1', title: 'Contradict Penhale', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: 'Penhale: "No evidence of any vessel in Corran Cove."', pick: 1 } },
        solution: {
          accept: [['E4-2']],
          hints: ['Ida wrote it down that night.', 'Her final log entry.'],
          reveal: "Ida's final log entry: Gannet lights in the cove.",
        },
      },
      {
        id: 'P9-A2', title: 'Contradict the harbourmaster', maxAttempts: 3,
        config: { type: 'CONTRA', c: { claim: 'Ned Pryce: "The radio call [light out] came at 21:52."', pick: 1 } },
        solution: {
          accept: [['E2-3']],
          hints: ['When did the light actually go out?', 'The hand on the lever.'],
          reveal: 'The light was lit until 22:07, so a 21:52 "light out" call is impossible.',
        },
      },
      {
        id: 'P9-B', title: 'Identify', maxAttempts: null,
        config: { type: 'DIAL', c: { question: "In which stratum is the cane-holder's face lit?" } },
        solution: {
          accept: [['s-1102']],
          hints: ['Look for the press flashbulb.', 'Just after eleven.'],
          reveal: '14 Feb 1980, 11:02: a flashbulb lights Alder Corran\'s face.',
        },
      },
      {
        id: 'P9-C', title: 'Reconstruction', maxAttempts: 3,
        config: {
          type: 'RECON',
          c: {
            text: 'The man with the cane was {0}, and the radio time in the inquiry was {1}.',
            blanks: [['Alder Corran', 'Penhale', 'Owen Fairlie'], ['falsified', 'accurate', 'missing']],
          },
        },
        solution: {
          accept: [['Alder Corran', 'falsified']],
          hints: ['The flashbulb stratum.', 'Could the call have come at 21:52?'],
          reveal: 'The man with the cane was Alder Corran, and the radio time was falsified.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Why would Corran care about a lighthouse inquiry?', options: ['Money', 'Land', 'Guilt'] },
  },
  {
    day: 10,
    title: 'The Fairlie House',
    act: 'II — The Inquiry',
    date: 'Wed 13 Oct 1999',
    location: "The Fairlie parlour: photographs of Owen, a ship's clock, the Halcyon's deck log in a glass case.",
    objective: "Read Owen's deck log and establish the true time the light was lost.",
    mood: 'interior',
    opening: [line('Rose', "You've some nerve, coming to this house."), line('Juno', 'Gran. Please.')],
    closing: [N('Owen radioed the harbour at 22:09. The inquiry said 21:52. Someone changed the harbour log.')],
    props: [
      prop('case', 'Glass case', 8, 40, 24, 30, 'The deck log, salt-stained. The last page is water-damaged.'),
      wall('fire', 'Fireplace surround', 40, 30, 26, 46),
      prop('photos', 'Photographs of Owen', 72, 12, 22, 22, 'Owen Fairlie at the wheel, laughing.'),
      prop('clock', "Ship's clock", 76, 46, 12, 14, 'It still keeps time.'),
      prop('rose', 'Rose', 72, 62, 12, 28, 'Rose Fairlie, arms crossed.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 13 Oct 1999' },
      { id: 's-0880', label: 'Jan 1980 · 20:00' },
      { id: 's-0380', label: 'Mar 1980 · 21:10' },
      { id: 's-0981', label: 'Sep 1981 · 19:30' },
    ],
    traces: [
      trace('T1', 'present', 18, 54, 'E10-1', 'the glass case'),
      trace('T2', 's-0380', 52, 50, 'E10-2', 'the fireplace, centre'),
      trace('T3', 'present', 82, 22, 'E10-3', 'the photographs', false),
    ],
    cards: [
      card('E10-1', 'present', 'Deck log (damaged)', '"Merrow Lt lost 22:_7. Holding bearing. Radioed harbour." One digit is lost to salt.'),
      card('E10-2', 'afterimage', 'The page under the lamp', 'Mar 1980. Rose reads the log by lamplight: "22:07". Also legible: "Keeper has kept good light all season. God keep her."', 'K3'),
      card('E10-3', 'present', 'Owen', 'A photograph of Owen Fairlie at the wheel, laughing.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P10-A', title: 'Recover the digit', maxAttempts: null,
        config: { type: 'CIPHER', c: { prompt: '"Merrow Lt lost 22:_7." Find the stratum where the page is readable, then type the missing digit.', placeholder: 'One digit' } },
        solution: {
          accept: [['0']], digitsOnly: true,
          hints: ['Rose read the log by lamplight in 1980.', 'The March 1980 stratum.'],
          reveal: 'The digit is 0: the light was lost at 22:07.',
        },
      },
      {
        id: 'P10-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K3',
        config: {
          type: 'RECON',
          c: {
            text: 'Owen lost the light at {0} and wrote that the keeper had {1}.',
            blanks: [['21:50', '22:07', '22:31'], ['kept good light', 'abandoned her post', 'signalled him']],
          },
        },
        solution: {
          accept: [['22:07', 'kept good light']],
          hints: ['The recovered digit.', 'Read the rest of the page under the lamp.'],
          reveal: 'Owen lost the light at 22:07 and wrote that the keeper had kept good light.',
        },
      },
    ],
    talks: [
      {
        id: 'rose', lines: [line('Rose', 'Well? You\'ve read it. What does it say?')],
        choices: [
          { id: 'read', label: '[Show evidence] Read Owen\'s line aloud.', reply: 'Rose is silent a long time. "Go now. Please." It is softer than before.', effect: { rel: { rose: 1 } } },
          { id: 'leave', label: '[Leave] Say nothing.', reply: 'You close the case and leave quietly.' },
        ],
      },
    ],
    theory: { question: "Who changed the harbour's radio log?", options: ['Harold Bell', 'The harbourmaster', 'Corran himself'] },
  },
  {
    day: 11,
    title: 'The Harbour Office',
    act: 'II — The Inquiry',
    date: 'Thu 14 Oct 1999',
    location: 'The harbour office: a radio desk, a tide board, the 1979 harbour ledger.',
    objective: 'Prove the harbour records were altered, and show which boats were out on 3 November.',
    mood: 'interior',
    opening: [line('Juno', "Uncle Ned's not in. I've got his key. Don't tell Gran.")],
    closing: [line('Juno', "The Gannet? It's rotting in Mr Rook's old boatshed."), W("Maren's father.")],
    props: [
      prop('ledger', 'Movements ledger', 6, 52, 26, 26, 'Departures and returns, 3 November 1979.'),
      prop('radio', 'Radio desk and log', 36, 56, 26, 24, 'The radio log. One entry is in a different ink.'),
      wall('wall', 'Merrowite wall', 36, 6, 34, 40),
      prop('tide', 'Tide board', 76, 14, 18, 40, 'Tide table, 3 Nov 1979: low water 22:20.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 14 Oct 1999' },
      { id: 's-1103', label: '3 Nov 1979 · 22:09' },
      { id: 's-1212', label: '12 Dec 1979 · 19:40' },
      { id: 's-0180', label: '9 Jan 1980 · 10:15' },
    ],
    traces: [
      trace('T1', 'present', 16, 62, 'E11-1', 'the movements ledger'),
      trace('T2', 'present', 48, 66, 'E11-2', 'the radio log'),
      trace('T3', 'present', 84, 30, 'E11-3', 'the tide board'),
      trace('T4', 's-1212', 54, 26, 'E11-4', 'the wall above the radio desk'),
    ],
    cards: [
      card('E11-1', 'document', 'Movements ledger', '"Gannet out 21:30 — shelter (cove). In 23:15."', 'K4'),
      card('E11-2', 'document', 'Radio log', '"21:52 Halcyon reports light out", in blue-black ink over a scraped surface.'),
      card('E11-3', 'present', 'Tide table', '3 Nov 1979: low water 22:20. The cove is only navigable near low water for a laden boat.'),
      card('E11-4', 'afterimage', 'Harold at the desk', '12 Dec 1979. A man scrapes and rewrites an entry by lamplight. Left-handed, a silver cuff button.'),
    ],
    copies: [],
    puzzles: [
      {
        id: 'P11-A', title: 'Ledger cross-check', maxAttempts: null,
        config: {
          type: 'LEDGER',
          c: {
            prompt: 'Which movement on 3 November 1979 makes no sense? A westerly storm was blowing.',
            columns: ['Boat', 'Out', 'Reason', 'In'],
            rows: [
              { id: 'kittiwake', cells: ['Kittiwake', '14:10', 'lines', '16:40'] },
              { id: 'gannet', cells: ['Gannet', '21:30', 'shelter (cove)', '23:15'] },
              { id: 'lifeboat', cells: ['Lifeboat', '22:40', 'service: Halcyon', '03:20'] },
              { id: 'merle', cells: ['Merle', '07:00', 'pots', '11:30'] },
              { id: 'halcyon', cells: ['Halcyon (ferry)', '21:15 Aldbridge', 'scheduled', '—'] },
            ],
            mode: 'row',
          },
        },
        solution: {
          accept: [['gannet']],
          hints: ['Boats shelter in the harbour, not in a cove open to the west.', 'Which boat went out into a storm "to shelter"?'],
          reveal: "The Gannet's \"shelter (cove)\" entry: nobody shelters in an exposed cove unless they need the cove.",
        },
      },
      {
        id: 'P11-B', title: 'Altered entry', maxAttempts: null,
        config: { type: 'DIAL', c: { question: 'Which stratum shows the radio log being altered?' } },
        solution: {
          accept: [['s-1212']],
          hints: ['After the wreck, before the inquiry.', 'December 1979.'],
          reveal: '12 Dec 1979, 19:40.',
        },
      },
      {
        id: 'P11-C', title: 'Reconstruction', maxAttempts: 3, keystone: 'K4',
        config: {
          type: 'RECON',
          c: {
            text: 'On the night, the {0} went to the cove at 21:30, and the radio time was changed from 22:09 to {1}.',
            blanks: [['Gannet', 'Halcyon', 'lifeboat'], ['21:52', '22:31', '21:30']],
          },
        },
        solution: {
          accept: [['Gannet', '21:52']],
          hints: ['The odd ledger entry.', 'The time in blue-black ink.'],
          reveal: 'The Gannet went to the cove at 21:30, and the radio time was changed to 21:52.',
        },
      },
    ],
    talks: [],
    theory: { question: 'Who crewed the Gannet?', options: ['Quarrymen', 'Fishermen', 'Harold Bell'] },
  },
  {
    day: 12,
    title: "Silas's Boatshed",
    act: 'II — The Inquiry',
    date: 'Fri 15 Oct 1999',
    location: "Silas Rook's boatshed: the Gannet on blocks, a workbench, a stone sink on a merrowite wall.",
    objective: 'Identify the man with the riveted glove.',
    mood: 'night',
    opening: [N("Maren's padlock on the door has rusted open. Inside: the Gannet, its name half-painted over.")],
    closing: [N('Silas worked for Corran. The Gannet carried ore. Ore from where?')],
    props: [
      prop('bench', 'Workbench and drawer', 6, 50, 26, 24, 'In the drawer: a single riveted glove.'),
      wall('sink', 'Sink wall', 36, 10, 30, 52),
      prop('gannet', 'Gannet hull', 66, 50, 30, 30, 'Crate scrapes on the deck. Grey ore dust in the seams.'),
      prop('door', 'Door', 86, 8, 10, 34, 'Footsteps outside.'),
    ],
    strata: [
      { id: 'present', label: 'Present · 15 Oct 1999' },
      { id: 's-0040', label: '4 Nov 1979 · 00:40' },
      { id: 's-0681', label: 'Jun 1981 · 14:00' },
    ],
    traces: [
      trace('T1', 'present', 18, 60, 'E12-1', 'the workbench drawer'),
      trace('T2', 's-0040', 50, 36, 'E12-2', 'the sink wall'),
      trace('T3', 'present', 80, 62, 'E12-3', 'the Gannet hull'),
      trace('O1', 'present', 72, 74, 'O12-1', 'the hull, near the keel', false),
    ],
    cards: [
      card('E12-1', 'present', 'Riveted glove', 'A right-hand leather glove. Seven brass studs.'),
      card('E12-2', 'afterimage', 'Silas at the sink', '4 Nov 1979, 00:40. A tall man washes a dark stain from the glove. A burn scar on his left wrist. He turns: Silas Rook.', 'K5'),
      card('E12-3', 'present', 'Gannet hull', 'Crate scrapes on the deck. Ore dust.'),
      card('O12-1', 'present', 'Quarry tag', 'A brass tag stamped "LS".'),
    ],
    copies: ['E2-3'],
    puzzles: [
      {
        id: 'P12-A', title: 'Glove match', maxAttempts: null,
        config: {
          type: 'OVERLAY',
          c: {
            instruction: 'Turn the present glove until its seven rivets sit on the rivets of the glove on the lever (K1).',
            base: [[30, 30], [42, 26], [54, 26], [66, 30], [36, 50], [50, 52], [64, 50]],
            layer: [],
            scale: false,
          },
        },
        solution: {
          accept: [], overlay: { rot: 180, scale: 1, rotTol: 10, scaleTol: 0.05 },
          hints: ['The glove on the lever is palm-down.', 'Turn it right over.'],
          reveal: 'At 180° (palm-down) all seven studs match.',
        },
      },
      {
        id: 'P12-B', title: 'Reconstruction', maxAttempts: 3, keystone: 'K5',
        config: {
          type: 'RECON',
          c: { text: 'The man who switched off the light and met Ida on the stair was {0}.', blanks: [['Silas Rook', 'Harold Bell', 'Alder Corran']] },
        },
        solution: {
          accept: [['Silas Rook']],
          hints: ['Whose glove matches?', 'The man at the sink turned around.'],
          reveal: 'Silas Rook.',
        },
      },
    ],
    talks: [],
    decision: {
      id: 'D1',
      prompt: 'Maren appears in the doorway. "What are you doing in my father\'s shed?"',
      options: [
        { id: 'TRUST', label: '[Trust Maren] Show her the afterimage.', reply: 'Maren watches her father wash the glove. "Show me again." Then, quietly: "Show me again."' },
        { id: 'HOLD', label: '[Hold back] "Looking for the Gannet. That\'s all."', reply: 'Maren looks at you a long moment. "Lock up when you leave."' },
      ],
      defaultChoice: 'HOLD',
    },
    theory: { question: 'Did Corran order it, or did Silas act alone?', options: ['Corran ordered it', 'Silas acted alone', 'Someone else'] },
  },
];
