'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Clock, Lock, Globe } from 'lucide-react';
import { createVote } from '@/lib/storage';
import { useAuth } from '@/contexts/AuthContext';
import { CreateVoteForm } from '@/lib/types';

export default function VoteForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<CreateVoteForm>({
    title: '',
    description: '',
    type: 'single',
    isAnonymous: true,
    visibility: 'public',
    endTime: null,
    options: ['', ''],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      alert('请先登录');
      router.push('/login');
      return;
    }
    
    // 验证
    if (!formData.title.trim()) {
      alert('请输入投票标题');
      return;
    }
    
    const validOptions = formData.options.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      alert('至少需要2个有效选项');
      return;
    }

    setIsSubmitting(true);
    try {
      // 创建投票 (异步操作)
      const vote = await createVote({
        ...formData,
        options: validOptions,
      }, user.id);

      // 跳转到投票页
      router.push(`/vote/${vote.id}`);
    } catch (error: any) {
      console.error('创建投票失败:', error);
      const errorMessage = error?.message || error?.code || '未知错误';
      alert(`创建投票失败: ${errorMessage}\n请检查 Firestore 规则是否正确配置`);
      setIsSubmitting(false);
    }
  };

  const addOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, ''],
    });
  };

  const removeOption = (index: number) => {
    if (formData.options.length <= 2) {
      alert('至少需要保留2个选项');
      return;
    }
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      options: newOptions,
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({
      ...formData,
      options: newOptions,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6">
      <div className="space-y-6">
        {/* 标题 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            投票标题 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="例如: 下周团建去哪里?"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            required
          />
        </div>

        {/* 描述 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            投票描述
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="添加一些说明..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
          />
        </div>

        {/* 投票类型 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            投票类型
          </label>
          <div className="flex gap-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="voteType"
                value="single"
                checked={formData.type === 'single'}
                onChange={(e) => setFormData({ ...formData, type: 'single' as 'single' })}
                className="w-4 h-4 text-blue-600"
              />
              <span className="ml-2">单选</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="voteType"
                value="multiple"
                checked={formData.type === 'multiple'}
                onChange={(e) => setFormData({ ...formData, type: 'multiple' as 'multiple' })}
                className="w-4 h-4 text-blue-600"
              />
              <span className="ml-2">多选</span>
            </label>
          </div>
        </div>

        {/* 可见性设置 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            结果可见性
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
              formData.visibility === 'public' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={formData.visibility === 'public'}
                onChange={(e) => setFormData({ ...formData, visibility: 'public' as 'public' })}
                className="w-4 h-4 text-blue-600"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-gray-800">公开</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">投过票的用户可以查看统计结果</p>
              </div>
            </label>
            <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
              formData.visibility === 'private' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <input
                type="radio"
                name="visibility"
                value="private"
                checked={formData.visibility === 'private'}
                onChange={(e) => setFormData({ ...formData, visibility: 'private' as 'private' })}
                className="w-4 h-4 text-purple-600"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-gray-800">私密</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">只有创建者可以查看统计结果</p>
              </div>
            </label>
          </div>
        </div>

        {/* 匿名设置 */}
        <div>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isAnonymous}
              onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">匿名投票</span>
          </label>
          <p className="text-xs text-gray-500 mt-1 ml-6">
            {formData.isAnonymous ? '投票人信息将被隐藏' : '投票人姓名将被记录'}
          </p>
        </div>

        {/* 截止时间 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="inline w-4 h-4 mr-1" />
            截止时间 (可选)
          </label>
          <input
            type="datetime-local"
            value={formData.endTime ? new Date(formData.endTime.getTime() - formData.endTime.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
            onChange={(e) => {
              const value = e.target.value;
              setFormData({
                ...formData,
                endTime: value ? new Date(value) : null,
              });
            }}
            min={new Date().toISOString().slice(0, 16)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>

        {/* 选项 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            投票选项 <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {formData.options.map((option, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`选项 ${index + 1}`}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => removeOption(index)}
                  className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition"
                  disabled={formData.options.length <= 2}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addOption}
            className="mt-3 flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            添加选项
          </button>
        </div>

        {/* 提交按钮 */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? '创建中...' : '创建投票'}
          </button>
        </div>
      </div>
    </form>
  );
}