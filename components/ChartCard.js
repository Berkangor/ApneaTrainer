// components/ChartCard.js
import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

// Küçük yardımcılar
const toMmSs = (sec) => {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
};

export default function ChartCard({
  title,
  data,                          // { labels: string[], values: number[] }
  unit = 's',                    // 's' | ''  (mm:ss modunda suffix kullanma)
  height = 220,
  mmss = false,                  // y ekseni ve tooltip için mm:ss biçimle
  showAvg = true,
  showBest = true,
  spark = false,                 // sparkline modu (minimal)
  accent = 'rgba(14,165,233,1)', // çizgi rengi
  fill = 'rgba(14,165,233,0.25)',// alt dolgu
  style,
}) {
  const { width: winW } = useWindowDimensions();
  const chartW = Math.max(240, Math.min(winW - 40, 720)); // padding düş

  const values = data?.values || [];
  const labels = data?.labels || [];

  const stats = useMemo(() => {
    if (!values.length) return null;
    const sum = values.reduce((a, b) => a + (Number(b) || 0), 0);
    const avg = Math.round(sum / values.length);
    let best = -Infinity, bestIdx = -1;
    values.forEach((v, i) => { if (v > best) { best = v; bestIdx = i; } });
    return { avg, best, bestIdx };
  }, [values]);

  const [tip, setTip] = useState(null); // {x, y, value, index}

  // Boş-durum
  if (!values.length) {
    return (
      <View style={[S.card, style]}>
        <Text style={S.title}>{title}</Text>
        <View style={S.empty}>
          <Text style={S.emptyTxt}>No data yet</Text>
          <Text style={S.emptySub}>Do a session to see your progress.</Text>
        </View>
      </View>
    );
  }

  const chartConfig = {
    backgroundGradientFrom: 'rgba(255,255,255,0.04)',
    backgroundGradientTo: 'rgba(255,255,255,0.04)',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(14,165,233,${opacity})`,
    labelColor: (opacity = 1) => `rgba(255,255,255,${opacity})`,
    propsForDots: { r: spark ? '0' : '3' },
    propsForBackgroundLines: {
      strokeDasharray: spark ? '' : '4,8',
      stroke: 'rgba(255,255,255,0.18)',
    },
    fillShadowGradient: fill,
    fillShadowGradientOpacity: 1,
  };

  const yFormatter = (lab) => {
    const n = Number(lab);
    return mmss ? toMmSs(n) : `${n}${unit || ''}`;
  };

  return (
    <View style={[S.card, style]}>
      <View style={S.header}>
        <Text style={S.title}>{title}</Text>

        {/* Sağdaki rozetler */}
        <View style={S.badges}>
          {showAvg && (
            <View style={S.badge}>
              <Text style={S.badgeKey}>AVG</Text>
              <Text style={S.badgeVal}>{mmss ? toMmSs(stats.avg) : `${stats.avg}${unit}`}</Text>
            </View>
          )}
          {showBest && (
            <View style={S.badge}>
              <Text style={S.badgeKey}>BEST</Text>
              <Text style={S.badgeVal}>{mmss ? toMmSs(stats.best) : `${stats.best}${unit}`}</Text>
            </View>
          )}
        </View>
      </View>

      <View>
        <LineChart
          data={{
            labels: spark ? [] : labels,
            datasets: [{ data: values, color: () => accent, strokeWidth: 2 }],
            legend: [],
          }}
          width={chartW}
          height={spark ? 96 : height}
          withInnerLines={!spark}
          withOuterLines={!spark}
          withShadow={!spark ? true : false}
          withDots={!spark}
          withHorizontalLabels={!spark}
          withVerticalLabels={!spark}
          yLabelsOffset={spark ? 0 : 8}
          chartConfig={chartConfig}
          bezier
          style={S.chart}
          formatYLabel={yFormatter}
          onDataPointClick={(p) => {
            // p: { value, x, y, index }
            setTip({ x: p.x, y: p.y, value: p.value, index: p.index });
            // küçük animasyon için yeniden göster
            setTimeout(() => setTip((prev) => (prev && prev.index === p.index ? prev : prev)), 0);
          }}
          renderDotContent={({ x, y, index, indexData }) => {
            // En iyi noktaya minik bir işaret (★)
            if (showBest && index === stats.bestIdx && !spark) {
              return (
                <Text key={`best-${index}`} style={[S.dotLabel, { left: x - 6, top: y - 22 }]}>★</Text>
              );
            }
            return null;
          }}
        />

        {/* Tooltip */}
        {tip && !spark && (
          <View
            pointerEvents="none"
            style={[
              S.tooltip,
              {
                left: Math.max(12, Math.min(chartW - 12 - 110, tip.x - 55)),
                top: Math.max(6, tip.y - 38),
              },
            ]}
          >
            <Text style={S.tooltipTxt}>
              {mmss ? toMmSs(tip.value) : `${Math.round(tip.value)}${unit}`}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 12,
    borderRadius: 16,
  },
  title: { color: 'white', fontWeight: '700' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badges: { flexDirection: 'row', gap: 8 },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    alignItems: 'center',
  },
  badgeKey: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '700' },
  badgeVal: { color: '#fff', fontWeight: '800', fontSize: 12, marginTop: 2 },
  chart: { borderRadius: 16, marginTop: 12 },
  dotLabel: {
    position: 'absolute',
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  tooltip: {
    position: 'absolute',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  tooltipTxt: { color: '#fff', fontWeight: '700', fontSize: 12, letterSpacing: 0.2 },
  empty: { height: 180, alignItems: 'center', justifyContent: 'center', gap: 6 },
  emptyTxt: { color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  emptySub: { color: 'rgba(255,255,255,0.8)' },
});
