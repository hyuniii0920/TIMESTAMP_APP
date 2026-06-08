import { useEffect, useState } from 'react';
import { pad2 } from '../lib/pad2';

export interface ClockSnapshot {
  /** YYYY.MM.DD HH:mm:ss 형식의 현재 시각 */
  timestamp: string;
  /** 예: 월요일 */
  dayOfWeek: string;
}

const DAY_OF_WEEK_LABELS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

/** Date를 'YYYY.MM.DD HH:mm:ss' 시각 + 요일로 변환하는 순수 함수. 캡처 시점의 시각을 합성할 때도 동일한 포맷을 재사용한다 */
export function getClockSnapshot(date: Date): ClockSnapshot {
  const datePart = `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`;
  const timePart = `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;

  return {
    timestamp: `${datePart} ${timePart}`,
    dayOfWeek: DAY_OF_WEEK_LABELS[date.getDay()],
  };
}

/** 현재 시각을 'YYYY.MM.DD HH:mm:ss' 형식과 요일로 변환해 1초마다 갱신하는 훅 */
export function useClock(): ClockSnapshot {
  const [snapshot, setSnapshot] = useState(() => getClockSnapshot(new Date()));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setSnapshot(getClockSnapshot(new Date()));
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return snapshot;
}
