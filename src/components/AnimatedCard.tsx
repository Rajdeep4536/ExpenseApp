import React, { PropsWithChildren } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';

type Props = PropsWithChildren<{
  delay?: number;
  style?: StyleProp<ViewStyle>;
}>;

export function AnimatedCard({ children, delay = 0, style }: Props) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(18)).current;
  const scale = React.useRef(new Animated.Value(0.96)).current;

  React.useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        delay,
        duration: 320,
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        delay,
        damping: 16,
        stiffness: 170,
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        delay,
        damping: 15,
        stiffness: 180,
        toValue: 1,
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [delay, opacity, scale, translateY]);

  return (
    <Animated.View
      style={[style, { opacity, transform: [{ translateY }, { scale }] }]}>
      {children}
    </Animated.View>
  );
}
