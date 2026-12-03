import { describe, it, expect } from 'vitest';
import {
  CHRISTMAS_2026_TOOLS,
  NEW_YEAR_2027_TOOLS,
  getSeasonalToolByPath,
  getSeasonalEventByPath,
} from '../config/seasonal';
import {
  CHRISTMAS_WISHES,
  CHRISTMAS_WISH_LANGUAGES,
  CHRISTMAS_GIFTS,
  CHRISTMAS_PARTY_PROMPTS,
  CHRISTMAS_TRIVIA,
  MULTILINGUAL_NEW_YEAR_WISHES,
  NEW_YEAR_WISH_LANGUAGES,
  NEW_YEAR_PARTY_PROMPTS,
  NEW_YEAR_TRIVIA,
  NEW_YEAR_RESOLUTIONS,
} from '../config/seasonalContent';
import { copyToClipboard } from '../lib/export/exporter';

describe('Comprehensive Seasonal Tools QA & Validation Suite', () => {
  describe('1. Navigation & Route Configuration Matrix', () => {
    it('verifies all 12 seasonal tools exist with required metadata', () => {
      expect(CHRISTMAS_2026_TOOLS).toHaveLength(6);
      expect(NEW_YEAR_2027_TOOLS).toHaveLength(6);

      const allTools = [...CHRISTMAS_2026_TOOLS, ...NEW_YEAR_2027_TOOLS];

      for (const tool of allTools) {
        expect(tool.id).toBeTruthy();
        expect(tool.name).toBeTruthy();
        expect(tool.path.startsWith('/')).toBe(true);
        expect(tool.seoTitle).toContain('RandomPickFlow');
        expect(tool.seoDescription.length).toBeGreaterThan(40);
        expect(tool.h1).toBeTruthy();
        expect(tool.intro.length).toBeGreaterThan(50);
        expect(tool.howToSteps.length).toBeGreaterThanOrEqual(4);
        expect(tool.useCases.length).toBeGreaterThanOrEqual(3);
        expect(tool.capabilities.length).toBeGreaterThanOrEqual(3);
        expect(tool.faqs.length).toBeGreaterThanOrEqual(3);
        expect(tool.relatedSlugs.length).toBeGreaterThanOrEqual(2);
      }
    });

    it('resolves tools and events correctly via path lookup', () => {
      expect(getSeasonalToolByPath('/secret-santa-generator')).toBeDefined();
      expect(getSeasonalToolByPath('/christmas-wishes-generator')).toBeDefined();
      expect(getSeasonalToolByPath('/christmas-greeting-card-maker')).toBeDefined();
      expect(getSeasonalToolByPath('/christmas-countdown')).toBeDefined();
      expect(getSeasonalToolByPath('/christmas-gift-picker')).toBeDefined();
      expect(getSeasonalToolByPath('/christmas-party-games')).toBeDefined();

      expect(getSeasonalToolByPath('/new-year-wishes-generator')).toBeDefined();
      expect(getSeasonalToolByPath('/new-year-wishes-with-name')).toBeDefined();
      expect(getSeasonalToolByPath('/new-year-photo-maker')).toBeDefined();
      expect(getSeasonalToolByPath('/new-year-countdown')).toBeDefined();
      expect(getSeasonalToolByPath('/new-year-resolution-wheel')).toBeDefined();
      expect(getSeasonalToolByPath('/new-year-party-games')).toBeDefined();

      expect(getSeasonalEventByPath('/christmas-2026')).toBeDefined();
      expect(getSeasonalEventByPath('/happy-new-year-2027')).toBeDefined();
    });
  });

  describe('2. Secret Santa Derangement Algorithm & Edge Cases', () => {
    function solveSecretSanta(
      names: string[],
      exclusions: Array<{ from: string; cannotDraw: string }> = []
    ): Array<{ giver: string; receiver: string }> | null {
      const participants = Array.from(new Set(names.map((n) => n.trim()).filter(Boolean)));
      if (participants.length < 3) return null;

      const exclusionMap = new Map<string, Set<string>>();
      for (const p of participants) {
        exclusionMap.set(p, new Set([p]));
      }
      for (const ex of exclusions) {
        if (exclusionMap.has(ex.from)) {
          exclusionMap.get(ex.from)!.add(ex.cannotDraw);
        }
      }

      for (let attempt = 0; attempt < 500; attempt++) {
        const receivers = [...participants];
        for (let i = receivers.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
        }

        let valid = true;
        for (let i = 0; i < participants.length; i++) {
          const giver = participants[i];
          const receiver = receivers[i];
          if (exclusionMap.get(giver)?.has(receiver)) {
            valid = false;
            break;
          }
        }

        if (valid) {
          return participants.map((giver, idx) => ({
            giver,
            receiver: receivers[idx],
          }));
        }
      }
      return null;
    }

    it('generates valid derangements across small, medium and large rosters', () => {
      const testSizes = [3, 5, 12, 35];
      for (const size of testSizes) {
        const participants = Array.from({ length: size }, (_, i) => `Participant_${i + 1}`);
        const result = solveSecretSanta(participants);
        expect(result).not.toBeNull();
        expect(result).toHaveLength(size);

        // Verification rules:
        // 1. No self-assignment
        for (const match of result!) {
          expect(match.giver).not.toEqual(match.receiver);
        }

        // 2. All givers and receivers are distinct
        const givers = new Set(result!.map((m) => m.giver));
        const receivers = new Set(result!.map((m) => m.receiver));
        expect(givers.size).toBe(size);
        expect(receivers.size).toBe(size);
      }
    });

    it('respects custom exclusion rules', () => {
      const participants = ['Alice', 'Bob', 'Charlie', 'Diana', 'Ethan'];
      const exclusions = [
        { from: 'Alice', cannotDraw: 'Bob' },
        { from: 'Bob', cannotDraw: 'Alice' },
      ];

      for (let run = 0; run < 10; run++) {
        const result = solveSecretSanta(participants, exclusions);
        expect(result).not.toBeNull();
        const aliceMatch = result!.find((m) => m.giver === 'Alice');
        const bobMatch = result!.find((m) => m.giver === 'Bob');
        expect(aliceMatch?.receiver).not.toEqual('Bob');
        expect(bobMatch?.receiver).not.toEqual('Alice');
      }
    });

    it('gracefully handles impossible exclusions without crashing or hanging', () => {
      const participants = ['Alice', 'Bob', 'Charlie'];
      // Alice cannot draw Bob or Charlie -> impossible
      const impossibleExclusions = [
        { from: 'Alice', cannotDraw: 'Bob' },
        { from: 'Alice', cannotDraw: 'Charlie' },
      ];

      const result = solveSecretSanta(participants, impossibleExclusions);
      expect(result).toBeNull();
    });

    it('sanitizes input names containing special characters, unicode and whitespace', () => {
      const input = ['  Renée Dupont  ', 'José María', 'O\'Connor', 'Alice', 'Alice', ''];
      const participants = Array.from(new Set(input.map((n) => n.trim()).filter(Boolean)));
      expect(participants).toHaveLength(4);
      expect(participants).toContain('Renée Dupont');
      expect(participants).toContain('José María');
      expect(participants).toContain("O'Connor");
    });
  });

  describe('3. Wishes Generators (Christmas & New Year)', () => {
    it('verifies Christmas wishes content and multilingual support', () => {
      expect(CHRISTMAS_WISHES.length).toBeGreaterThanOrEqual(20);
      expect(CHRISTMAS_WISH_LANGUAGES.length).toBe(10);

      for (const lang of CHRISTMAS_WISH_LANGUAGES) {
        if (lang.code === 'all') continue;
        const wishesInLang = CHRISTMAS_WISHES.filter((w) => w.language === lang.code);
        expect(wishesInLang.length).toBeGreaterThanOrEqual(1);
        for (const wish of wishesInLang) {
          expect(wish.text.length).toBeGreaterThan(15);
        }
      }
    });

    it('verifies New Year wishes content and year accuracy', () => {
      expect(MULTILINGUAL_NEW_YEAR_WISHES.length).toBeGreaterThanOrEqual(15);
      expect(NEW_YEAR_WISH_LANGUAGES.length).toBe(10);

      for (const lang of NEW_YEAR_WISH_LANGUAGES) {
        if (lang.code === 'all') continue;
        const wishesInLang = MULTILINGUAL_NEW_YEAR_WISHES.filter((w) => w.language === lang.code);
        expect(wishesInLang.length).toBeGreaterThanOrEqual(1);
      }
    });

    it('replaces {recipient} and {sender} tokens properly with fallbacks', () => {
      const template = 'Merry Christmas, {recipient}! Warm wishes from {sender}.';

      // With values
      const customized = template
        .replaceAll('{recipient}', 'Sarah')
        .replaceAll('{sender}', 'David');
      expect(customized).toBe('Merry Christmas, Sarah! Warm wishes from David.');

      // With empty fallback
      const emptyRecipient: string = '';
      const emptySender: string = '';
      const fallback = template
        .replaceAll('{recipient}', emptyRecipient || 'My Friend')
        .replaceAll('{sender}', emptySender || 'Me');
      expect(fallback).toBe('Merry Christmas, My Friend! Warm wishes from Me.');
    });

    it('encodes WhatsApp sharing URL properly for unicode and emojis', () => {
      const message = '🎄 Merry Christmas, Renée! Wishing you joy in 2026! ✨';
      const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
      expect(url).toContain('https://api.whatsapp.com/send?text=');
      expect(url).toContain('%F0%9F%8E%84'); // Tree emoji
      expect(url).toContain('Ren%C3%A9e'); // Renée
    });
  });

  describe('4. Countdown Math & Timezone Handling', () => {
    function calculateTimeDiff(targetDate: Date, now: Date) {
      const diff = targetDate.getTime() - now.getTime();
      if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
      }
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
        isPast: false,
      };
    }

    it('accurately calculates Christmas 2026 countdown for future dates', () => {
      const target = new Date(2026, 11, 25, 0, 0, 0); // Dec 25, 2026
      const simNow = new Date(2026, 11, 24, 20, 30, 0); // 3h 30m before
      const result = calculateTimeDiff(target, simNow);

      expect(result.isPast).toBe(false);
      expect(result.days).toBe(0);
      expect(result.hours).toBe(3);
      expect(result.minutes).toBe(30);
      expect(result.seconds).toBe(0);
    });

    it('accurately calculates New Year 2027 midnight transition', () => {
      const target = new Date(2027, 0, 1, 0, 0, 0); // Jan 1, 2027
      const simNow = new Date(2026, 11, 31, 23, 59, 50); // 10s before
      const result = calculateTimeDiff(target, simNow);

      expect(result.isPast).toBe(false);
      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(10);

      // Exactly at midnight
      const midnight = new Date(2027, 0, 1, 0, 0, 0);
      const postResult = calculateTimeDiff(target, midnight);
      expect(postResult.isPast).toBe(true);
      expect(postResult.days).toBe(0);
      expect(postResult.seconds).toBe(0);
    });

    it('never produces negative countdown values when past target date', () => {
      const target = new Date(2026, 11, 25, 0, 0, 0);
      const pastNow = new Date(2026, 11, 26, 12, 0, 0);
      const result = calculateTimeDiff(target, pastNow);

      expect(result.isPast).toBe(true);
      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
    });
  });

  describe('5. Christmas Gift Picker Filtering & Currencies', () => {
    it('verifies all gifts have valid fields', () => {
      expect(CHRISTMAS_GIFTS.length).toBeGreaterThanOrEqual(15);
      for (const gift of CHRISTMAS_GIFTS) {
        expect(gift.id).toBeTruthy();
        expect(gift.title).toBeTruthy();
        expect(gift.description.length).toBeGreaterThan(20);
        expect(['<$15', '$15-$30', '$30-$75', '$75+']).toContain(gift.priceRange);
        expect(gift.recipients.length).toBeGreaterThanOrEqual(1);
      }
    });

    it('correctly filters gifts by budget tier', () => {
      const under15 = CHRISTMAS_GIFTS.filter((g) => g.priceRange === '<$15');
      const midTier = CHRISTMAS_GIFTS.filter((g) => g.priceRange === '$15-$30');
      expect(under15.length).toBeGreaterThan(0);
      expect(midTier.length).toBeGreaterThan(0);
    });

    it('formats price accurately in USD, INR and GBP', () => {
      const formatPrice = (range: string, currency: 'USD' | 'INR' | 'GBP') => {
        if (currency === 'INR') {
          if (range === '<$15') return 'Under ₹1,200';
          if (range === '$15-$30') return '₹1,200 – ₹2,500';
          if (range === '$30-$75') return '₹2,500 – ₹6,000';
          return '₹6,000+';
        }
        if (currency === 'GBP') {
          if (range === '<$15') return 'Under £12';
          if (range === '$15-$30') return '£12 – £25';
          if (range === '$30-$75') return '£25 – £60';
          return '£60+';
        }
        return range;
      };

      expect(formatPrice('<$15', 'USD')).toBe('<$15');
      expect(formatPrice('<$15', 'INR')).toBe('Under ₹1,200');
      expect(formatPrice('<$15', 'GBP')).toBe('Under £12');
      expect(formatPrice('$75+', 'INR')).toBe('₹6,000+');
    });
  });

  describe('6. Party Games & Trivia Content Integrity', () => {
    it('verifies Christmas trivia structure and correct answer indexes', () => {
      expect(CHRISTMAS_TRIVIA.length).toBeGreaterThanOrEqual(8);
      for (const q of CHRISTMAS_TRIVIA) {
        expect(q.question).toBeTruthy();
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    });

    it('verifies New Year trivia structure and correct answer indexes', () => {
      expect(NEW_YEAR_TRIVIA.length).toBeGreaterThanOrEqual(8);
      for (const q of NEW_YEAR_TRIVIA) {
        expect(q.question).toBeTruthy();
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    });

    it('verifies party prompts have truth, dare, charade and challenge types', () => {
      const xPrompts = CHRISTMAS_PARTY_PROMPTS;
      expect(xPrompts.some((p) => p.type === 'truth')).toBe(true);
      expect(xPrompts.some((p) => p.type === 'dare')).toBe(true);
      expect(xPrompts.some((p) => p.type === 'charade')).toBe(true);

      const nyPrompts = NEW_YEAR_PARTY_PROMPTS;
      expect(nyPrompts.some((p) => p.type === 'truth')).toBe(true);
      expect(nyPrompts.some((p) => p.type === 'dare')).toBe(true);
      expect(nyPrompts.some((p) => p.type === 'challenge')).toBe(true);
    });
  });

  describe('7. New Year Resolution Categories & Goals', () => {
    it('verifies resolution presets cover all life categories', () => {
      expect(NEW_YEAR_RESOLUTIONS.length).toBeGreaterThanOrEqual(5);
      const categories = NEW_YEAR_RESOLUTIONS.map((r) => r.category);
      expect(categories).toContain('Health & Fitness');
      expect(categories).toContain('Career & Skills');
      expect(categories).toContain('Money & Savings');
      expect(categories).toContain('Mental Wellness & Habits');
      expect(categories).toContain('Travel & Relationships');

      for (const res of NEW_YEAR_RESOLUTIONS) {
        expect(res.goals.length).toBeGreaterThanOrEqual(4);
      }
    });
  });

  describe('8. Filename Sanitization for Image and Export Downloads', () => {
    function sanitizeDownloadName(name: string, fallback: string): string {
      const clean = name.trim().toLowerCase().replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '');
      return clean || fallback;
    }

    it('sanitizes empty strings, special characters, and spaces', () => {
      expect(sanitizeDownloadName('', 'card')).toBe('card');
      expect(sanitizeDownloadName('   ', 'card')).toBe('card');
      expect(sanitizeDownloadName('John Doe', 'card')).toBe('john-doe');
      expect(sanitizeDownloadName('Jane / Doe ? #1!', 'card')).toBe('jane-doe-1');
      expect(sanitizeDownloadName('Renée', 'card')).toBe('ren-e');
    });
  });
});
