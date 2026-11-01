import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/** Everything the tour can point at, by id. Screens register while they are on screen. */
export type TourNode = ComponentRef<typeof View>;
const targets = new Map<string, TourNode>();

export const getTourTarget = (id: string): TourNode | undefined => targets.get(id);

/** Wrap an area to let the tour spotlight it. It adds no styling of its own. */
export function TourTarget({ id, children, style }: { id: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ref = useRef<TourNode>(null);
  useEffect(() => {
    const node = ref.current;
    if (node) targets.set(id, node);
    return () => {
      if (targets.get(id) === node) targets.delete(id);
    };
  }, [id]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}
