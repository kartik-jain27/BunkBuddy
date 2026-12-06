import { View } from 'react-native';

interface ArrowUpIconProps {
  color: string;
  size?: number;
}

/** A drawn up-arrow (shaft + chevron) so it sits dead centre, unlike a text glyph. */
export function ArrowUpIcon({ color, size = 22 }: ArrowUpIconProps) {
  const thickness = Math.max(2, Math.round(size / 8));
  const head = Math.round(size * 0.5);
  const apex = size * 0.08;
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ position: 'absolute', top: apex + head * 0.207, width: head, height: head, borderLeftWidth: thickness, borderTopWidth: thickness, borderColor: color, transform: [{ rotate: '45deg' }] }} />
      <View style={{ position: 'absolute', top: apex, width: thickness, height: size - apex * 2, backgroundColor: color, borderRadius: thickness / 2 }} />
    </View>
  );
}
