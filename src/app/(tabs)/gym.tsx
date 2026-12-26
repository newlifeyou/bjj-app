import { ComingSoon } from '@/components/ComingSoon';

export default function GymScreen() {
  return (
    <ComingSoon
      icon="location-outline"
      title="내 주변 도장 가격"
      lines={['주변 도장의 월 회비, 장기 등록 할인, 일일권 가격을 비교하고', '전화나 네이버 지도로 바로 연결할 수 있게 준비 중이에요.']}
    />
  );
}
