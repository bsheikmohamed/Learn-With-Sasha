import { describe, expect, it } from 'vitest';
import {
  APP_NAVIGATION_ITEMS,
  AUTH_NAVIGATION_ITEMS,
  getNavigationItemsForVariant,
  LANDING_SECTION_ITEMS,
} from '../navigationConfig';

describe('navigationConfig', () => {
  it('defines unique IDs and valid existing destinations for all items', () => {
    const all = [
      ...LANDING_SECTION_ITEMS,
      ...AUTH_NAVIGATION_ITEMS,
      ...APP_NAVIGATION_ITEMS,
    ];
    const ids = new Set(all.map((item) => item.id));
    expect(ids.size).toBe(all.length);

    for (const item of all) {
      expect(item.label.trim().length).toBeGreaterThan(0);
      expect(item.destination.trim().length).toBeGreaterThan(0);
      expect(['SECTION', 'ROUTE', 'ACTION']).toContain(item.type);
    }
  });

  it('preserves exact landing section destinations (#top, #how, #topics, #about)', () => {
    const items = getNavigationItemsForVariant('landing', false);
    expect(items.map((i) => i.destination)).toEqual([
      '#top',
      '#how',
      '#topics',
      '#about',
    ]);
    expect(items[0].isActive({ view: 'landing', activeSection: null })).toBe(true);
    expect(items[1].isActive({ view: 'landing', activeSection: '#how' })).toBe(true);
    expect(items[2].isActive({ view: 'landing', activeSection: '#topics' })).toBe(true);
    expect(items[3].isActive({ view: 'landing', activeSection: '#about' })).toBe(true);
  });

  it('enforces auth requirements for auth and authenticated app variants', () => {
    expect(getNavigationItemsForVariant('auth', false).map((i) => i.id)).toEqual([
      'nav-back-to-home',
    ]);
    expect(getNavigationItemsForVariant('auth', true)).toEqual([]);

    expect(getNavigationItemsForVariant('app', false)).toEqual([]);
    expect(getNavigationItemsForVariant('app', true).map((i) => i.actionId)).toEqual([
      'generate-lesson',
      'open-profile',
      'sign-out',
    ]);
  });
});
