'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { PlusCircle, BarChart3, Loader2 } from 'lucide-react';
import VoteList from '@/components/VoteList';
import { getVotesByCreator } from '@/lib/storage';
import { Vote } from '@/lib/types';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [userVotes, setUserVotes] = useState<Vote[]>([]);
  const [loadingVotes, setLoadingVotes] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    async function loadVotes() {
      if (user) {
        setLoadingVotes(true);
        const votes = await getVotesByCreator(user.id);
        setUserVotes(votes);
        setLoadingVotes(false);
      }
    }
    loadVotes();
  }, [user]);

  if (loading || loadingVotes) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const activeVotes = userVotes.filter(v => !v.endTime || new Date(v.endTime) > new Date()).length;
  const expiredVotes = userVotes.filter(v => v.endTime && new Date(v.endTime) <= new Date()).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* 头部 */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                📊 我的投票
              </h1>
              <p className="text-gray-600">
                创建和管理您的投票,查看统计结果
              </p>
            </div>
            <Link
              href="/create"
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors shadow-lg hover:shadow-xl"
            >
              <PlusCircle size={20} />
              <span className="font-medium">创建投票</span>
            </Link>
          </div>
        </header>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <BarChart3 className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">总投票数</p>
                <p className="text-2xl font-bold text-gray-900">{userVotes.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <BarChart3 className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">进行中</p>
                <p className="text-2xl font-bold text-gray-900">{activeVotes}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <BarChart3 className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">已结束</p>
                <p className="text-2xl font-bold text-gray-900">{expiredVotes}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 投票列表 */}
        <VoteList />
      </div>
    </div>
  );
}