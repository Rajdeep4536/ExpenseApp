import React, { useEffect, useRef } from 'react';
import { Modal, StyleSheet, Text, View, Pressable, Animated, Easing } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { PrimaryButton } from './PrimaryButton';
import { CloseIcon } from './icons/AppIcons';

type AlertDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  /** Use danger styling for the confirm action (e.g. delete). */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function AlertDialog({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: AlertDialogProps) {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          damping: 16,
          stiffness: 240,
          mass: 0.8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      opacity.setValue(0);
      scale.setValue(0.96);
    }
  }, [opacity, scale, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onCancel}
    >
      <Animated.View style={[styles.overlay, { opacity }]}>
        <Pressable style={styles.overlayPress} onPress={onCancel} />
        <Animated.View
          style={[
            styles.dialog,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            { transform: [{ scale }] },
          ]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
            <Pressable onPress={onCancel} style={styles.closeButton} hitSlop={8}>
              <CloseIcon size={20} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <Text style={[styles.message, { color: theme.colors.textMuted }]}>{message}</Text>

          <View style={styles.actions}>
            <Pressable
              style={[styles.actionButton, styles.actionSecondary, { borderColor: theme.colors.border }]}
              onPress={onCancel}
            >
              <Text style={[styles.actionSecondaryText, { color: theme.colors.text }]}>{cancelText}</Text>
            </Pressable>

            {destructive ? (
              <Pressable
                onPress={onConfirm}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.actionDanger,
                  { backgroundColor: theme.colors.danger },
                  pressed && { opacity: 0.88 },
                ]}
              >
                <Text style={styles.actionDangerText}>{confirmText}</Text>
              </Pressable>
            ) : (
              <View style={styles.primaryWrap}>
                <PrimaryButton label={confirmText} onPress={onConfirm} />
              </View>
            )}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  overlayPress: {
    ...StyleSheet.absoluteFillObject,
  },
  dialog: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    width: '100%',
    maxWidth: 320,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'stretch',
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionSecondary: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  actionSecondaryText: {
    fontSize: 15,
    fontWeight: '600',
  },
  actionDanger: {
    borderWidth: 0,
  },
  actionDangerText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  primaryWrap: {
    flex: 1,
    justifyContent: 'center',
  },
});