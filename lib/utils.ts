import { Vote, ChartData, TimelineData } from './types';

// 颜色配置
export const CHART_COLORS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F97316', // orange
];

// 格式化日期
export function formatDate(dateString: string | null): string {
  if (!dateString) return '无截止时间';
  
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 格式化相对时间
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  
  return formatDate(dateString);
}

// 获取剩余时间
export function getRemainingTime(endTime: string): string {
  const end = new Date(endTime);
  const now = new Date();
  const diffMs = end.getTime() - now.getTime();

  if (diffMs < 0) return '已结束';

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays > 0) return `剩余 ${diffDays} 天`;
  if (diffHours > 0) return `剩余 ${diffHours} 小时`;
  if (diffMins > 0) return `剩余 ${diffMins} 分钟`;
  
  return '即将结束';
}

// 准备饼图数据
export function preparePieChartData(vote: Vote): ChartData[] {
  return vote.options.map((option, index) => ({
    name: option.text,
    value: option.votes,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));
}

// 准备柱状图数据
export function prepareBarChartData(vote: Vote): ChartData[] {
  return vote.options.map((option, index) => ({
    name: option.text.length > 10 ? option.text.substring(0, 10) + '...' : option.text,
    value: option.votes,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));
}

// 准备时间趋势数据
export function prepareTimelineData(vote: Vote): TimelineData[] {
  if (vote.votes.length === 0) return [];

  // 按小时或天分组投票
  const timeGroups: { [key: string]: number } = {};

  vote.votes.forEach((record) => {
    const date = new Date(record.timestamp);
    const key = date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
    });

    timeGroups[key] = (timeGroups[key] || 0) + 1;
  });

  // 转换为数组并排序
  return Object.entries(timeGroups)
    .map(([time, votes]) => ({ time, votes }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

// 生成分享链接
export function generateShareLink(voteId: string): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/vote/${voteId}`;
}
