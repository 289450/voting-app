'use client';

import { useState } from 'react';
import { Vote } from '@/lib/types';
import { submitVote, isVoteExpired } from '@/lib/storage';
import { CheckCircle, Clock, Users } from 'lucide-react';

interface VoteCardProps {
  vote: Vote;
  onVoted?: () => void;
}

export default function VoteCard({ vote, onVoted }: VoteCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [voterName, setVoterName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const expired = isVoteExpired(vote);

  const handleOptionClick = (optionId: string) => {
    if (submitted || expired) return;

    if (vote.type === 'single') {
      setSelectedOptions([optionId]);
    } else {
      setSelectedOptions(prev =>
        prev.includes(optionId)
          ? prev.filter(id => id !== optionId)
          : [...prev, optionId]
      );
    }
  };

  const handleSubmit = () => {
    if (selectedOptions.length === 0) {
      setError('请至少选择一个选项');
      return;
    }

    if (!vote.isAnonymous && !voterName.trim()) {
      setError('请输入您的姓名');
      return;
    }

    const success = submitVote(vote.id, selectedOptions, voterName.trim() || undefined);
    
    if (success) {
      setSubmitted(true);
      setError('');
      onVoted?.();
    } else {
      setError('投票失败,可能已过期');
    }
  };

  const getProgressWidth = (votes: number) => {
    const total = vote.options.reduce((sum, opt) => sum + opt.votes, 0);
    return total > 0 ? (votes / total) * 100 : 0;
  };

  if (submitted || vote.votes.some(v => v.voterName === voterName)) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800">投票成功!</h3>
          <p className="text-gray-600 mt-2">感谢您的参与</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* 标题和描述 */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{vote.title}</h2>
        {vote.description && (
          <p className="text-gray-600">{vote.description}</p>
        )}
      </div>

      {/* 状态标签 */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          vote.type === 'single' 
            ? 'bg-blue-100 text-blue-700' 
            : 'bg-purple-100 text-purple-700'
        }`}>
          {vote.type === 'single' ? '单选' : '多选'}
        </span>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          vote.isAnonymous 
            ? 'bg-gray-100 text-gray-700' 
            : 'bg-amber-100 text-amber-700'
        }`}>
          {vote.isAnonymous ? '匿名' : '实名'}
        </span>
        {expired && (
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
            已结束
          </span>
        )}
        {vote.endTime && !expired && (
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(vote.endTime).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* 实名投票需要输入姓名 */}
      {!vote.isAnonymous && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Users className="inline w-4 h-4 mr-1" />
            您的姓名
          </label>
          <input
            type="text"
            value={voterName}
            onChange={(e) => setVoterName(e.target.value)}
            placeholder="请输入姓名"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            disabled={expired}
          />
        </div>
      )}

      {/* 选项列表 */}
      <div className="space-y-3 mb-6">
        {vote.options.map((option) => {
          const isSelected = selectedOptions.includes(option.id);
          const showResults = submitted || expired;
          
          return (
            <div
              key={option.id}
              onClick={() => handleOptionClick(option.id)}
              className={`relative border-2 rounded-lg p-4 transition cursor-pointer ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              } ${expired ? 'cursor-not-allowed opacity-75' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-800">{option.text}</span>
                {showResults && (
                  <span className="text-sm text-gray-600">
                    {option.votes} 票 ({getProgressWidth(option.votes).toFixed(1)}%)
                  </span>
                )}
              </div>
              
              {showResults && (
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-500"
                    style={{ width: `${getProgressWidth(option.votes)}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* 提交按钮 */}
      {!expired && !submitted && (
        <button
          onClick={handleSubmit}
          disabled={selectedOptions.length === 0}
          className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
        >
          提交投票
        </button>
      )}

      {/* 投票统计 */}
      <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-600">
        <div className="flex justify-between">
          <span>总票数: {vote.votes.length}</span>
          <span>
            创建于: {new Date(vote.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );
}