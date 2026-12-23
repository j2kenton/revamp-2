/**
 * Property-based tests for BarGraph component
 * Using fast-check for property-based testing with fixed-dimension interface
 */
import * as fc from 'fast-check';
import { cleanup, render, screen } from '@testing-library/react';
import { BarGraph } from './BarGraph';

// Helper to convert hex to rgb format (browser converts hex to rgb)
const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return hex;
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  return `rgb(${r}, ${g}, ${b})`;
};

// Arbitraries for generating test data with DataPoint interface
const dataPointArb = fc.record({
  label: fc.constantFrom(
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'I',
    'J',
    'K',
    'L',
    'M',
    'N',
    'O',
    'P',
    'Q',
    'R',
    'S',
    'T',
    'U',
    'V',
    'W',
    'X',
    'Y',
    'Z',
  ), // Single capital letter as per requirements
  value: fc.nat({ max: 1000 }), // Non-negative numeric value
});

// Fixed dimension strings with "px" suffix as per requirements 1.1
const dimensionArb = fc.integer({ min: 50, max: 800 }).map((n) => `${n}px`);

// Color palette generator for cyclic coloring as per requirements 4.1, 4.2
const colorsPaletteArb = fc.array(
  fc.constantFrom(
    '#ff0000',
    '#00ff00',
    '#0000ff',
    '#ffff00',
    '#ff00ff',
    '#00ffff',
    '#800080',
    '#ffa500',
    '#008000',
    '#000080',
    '#ff8000',
    '#00ff80',
  ),
  { minLength: 1, maxLength: 8 },
);

// Valid props generator for all BarGraph tests
const validBarGraphPropsArb = fc.record({
  data: fc.array(dataPointArb, { minLength: 0, maxLength: 20 }),
  width: dimensionArb,
  height: dimensionArb,
  colorsPalette: colorsPaletteArb,
});

// Non-empty data generator for tests requiring at least one data point
const nonEmptyBarGraphPropsArb = fc.record({
  data: fc.array(dataPointArb, { minLength: 1, maxLength: 20 }),
  width: dimensionArb,
  height: dimensionArb,
  colorsPalette: colorsPaletteArb,
});

describe('BarGraph Property Tests - Fixed Dimension Interface', () => {
  afterEach(() => {
    cleanup();
  });

  it('Property 1: Column count equals data array length (Requirements 2.1)', () => {
    fc.assert(
      fc.property(validBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const bars = screen.queryAllByTestId('bar');
        expect(bars.length).toBe(props.data.length);
      }),
      { numRuns: 100 },
    );
  });

  it('Property 2: Fixed dimension rendering (Requirements 1.1)', () => {
    fc.assert(
      fc.property(validBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const container = screen.getByTestId('bar-graph-container');
        expect(container.style.width).toBe(props.width);
        expect(container.style.height).toBe(props.height);
      }),
      { numRuns: 100 },
    );
  });

  it('Property 3: Padding application (Requirements 1.2, 1.3)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const container = screen.getByTestId('bar-graph-container');
        expect(container.style.padding).toBe('5px');
      }),
      { numRuns: 100 },
    );
  });

  it('Property 4: Maximum value fills available height (Requirements 2.2)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const bars = screen.getAllByTestId('bar');
        const maxValue = Math.max(...props.data.map((d) => d.value), 0);

        // Calculate graph area height (container height - 10px padding)
        const containerHeight = parseInt(props.height.replace('px', ''), 10);
        const graphAreaHeight = containerHeight - 10;

        if (maxValue === 0) {
          bars.forEach((bar) => {
            expect(parseFloat(bar.style.height)).toBeCloseTo(5, 0);
          });
          return;
        }

        const indexOfMax = props.data.findIndex(
          (dataPoint) => dataPoint.value === maxValue,
        );
        expect(parseFloat(bars[indexOfMax].style.height)).toBeCloseTo(
          graphAreaHeight,
          0,
        );
      }),
      { numRuns: 100 },
    );
  });

  it('Property 5: Minimum height enforcement (Requirements 2.3)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const bars = screen.getAllByTestId('bar');
        const maxValue = Math.max(...props.data.map((d) => d.value), 0);

        // Calculate graph area height (container height - 10px padding)
        const containerHeight = parseInt(props.height.replace('px', ''), 10);
        const graphAreaHeight = containerHeight - 10;

        props.data.forEach((dataPoint, index) => {
          const proportionalHeight =
            maxValue === 0
              ? 5
              : Math.max(5, (dataPoint.value / maxValue) * graphAreaHeight);
          expect(parseFloat(bars[index].style.height)).toBeCloseTo(
            proportionalHeight,
            0,
          );
          // Ensure minimum height of 5px is enforced
          expect(parseFloat(bars[index].style.height)).toBeGreaterThanOrEqual(
            5,
          );
        });
      }),
      { numRuns: 100 },
    );
  });

  it('Property 6: Label display (Requirements 2.4, 6.3)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const labels = screen.getAllByTestId('x-axis-label');
        expect(labels.length).toBe(props.data.length);

        props.data.forEach((dataPoint, index) => {
          expect(labels[index].textContent).toBe(dataPoint.label);
        });
      }),
      { numRuns: 100 },
    );
  });

  it('Property 7: Column spacing (Requirements 3.1)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const chartArea = screen.getByTestId('bar-chart');
        expect(chartArea.style.gap).toBe('8px');
      }),
      { numRuns: 100 },
    );
  });

  it('Property 8: Cyclic color assignment (Requirements 4.1, 4.2)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const bars = screen.getAllByTestId('bar');
        bars.forEach((bar, index) => {
          const expectedColor = hexToRgb(
            props.colorsPalette[index % props.colorsPalette.length],
          );
          expect(bar.style.backgroundColor).toBe(expectedColor);
        });
      }),
      { numRuns: 100 },
    );
  });

  it('Property 9: Bottom alignment (Requirements 5.1)', () => {
    fc.assert(
      fc.property(nonEmptyBarGraphPropsArb, (props) => {
        cleanup();
        render(
          <BarGraph
            data={props.data}
            width={props.width}
            height={props.height}
            colorsPalette={props.colorsPalette}
          />,
        );

        const chartArea = screen.getByTestId('bar-chart');
        expect(chartArea.style.alignItems).toBe('flex-end');
      }),
      { numRuns: 100 },
    );
  });

  it('Property 10: Data serialization round-trip (Requirements 7.1)', () => {
    fc.assert(
      fc.property(
        fc.array(dataPointArb, { minLength: 0, maxLength: 20 }),
        (data) => {
          const serialized = JSON.stringify(data);
          const deserialized = JSON.parse(serialized);
          expect(deserialized).toEqual(data);
        },
      ),
      { numRuns: 100 },
    );
  });
});
