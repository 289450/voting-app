'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Vote } from '@/lib/types';

interface ChartsProps {
  vote: Vote;
}

const COLORS = [
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#06B6D4',
  '#6366F1',
  '#F97316',
];

export default function Charts({ vote }: ChartsProps) {
  const totalVotes = vote.options.reduce((sum, opt) => sum + opt.votes, 0);

  // 柱状图数据
  const barData = vote.options.map((opt) => ({
    name: opt.text.length > 10 ? opt.text.substring(0, 10) + '...' : opt.text,
    fullName: opt.text,
    票数: opt.votes,
  }));

  // 饼图数据
  const pieData = vote.options.map((opt) => ({
    name: opt.text.length > 8 ? opt.text.substring(0, 8) + '...' : opt.text,
    fullName: opt.text,
    value: opt.votes,
  }));

  // 折线图数据 - 按时间统计投票趋势
  const getLineData = () => {
    if (vote.votes.length === 0) return [];

    const votesByDate: { [key: string]: number } = {};
    
    vote.votes.forEach((v) => {
      const date = new Date(v.timestamp).toLocaleDateString('zh-CN');
      votesByDate[date] = (votesByDate[date] || 0) + 1;
    });

    const sortedDates = Object.keys(votesByDate).sort((a, b) => 
      new Date(a).getTime() - new Date(b).getTime()
    );

    let cumulative = 0;
    return sortedDates.map((date) => {
      cumulative += votesByDate[date];
      return {
        date,
        当日投票: votesByDate[date],
        累计投票: cumulative,
      };
    });
  };

  const lineData = getLineData();

  return (
    <div className="space-y-8">
      {/* 统计概览 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">统计概览</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
            <div className="text-3xl font-bold text-blue-600">{totalVotes}</div>
            <div className="text-gray-600 mt-1">总投票数</div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl">
            <div className="text-3xl font-bold text-purple-600">{vote.options.length}</div>
            <div className="text-gray-600 mt-1">选项数量</div>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-6 rounded-xl">
            <div className="text-3xl font-bold text-pink-600">
              {vote.votes.length > 0 
                ? new Date(vote.votes[vote.votes.length - 1].timestamp).toLocaleDateString('zh-CN')
                : '-'
              }
            </div>
            <div className="text-gray-600 mt-1">最后投票时间</div>
          </div>
        </div>
      </div>

      {/* 柱状图 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">票数对比 (柱状图)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB',
              }}
              formatter={(value) => [`${value} 票`, '票数']}
              labelFormatter={(label) => `选项: ${label}`}
            />
            <Bar dataKey="票数" fill="#3B82F6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 饼图 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">占比分布 (饼图)</h3>
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={(entry) => `${entry.name}: ${entry.value}票`}
              outerRadius={150}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                border: 'none',
                borderRadius: '8px',
                color: '#F9FAFB',
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* 折线图 - 仅当有投票数据时显示 */}
      {lineData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4">投票趋势 (折线图)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" stroke="#6B7280" />
              <YAxis stroke="#6B7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="当日投票"
                stroke="#8B5CF6"
                strokeWidth={3}
                dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 6 }}
                activeDot={{ r: 8 }}
              />
              <Line
                type="monotone"
                dataKey="累计投票"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* 数据表格 */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">详细数据</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">选项</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">票数</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">占比</th>
              </tr>
            </thead>
            <tbody>
              {vote.options.map((opt, index) => (
                <tr key={opt.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-gray-700">{opt.text}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-gray-800">
                    {opt.votes}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                      {totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50">
                <td className="py-3 px-4 font-bold text-gray-800">总计</td>
                <td className="py-3 px-4 text-right font-bold text-gray-800">{totalVotes}</td>
                <td className="py-3 px-4 text-right font-bold text-gray-800">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
