import React, {PropsWithChildren, useRef} from 'react';
import {
  Animated,
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';

type Props = PropsWithChildren<
  PressableProps & {
    scaleTo?: number;
    style?: StyleProp<ViewStyle>;
  }
>;

export function PressableScale({
  children,
  onPressIn,
  onPressOut,
  scaleTo = 0.97,
  style,
  ...rest
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = (event: GestureResponderEvent) => {
    Animated.spring(scale, {
      damping: 14,
      stiffness: 220,
      toValue: scaleTo,
      useNativeDriver: true,
    }).start();
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    Animated.spring(scale, {
      damping: 12,
      stiffness: 220,
      toValue: 1,
      useNativeDriver: true,
    }).start();
    onPressOut?.(event);
  };

  return (
    <Animated.View style={[style, {transform: [{scale}]}]}>
      <Pressable
        {...rest}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.pressable}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
});
