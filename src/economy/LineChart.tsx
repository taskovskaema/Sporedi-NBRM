import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Polyline, Rect, Text as SvgText } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { formatNumber } from '@/format/format';
import { useTexts } from '@/i18n/language';
import { colors, fonts, spacing } from '@/theme';

import { percent } from './economyFormat';

export type ChartPoint = { label: string; short: string; value: number; second?: number; forecast?: boolean };

type LineChartProps = {
  points: readonly ChartPoint[];
  caption: string;
  variant: 'area' | 'forecast' | 'pair';
  legend?: readonly [string, string];
  digits?: number;
};

const HEIGHT = 196;
const LEFT = 9;
const TOP = 13;
const BOTTOM = HEIGHT - 28;
const AXIS_WIDTH = 38;

function niceTicks(values: readonly number[]): number[] {
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const rawStep = Math.max(1, (high - low) / 4);
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((value) => value >= rawStep) ?? 10 * power;
  const min = Math.floor(low / step) * step;
  const max = Math.max(min + step, Math.ceil(high / step) * step);
  return Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);
}

export function LineChart({ points, caption, variant, legend, digits = 2 }: LineChartProps) {
  const t = useTexts();
  const { width: screenWidth } = useWindowDimensions();
  const [width, setWidth] = useState(Math.max(200, screenWidth - 64));
  const [chosen, setChosen] = useState<number | null>(null);
  const count = points.length;
  const index = Math.max(0, Math.min(chosen ?? count - 1, count - 1));
  const point = points[index];

  if (!point) {
    return (
      <AppText muted style={styles.missing}>
        {t.noChartData}
      </AppText>
    );
  }

  const right = Math.max(AXIS_WIDTH, width - AXIS_WIDTH);
  const values = points.flatMap(({ value, second }) => (second === undefined ? [value] : [value, second]));
  const ticks = niceTicks(values);
  const min = ticks[0] ?? 0;
  const max = ticks[ticks.length - 1] ?? 1;
  const x = (position: number) => (count <= 1 ? (LEFT + right) / 2 : LEFT + ((right - LEFT) * position) / (count - 1));
  const y = (value: number) => BOTTOM - ((BOTTOM - TOP) * (value - min)) / (max - min || 1);
  const line = (pick: (item: ChartPoint) => number, from = 0, to = count) =>
    points
      .slice(from, to)
      .map((item, offset) => `${x(offset + from)},${y(pick(item))}`)
      .join(' ');
  const lastActual = points.reduce((last, item, position) => (item.forecast ? last : position), -1);
  const firstForecast = points.findIndex(({ forecast }) => forecast === true);
  const tickPositions = count <= 4 ? points.map((_, position) => position) : [0, Math.round((count - 1) / 3), Math.round(((count - 1) * 2) / 3), count - 1];
  const readout =
    point.second === undefined ? percent(point.value, t, digits) : `${percent(point.value, t)} / ${percent(point.second, t)}`;
  const describe = (item: ChartPoint) =>
    `${item.label}: ${item.second === undefined ? percent(item.value, t, digits) : `${percent(item.value, t)} / ${percent(item.second, t)}`}`;

  return (
    <View style={styles.chart}>
      <View style={styles.readout} accessibilityLiveRegion="polite">
        <View style={styles.readoutLabel}>
          <AppText variant="caption" muted>
            {variant === 'forecast' ? `${point.label} · ${point.forecast ? t.projectionValue : t.actualValue}` : point.label}
          </AppText>
          <AppText variant="caption" muted>
            {caption}
          </AppText>
        </View>
        <AppText variant="heading" color="navyDeep" style={styles.readoutValue}>
          {readout}
        </AppText>
      </View>
      <View onLayout={(event) => setWidth(Math.max(200, event.nativeEvent.layout.width))}>
        <Svg width="100%" height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`}>
          {variant === 'forecast' && firstForecast >= 0 ? (
            <Rect
              x={x(Math.max(0, firstForecast - 1))}
              y={TOP}
              width={right - x(Math.max(0, firstForecast - 1))}
              height={BOTTOM - TOP}
              fill={colors.cream}
            />
          ) : null}
          {variant === 'area' && count > 1 ? (
            <Polygon points={`${x(0)},${y(0)} ${line((item) => item.value)} ${x(count - 1)},${y(0)}`} fill={colors.bgLight} />
          ) : null}
          {ticks.map((tick) => (
            <Fragment key={tick}>
              <Line x1={LEFT} x2={right} y1={y(tick)} y2={y(tick)} stroke={colors.border} strokeWidth={1} />
              <SvgText x={right + 6} y={y(tick) + 4} fontSize={11} fontFamily={fonts.regular} fill={colors.muted}>
                {`${formatNumber(tick, t, Number.isInteger(tick) ? 0 : 1)}%`}
              </SvgText>
            </Fragment>
          ))}
          {variant !== 'forecast' && count > 1 ? (
            <Polyline points={line((item) => item.value)} fill="none" stroke={colors.navy} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {variant === 'forecast' && lastActual > 0 ? (
            <Polyline points={line((item) => item.value, 0, lastActual + 1)} fill="none" stroke={colors.navy} strokeWidth={2.8} />
          ) : null}
          {variant === 'forecast' && firstForecast >= 0 && count - Math.max(0, lastActual) > 1 ? (
            <Polyline
              points={line((item) => item.value, Math.max(0, lastActual))}
              fill="none"
              stroke="#987438"
              strokeWidth={2.8}
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
          ) : null}
          {variant === 'pair' && count > 1 ? (
            <Polyline points={line((item) => item.second ?? 0)} fill="none" stroke={colors.link} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {variant === 'forecast'
            ? points.map((item, position) => (
                <Circle
                  key={item.label}
                  cx={x(position)}
                  cy={y(item.value)}
                  r={3.7}
                  fill={item.forecast ? colors.cream : colors.navy}
                  stroke={item.forecast ? '#987438' : colors.navy}
                  strokeWidth={1.5}
                />
              ))
            : null}
          <Line x1={x(index)} x2={x(index)} y1={TOP} y2={BOTTOM} stroke="#9BADBF" strokeWidth={1} strokeDasharray="3 4" />
          <Circle cx={x(index)} cy={y(point.value)} r={5.5} fill={point.forecast ? '#987438' : colors.navy} stroke={colors.white} strokeWidth={2} />
          {point.second === undefined ? null : (
            <Circle cx={x(index)} cy={y(point.second)} r={5.5} fill={colors.link} stroke={colors.white} strokeWidth={2} />
          )}
          {tickPositions.map((position) => (
            <SvgText
              key={position}
              x={x(position)}
              y={HEIGHT - 8}
              textAnchor={position === 0 ? 'start' : position === count - 1 ? 'end' : 'middle'}
              fontSize={11}
              fontFamily={fonts.regular}
              fill={colors.muted}>
              {points[position]?.short ?? ''}
            </SvgText>
          ))}
        </Svg>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={t.chooseChartPoint}
          accessibilityValue={{ text: describe(point) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) =>
            setChosen(Math.max(0, Math.min(count - 1, index + (event.nativeEvent.actionName === 'increment' ? 1 : -1))))
          }
          onPress={(event) =>
            setChosen(
              count === 1
                ? 0
                : Math.max(0, Math.min(count - 1, Math.round(((event.nativeEvent.locationX - LEFT) * (count - 1)) / (right - LEFT)))),
            )
          }
        />
      </View>
      {legend ? (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendLine, { backgroundColor: colors.primary }]} />
            <AppText variant="caption" muted>
              {legend[0]}
            </AppText>
          </View>
          <View style={styles.legendItem}>
            <View
              style={
                variant === 'pair'
                  ? [styles.legendLine, { backgroundColor: colors.link }]
                  : [styles.legendDash, { borderColor: '#987438' }]
              }
            />
            <AppText variant="caption" muted>
              {legend[1]}
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { gap: spacing.sm },
  missing: { marginVertical: spacing.lg },
  readout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  readoutLabel: { flex: 1 },
  readoutValue: { fontFamily: fonts.bold, textAlign: 'right', flexShrink: 1 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendLine: { width: 18, height: 3 },
  legendDash: { width: 18, borderTopWidth: 2, borderStyle: 'dashed' },
});
