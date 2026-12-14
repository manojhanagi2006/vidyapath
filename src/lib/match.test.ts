import { describe, expect, it } from 'vitest';
import { DEMO_PROFILE, EMPTY_PROFILE } from '../data/constants';
import { OPPORTUNITIES } from '../data/opportunities';
import type { Opportunity, StudentProfile } from '../types';
import { evaluateAllOpportunities, evaluateOpportunity } from './match';

const REF_DATE = new Date('2026-12-13T10:00:00Z');

const BASE_OPP: Opportunity = {
  id: 'test-opp',
  name: 'Test Merit Scholarship',
  providerName: 'Test Foundation',
  providerType: 'central',
  opportunityType: 'scholarship',
  benefitSummary: '₹50,000/year',
  benefitAmountAnnual: 50000,
  deadline: '2027-01-31',
  officialUrl: 'https://scholarships.gov.in/',
  verifyDetailsNote: true,
  lastVerified: '2026-12-01',
  description: 'Test description',
  documents: ['Aadhaar'],
  howToApply: ['Apply online'],
  criteria: {
    allowedLevels: ['ug'],
    allowedCourses: ['Engineering', 'B.Tech'],
    allowedInstitutionTypes: ['govt'],
    minMarks: 75,
    marksValidityYears: 2,
    allowedStates: ['Karnataka', 'Maharashtra'],
    maxIncomeLakhs: 4,
    allowedCategories: ['obc', 'sc'],
    ageMin: 17,
    ageMax: 25,
    allowedGenders: ['male', 'female'],
  },
};

describe('evaluateOpportunity matching engine', () => {
  it('returns "likely" when all criteria match', () => {
    const res = evaluateOpportunity(BASE_OPP, DEMO_PROFILE, REF_DATE);
    expect(res.status).toBe('likely');
    expect(res.isClosed).toBe(false);
    expect(res.mismatchCount).toBe(0);
    expect(res.unknownCount).toBe(0);
    expect(res.score).toBe(1);
  });

  it('returns "possible" when profile is empty (no mismatches, only unknowns)', () => {
    const res = evaluateOpportunity(BASE_OPP, EMPTY_PROFILE, REF_DATE);
    expect(res.status).toBe('possible');
    expect(res.mismatchCount).toBe(0);
    expect(res.unknownCount).toBeGreaterThan(0);
    expect(res.missingFields.length).toBeGreaterThan(0);
  });

  it('returns "not_matched" when state is a hard mismatch', () => {
    const profile: StudentProfile = { ...DEMO_PROFILE, state: 'Tamil Nadu' };
    const res = evaluateOpportunity(BASE_OPP, profile, REF_DATE);
    expect(res.status).toBe('not_matched');
    expect(res.reasons.find((r) => r.key === 'state')?.status).toBe('mismatch');
  });

  it('returns "not_matched" when gender does not match', () => {
    const opp: Opportunity = {
      ...BASE_OPP,
      criteria: { ...BASE_OPP.criteria, allowedGenders: ['female'] },
    };
    const res = evaluateOpportunity(opp, DEMO_PROFILE, REF_DATE);
    expect(res.status).toBe('not_matched');
    expect(res.reasons.find((r) => r.key === 'gender')?.status).toBe('mismatch');
  });

  it('returns "not_matched" when income band strictly exceeds maxIncomeLakhs', () => {
    const profile: StudentProfile = { ...DEMO_PROFILE, incomeBand: '6_8l' };
    const res = evaluateOpportunity(BASE_OPP, profile, REF_DATE);
    expect(res.status).toBe('not_matched');
    expect(res.reasons.find((r) => r.key === 'income')?.status).toBe('mismatch');
  });

  it('treats overlapping income band as "unknown" (possible) rather than mismatch', () => {
    const opp: Opportunity = {
      ...BASE_OPP,
      criteria: { ...BASE_OPP.criteria, maxIncomeLakhs: 2.5 },
    };
    // DEMO_PROFILE has 2_4l (2L to 4L), which overlaps 2.5L
    const res = evaluateOpportunity(opp, DEMO_PROFILE, REF_DATE);
    expect(res.status).toBe('possible');
    expect(res.reasons.find((r) => r.key === 'income')?.status).toBe('unknown');
  });

  it('treats "prefer_not_to_say" as unknown, never mismatch', () => {
    const profile: StudentProfile = {
      ...DEMO_PROFILE,
      gender: 'prefer_not_to_say',
      incomeBand: 'prefer_not_to_say',
      categories: ['prefer_not_to_say'],
      state: 'prefer_not_to_say',
    };
    const res = evaluateOpportunity(BASE_OPP, profile, REF_DATE);
    expect(res.status).toBe('possible');
    expect(res.mismatchCount).toBe(0);
    expect(res.reasons.find((r) => r.key === 'gender')?.status).toBe('unknown');
    expect(res.reasons.find((r) => r.key === 'income')?.status).toBe('unknown');
    expect(res.reasons.find((r) => r.key === 'category')?.status).toBe('unknown');
    expect(res.reasons.find((r) => r.key === 'state')?.status).toBe('unknown');
  });

  it('supports multi-category students when at least one category matches', () => {
    const opp: Opportunity = {
      ...BASE_OPP,
      criteria: { ...BASE_OPP.criteria, allowedCategories: ['pwd'] },
    };
    const profile: StudentProfile = { ...DEMO_PROFILE, categories: ['obc', 'pwd'] };
    const res = evaluateOpportunity(opp, profile, REF_DATE);
    expect(res.status).toBe('likely');
    expect(res.reasons.find((r) => r.key === 'category')?.status).toBe('match');
  });

  it('returns mismatch when none of the student categories match', () => {
    const opp: Opportunity = {
      ...BASE_OPP,
      criteria: { ...BASE_OPP.criteria, allowedCategories: ['sc', 'st'] },
    };
    const profile: StudentProfile = { ...DEMO_PROFILE, categories: ['general', 'ews'] };
    const res = evaluateOpportunity(opp, profile, REF_DATE);
    expect(res.status).toBe('not_matched');
    expect(res.reasons.find((r) => r.key === 'category')?.status).toBe('mismatch');
  });

  it('marks expired deadlines as "closed" with isClosed=true', () => {
    const opp: Opportunity = { ...BASE_OPP, deadline: '2026-11-30' };
    const res = evaluateOpportunity(opp, DEMO_PROFILE, REF_DATE);
    expect(res.status).toBe('closed');
    expect(res.isClosed).toBe(true);
    expect(res.reasons.find((r) => r.key === 'deadline')?.status).toBe('mismatch');
  });

  it('marks rolling deadlines as open and matched', () => {
    const opp: Opportunity = { ...BASE_OPP, deadline: 'rolling' };
    const res = evaluateOpportunity(opp, DEMO_PROFILE, REF_DATE);
    expect(res.status).toBe('likely');
    expect(res.isClosed).toBe(false);
    expect(res.reasons.find((r) => r.key === 'deadline')?.status).toBe('match');
  });

  it('flags marks older than marksValidityYears as mismatch', () => {
    const profile: StudentProfile = { ...DEMO_PROFILE, marksYear: 2022 };
    const res = evaluateOpportunity(BASE_OPP, profile, REF_DATE);
    expect(res.status).toBe('not_matched');
    expect(res.reasons.find((r) => r.key === 'marksValidity')?.status).toBe('mismatch');
  });

  it('accepts marks within marksValidityYears', () => {
    const profile: StudentProfile = { ...DEMO_PROFILE, marksYear: 2025 };
    const res = evaluateOpportunity(BASE_OPP, profile, REF_DATE);
    expect(res.reasons.find((r) => r.key === 'marksValidity')?.status).toBe('match');
  });

  it('flags marks below minMarks as mismatch', () => {
    const profile: StudentProfile = { ...DEMO_PROFILE, marksPercent: 62 };
    const res = evaluateOpportunity(BASE_OPP, profile, REF_DATE);
    expect(res.status).toBe('not_matched');
    expect(res.reasons.find((r) => r.key === 'marks')?.status).toBe('mismatch');
  });

  it('matches course aliases such as B.Tech CSE -> Engineering', () => {
    const opp: Opportunity = {
      ...BASE_OPP,
      criteria: { ...BASE_OPP.criteria, allowedCourses: ['Engineering'] },
    };
    const profile: StudentProfile = { ...DEMO_PROFILE, course: 'B.Tech CSE' };
    const res = evaluateOpportunity(opp, profile, REF_DATE);
    expect(res.reasons.find((r) => r.key === 'course')?.status).toBe('match');
  });

  it('checks ageMin and ageMax bounds accurately', () => {
    const tooYoung: StudentProfile = { ...DEMO_PROFILE, age: 16 };
    const tooOld: StudentProfile = { ...DEMO_PROFILE, age: 26 };
    expect(evaluateOpportunity(BASE_OPP, tooYoung, REF_DATE).status).toBe('not_matched');
    expect(evaluateOpportunity(BASE_OPP, tooOld, REF_DATE).status).toBe('not_matched');
  });

  it('computes score as matchedCount / totalCriteria for sorting', () => {
    const partialProfile: StudentProfile = {
      ...EMPTY_PROFILE,
      level: 'ug',
      course: 'B.Tech CSE',
    };
    const res = evaluateOpportunity(BASE_OPP, partialProfile, REF_DATE);
    expect(res.score).toBeCloseTo(res.matchedCount / res.totalCriteria, 5);
    expect(res.score).toBeGreaterThan(0);
    expect(res.score).toBeLessThan(1);
  });

  it('evaluates all seed opportunities for DEMO_PROFILE with both likely and possible matches', () => {
    const results = evaluateAllOpportunities(OPPORTUNITIES, DEMO_PROFILE, REF_DATE);
    expect(results.length).toBe(OPPORTUNITIES.length);
    expect(OPPORTUNITIES.length).toBeGreaterThanOrEqual(30);
    const likely = results.filter((r) => r.status === 'likely');
    const possible = results.filter((r) => r.status === 'possible');
    const closed = results.filter((r) => r.status === 'closed');
    expect(likely.length).toBeGreaterThan(0);
    expect(possible.length).toBeGreaterThan(0);
    expect(closed.length).toBeGreaterThan(0);
  });
});
