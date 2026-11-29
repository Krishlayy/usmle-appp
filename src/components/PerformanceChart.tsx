'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type DataPoint = {
  name: string;
  accuracy: number;
};

export function PerformanceChart({ data }: { data: DataPoint[] }) {
  if (data.length === 0) {
    return <div className="flex h-full min-h-[200px] items-center justify-center py-10 text-center text-sm text-slate-500">Complete a block to see your accuracy trend here.</div>;
  }

  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%" minHeight={300}>
        <LineChart
          data={data}
          margin={{ top: 20, right: 30, left: 10, bottom: 25 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#eef2f5" />
          <XAxis 
            dataKey="name" 
            tick={{ fontSize: 12, fill: '#94A3B8' }} 
            tickLine={false}
            axisLine={{ stroke: '#dde4ea' }}
            dy={10}
          />
          <YAxis 
            type="number"
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: '#94A3B8' }} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}%`}
            dx={-10}
          />
          <Tooltip 
            cursor={{ fill: 'transparent' }}
            contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', boxShadow: '0 2px 8px -2px rgba(0,0,0,0.05)' }}
            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Accuracy']}
            labelStyle={{ color: '#14161A', fontWeight: '600', marginBottom: '4px' }}
          />
          <Line 
            type="monotone" 
            dataKey="accuracy" 
            stroke="#1b6783" 
            strokeWidth={2}
            dot={{ r: 3, fill: '#1b6783', strokeWidth: 2, stroke: '#FFFFFF' }}
            activeDot={{ r: 5, fill: '#155270', strokeWidth: 2, stroke: '#FFFFFF' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
