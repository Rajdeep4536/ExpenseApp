import React, {PropsWithChildren} from 'react';
import {PressableProps, StyleProp, ViewStyle} from 'react-native';
import {AnimatedButton} from './AnimatedButton';

type Props = PropsWithChildren<
  PressableProps & {
    scaleTo?: number;
    style?: StyleProp<ViewStyle>;
  }
>;

export function PressableScale({
  children,
  scaleTo = 0.97,
  style,
  ...rest
}: Props) {
  return (
    <AnimatedButton {...rest} scaleTo={scaleTo} style={style}>
      {children}
    </AnimatedButton>
  );
}
