/*
 * A small Apache ECharts wrapper.
 *
 * ECharts loads only in the browser and only on pages that draw a chart, from
 * its modular core with the SVG renderer and the two chart types the site
 * uses. The chart is an image for assistive technology (role img with a
 * summary label); every chart on the site also has a table with the same
 * numbers next to it. Colours come from the theme tokens and the chart redraws
 * when the theme changes.
 */

import { useEffect, useRef } from 'react';

export type ChartSeries = { name: string; values: number[] };

type Props = {
  kind: 'bar' | 'line';
  categories: string[];
  series: ChartSeries[];
  label: string;
  horizontal?: boolean;
  height?: number;
  unit?: string;
};

const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function Chart({
  kind,
  categories,
  series,
  label,
  horizontal = false,
  height = 320,
  unit = '',
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let dispose: (() => void) | null = null;
    const draw = async () => {
      const [core, charts, components, renderers] = await Promise.all([
        import('echarts/core'),
        import('echarts/charts'),
        import('echarts/components'),
        import('echarts/renderers'),
      ]);
      if (disposed || !ref.current) return;
      core.use([
        charts.BarChart,
        charts.LineChart,
        components.GridComponent,
        components.TooltipComponent,
        renderers.SVGRenderer,
      ]);
      const chart = core.init(ref.current, undefined, { renderer: 'svg' });
      const render = () => {
        const ink = token('--ink');
        const rule = token('--rule');
        const palette = [token('--bar'), token('--focus'), token('--ink-soft')];
        const categoryAxis = {
          type: 'category' as const,
          data: categories,
          axisLabel: { color: ink, fontFamily: 'inherit' },
          axisLine: { lineStyle: { color: rule } },
        };
        const valueAxis = {
          type: 'value' as const,
          axisLabel: { color: ink, formatter: `{value}${unit}` },
          splitLine: { lineStyle: { color: rule } },
          scale: kind === 'line',
        };
        chart.setOption(
          {
            animation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            color: palette,
            grid: { left: horizontal ? 120 : 56, right: 24, top: 16, bottom: 40 },
            tooltip: { trigger: 'axis' },
            xAxis: horizontal ? valueAxis : categoryAxis,
            yAxis: horizontal ? { ...categoryAxis, inverse: true } : valueAxis,
            series: series.map((s, i) => ({
              name: s.name,
              type: kind,
              data: s.values,
              symbolSize: 7,
              lineStyle: { width: 2.5 },
              itemStyle: {
                borderColor: ink,
                borderWidth: kind === 'bar' ? 1 : 0,
                color: palette[i],
              },
            })),
          },
          true,
        );
      };
      render();
      const observer = new MutationObserver(render);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
      const resize = () => chart.resize();
      window.addEventListener('resize', resize);
      dispose = () => {
        observer.disconnect();
        window.removeEventListener('resize', resize);
        chart.dispose();
      };
    };
    void draw();
    return () => {
      disposed = true;
      dispose?.();
    };
  }, [kind, categories, series, horizontal, unit]);

  return <div ref={ref} role="img" aria-label={label} style={{ height }} className="w-full" />;
}
