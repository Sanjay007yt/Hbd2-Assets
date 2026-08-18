export type LetterBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'emphasis'; text: string };

export type LetterPage = {
  id: number;
  eyebrow: string;
  heading: string;
  subtitle?: string;
  blocks: LetterBlock[];
  focus?: string;
  decoration: 'candle' | 'heart' | 'stars' | 'quiet';
  finalLine?: string;
};

export const letterPages: LetterPage[] = [
  {
    id: 1,
    eyebrow: 'A birthday letter · 01',
    heading: 'Happy Birthday, My Forever, My Ammu Kutty ❤️',
    subtitle: '“For the girl who became my whole world…”',
    blocks: [
      {
        type: 'paragraph',
        text: "Today isn't just your birthday; it's the day the most beautiful soul I've ever known came into this world, and I thank God every single day that somehow, through all the paths life could have taken, it led me to you.",
      },
    ],
    decoration: 'candle',
  },
  {
    id: 2,
    eyebrow: 'The way you changed me · 02',
    heading: 'You Changed Everything',
    blocks: [
      {
        type: 'paragraph',
        text: 'Before you, I was only existing, but after you came into my life, I finally understood what it truly means to live, to smile, to love, and to feel complete.',
      },
      {
        type: 'paragraph',
        text: "You didn't just become someone I love—you became my happiness, my peace, my safe place, my home, and the person I want beside me for the rest of my life.",
      },
      { type: 'emphasis', text: 'Happiness.  Peace.  Safe place.  Home.' },
    ],
    decoration: 'heart',
  },
  {
    id: 3,
    eyebrow: 'A choice made by the heart · 03',
    heading: 'Why My Heart Chose You',
    blocks: [
      {
        type: 'paragraph',
        text: "I've met countless people, but you're the first and only person who made me look into the future and think, ‘I want every tomorrow with you.’",
      },
      {
        type: 'paragraph',
        text: "I don't love you because you're perfect; I love you because even in our imperfections, you make my life feel perfect.",
      },
      {
        type: 'paragraph',
        text: 'I love every little thing about you, every smile, every word, every silly moment, every beautiful memory, and even the parts of yourself you may not always love, because all of them together make you the person my heart chose.',
      },
    ],
    decoration: 'heart',
  },
  {
    id: 4,
    eyebrow: 'A promise, kept daily · 04',
    heading: 'My Promise To You',
    blocks: [
      {
        type: 'paragraph',
        text: "I want to stand beside you through every sunrise and every storm, celebrate every happiness with you, hold you when life becomes difficult, wipe your tears when you're hurting, support every dream in your heart, and remind you every day how deeply you are loved.",
      },
      {
        type: 'paragraph',
        text: "I can't promise that life will always be easy or that we will never have difficult moments, but I can promise you this: when life gets hard, I will still choose you.",
      },
    ],
    focus: 'I will choose us, again and again, every single time.',
    decoration: 'candle',
  },
  {
    id: 5,
    eyebrow: 'The life ahead · 05',
    heading: 'Every Tomorrow With You',
    blocks: [
      {
        type: 'paragraph',
        text: "My dream isn't just to celebrate this birthday with you; it's to celebrate every birthday that comes after this, to grow old with you, to collect thousands of little memories, to laugh together, fight and make up, hold each other's hands through every chapter, and one day look back at everything we've built and say…",
      },
    ],
    focus: 'We made it through everything together.',
    decoration: 'quiet',
  },
  {
    id: 6,
    eyebrow: 'The one wish · 06',
    heading: 'If I Could Make One Wish…',
    blocks: [
      {
        type: 'paragraph',
        text: "If I could make one wish today, I wouldn't wish for money, success, or anything in this world—I would simply wish for a lifetime with you.",
      },
      {
        type: 'paragraph',
        text: "More birthdays, more mornings, more late-night conversations, more laughter, more memories, more ordinary days that become beautiful simply because we're together.",
      },
    ],
    decoration: 'stars',
  },
  {
    id: 7,
    eyebrow: 'The quietest truth · 07',
    heading: 'Forever',
    blocks: [
      {
        type: 'paragraph',
        text: 'No matter how much time passes, no matter how much life changes, I never want the way my heart belongs to you to change.',
      },
      { type: 'paragraph', text: 'You are not just a part of my life; you are a part of me.' },
      {
        type: 'paragraph',
        text: 'Thank you for coming into my life, for loving me, for giving my heart a place to belong, and for making my world brighter just by being in it.',
      },
    ],
    decoration: 'quiet',
  },
  {
    id: 8,
    eyebrow: 'For the girl I choose · 08',
    heading: 'For You, Always.',
    blocks: [
      {
        type: 'paragraph',
        text: 'On your special day, I want you to know that you are loved more deeply than words could ever explain, cherished more than you could ever imagine, and wanted in my life not just for today, but for every tomorrow, every season, every chapter, and every lifetime.',
      },
      { type: 'emphasis', text: 'Happy Birthday, My Ammu Kutty ❤️' },
      { type: 'paragraph', text: 'If forever exists, I want mine with you.' },
      {
        type: 'paragraph',
        text: 'Today, tomorrow, every birthday, every difficult day, every beautiful day, and every lifetime—my heart will always choose you, my hand will always reach for yours, and my love will always find its way back to you.',
      },
    ],
    focus: 'I love you more than words, more than time, and more than forever. ❤️♾️',
    finalLine: 'I love you more than words, more than time, and more than forever. ❤️♾️',
    decoration: 'heart',
  },
];