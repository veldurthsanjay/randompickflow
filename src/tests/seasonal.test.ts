import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  SEASONAL_EVENTS,
  CHRISTMAS_2026_TOOLS,
  NEW_YEAR_2027_TOOLS,
  ALL_SEASONAL_TOOLS,
  getSeasonalToolByPath,
  getSeasonalEventById,
} from '../config/seasonal';
import {
  CHRISTMAS_WISHES,
  MULTILINGUAL_NEW_YEAR_WISHES,
  CHRISTMAS_GIFTS,
  NEW_YEAR_RESOLUTIONS,
} from '../config/seasonalContent';

describe('Seasonal Tools & SEO Master Suite', () => {
  it('defines exactly two active seasonal event collections', () => {
    expect(SEASONAL_EVENTS).toHaveLength(2);
    expect(SEASONAL_EVENTS.map((e) => e.id)).toEqual(['christmas-2026', 'new-year-2027']);
    expect(SEASONAL_EVENTS.every((e) => e.status === 'active')).toBe(true);
  });

  it('configures exactly 6 specialized tools per event (total 12 tools)', () => {
    expect(CHRISTMAS_2026_TOOLS).toHaveLength(6);
    expect(NEW_YEAR_2027_TOOLS).toHaveLength(6);
    expect(ALL_SEASONAL_TOOLS).toHaveLength(12);
  });

  it('guarantees unique paths, SEO titles, and descriptions across all seasonal tools', () => {
    const paths = ALL_SEASONAL_TOOLS.map((t) => t.path);
    const titles = ALL_SEASONAL_TOOLS.map((t) => t.seoTitle);
    const descriptions = ALL_SEASONAL_TOOLS.map((t) => t.seoDescription);

    expect(new Set(paths).size).toBe(ALL_SEASONAL_TOOLS.length);
    expect(new Set(titles).size).toBe(ALL_SEASONAL_TOOLS.length);
    expect(new Set(descriptions).size).toBe(ALL_SEASONAL_TOOLS.length);
  });

  it('ensures every seasonal tool contains instructions, use cases, capabilities, and FAQs', () => {
    for (const tool of ALL_SEASONAL_TOOLS) {
      expect(tool.howToSteps.length).toBeGreaterThanOrEqual(3);
      expect(tool.useCases.length).toBeGreaterThanOrEqual(3);
      expect(tool.capabilities.length).toBeGreaterThanOrEqual(3);
      expect(tool.faqs.length).toBeGreaterThanOrEqual(2);
      expect(tool.relatedSlugs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('provides multilingual New Year wishes covering English, Hindi, Telugu, Tamil, and more', () => {
    const languages = new Set(MULTILINGUAL_NEW_YEAR_WISHES.map((w) => w.language));
    expect(languages.has('en')).toBe(true);
    expect(languages.has('hi')).toBe(true);
    expect(languages.has('te')).toBe(true);
    expect(languages.has('ta')).toBe(true);
    expect(languages.has('es')).toBe(true);
    expect(languages.size).toBeGreaterThanOrEqual(8);
  });

  it('validates Secret Santa derangement logic without self-matching', () => {
    const participants = ['Alice', 'Bob', 'Charlie', 'Diana', 'Ethan'];
    const exclusionMap = new Map<string, Set<string>>();
    for (const p of participants) {
      exclusionMap.set(p, new Set([p])); // cannot draw oneself
    }
    // Add custom exclusion: Alice cannot draw Bob
    exclusionMap.get('Alice')!.add('Bob');

    let matches: Array<{ giver: string; receiver: string }> = [];
    let solved = false;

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
        matches = participants.map((giver, idx) => ({ giver, receiver: receivers[idx] }));
        solved = true;
        break;
      }
    }

    expect(solved).toBe(true);
    expect(matches).toHaveLength(5);
    for (const m of matches) {
      expect(m.giver).not.toBe(m.receiver); // no self assignment
      if (m.giver === 'Alice') {
        expect(m.receiver).not.toBe('Bob'); // exclusion respected
      }
    }
  });

  it('ensures all 15 seasonal URLs are registered in public/sitemap.xml', () => {
    const sitemapPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
    const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');

    const expectedUrls = [
      'https://randompickflow.online/seasonal-tools',
      'https://randompickflow.online/christmas-2026',
      'https://randompickflow.online/secret-santa-generator',
      'https://randompickflow.online/christmas-wishes-generator',
      'https://randompickflow.online/christmas-greeting-card-maker',
      'https://randompickflow.online/christmas-countdown',
      'https://randompickflow.online/christmas-gift-picker',
      'https://randompickflow.online/christmas-party-games',
      'https://randompickflow.online/happy-new-year-2027',
      'https://randompickflow.online/new-year-wishes-generator',
      'https://randompickflow.online/new-year-wishes-with-name',
      'https://randompickflow.online/new-year-countdown',
      'https://randompickflow.online/new-year-resolution-wheel',
      'https://randompickflow.online/new-year-photo-maker',
      'https://randompickflow.online/new-year-party-games',
    ];

    for (const url of expectedUrls) {
      expect(sitemapContent).toContain(`<loc>${url}</loc>`);
    }
  });

  it('verifies soundEngine audio improvements, volume control, and lifecycle methods', async () => {
    const { soundEngine } = await import('../lib/sound/audio');
    expect(typeof soundEngine.unlock).toBe('function');
    expect(typeof soundEngine.setMuted).toBe('function');
    expect(typeof soundEngine.isMuted).toBe('function');
    expect(typeof soundEngine.getVolume).toBe('function');
    expect(typeof soundEngine.setVolume).toBe('function');
    expect(typeof soundEngine.playTick).toBe('function');
    expect(typeof soundEngine.playWin).toBe('function');
    expect(typeof soundEngine.playSuccess).toBe('function');
    expect(typeof soundEngine.playFestiveCelebration).toBe('function');
    expect(typeof soundEngine.playCoin).toBe('function');
    expect(typeof soundEngine.playDice).toBe('function');
    expect(typeof soundEngine.playReelStop).toBe('function');
    expect(typeof soundEngine.playCardFlip).toBe('function');
    expect(typeof soundEngine.playBoxOpen).toBe('function');
    expect(typeof soundEngine.stopAll).toBe('function');

    // Default volume must be 80% (0.8)
    expect(soundEngine.getVolume()).toBe(0.8);

    // Setting volume updates level and clamps between 0.0 and 1.0
    soundEngine.setVolume(1.0);
    expect(soundEngine.getVolume()).toBe(1.0);
    soundEngine.setVolume(1.5);
    expect(soundEngine.getVolume()).toBe(1.0);
    soundEngine.setVolume(-0.2);
    expect(soundEngine.getVolume()).toBe(0.0);
    soundEngine.setVolume(0.8);
    expect(soundEngine.getVolume()).toBe(0.8);

    // All sound methods must execute without throwing in both muted and unmuted modes
    expect(() => {
      soundEngine.setMuted(true);
      expect(soundEngine.isMuted()).toBe(true);
      soundEngine.playTick(0.5);
      soundEngine.playWin();
      soundEngine.playSuccess();
      soundEngine.playFestiveCelebration();
      soundEngine.playCoin();
      soundEngine.playDice();
      soundEngine.playReelStop(0);
      soundEngine.playCardFlip();
      soundEngine.playBoxOpen();
      soundEngine.stopAll();

      soundEngine.setMuted(false);
      expect(soundEngine.isMuted()).toBe(false);
      soundEngine.playTick(1.0);
      soundEngine.playWin();
      soundEngine.playSuccess();
      soundEngine.playFestiveCelebration();
      soundEngine.playCoin();
      soundEngine.playDice();
      soundEngine.playReelStop(2);
      soundEngine.playCardFlip();
      soundEngine.playBoxOpen();
      soundEngine.stopAll();
    }).not.toThrow();
  });

  it('confirms all seasonal SVG illustrations exist and are 320x200', () => {
    const illustrationsDir = path.resolve(process.cwd(), 'public', 'illustrations');
    const expectedSvgs = [
      'christmas-2026.svg',
      'happy-new-year-2027.svg',
      'new-year-2027.svg',
      'secret-santa-generator.svg',
      'christmas-wishes-generator.svg',
      'christmas-greeting-card-maker.svg',
      'christmas-countdown.svg',
      'christmas-gift-picker.svg',
      'christmas-party-games.svg',
      'new-year-wishes-generator.svg',
      'new-year-wishes-with-name.svg',
      'new-year-photo-maker.svg',
      'new-year-countdown.svg',
      'new-year-resolution-wheel.svg',
      'new-year-party-games.svg',
    ];

    for (const svg of expectedSvgs) {
      const fullPath = path.join(illustrationsDir, svg);
      expect(fs.existsSync(fullPath)).toBe(true);
      const content = fs.readFileSync(fullPath, 'utf8');
      expect(content).toContain('viewBox="0 0 320 200"');
    }
  });

  it('guarantees every seasonal event and tool illustration resolves to an existing file', () => {
    const illustrationsDir = path.resolve(process.cwd(), 'public', 'illustrations');
    
    // Check events
    for (const event of SEASONAL_EVENTS) {
      const byId = path.join(illustrationsDir, `${event.id}.svg`);
      const slug = event.path.replace(/^\/+/, '');
      const bySlug = path.join(illustrationsDir, `${slug}.svg`);
      expect(fs.existsSync(byId)).toBe(true);
      expect(fs.existsSync(bySlug)).toBe(true);
    }

    // Check tools
    for (const tool of ALL_SEASONAL_TOOLS) {
      const slug = tool.path.replace(/^\/+/, '');
      const bySlug = path.join(illustrationsDir, `${slug}.svg`);
      expect(fs.existsSync(bySlug)).toBe(true);
    }
  });

  it('verifies SeasonalToolsHubPage UI minimalism and heading correctness', () => {
    const hubPagePath = path.resolve(process.cwd(), 'src', 'pages', 'seasonal', 'SeasonalToolsHubPage.tsx');
    const content = fs.readFileSync(hubPagePath, 'utf8');

    // Must NOT contain removed promotional fluff or eyebrow
    expect(content).not.toContain('Holiday & Event Collections');
    expect(content).not.toContain('Seasonal Online Tools');
    expect(content).not.toContain('Celebrate the holidays with fast, fair, and free seasonal pickers');

    // Must contain minimal heading
    expect(content).toContain('Seasonal Tools');
  });
});
