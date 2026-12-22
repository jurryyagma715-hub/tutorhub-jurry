import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '@/utils/theme';

type AvatarProps = {
  photoUri: string | null;
  name: string;
  size?: number;
};

/** Profile avatar. Shows the chosen photo, or a default person icon. */
export function Avatar({ photoUri, name, size = 96 }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase();
  const circleStyle = {
    width: size,
    height: size,
    borderRadius: radius.pill,
  };

  if (photoUri !== null) {
    return (
      <Image
        source={{ uri: photoUri }}
        style={[styles.image, circleStyle]}
        accessibilityLabel={`Profile photo of ${name}`}
      />
    );
  }

  return (
    <View style={[styles.placeholder, circleStyle]}>
      {initial.length > 0 ? (
        <Text style={[styles.initial, { fontSize: size / 2.4 }]}>{initial}</Text>
      ) : (
        <Ionicons name="person" size={size / 2} color={colors.textOnNavy} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
    backgroundColor: colors.navySoft,
  },
  placeholder: {
    backgroundColor: colors.navySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  initial: {
    color: colors.textOnNavy,
    fontWeight: '800',
    fontSize: typography.title,
  },
});
