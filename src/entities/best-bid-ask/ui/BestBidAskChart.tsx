import { useEffect, useMemo, useRef } from 'react';
import {
  ColorType,
  LineSeries,
  LineType,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type LineData,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { BestBidAskPoint } from '../model/types';
import { formatDateTime } from '@/shared/lib/time';

// Pure display component for best-bid-ask series. It receives points as props
// and does not know their source or the concrete market type. Rendering uses
// TradingView's lightweight-charts (canvas), which stays smooth with thousands
// of points where an SVG chart would freeze.
export interface BestBidAskChartProps {
  points: BestBidAskPoint[];
  title: string;
  loading?: boolean;
}

const BID_COLOR = '#16a34a';
const ASK_COLOR = '#dc2626';
const CHART_HEIGHT = 420;

/**
 * Project a point series onto one field as lightweight-charts line data.
 * Nulls are dropped (gaps), and points are collapsed to one value per second
 * keeping the latest — lightweight-charts requires strictly ascending, unique
 * timestamps, and second resolution is plenty for a live bid/ask view.
 */
function toLineData(points: BestBidAskPoint[], field: 'bid' | 'ask'): LineData[] {
  const out: LineData[] = [];
  let lastSec = -1;
  for (const point of points) {
    const value = point[field];
    if (value == null) continue;
    const sec = Math.floor(point.sourceTimestamp / 1000);
    const datum: LineData = { time: sec as UTCTimestamp, value };
    if (sec === lastSec) out[out.length - 1] = datum;
    else {
      out.push(datum);
      lastSec = sec;
    }
  }
  return out;
}

export function BestBidAskChart({ points, title, loading }: BestBidAskChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const bidRef = useRef<ISeriesApi<'Line'> | null>(null);
  const askRef = useRef<ISeriesApi<'Line'> | null>(null);

  // Create the chart once; it lives for the component's lifetime.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#8b949e',
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.06)' },
        horzLines: { color: 'rgba(255,255,255,0.06)' },
      },
      timeScale: { timeVisible: true, secondsVisible: true },
      localization: {
        timeFormatter: (time: number) => formatDateTime(time * 1000),
      },
    });
    chartRef.current = chart;

    // Default price format is precision 2 / minMove 0.01, which rounds the axis
    // and crosshair to two decimals. Bid/ask prices are finer-grained (e.g.
    // Polymarket quotes 0–1 to 4 places), so widen the format.
    const priceFormat = { type: 'price', precision: 4, minMove: 0.0001 } as const;

    bidRef.current = chart.addSeries(LineSeries, {
      color: BID_COLOR,
      lineType: LineType.WithSteps,
      lineWidth: 2,
      priceLineVisible: false,
      priceFormat,
    });
    askRef.current = chart.addSeries(LineSeries, {
      color: ASK_COLOR,
      lineType: LineType.WithSteps,
      lineWidth: 2,
      priceLineVisible: false,
      priceFormat,
    });

    return () => {
      chart.remove();
      chartRef.current = null;
      bidRef.current = null;
      askRef.current = null;
    };
  }, []);

  const bidData = useMemo(() => toLineData(points, 'bid'), [points]);
  const askData = useMemo(() => toLineData(points, 'ask'), [points]);

  useEffect(() => {
    bidRef.current?.setData(bidData);
  }, [bidData]);
  useEffect(() => {
    askRef.current?.setData(askData);
  }, [askData]);

  const isEmpty = bidData.length === 0 && askData.length === 0;

  return (
    <section>
      <header style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 13 }}>{title}</h3>
        {loading && <span style={{ color: '#8b949e', fontSize: 11 }}>loading history…</span>}
        <Swatch color={BID_COLOR} label="Best bid" />
        <Swatch color={ASK_COLOR} label="Best ask" />
        <span style={{ marginLeft: 'auto', color: '#8b949e', fontSize: 11 }}>
          {points.length} points
        </span>
      </header>

      <div style={{ position: 'relative', height: CHART_HEIGHT }}>
        <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
        {isEmpty && (
          <p
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              margin: 0,
              color: '#8b949e',
            }}
          >
            No data yet.
          </p>
        )}
      </div>
    </section>
  );
}

function Swatch({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#8b949e' }}>
      <span style={{ width: 12, height: 2, background: color, display: 'inline-block' }} />
      {label}
    </span>
  );
}
