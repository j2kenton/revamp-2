/**
 * Unit tests for the BarGraph component with fixed dimensions
 */
import { render, screen } from '@testing-library/react';
import { BarGraph, DataPoint } from './BarGraph';

const getHeights = (bars: HTMLElement[]): number[] =>
  bars.map((bar) => parseFloat(bar.style.height));

describe('BarGraph Integration - Realistic Dashboard Data', () => {
  const monthlySalesData: DataPoint[] = [
    { label: 'A', value: 45 },
    { label: 'B', value: 62 },
    { label: 'C', value: 38 },
    { label: 'D', value: 71 },
    { label: 'E', value: 55 },
    { label: 'F', value: 89 },
    { label: 'G', value: 42 },
    { label: 'H', value: 67 },
    { label: 'I', value: 53 },
    { label: 'J', value: 78 },
    { label: 'K', value: 61 },
    { label: 'L', value: 95 },
  ];
  const weeklyActivityData: DataPoint[] = [
    { label: 'M', value: 1250 },
    { label: 'T', value: 1480 },
    { label: 'W', value: 1320 },
    { label: 'T', value: 1590 },
    { label: 'F', value: 1420 },
    { label: 'S', value: 980 },
    { label: 'S', value: 850 },
  ];
  const quarterlyRevenueData: DataPoint[] = [
    { label: 'Q', value: 125000 },
    { label: 'Q', value: 142000 },
    { label: 'Q', value: 138000 },
    { label: 'Q', value: 165000 },
  ];
  const testColorsPalette = [
    '#ff0000',
    '#00ff00',
    '#0000ff',
    '#ffff00',
    '#ff00ff',
    '#00ffff',
  ];

  describe('Monthly sales dashboard chart', () => {
    it('renders 12 bars with fixed dimensions', () => {
      render(
        <BarGraph
          data={monthlySalesData}
          width="600px"
          height="400px"
          colorsPalette={testColorsPalette}
        />,
      );

      const container = screen.getByTestId('bar-graph-container');
      expect(container.style.width).toBe('600px');
      expect(container.style.height).toBe('400px');

      const bars = screen.getAllByTestId('bar');
      expect(bars.length).toBe(12);
    });

    it('uses pixel heights proportional to the max value', () => {
      render(
        <BarGraph
          data={monthlySalesData}
          width="600px"
          height="400px"
          colorsPalette={testColorsPalette}
        />,
      );

      const bars = screen.getAllByTestId('bar');
      const heights = getHeights(bars);

      // Graph area height = 400 - 10 = 390px
      // Max value is 95, so it should fill the graph area height
      expect(heights[11]).toBeCloseTo(390, 0);

      // First value is 45, so height should be (45/95) * 390
      const expectedFirstHeight = (monthlySalesData[0].value / 95) * 390;
      expect(heights[0]).toBeCloseTo(expectedFirstHeight, 0);
    });

    it('applies cyclic colors across all 12 bars', () => {
      render(
        <BarGraph
          data={monthlySalesData}
          width="600px"
          height="400px"
          colorsPalette={testColorsPalette}
        />,
      );

      const bars = screen.getAllByTestId('bar');
      bars.forEach((bar) => {
        expect(bar.style.backgroundColor).toBeTruthy();
      });
    });
  });

  describe('Weekly activity dashboard chart', () => {
    it('renders proportional heights for weekday vs weekend', () => {
      render(
        <BarGraph
          data={weeklyActivityData}
          width="500px"
          height="300px"
          colorsPalette={testColorsPalette}
        />,
      );

      const bars = screen.getAllByTestId('bar');
      const heights = getHeights(bars);

      // Graph area height = 300 - 10 = 290px
      // Max value is 1590 (index 3), so it should fill the graph area height
      expect(heights[3]).toBeCloseTo(290, 0);
      expect(heights[6]).toBeLessThan(heights[3]);
    });

    it('applies 8px gap between columns', () => {
      render(
        <BarGraph
          data={weeklyActivityData}
          width="500px"
          height="300px"
          colorsPalette={testColorsPalette}
        />,
      );

      const chartArea = screen.getByTestId('bar-chart');
      expect(chartArea.style.gap).toBe('8px');
    });
  });

  describe('Quarterly revenue dashboard chart', () => {
    it('aligns all bars to the bottom of the chart', () => {
      render(
        <BarGraph
          data={quarterlyRevenueData}
          width="400px"
          height="250px"
          colorsPalette={testColorsPalette}
        />,
      );

      const chartArea = screen.getByTestId('bar-chart');
      expect(chartArea.style.alignItems).toBe('flex-end');
    });
  });
});

describe('BarGraph Integration - Requirements Sample Data', () => {
  // Sample data from requirements: [{label:"A",value:5}, {label:"C",value:2}, {label:"B",value:23}]
  // Sample color palette: ["#ff0000", "#ff8000", "#00ff80"]
  const requirementsSampleData: DataPoint[] = [
    { label: 'A', value: 5 },
    { label: 'C', value: 2 },
    { label: 'B', value: 23 },
  ];
  const requirementsSampleColors = ['#ff0000', '#ff8000', '#00ff80'];

  it('renders the requirements sample data correctly', () => {
    render(
      <BarGraph
        data={requirementsSampleData}
        width="300px"
        height="200px"
        colorsPalette={requirementsSampleColors}
      />,
    );

    // Verify container dimensions
    const container = screen.getByTestId('bar-graph-container');
    expect(container.style.width).toBe('300px');
    expect(container.style.height).toBe('200px');

    // Verify correct number of bars
    const bars = screen.getAllByTestId('bar');
    expect(bars.length).toBe(3);

    // Verify labels are displayed correctly
    const labels = screen.getAllByTestId('x-axis-label');
    expect(labels[0].textContent).toBe('A');
    expect(labels[1].textContent).toBe('C');
    expect(labels[2].textContent).toBe('B');
  });

  it('applies proportional heights with sample data', () => {
    render(
      <BarGraph
        data={requirementsSampleData}
        width="300px"
        height="200px"
        colorsPalette={requirementsSampleColors}
      />,
    );

    const bars = screen.getAllByTestId('bar');
    const heights = getHeights(bars);

    // Graph area height = 200 - 10 = 190px
    // Max value is 23 (index 2), so it should fill the graph area height
    expect(heights[2]).toBeCloseTo(190, 0);

    // Value 5 should be (5/23) * 190
    const expectedHeightA = (5 / 23) * 190;
    expect(heights[0]).toBeCloseTo(expectedHeightA, 0);

    // Value 2 should be (2/23) * 190
    const expectedHeightC = (2 / 23) * 190;
    expect(heights[1]).toBeCloseTo(expectedHeightC, 0);
  });

  it('applies sample color palette cyclically', () => {
    render(
      <BarGraph
        data={requirementsSampleData}
        width="300px"
        height="200px"
        colorsPalette={requirementsSampleColors}
      />,
    );

    const bars = screen.getAllByTestId('bar');

    // Convert hex to rgb for comparison (browsers convert hex to rgb)
    expect(bars[0].style.backgroundColor).toBe('rgb(255, 0, 0)'); // #ff0000
    expect(bars[1].style.backgroundColor).toBe('rgb(255, 128, 0)'); // #ff8000
    expect(bars[2].style.backgroundColor).toBe('rgb(0, 255, 128)'); // #00ff80
  });

  it('maintains fixed dimensions and padding with sample data', () => {
    render(
      <BarGraph
        data={requirementsSampleData}
        width="300px"
        height="200px"
        colorsPalette={requirementsSampleColors}
      />,
    );

    const container = screen.getByTestId('bar-graph-container');
    expect(container.style.padding).toBe('5px');

    const chartArea = screen.getByTestId('bar-chart');
    expect(chartArea.style.gap).toBe('8px');
    expect(chartArea.style.alignItems).toBe('flex-end');
  });
});

describe('BarGraph Edge Cases', () => {
  const testColorsPalette = ['#ff0000', '#00ff00', '#0000ff'];

  describe('Empty data array', () => {
    it('renders no bars with fixed container dimensions', () => {
      render(
        <BarGraph
          data={[]}
          width="300px"
          height="200px"
          colorsPalette={testColorsPalette}
        />,
      );

      const container = screen.getByTestId('bar-graph-container');
      expect(container.style.width).toBe('300px');
      expect(container.style.height).toBe('200px');

      const bars = screen.queryAllByTestId('bar');
      expect(bars.length).toBe(0);
    });
  });

  describe('Single bar', () => {
    it('renders the single bar at full height', () => {
      const singleData: DataPoint[] = [{ label: 'A', value: 100 }];
      render(
        <BarGraph
          data={singleData}
          width="200px"
          height="150px"
          colorsPalette={testColorsPalette}
        />,
      );

      const bars = screen.getAllByTestId('bar');
      expect(bars.length).toBe(1);

      // Graph area height = 150 - 10 = 140px
      expect(parseFloat(bars[0].style.height)).toBeCloseTo(140, 0);
    });
  });

  describe('All zero values', () => {
    it('respects the 5px minimum height', () => {
      const zeroData: DataPoint[] = [
        { label: 'A', value: 0 },
        { label: 'B', value: 0 },
        { label: 'C', value: 0 },
      ];
      render(
        <BarGraph
          data={zeroData}
          width="300px"
          height="200px"
          colorsPalette={testColorsPalette}
        />,
      );

      const bars = screen.getAllByTestId('bar');
      bars.forEach((bar) => {
        expect(parseFloat(bar.style.height)).toBeCloseTo(5);
      });
    });

    it('applies cyclic colors even with zero values', () => {
      const zeroData: DataPoint[] = [
        { label: 'A', value: 0 },
        { label: 'B', value: 0 },
        { label: 'C', value: 0 },
      ];
      render(
        <BarGraph
          data={zeroData}
          width="300px"
          height="200px"
          colorsPalette={testColorsPalette}
        />,
      );

      const bars = screen.getAllByTestId('bar');
      expect(bars[0].style.backgroundColor).toBeTruthy();
      expect(bars[1].style.backgroundColor).toBeTruthy();
      expect(bars[2].style.backgroundColor).toBeTruthy();
    });
  });
});
