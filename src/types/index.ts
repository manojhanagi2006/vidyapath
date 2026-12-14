export type EducationLevel =
  | 'class_9_10'
  | 'class_11_12'
  | 'diploma'
  | 'ug'
  | 'pg'
  | 'phd';

export type InstitutionType = 'govt' | 'private' | 'prefer_not_to_say';

export type GenderOption = 'female' | 'male' | 'other' | 'prefer_not_to_say';

export type CategoryOption =
  | 'general'
  | 'obc'
  | 'sc'
  | 'st'
  | 'ews'
  | 'minority'
  | 'pwd'
  | 'prefer_not_to_say';

export type IncomeBand =
  | 'under_1l'
  | '1_2l'
  | '2_4l'
  | '4_6l'
  | '6_8l'
  | '8_12l'
  | 'above_12l'
  | 'prefer_not_to_say';

export type ParentOccupation =
  | 'farmer'
  | 'govt_employee'
  | 'private_salaried'
  | 'self_employed'
  | 'daily_wage'
  | 'defence_paramilitary'
  | 'unemployed'
  | 'prefer_not_to_say';

export interface StudentProfile {
  name?: string;
  level: EducationLevel | '';
  course: string;
  yearOfStudy: number | null;
  institutionType: InstitutionType | '';
  marksInputMode: 'percent' | 'cgpa';
  cgpaValue: number | null;
  marksPercent: number | null;
  marksYear: number | null;
  state: string;
  age: number | null;
  gender: GenderOption | '';
  categories: CategoryOption[];
  incomeBand: IncomeBand | '';
  parentOccupation: ParentOccupation | '';
}

export type ProviderType = 'central' | 'state' | 'private' | 'csr';
export type OpportunityType = 'scholarship' | 'exam' | 'scheme' | 'internship' | 'job';
export type OpportunityStatus = 'pending_review' | 'published' | 'rejected' | 'closed';

export interface OpportunityCriteria {
  allowedLevels?: EducationLevel[];
  allowedCourses?: string[];
  allowedInstitutionTypes?: ('govt' | 'private')[];
  minMarks?: number;
  marksValidityYears?: number;
  allowedStates?: string[] | 'all';
  maxIncomeLakhs?: number;
  allowedCategories?: Exclude<CategoryOption, 'prefer_not_to_say'>[];
  ageMin?: number;
  ageMax?: number;
  allowedGenders?: Exclude<GenderOption, 'prefer_not_to_say'>[];
  allowedParentOccupations?: Exclude<ParentOccupation, 'prefer_not_to_say'>[];
}

export interface Opportunity {
  id: string;
  name: string;
  shortName?: string;
  providerName: string;
  providerType: ProviderType;
  opportunityType: OpportunityType;
  benefitSummary: string;
  benefitAmountAnnual: number;
  deadline: string; // 'YYYY-MM-DD' or 'rolling'
  deadlineNote?: string;
  officialUrl: string;
  verifyDetailsNote: boolean;
  lastVerified: string; // 'YYYY-MM-DD'
  description: string;
  documents: string[];
  howToApply: string[];
  criteria: OpportunityCriteria;
  sourceUrl?: string;
  sourceId?: string;
  lastCheckedAt?: string;
  status?: OpportunityStatus;
  isVerified?: boolean;
}

export type CriterionStatus = 'match' | 'mismatch' | 'unknown';

export type CriterionKey =
  | 'deadline'
  | 'level'
  | 'course'
  | 'institutionType'
  | 'marks'
  | 'marksValidity'
  | 'state'
  | 'income'
  | 'category'
  | 'age'
  | 'gender'
  | 'parentOccupation';

export interface CriterionResult {
  key: CriterionKey;
  label: string;
  status: CriterionStatus;
  message: string;
  profileFieldStep?: number;
  profileFieldId?: string;
}

export type MatchGroup = 'likely' | 'possible' | 'not_matched' | 'closed';

export interface MatchResult {
  opportunityId: string;
  status: MatchGroup;
  isClosed: boolean;
  score: number;
  matchedCount: number;
  unknownCount: number;
  mismatchCount: number;
  totalCriteria: number;
  reasons: CriterionResult[];
  primaryReason: string;
  missingFields: {
    key: CriterionKey;
    label: string;
    step: number;
    fieldId: string;
  }[];
}

export type PlanStage = 'saved' | 'preparing' | 'applied' | 'result_awaited';

export interface SavedPlanItem {
  opportunityId: string;
  stage: PlanStage;
  checkedDocs: string[];
  updatedAt: string;
}

export type Language = 'en' | 'hi';
