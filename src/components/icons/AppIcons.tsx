import React from 'react';
import Svg, { Circle, Path, Rect, SvgProps } from 'react-native-svg';

type IconProps = SvgProps & {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const createIcon =
  (render: (props: Required<Pick<IconProps, 'color' | 'strokeWidth'>>) => React.ReactNode) =>
    ({ size = 24, color = '#101828', strokeWidth = 2, ...props }: IconProps) => (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
        {render({ color, strokeWidth })}
      </Svg>
    );

export const HomeIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const UsersIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M16 3.128a4 4 0 0 1 0 7.744" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M22 21v-2a4 4 0 0 0-3-3.87" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="9" cy="7" r="4" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const PlusIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M5 12h14" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M12 5v14" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const ChartIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M3 3v16a2 2 0 0 0 2 2h16" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M18 17V9" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M13 17V5" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M8 17v-3" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const UserIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const UtensilsIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M7 2v20" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const CarIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="7" cy="17" r="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M9 17h6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Circle cx="17" cy="17" r="2" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const ShoppingBagIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M16 10a4 4 0 0 1-8 0" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3.103 6.034h17.794" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const PlaneIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const CoffeeIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M10 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M14 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M6 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const CloseIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M18 6 6 18" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="m6 6 12 12" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const ZapIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const FilmIcon = createIcon(({ color, strokeWidth }) => (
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

export const HeartIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const GamepadIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M6 11h4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M8 9v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M15 12h.01" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth + 1} />
    <Path d="M18 10h.01" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth + 1} />
    <Path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const CheckIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M20 6 9 17l-5-5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const TrendingDownIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M16 17h6v-6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m22 17-8.5-8.5-5 5L2 7" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const TrendingUpIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M16 7h6v6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m22 7-8.5 8.5-5-5L2 17" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const CalendarIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M8 2v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M16 2v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Rect x="3" y="4" width="18" height="18" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 10h18" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const ChevronRightIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="m9 18 6-6-6-6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const ChevronLeftIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="m15 18-6-6 6-6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const ArrowRightIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M5 12h14" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m12 5 7 7-7 7" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const MailIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Rect x="2" y="4" width="20" height="16" rx="2" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const EyeIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const EyeOffIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="m2 2 20 20" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const LoaderIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M21 12a9 9 0 1 1-6.219-8.56" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const BriefcaseIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const DollarIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M12 1v22" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const GiftIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Rect x="3" y="8" width="18" height="13" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M12 8v13" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M3 12h18" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M12 8H8.5a2.5 2.5 0 1 1 0-5c2 0 3.5 2.3 3.5 5ZM12 8h3.5a2.5 2.5 0 1 0 0-5c-2 0-3.5 2.3-3.5 5Z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const GridIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Rect x="3" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
    <Rect x="14" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
    <Rect x="3" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
    <Rect x="14" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const LockIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke={color} strokeWidth={strokeWidth} />
    <Circle cx="12" cy="16" r="1" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const AlertCircleIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M12 8v4" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M12 16h.01" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const WalletIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const MoonIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const SunIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M12 2v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M12 20v2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m4.93 4.93 1.41 1.41" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m17.66 17.66 1.41 1.41" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M2 12h2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M20 12h2" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m6.34 17.66-1.41 1.41" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="m19.07 4.93-1.41 1.41" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const BellIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M10.268 21a2 2 0 0 0 3.464 0" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const ShieldIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const DownloadIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M12 15V3" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="m7 10 5 5 5-5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const HelpCircleIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M12 17h.01" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth + 1} />
  </>
));

export const LogOutIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="m16 17 5-5-5-5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M21 12H9" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const PenIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M13 21h8" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const TrashIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M3 6h18" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M10 11v6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M14 11v6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const SearchIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Circle cx="11" cy="11" r="8" stroke={color} strokeWidth={strokeWidth} />
    <Path d="m21 21-4.3-4.3" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const FilterIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M22 3H2l8 9.46V19l4 2v-8.54z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const XIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M18 6 6 18" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="m6 6 12 12" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));

export const PhoneIcon = createIcon(({ color, strokeWidth }) => (
  <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.63 2.62a2 2 0 0 1-.45 2.11L8 9.91a16 16 0 0 0 6.09 6.09l1.46-1.29a2 2 0 0 1 2.11-.45c.84.3 1.72.51 2.62.63A2 2 0 0 1 22 16.92z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
));

export const CameraIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Circle cx="12" cy="13" r="4" stroke={color} strokeWidth={strokeWidth} />
  </>
));

export const FileTextIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M14 2v6h6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M16 13H8" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M16 17H8" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M10 9H8" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

/** PDF / financial report: document with folded corner + mini bar chart */
export const PdfReportIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M14 2v6h6" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M8 18v-4M10.5 18v-7M13 18v-5" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
    <Path d="M7 20h6" stroke={color} strokeLinecap="round" strokeWidth={strokeWidth} />
  </>
));

export const WifiOffIcon = createIcon(({ color, strokeWidth }) => (
  <>
    <Path d="M12 20h.01" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth + 1} />
    <Path d="M8.5 16.429a5 5 0 0 1 7 0" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M5 12.859a10 10 0 0 1 5.17-2.69" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M13.83 10.17A10 10 0 0 1 19 12.86" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M2 8.82a15 15 0 0 1 4.17-2.65" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="M17.83 6.17A15 15 0 0 1 22 8.82" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
    <Path d="m2 2 20 20" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} />
  </>
));
