'use client';

import { useSession } from 'next-auth/react';

import { AuthStatus } from '@/components/AuthStatus';
import { BarGraph, DataPoint } from '@/components/ui/BarGraph';

export default function Home() {
  const { data: session, status } = useSession();

  // Sample data using the new DataPoint interface
  const monthlySalesData: DataPoint[] = [
    { label: 'J', value: 45 },
    { label: 'F', value: 62 },
    { label: 'M', value: 38 },
    { label: 'A', value: 71 },
    { label: 'M', value: 55 },
    { label: 'J', value: 89 },
    { label: 'J', value: 42 },
    { label: 'A', value: 67 },
    { label: 'S', value: 53 },
    { label: 'O', value: 78 },
    { label: 'N', value: 61 },
    { label: 'D', value: 95 },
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
    { label: 'Q1', value: 125 },
    { label: 'Q2', value: 142 },
    { label: 'Q3', value: 138 },
    { label: 'Q4', value: 165 },
  ];

  const colorsPalette = [
    '#3b82f6',
    '#ef4444',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#06b6d4',
  ];

  return (
    // The main landmark is defined in the <main> tag below.
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <main className="flex w-full max-w-4xl flex-col items-center gap-12 py-16 px-8">
        {/* BarGraph Demo Section */}
        <div className="bg-white rounded-lg p-8 shadow-md w-full max-w-2xl">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            📊 BarGraph Component Demo
          </h3>

          <div className="space-y-8">
            {/* Monthly Sales Chart */}
            <div>
              <h4 className="text-lg font-medium text-gray-700 mb-3">
                Monthly Sales (in thousands)
              </h4>
              <div className="flex overflow-x-auto [justify-content:safe_center]">
                <BarGraph
                  data={monthlySalesData}
                  width="600px"
                  height="300px"
                  colorsPalette={colorsPalette}
                />
              </div>
            </div>

            {/* Weekly Activity Chart */}
            <div>
              <h4 className="text-lg font-medium text-gray-700 mb-3">
                Weekly User Activity
              </h4>
              <div className="flex overflow-x-auto [justify-content:safe_center]">
                <BarGraph
                  data={weeklyActivityData}
                  width="500px"
                  height="250px"
                  colorsPalette={colorsPalette}
                />
              </div>
            </div>

            {/* Quarterly Revenue Chart */}
            <div>
              <h4 className="text-lg font-medium text-gray-700 mb-3">
                Quarterly Revenue
              </h4>
              <div className="flex overflow-x-auto [justify-content:safe_center]">
                <BarGraph
                  data={quarterlyRevenueData}
                  width="400px"
                  height="200px"
                  colorsPalette={colorsPalette}
                />
              </div>
            </div>
          </div>
        </div>
        <AuthStatus session={session} status={status} />
      </main>
    </div>
  );
}
