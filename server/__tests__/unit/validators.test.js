import { describe, it, expect } from 'vitest';
import {
  geocodeQuerySchema,
  coordinatesSchema,
  profileSchema,
  chatSchema,
} from '../../src/validators/schemas.js';

describe('Zod input validators', () => {
  it('validates geocode queries and rejects bad inputs', () => {
    expect(geocodeQuerySchema.safeParse({ query: 'Delhi' }).success).toBe(true);
    expect(geocodeQuerySchema.safeParse({ query: '' }).success).toBe(false);
    expect(geocodeQuerySchema.safeParse({}).success).toBe(false);
    expect(geocodeQuerySchema.safeParse({ query: 'a'.repeat(101) }).success).toBe(false);
  });

  it('validates latitude and longitude ranges strictly', () => {
    expect(coordinatesSchema.safeParse({ latitude: 28.6, longitude: 77.2 }).success).toBe(true);
    expect(coordinatesSchema.safeParse({ latitude: 95, longitude: 77.2 }).success).toBe(false);
    expect(coordinatesSchema.safeParse({ latitude: 28.6, longitude: 190 }).success).toBe(false);
  });

  it('validates profile structure and rejects unknown fields', () => {
    const validProfile = {
      location: { latitude: 12.9, longitude: 77.5 },
      commuteMode: 'car',
      cookingFuel: 'electric',
      budgetLevel: 'free',
    };
    expect(profileSchema.safeParse(validProfile).success).toBe(true);

    const withUnknownField = { ...validProfile, unknownAttribute: 'hacked' };
    expect(profileSchema.safeParse(withUnknownField).success).toBe(false);
  });

  it('validates chat input schema', () => {
    const validChat = {
      message: 'Can I go jogging now?',
      location: { latitude: 28.6, longitude: 77.2 },
    };
    expect(chatSchema.safeParse(validChat).success).toBe(true);
    expect(chatSchema.safeParse({ message: '' }).success).toBe(false);
  });
});
