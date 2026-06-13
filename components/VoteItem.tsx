'use client';

import { Vote, VoteOption } from '@/lib/types';

interface VoteItemProps {
  vote: Vote;
  onVote: (optionId: string) => void;
  hasVoted: boolean;
  isExpired: boolean;
}

export default function VoteItem({ vote, onVote, hasVoted, isExpired }: VoteItemProps) {
  const totalVotes = vote.options.reduce((sum, opt) => sum + opt.votes, 0);

  const getPercentage = (votes: number) => {
    if (totalVotes === 0) return 0;
    return Math.round((votes / totalVotes) * 100);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{vote.title}</h2>
        {vote.description && (
          <p className="text-gray-600 mb-4">{vote.description}</p>
        )}
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            {vote.type === 'single' ? '单选' : '多选'}
          </span>
          <span>•</span>
          <span>{vote.isAnonymous ? '匿名投票' : '实名投票'}</span>
          {vote.endTime && (
            <>
              <span>•</span>
              <span className={isExpired ? 'text-red-500 font-medium' : ''}>
                {isExpired ? '已截止' : `截止时间: ${formatDate(vote.endTime)}`}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {vote.options.map((option) => (
          <div key={option.id} className="relative">
            {!hasVoted && !isExpired ? (
              <button
                onClick={() => onVote(option.id)}
                className="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
              >
                <span className="font-medium text-gray-700 group-hover:text-blue-600">
                  {option.text}
                </span>
              </button>
            ) : (
              <div className="relative p-4 rounded-xl border-2 border-gray-100 bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-700">{option.text}</span>
                  <span className="text-sm font-semibold text-gray-600">
                    {getPercentage(option.votes)}%
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 rounded-full"
                    style={{ width: `${getPercentage(option.votes)}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {option.votes} 票
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {vote.endTime && (
        <div className="mt-6 text-center text-sm text-gray-500">
          创建于 {formatDate(vote.createdAt)}
        </div>
      )}
    </div>
  );
}
