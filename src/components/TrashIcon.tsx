import { View } from 'react-native';

interface TrashIconProps {
  color: string;
  size?: number;
}

/** A simple bin: small handle, solid lid, outlined body with two slats. Drawn with views. */
export function TrashIcon({ color, size = 26 }: TrashIconProps) {
  const line = Math.max(2, Math.round(size / 11));
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }}>
      <View style={{ width: size * 0.36, height: size * 0.16, borderWidth: line, borderBottomWidth: 0, borderColor: color, borderTopLeftRadius: line * 2, borderTopRightRadius: line * 2 }} />
      <View style={{ width: size, height: line * 1.6, borderRadius: line, backgroundColor: color }} />
      <View style={{ width: size * 0.74, height: size * 0.62, borderWidth: line, borderTopWidth: 0, borderColor: color, borderBottomLeftRadius: line * 2.5, borderBottomRightRadius: line * 2.5, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }}>
        <View style={{ width: line, height: size * 0.32, borderRadius: line, backgroundColor: color }} />
        <View style={{ width: line, height: size * 0.32, borderRadius: line, backgroundColor: color }} />
      </View>
    </View>
  );
}
