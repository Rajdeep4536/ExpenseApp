import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/theme';
import { getProfileInitials } from '../../utils/profile';

type Props = {
  avatarUrl?: string;
  caption?: string;
  email: string;
  name: string;
};

export function ProfileHeader({ avatarUrl, caption, email, name }: Props) {
  const { theme } = useTheme();
  const initials = getProfileInitials(name, email);
  const [imageError, setImageError] = useState(false);

  return (
    <View style={styles.container}>
      <View style={[styles.avatar, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border }]}>
        {avatarUrl && !imageError ? (
          <Image
            source={{ uri: avatarUrl }}
            style={styles.avatarImage}
            onError={() => setImageError(true)}
          />
        ) : (
          <Text style={[styles.avatarLabel, { color: theme.colors.text }]}>{initials}</Text>
        )}
      </View>
      <View style={styles.content}>
        {caption ? <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{caption}</Text> : null}
        <Text style={[styles.name, { color: theme.colors.text }]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[styles.email, { color: theme.colors.textMuted }]} numberOfLines={1}>
          {email}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    height: 72,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 72,
  },
  avatarImage: {
    height: '100%',
    width: '100%',
  },
  avatarLabel: {
    fontSize: 24,
    fontWeight: '700',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  content: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  email: {
    fontSize: 13,
    marginTop: spacing.xs,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
  },
});
