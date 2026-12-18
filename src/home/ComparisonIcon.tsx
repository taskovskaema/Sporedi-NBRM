import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';

type ComparisonIconProps = { size?: number; color?: string };

export function ComparisonIcon({ size = 44, color = '#FFFFFF' }: ComparisonIconProps) {
  return (
    <Svg width={size} height={(size * 56) / 44} viewBox="0 0 44 56" accessibilityElementsHidden>
      <Path
        d="M6 3 H30 L41 14 V50 a3 3 0 0 1 -3 3 H6 a3 3 0 0 1 -3 -3 V6 a3 3 0 0 1 3 -3 Z"
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path d="M30 3 V14 H41" fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M9 28 L22 16 L35 28 Z" fill="none" stroke={color} strokeWidth={2.4} strokeLinejoin="round" />
      <SvgText x={22} y={26.2} fontSize={8.5} fontWeight="bold" fill={color} textAnchor="middle">
        %
      </SvgText>
      <Rect x={12.5} y={31} width={2.5} height={8} fill={color} />
      <Rect x={18} y={31} width={2.5} height={8} fill={color} />
      <Rect x={23.5} y={31} width={2.5} height={8} fill={color} />
      <Rect x={29} y={31} width={2.5} height={8} fill={color} />
      <Rect x={9} y={41} width={26} height={2.6} fill={color} />
    </Svg>
  );
}
