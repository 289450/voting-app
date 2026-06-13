// 用户类型
export interface User {
  id: string;
  username: string;
  password: string; // 实际应用中应该加密
  createdAt: string;
}

// 投票选项
export interface VoteOption {
  id: string;
  text: string;
  votes: number;
}

// 投票记录
export interface VoteRecord {
  id: string;
  userId?: string; // 投票用户ID
  voterName?: string; // 匿名则不存储
  optionIds: string[]; // 选中的选项
  timestamp: string; // ISO string
}

// 投票主体
export interface Vote {
  id: string;
  title: string;
  description: string;
  type: 'single' | 'multiple'; // 单选/多选
  isAnonymous: boolean; // 是否匿名
  visibility: 'private' | 'public'; // 私密/公开
  createdAt: string; // ISO string
  endTime: string | null; // ISO string | null
  creatorId: string; // 创建者ID
  options: VoteOption[];
  votes: VoteRecord[];
}

// 创建投票的表单数据
export interface CreateVoteForm {
  title: string;
  description: string;
  type: 'single' | 'multiple';
  isAnonymous: boolean;
  visibility: 'private' | 'public';
  endTime: Date | null;
  options: string[]; // 选项文本数组
}

// 图表数据类型
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

// 时间趋势数据
export interface TimelineData {
  time: string;
  votes: number;
}

// 注册表单数据
export interface RegisterForm {
  username: string;
  password: string;
  confirmPassword: string;
}

// 登录表单数据
export interface LoginForm {
  username: string;
  password: string;
}
