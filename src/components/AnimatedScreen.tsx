import React, {PropsWithChildren} from 'react';
import {Animated, StyleProp, ViewStyle} from 'react-native';

type Props = PropsWithChildren<{
  preset?: 'default' | 'modal';
  style?: StyleProp<ViewStyle>;
}>;

export function AnimatedScreen({children, preset = 'default', style}: Props) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(
    new Animated.Value(preset === 'modal' ? 48 : 18),
  ).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        duration: 300,
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        damping: 18,
        stiffness: 170,
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <Animated.View style={[style, {opacity, transform: [{translateY}]}]}>
      {children}
    </Animated.View>
  );
}
