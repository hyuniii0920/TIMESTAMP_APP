export type TagId = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'workout';

export type TagCategory = 'diet' | 'exercise';

export interface TagOption {
  id: TagId;
  label: string;
  category: TagCategory;
}

export const TAG_CATEGORY_LABELS: Record<TagCategory, string> = {
  diet: '식단',
  exercise: '운동',
};

export const TAG_OPTIONS: readonly TagOption[] = [
  { id: 'breakfast', label: '아침', category: 'diet' },
  { id: 'lunch', label: '점심', category: 'diet' },
  { id: 'dinner', label: '저녁', category: 'diet' },
  { id: 'snack', label: '간식', category: 'diet' },
  { id: 'workout', label: '오운완', category: 'exercise' },
];
