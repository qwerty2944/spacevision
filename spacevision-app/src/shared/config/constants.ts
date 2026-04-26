export const GRADE_COLORS: Record<string, string> = {
  A: '#22c55e',
  B: '#3b82f6',
  C: '#eab308',
  D: '#f97316',
  F: '#ef4444',
};

export const GRADE_BG_COLORS: Record<string, string> = {
  A: 'bg-green-100 text-green-800',
  B: 'bg-blue-100 text-blue-800',
  C: 'bg-yellow-100 text-yellow-800',
  D: 'bg-orange-100 text-orange-800',
  F: 'bg-red-100 text-red-800',
};

export const CHART_COLORS = [
  '#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16',
  '#06b6d4', '#e11d48', '#10b981', '#d97706', '#7c3aed',
  '#db2777', '#0d9488', '#ea580c',
];

export const AGE_GROUPS = ['17-', '18-29', '30-39', '40-49', '50-59', '60+'] as const;
export const AGE_LABELS: Record<string, string> = {
  '17-': '17세 이하',
  '18-29': '18-29세',
  '30-39': '30-39세',
  '40-49': '40-49세',
  '50-59': '50-59세',
  '60+': '60세 이상',
};

export const CHUNK_SIZE = 5000;

export const DOW_LABELS: Record<number, string> = {
  1: '월', 2: '화', 3: '수', 4: '목', 5: '금', 6: '토', 7: '일',
};

export const AGE_GROUP_ORDER = ['17-', '18-29', '30-39', '40-49', '50-59', '60+'];
