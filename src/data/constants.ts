import type {
  CategoryOption,
  EducationLevel,
  GenderOption,
  IncomeBand,
  InstitutionType,
  ParentOccupation,
  StudentProfile,
} from '../types';

export const INDIAN_STATES: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const EDUCATION_LEVELS: { value: EducationLevel; label: string; labelHi: string }[] = [
  { value: 'class_9_10', label: 'Class 9–10', labelHi: 'कक्षा 9–10' },
  { value: 'class_11_12', label: 'Class 11–12', labelHi: 'कक्षा 11–12' },
  { value: 'diploma', label: 'Diploma / ITI', labelHi: 'डिप्लोमा / ITI' },
  { value: 'ug', label: 'Undergraduate (UG)', labelHi: 'स्नातक (UG)' },
  { value: 'pg', label: 'Postgraduate (PG)', labelHi: 'स्नातकोत्तर (PG)' },
  { value: 'phd', label: 'PhD / Doctoral', labelHi: 'पीएचडी (PhD)' },
];

export const INSTITUTION_TYPES: { value: InstitutionType; label: string; labelHi: string }[] = [
  { value: 'govt', label: 'Government / Govt-aided', labelHi: 'सरकारी / सरकारी सहायता प्राप्त' },
  { value: 'private', label: 'Private / Self-financed', labelHi: 'निजी / स्व-वित्तपोषित' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say', labelHi: 'बताना नहीं चाहते' },
];

export const GENDER_OPTIONS: { value: GenderOption; label: string; labelHi: string }[] = [
  { value: 'female', label: 'Female', labelHi: 'महिला' },
  { value: 'male', label: 'Male', labelHi: 'पुरुष' },
  { value: 'other', label: 'Non-binary / Other', labelHi: 'अन्य' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say', labelHi: 'बताना नहीं चाहते' },
];

export const CATEGORY_OPTIONS: { value: CategoryOption; label: string; labelHi: string }[] = [
  { value: 'general', label: 'General', labelHi: 'सामान्य (General)' },
  { value: 'obc', label: 'OBC', labelHi: 'अन्य पिछड़ा वर्ग (OBC)' },
  { value: 'sc', label: 'SC', labelHi: 'अनुसूचित जाति (SC)' },
  { value: 'st', label: 'ST', labelHi: 'अनुसूचित जनजाति (ST)' },
  { value: 'ews', label: 'EWS', labelHi: 'आर्थिक रूप से कमजोर (EWS)' },
  { value: 'minority', label: 'Minority', labelHi: 'अल्पसंख्यक' },
  { value: 'pwd', label: 'Person with Disability (PwD)', labelHi: 'दिव्यांग (PwD)' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say', labelHi: 'बताना नहीं चाहते' },
];

export const INCOME_BANDS: {
  value: IncomeBand;
  label: string;
  labelHi: string;
  minLakhs: number;
  maxLakhs: number;
}[] = [
  { value: 'under_1l', label: 'Below ₹1 Lakh', labelHi: '₹1 लाख से कम', minLakhs: 0, maxLakhs: 1 },
  { value: '1_2l', label: '₹1–2 Lakh', labelHi: '₹1–2 लाख', minLakhs: 1, maxLakhs: 2 },
  { value: '2_4l', label: '₹2–4 Lakh', labelHi: '₹2–4 लाख', minLakhs: 2, maxLakhs: 4 },
  { value: '4_6l', label: '₹4–6 Lakh', labelHi: '₹4–6 लाख', minLakhs: 4, maxLakhs: 6 },
  { value: '6_8l', label: '₹6–8 Lakh', labelHi: '₹6–8 लाख', minLakhs: 6, maxLakhs: 8 },
  { value: '8_12l', label: '₹8–12 Lakh', labelHi: '₹8–12 लाख', minLakhs: 8, maxLakhs: 12 },
  { value: 'above_12l', label: 'Above ₹12 Lakh', labelHi: '₹12 लाख से अधिक', minLakhs: 12, maxLakhs: 100 },
  { value: 'prefer_not_to_say', label: 'Prefer not to say', labelHi: 'बताना नहीं चाहते', minLakhs: 0, maxLakhs: 0 },
];

export const PARENT_OCCUPATIONS: {
  value: ParentOccupation;
  label: string;
  labelHi: string;
}[] = [
  { value: 'farmer', label: 'Farmer / Agricultural worker', labelHi: 'किसान / कृषि श्रमिक' },
  { value: 'daily_wage', label: 'Daily wage / Unorganised worker', labelHi: 'दैनिक मजदूर / असंगठित क्षेत्र' },
  { value: 'private_salaried', label: 'Private sector salaried', labelHi: 'निजी क्षेत्र वेतनभोगी' },
  { value: 'self_employed', label: 'Self-employed / Small business', labelHi: 'स्व-रोजगार / छोटा व्यवसाय' },
  { value: 'govt_employee', label: 'Government employee', labelHi: 'सरकारी कर्मचारी' },
  { value: 'defence_paramilitary', label: 'Defence / Paramilitary / Police', labelHi: 'रक्षा / अर्धसैनिक / पुलिस' },
  { value: 'unemployed', label: 'Not currently employed', labelHi: 'वर्तमान में बेरोजगार' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say', labelHi: 'बताना नहीं चाहते' },
];

export const COURSE_SUGGESTIONS: string[] = [
  'B.Tech CSE',
  'B.Tech / B.E. (Engineering)',
  'MBBS / Medical',
  'B.Sc (Science)',
  'B.Com / Commerce',
  'B.A. / Humanities',
  'BBA / Management',
  'Diploma in Engineering',
  'Class 10 (Secondary)',
  'Class 12 Science (PCM/PCB)',
  'Class 12 Commerce / Arts',
  'M.Tech / M.E.',
  'MBA / PGDM',
  'M.Sc / M.A.',
  'PhD / Research',
];

export const EMPTY_PROFILE: StudentProfile = {
  name: '',
  level: '',
  course: '',
  yearOfStudy: null,
  institutionType: '',
  marksInputMode: 'percent',
  cgpaValue: null,
  marksPercent: null,
  marksYear: null,
  state: '',
  age: null,
  gender: '',
  categories: [],
  incomeBand: '',
  parentOccupation: '',
};

export const DEMO_PROFILE: StudentProfile = {
  name: 'Aarav K.',
  level: 'ug',
  course: 'B.Tech CSE',
  yearOfStudy: 2,
  institutionType: 'govt',
  marksInputMode: 'percent',
  cgpaValue: 8.2,
  marksPercent: 78,
  marksYear: 2025,
  state: 'Karnataka',
  age: 19,
  gender: 'male',
  categories: ['obc'],
  incomeBand: '2_4l',
  parentOccupation: 'farmer',
};
