export const ADULT_BELTS = ['화이트', '블루', '퍼플', '브라운', '블랙'] as const;
export const KIDS_BELTS = ['그레이', '옐로', '오렌지', '그린'] as const;

export const BELT_COLORS: Record<string, string> = {
  화이트: '#FFFFFF',
  블루: '#2448C8',
  퍼플: '#6B3FA0',
  브라운: '#7A4B2A',
  블랙: '#14171F',
  그레이: '#8A8F98',
  옐로: '#F2C230',
  오렌지: '#E8792B',
  그린: '#2E8B57',
};

/** `placeholder` marks the default white belt a new user starts with, until they set their own. */
export type Belt = { color: string; stripes: number; since: string; placeholder?: boolean };

export function beltLabel(b: { color: string; stripes: number }): string {
  return `${b.color} 벨트${b.stripes ? ` · ${b.stripes}그랄` : ''}`;
}

export function isKidsBelt(color: string): boolean {
  return (KIDS_BELTS as readonly string[]).includes(color);
}
