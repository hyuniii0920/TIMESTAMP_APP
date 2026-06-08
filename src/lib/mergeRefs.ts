import type { Ref, RefCallback } from 'react';

/** 여러 개의 ref(콜백 ref 또는 ref 객체)를 하나의 콜백 ref로 합쳐 같은 DOM 노드에 동시에 연결한다 */
export function mergeRefs<T>(...refs: Array<Ref<T> | null | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as { current: T | null }).current = node;
      }
    }
  };
}
