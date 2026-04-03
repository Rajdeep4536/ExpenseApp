import React from 'react';
import Svg, {Circle, Path, Rect, SvgProps} from 'react-native-svg';

type IconProps = SvgProps & {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const createIcon =
  (render: (props: Required<Pick<IconProps, 'color' | 'strokeWidth'>>) => React.ReactNode) =>
  ({size = 24, color = '#101828', strokeWidth = 2, ...props}: IconProps) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      {render({color, strokeWidth})}
    </Svg>
  );

export const HomeIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const UsersIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M16 3.128a4 4 0 0 1 0 7.744" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M22 21v-2a4 4 0 0 0-3-3.87" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="9" cy="7" r="4" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const PlusIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M5 12h14" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M12 5v14" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const ChartIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M3 3v16a2 2 0 0 0 2 2h16" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M18 17V9" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M13 17V5" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M8 17v-3" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const UserIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const UtensilsIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M7 2v20" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const CarIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="7" cy="17" r="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M9 17h6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Circle cx="17" cy="17" r="2" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const ShoppingBagIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M16 10a4 4 0 0 1-8 0" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3.103 6.034h17.794" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const PlaneIcon = createIcon(({color, strokeWidth}) => (
  <Path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const CoffeeIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M10 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M14 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M6 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const CloseIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M18 6 6 18" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="m6 6 12 12" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const ZapIcon = createIcon(({color, strokeWidth}) => (
  <Path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const FilmIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M7 3v18" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 7.5h4" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 12h18" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 16.5h4" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M17 3v18" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M17 7.5h4" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M17 16.5h4" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const HeartIcon = createIcon(({color, strokeWidth}) => (
  <Path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const GamepadIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M6 11h4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M8 9v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M15 12h.01" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth + 1} />
    <Path d="M18 10h.01" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth + 1} />
    <Path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const CheckIcon = createIcon(({color, strokeWidth}) => (
  <Path d="M20 6 9 17l-5-5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const TrendingDownIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M16 17h6v-6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m22 17-8.5-8.5-5 5L2 7" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const TrendingUpIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M16 7h6v6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m22 7-8.5 8.5-5-5L2 17" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const CalendarIcon = createIcon(({color, strokeWidth}) => (
  <>
    <Path d="M8 2v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M16 2v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Rect x="3" y="4" width="18" height="18" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 10h18" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));
