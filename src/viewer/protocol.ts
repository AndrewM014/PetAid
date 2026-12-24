import type { SceneSpec } from '../data/types';
import type { Theme } from '../theme/theme';

export type ViewerScene = (SceneSpec & { model: string }) | { model: 'kit' };

export interface StageProps {
  scene: ViewerScene;
  /** False when the screen is not in front, so the model stops drawing. */
  active?: boolean;
  playing?: boolean;
  /** Turn on drag to rotate. Leave off inside a scrolling page. */
  turnable?: boolean;
  /** Change this number to put the camera back. */
  resetKey?: number;
  onMark?: (id: string) => void;
  /** Says what the model shows, for screen readers. */
  label: string;
}

export type FromViewer =
  | { type: 'ready' }
  | { type: 'shown' }
  /** The phone took the graphics memory back, so the page is blank for good. */
  | { type: 'lost' }
  | { type: 'touched' }
  | { type: 'mark'; id: string }
  | { type: 'error'; message: string };

export function parseFromViewer(data: unknown): FromViewer | null {
  if (typeof data !== 'string') return null;
  try {
    const value = JSON.parse(data);
    return value && typeof value.type === 'string' ? (value as FromViewer) : null;
  } catch {
    return null;
  }
}

/** Every message the viewer needs for its current state, in order. */
export function messagesFor(props: StageProps, theme: Theme) {
  return {
    theme: { app: 'petaid', type: 'theme', dark: theme.dark, ground: theme.stageGround },
    turnable: { app: 'petaid', type: 'turnable', turnable: props.turnable ?? true },
    awake: { app: 'petaid', type: 'awake', awake: props.active ?? true },
    play: { app: 'petaid', type: 'play', playing: props.playing ?? true },
    show: { app: 'petaid', type: 'show', scene: props.scene },
  };
}
