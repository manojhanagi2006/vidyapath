import {
  CATEGORY_OPTIONS,
  EDUCATION_LEVELS,
  GENDER_OPTIONS,
  INCOME_BANDS,
  INSTITUTION_TYPES,
  PARENT_OCCUPATIONS,
} from '../data/constants';
import type {
  CriterionResult,
  MatchGroup,
  MatchResult,
  Opportunity,
  StudentProfile,
} from '../types';

function toDateOnlyString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeCourseTokens(course: string): string[] {
  const lower = course.toLowerCase();
  const tokens = new Set<string>([lower]);

  if (/\b(b\.?tech|b\.?e\.?|engineering|cse|ece|eee|mech|civil|it|computer science)\b/i.test(lower)) {
    tokens.add('engineering');
    tokens.add('b.tech');
    tokens.add('b.e.');
    tokens.add('cse');
  }
  if (/\b(mbbs|bds|medical|bams|bhms|nursing|neet|pcb)\b/i.test(lower)) {
    tokens.add('medical');
    tokens.add('mbbs');
    tokens.add('pcb');
  }
  if (/\b(b\.?sc|m\.?sc|science|physics|chemistry|mathematics|biology|pcm|pcb)\b/i.test(lower)) {
    tokens.add('science');
    tokens.add('b.sc');
    tokens.add('m.sc');
  }
  if (/\b(diploma|polytechnic|iti)\b/i.test(lower)) {
    tokens.add('diploma');
  }
  if (/\b(mba|pgdm|bba|management|commerce|b\.?com)\b/i.test(lower)) {
    tokens.add('mba');
    tokens.add('bba');
    tokens.add('commerce');
  }
  if (/\b(llb|law|clat)\b/i.test(lower)) {
    tokens.add('law');
  }
  if (/\b(class 12|12th|puc|hs)\b/i.test(lower)) {
    tokens.add('class 12 science');
  }
  return Array.from(tokens);
}

function getLevelLabel(level: string): string {
  return EDUCATION_LEVELS.find((l) => l.value === level)?.label ?? level;
}

function getCategoryLabel(cat: string): string {
  return CATEGORY_OPTIONS.find((c) => c.value === cat)?.label ?? cat;
}

function getGenderLabel(g: string): string {
  return GENDER_OPTIONS.find((x) => x.value === g)?.label ?? g;
}

function getInstitutionLabel(i: string): string {
  return INSTITUTION_TYPES.find((x) => x.value === i)?.label ?? i;
}

function getOccupationLabel(o: string): string {
  return PARENT_OCCUPATIONS.find((x) => x.value === o)?.label ?? o;
}

/**
 * Pure matching engine: evaluates a single opportunity against a student's profile.
 * Never returns a probability — returns transparent per-criterion reasons and a
 * sortable score (matchedCount / totalCriteria).
 */
export function evaluateOpportunity(
  opportunity: Opportunity,
  profile: StudentProfile,
  referenceDate: Date = new Date()
): MatchResult {
  const reasons: CriterionResult[] = [];
  const { criteria } = opportunity;
  const todayStr = toDateOnlyString(referenceDate);

  // 1. Deadline check
  let isClosed = false;
  if (opportunity.deadline === 'rolling') {
    reasons.push({
      key: 'deadline',
      label: 'Application window',
      status: 'match',
      message: 'Rolling deadline — open throughout the cycle',
    });
  } else if (opportunity.deadline < todayStr) {
    isClosed = true;
    reasons.push({
      key: 'deadline',
      label: 'Application window',
      status: 'mismatch',
      message: `Closed on ${opportunity.deadline}`,
    });
  } else {
    reasons.push({
      key: 'deadline',
      label: 'Application window',
      status: 'match',
      message: `Open until ${opportunity.deadline}`,
    });
  }

  // 2. Education level
  if (criteria.allowedLevels && criteria.allowedLevels.length > 0) {
    const allowedLabels = criteria.allowedLevels.map(getLevelLabel).join(', ');
    if (!profile.level) {
      reasons.push({
        key: 'level',
        label: 'Education level',
        status: 'unknown',
        message: `Requires ${allowedLabels} — add your education level to confirm`,
        profileFieldStep: 1,
        profileFieldId: 'level',
      });
    } else if (criteria.allowedLevels.includes(profile.level)) {
      reasons.push({
        key: 'level',
        label: 'Education level',
        status: 'match',
        message: `Your level (${getLevelLabel(profile.level)}) is eligible`,
      });
    } else {
      reasons.push({
        key: 'level',
        label: 'Education level',
        status: 'mismatch',
        message: `Your level (${getLevelLabel(profile.level)}) is outside ${allowedLabels}`,
      });
    }
  }

  // 3. Course / Stream
  if (criteria.allowedCourses && criteria.allowedCourses.length > 0) {
    if (!profile.course.trim()) {
      reasons.push({
        key: 'course',
        label: 'Course / Stream',
        status: 'unknown',
        message: `Requires ${criteria.allowedCourses.slice(0, 3).join(', ')} — add your course to confirm`,
        profileFieldStep: 1,
        profileFieldId: 'course',
      });
    } else {
      const studentTokens = normalizeCourseTokens(profile.course);
      const matchesCourse = criteria.allowedCourses.some((allowed) => {
        const aLower = allowed.toLowerCase();
        return studentTokens.some((tok) => tok.includes(aLower) || aLower.includes(tok));
      });
      if (matchesCourse) {
        reasons.push({
          key: 'course',
          label: 'Course / Stream',
          status: 'match',
          message: `Your course (${profile.course}) matches eligible streams`,
        });
      } else {
        reasons.push({
          key: 'course',
          label: 'Course / Stream',
          status: 'mismatch',
          message: `Your course (${profile.course}) does not match ${criteria.allowedCourses.slice(0, 3).join(', ')}`,
        });
      }
    }
  }

  // 4. Institution type
  if (criteria.allowedInstitutionTypes && criteria.allowedInstitutionTypes.length > 0) {
    const allowedText = criteria.allowedInstitutionTypes.map(getInstitutionLabel).join(' / ');
    if (!profile.institutionType || profile.institutionType === 'prefer_not_to_say') {
      reasons.push({
        key: 'institutionType',
        label: 'Institution type',
        status: 'unknown',
        message: `Requires ${allowedText} — add your institution type to confirm`,
        profileFieldStep: 1,
        profileFieldId: 'institutionType',
      });
    } else if (criteria.allowedInstitutionTypes.includes(profile.institutionType)) {
      reasons.push({
        key: 'institutionType',
        label: 'Institution type',
        status: 'match',
        message: `Your institution (${getInstitutionLabel(profile.institutionType)}) qualifies`,
      });
    } else {
      reasons.push({
        key: 'institutionType',
        label: 'Institution type',
        status: 'mismatch',
        message: `Requires ${allowedText}; you selected ${getInstitutionLabel(profile.institutionType)}`,
      });
    }
  }

  // 5. Marks
  if (criteria.minMarks !== undefined) {
    if (profile.marksPercent === null || Number.isNaN(profile.marksPercent)) {
      reasons.push({
        key: 'marks',
        label: 'Minimum marks',
        status: 'unknown',
        message: `Requires ${criteria.minMarks}%+ — add your marks to confirm`,
        profileFieldStep: 2,
        profileFieldId: 'marksPercent',
      });
    } else if (profile.marksPercent >= criteria.minMarks) {
      reasons.push({
        key: 'marks',
        label: 'Minimum marks',
        status: 'match',
        message: `Your ${profile.marksPercent}% meets the ${criteria.minMarks}% minimum`,
      });
    } else {
      reasons.push({
        key: 'marks',
        label: 'Minimum marks',
        status: 'mismatch',
        message: `Your ${profile.marksPercent}% is below the ${criteria.minMarks}% minimum`,
      });
    }
  }

  // 6. Marks validity window
  if (criteria.marksValidityYears !== undefined) {
    if (profile.marksYear === null || Number.isNaN(profile.marksYear)) {
      reasons.push({
        key: 'marksValidity',
        label: 'Exam year validity',
        status: 'unknown',
        message: `Requires exam within ${criteria.marksValidityYears} yr(s) — add exam year to confirm`,
        profileFieldStep: 2,
        profileFieldId: 'marksYear',
      });
    } else {
      const ageYears = referenceDate.getFullYear() - profile.marksYear;
      if (ageYears >= 0 && ageYears <= criteria.marksValidityYears) {
        reasons.push({
          key: 'marksValidity',
          label: 'Exam year validity',
          status: 'match',
          message: `Exam year ${profile.marksYear} is within the ${criteria.marksValidityYears}-year window`,
        });
      } else if (ageYears < 0) {
        reasons.push({
          key: 'marksValidity',
          label: 'Exam year validity',
          status: 'mismatch',
          message: `Exam year ${profile.marksYear} cannot be in the future`,
        });
      } else {
        reasons.push({
          key: 'marksValidity',
          label: 'Exam year validity',
          status: 'mismatch',
          message: `Exam year ${profile.marksYear} is older than the ${criteria.marksValidityYears}-year validity window`,
        });
      }
    }
  }

  // 7. State of residence
  if (criteria.allowedStates && criteria.allowedStates !== 'all') {
    const statesList = criteria.allowedStates;
    if (!profile.state || profile.state === 'prefer_not_to_say') {
      reasons.push({
        key: 'state',
        label: 'State of residence',
        status: 'unknown',
        message: `Restricted to ${statesList.join(', ')} — add your state to confirm`,
        profileFieldStep: 3,
        profileFieldId: 'state',
      });
    } else if (statesList.includes(profile.state)) {
      reasons.push({
        key: 'state',
        label: 'State of residence',
        status: 'match',
        message: `Your state (${profile.state}) is eligible`,
      });
    } else {
      reasons.push({
        key: 'state',
        label: 'State of residence',
        status: 'mismatch',
        message: `Only for ${statesList.join(', ')} (your state: ${profile.state})`,
      });
    }
  }

  // 8. Age
  if (criteria.ageMin !== undefined || criteria.ageMax !== undefined) {
    const rangeLabel =
      criteria.ageMin !== undefined && criteria.ageMax !== undefined
        ? `${criteria.ageMin}–${criteria.ageMax} yrs`
        : criteria.ageMin !== undefined
          ? `${criteria.ageMin}+ yrs`
          : `up to ${criteria.ageMax} yrs`;

    if (profile.age === null || Number.isNaN(profile.age)) {
      reasons.push({
        key: 'age',
        label: 'Age limit',
        status: 'unknown',
        message: `Requires age ${rangeLabel} — add your age to confirm`,
        profileFieldStep: 3,
        profileFieldId: 'age',
      });
    } else {
      const meetsMin = criteria.ageMin === undefined || profile.age >= criteria.ageMin;
      const meetsMax = criteria.ageMax === undefined || profile.age <= criteria.ageMax;
      if (meetsMin && meetsMax) {
        reasons.push({
          key: 'age',
          label: 'Age limit',
          status: 'match',
          message: `Your age (${profile.age}) is within ${rangeLabel}`,
        });
      } else {
        reasons.push({
          key: 'age',
          label: 'Age limit',
          status: 'mismatch',
          message: `Your age (${profile.age}) is outside ${rangeLabel}`,
        });
      }
    }
  }

  // 9. Gender
  if (criteria.allowedGenders && criteria.allowedGenders.length > 0) {
    const allowedText = criteria.allowedGenders.map(getGenderLabel).join(', ');
    if (!profile.gender || profile.gender === 'prefer_not_to_say') {
      reasons.push({
        key: 'gender',
        label: 'Gender',
        status: 'unknown',
        message: `Open to ${allowedText} — add gender to confirm`,
        profileFieldStep: 3,
        profileFieldId: 'gender',
      });
    } else if (criteria.allowedGenders.includes(profile.gender)) {
      reasons.push({
        key: 'gender',
        label: 'Gender',
        status: 'match',
        message: `Matches (${getGenderLabel(profile.gender)})`,
      });
    } else {
      reasons.push({
        key: 'gender',
        label: 'Gender',
        status: 'mismatch',
        message: `Restricted to ${allowedText}`,
      });
    }
  }

  // 10. Categories (supports multi-category & "Prefer not to say")
  if (criteria.allowedCategories && criteria.allowedCategories.length > 0) {
    const allowedText = criteria.allowedCategories.map(getCategoryLabel).join(', ');
    const effectiveCats = profile.categories.filter((c) => c !== 'prefer_not_to_say');

    if (effectiveCats.length === 0) {
      reasons.push({
        key: 'category',
        label: 'Category',
        status: 'unknown',
        message: `For ${allowedText} — add category to confirm`,
        profileFieldStep: 3,
        profileFieldId: 'categories',
      });
    } else {
      const matchedCat = effectiveCats.find((c) => criteria.allowedCategories!.includes(c));
      if (matchedCat) {
        reasons.push({
          key: 'category',
          label: 'Category',
          status: 'match',
          message: `Your category (${getCategoryLabel(matchedCat)}) is eligible`,
        });
      } else {
        reasons.push({
          key: 'category',
          label: 'Category',
          status: 'mismatch',
          message: `Restricted to ${allowedText} (yours: ${effectiveCats.map(getCategoryLabel).join(', ')})`,
        });
      }
    }
  }

  // 11. Annual household income
  if (criteria.maxIncomeLakhs !== undefined) {
    if (!profile.incomeBand || profile.incomeBand === 'prefer_not_to_say') {
      reasons.push({
        key: 'income',
        label: 'Family income',
        status: 'unknown',
        message: `Income limit ₹${criteria.maxIncomeLakhs}L — add income band to confirm`,
        profileFieldStep: 4,
        profileFieldId: 'incomeBand',
      });
    } else {
      const band = INCOME_BANDS.find((b) => b.value === profile.incomeBand);
      if (!band) {
        reasons.push({
          key: 'income',
          label: 'Family income',
          status: 'unknown',
          message: `Income limit ₹${criteria.maxIncomeLakhs}L — verify your income band`,
          profileFieldStep: 4,
          profileFieldId: 'incomeBand',
        });
      } else if (band.maxLakhs <= criteria.maxIncomeLakhs) {
        reasons.push({
          key: 'income',
          label: 'Family income',
          status: 'match',
          message: `Your income band (${band.label}) is within the ₹${criteria.maxIncomeLakhs}L limit`,
        });
      } else if (band.minLakhs < criteria.maxIncomeLakhs && band.maxLakhs > criteria.maxIncomeLakhs) {
        reasons.push({
          key: 'income',
          label: 'Family income',
          status: 'unknown',
          message: `Your band (${band.label}) overlaps the ₹${criteria.maxIncomeLakhs}L limit — verify exact income`,
          profileFieldStep: 4,
          profileFieldId: 'incomeBand',
        });
      } else {
        reasons.push({
          key: 'income',
          label: 'Family income',
          status: 'mismatch',
          message: `Your income band (${band.label}) exceeds the ₹${criteria.maxIncomeLakhs}L limit`,
        });
      }
    }
  }

  // 12. Parent occupation
  if (criteria.allowedParentOccupations && criteria.allowedParentOccupations.length > 0) {
    const allowedText = criteria.allowedParentOccupations.map(getOccupationLabel).join(', ');
    if (!profile.parentOccupation || profile.parentOccupation === 'prefer_not_to_say') {
      reasons.push({
        key: 'parentOccupation',
        label: "Parent's occupation",
        status: 'unknown',
        message: `For wards of ${allowedText} — add parent occupation to confirm`,
        profileFieldStep: 4,
        profileFieldId: 'parentOccupation',
      });
    } else if (criteria.allowedParentOccupations.includes(profile.parentOccupation)) {
      reasons.push({
        key: 'parentOccupation',
        label: "Parent's occupation",
        status: 'match',
        message: `Matches (${getOccupationLabel(profile.parentOccupation)})`,
      });
    } else {
      reasons.push({
        key: 'parentOccupation',
        label: "Parent's occupation",
        status: 'mismatch',
        message: `Restricted to wards of ${allowedText}`,
      });
    }
  }

  const matchedCount = reasons.filter((r) => r.status === 'match').length;
  const unknownCount = reasons.filter((r) => r.status === 'unknown').length;
  const mismatchCount = reasons.filter((r) => r.status === 'mismatch').length;
  const totalCriteria = reasons.length;

  let status: MatchGroup;
  if (isClosed) {
    status = 'closed';
  } else if (mismatchCount > 0) {
    status = 'not_matched';
  } else if (unknownCount > 0) {
    status = 'possible';
  } else {
    status = 'likely';
  }

  const score = totalCriteria > 0 ? matchedCount / totalCriteria : 1;

  const missingFields = reasons
    .filter((r) => r.status === 'unknown' && r.profileFieldStep && r.profileFieldId)
    .map((r) => ({
      key: r.key,
      label: r.label,
      step: r.profileFieldStep!,
      fieldId: r.profileFieldId!,
    }));

  // Build concise one-line "Why it matched"
  const matchedNonDeadline = reasons.filter((r) => r.status === 'match' && r.key !== 'deadline');
  let primaryReason: string;
  if (isClosed) {
    primaryReason = `Application window closed on ${opportunity.deadline}`;
  } else if (status === 'not_matched') {
    const firstMismatch = reasons.find((r) => r.status === 'mismatch');
    primaryReason = firstMismatch ? firstMismatch.message : 'Does not match one or more criteria';
  } else if (matchedNonDeadline.length > 0) {
    primaryReason = matchedNonDeadline
      .slice(0, 2)
      .map((r) => r.message)
      .join(' · ');
  } else if (unknownCount > 0) {
    primaryReason = `Add ${missingFields[0]?.label.toLowerCase() ?? 'more details'} to confirm eligibility`;
  } else {
    primaryReason = 'Open to all eligible students';
  }

  return {
    opportunityId: opportunity.id,
    status,
    isClosed,
    score,
    matchedCount,
    unknownCount,
    mismatchCount,
    totalCriteria,
    reasons,
    primaryReason,
    missingFields,
  };
}

export function evaluateAllOpportunities(
  opportunities: Opportunity[],
  profile: StudentProfile,
  referenceDate: Date = new Date()
): MatchResult[] {
  return opportunities.map((opp) => evaluateOpportunity(opp, profile, referenceDate));
}
