import type { Opportunity, StudentProfile } from '../types';

export function daysUntilDeadline(
  deadline: string,
  referenceDate: Date = new Date()
): number | null {
  if (deadline === 'rolling') return null;
  const [y, m, d] = deadline.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const diffMs = target.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDeadlineDisplay(deadline: string): string {
  if (deadline === 'rolling') return 'Rolling';
  const [y, m, d] = deadline.split('-').map(Number);
  if (!y || !m || !d) return deadline;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateProfileCompleteness(profile: StudentProfile): {
  percent: number;
  filledCount: number;
  totalCount: number;
  missingLabels: string[];
} {
  const checks: { filled: boolean; label: string }[] = [
    { filled: Boolean(profile.level), label: 'Education level' },
    { filled: Boolean(profile.course.trim()), label: 'Course / Stream' },
    { filled: Boolean(profile.institutionType), label: 'Institution type' },
    { filled: profile.marksPercent !== null, label: 'Marks / CGPA' },
    { filled: profile.marksYear !== null, label: 'Exam year' },
    { filled: Boolean(profile.state), label: 'State of residence' },
    { filled: profile.age !== null, label: 'Age' },
    { filled: Boolean(profile.gender), label: 'Gender' },
    { filled: profile.categories.length > 0, label: 'Category' },
    { filled: Boolean(profile.incomeBand), label: 'Family income' },
    { filled: Boolean(profile.parentOccupation), label: "Parent's occupation" },
  ];

  const filledCount = checks.filter((c) => c.filled).length;
  const totalCount = checks.length;
  const percent = Math.round((filledCount / totalCount) * 100);
  const missingLabels = checks.filter((c) => !c.filled).map((c) => c.label);

  return { percent, filledCount, totalCount, missingLabels };
}

export function generateIcsFile(opportunity: Opportunity): string {
  const deadline = opportunity.deadline;
  const dateStr =
    deadline === 'rolling'
      ? new Date().toISOString().slice(0, 10).replace(/-/g, '')
      : deadline.replace(/-/g, '');

  const uid = `${opportunity.id}@vidyapath.in`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const summary = `Deadline: ${opportunity.name}`.replace(/,/g, '\\,');
  const desc = `Official portal: ${opportunity.officialUrl}\\nBenefit: ${opportunity.benefitSummary}\\nNote: Verify details on the official site before applying.`
    .replace(/,/g, '\\,');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VidyāPath//Scholarship Reminder//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${dateStr}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${desc}`,
    `URL:${opportunity.officialUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsReminder(opportunity: Opportunity): void {
  const content = generateIcsFile(opportunity);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${opportunity.id}-deadline.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
