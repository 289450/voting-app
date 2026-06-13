'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Vote } from '@/lib/types';
import { getVotesByCreator, deleteVote, isVoteExpired } from '@/lib/storage';
import { formatRelativeTime, getRemainingTime } from '@/lib/utils';
import { Plus, Clock, Users, BarChart2, Trash2, Eye, Lock, Globe, Share2, Loader2 } from 'lucide-react';
import ShareModal from './ShareModal';

interface VoteListProps {
  onUpdate?: () => void;
}

export default function VoteList({ onUpdate }: VoteListProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [votes, setVotes] = useState<Vote[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareModal, setShareModal] = useState<{ isOpen: boolean; voteId: string; voteTitle: string }>({
    isOpen: false,
    voteId: '',
    voteTitle: '',
  });

  useEffect(() => {
    loadVotes();
  }, [user]);

  const loadVotes = async () => {
    if (user) {
      setLoading(true);
      const loadedVotes = await getVotesByCreator(user.id);
      setVotes(loadedVotes);
      setLoading(false);
    }
  };

  const handleDelete = async (voteId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm('确定要删除这个投票吗?')) {
      await deleteVote(voteId);
      await loadVotes();
      onUpdate?.();
    }
  };

  const handleShare = (voteId: string, voteTitle: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShareModal({ isOpen: true, voteId, voteTitle });
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (votes.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <BarChart2 className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">还没有创建投票</h3>
        <p className="text-gray-500 mb-6">创建你的第一个投票开始收集意见吧!</p>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          创建投票
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {votes.map((vote) => {
          const expired = isVoteExpired(vote);
          const totalVotes = vote.votes.length;
          
          return (
            <div
              key={vote.id}
              className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 card-hover"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-blue-600 transition line-clamp-2">
                      {vote.title}
                    </h3>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <button
                      onClick={(e) => handleShare(vote.id, vote.title, e)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                      title="分享"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(vote.id, e)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {vote.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {vote.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    vote.type === 'single'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {vote.type === 'single' ? '单选' : '多选'}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 ${
                    vote.isAnonymous
                      ? 'bg-gray-100 text-gray-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {vote.isAnonymous ? '匿名' : '实名'}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 ${
                    vote.visibility === 'public'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {vote.visibility === 'public' ? (
                      <>
                        <Globe className="w-3 h-3" />
                        公开
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" />
                        私密
                      </>
                    )}
                  </span>
                  {expired && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700">
                      已结束
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {totalVotes} 人参与
                    </span>
                    <span className="flex items-center gap-1">
                      <BarChart2 className="w-4 h-4" />
                      {vote.options.length} 个选项
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>{formatRelativeTime(vote.createdAt)}</span>
                  {vote.endTime && (
                    <span className={`flex items-center gap-1 ${
                      expired ? 'text-red-600' : 'text-green-600'
                    }`}>
                      <Clock className="w-3 h-3" />
                      {expired ? '已结束' : getRemainingTime(vote.endTime)}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/vote/${vote.id}`}
                    className="flex-1 py-2 text-center text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    {!expired ? '参与投票' : '查看详情'}
                  </Link>
                  <Link
                    href={`/results/${vote.id}`}
                    className="flex-1 py-2 text-center text-sm font-medium border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-1"
                  >
                    <Eye className="w-4 h-4" />
                    统计结果
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ShareModal
        isOpen={shareModal.isOpen}
        onClose={() => setShareModal({ ...shareModal, isOpen: false })}
        voteId={shareModal.voteId}
        voteTitle={shareModal.voteTitle}
      />
    </>
  );
}