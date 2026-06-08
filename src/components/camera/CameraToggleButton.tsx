import type { FacingMode } from '../../types/camera';

interface CameraToggleButtonProps {
  facingMode: FacingMode;
  onToggle: () => void;
}

export function CameraToggleButton({ facingMode, onToggle }: CameraToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={facingMode === 'environment' ? '전면 카메라로 전환' : '후면 카메라로 전환'}
      className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-2xl text-white backdrop-blur-sm transition active:scale-90"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}
    >
      <span aria-hidden="true">🔄</span>
    </button>
  );
}
