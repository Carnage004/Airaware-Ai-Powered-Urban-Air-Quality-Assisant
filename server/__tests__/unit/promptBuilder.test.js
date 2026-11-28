import { describe, it, expect } from 'vitest';
import {
  buildSystemPrompt,
  buildPlanPrompt,
  buildChatPrompt,
} from '../../src/utils/promptBuilder.js';

describe('promptBuilder unit tests', () => {
  it('builds system prompt with safety rules', () => {
    const sysPrompt = buildSystemPrompt();
    expect(sysPrompt).toContain('AirAware');
    expect(sysPrompt).toContain('medical diagnoses');
  });

  it('builds plan prompt containing data delimiters', () => {
    const prompt = buildPlanPrompt(
      { current: { aqi: 120, dominantPollutant: 'PM2.5', pm25: 60 } },
      { cityName: 'Delhi' }
    );
    expect(prompt).toContain('<AQI_DATA>');
    expect(prompt).toContain('<USER_PROFILE>');
  });

  it('builds chat prompt containing grounded context', () => {
    const chatPrompt = buildChatPrompt(
      'Should I go jogging?',
      { current: { aqi: 180, dominantPollutant: 'PM2.5' } },
      { cityName: 'Delhi' }
    );
    expect(chatPrompt).toContain('Should I go jogging?');
    expect(chatPrompt).toContain('180');
  });
});
