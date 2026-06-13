"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Vote } from "@/lib/types";
import { getVote, isVoteExpired, canViewResults } from "@/lib/storage";
import Charts from "@/components/Charts";
import ShareModal from "@/components/ShareModal";
import { ArrowLeft, Clock, Users, Share2, Download, Lock, Home, Loader2 } from "lucide-react";

function getTempVoterId(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('temp_voter_id') || '';
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [vote, setVote] = useState<Vote | null>(null);
  const [loading, setLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    const voteId = params.id as string;
    const voteData = await getVote(voteId);
    if (voteData) {
      setVote(voteData);
    }
    setLoading(false);
  };

  const handleExport = () => {
    if (!vote) return;

    const csvContent = [
      ["选项", "票数", "占比"],
      ...vote.options.map((opt) => {
        const total = vote.votes.length;
        const percentage = total > 0 ? ((opt.votes / total) * 100).toFixed(1) : "0.0";
        return [opt.text, opt.votes.toString(), `${percentage}%`];
      }),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${vote.title}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!vote) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">投票不存在</h2>
          <button onClick={() => router.push("/")} className="text-blue-600 hover:text-blue-800 underline">
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const userId = user?.id || getTempVoterId();
  const totalVotes = vote.votes.length;
  const expired = isVoteExpired(vote);
  const canView = canViewResults(vote, userId);

  if (!canView) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => router.push("/")} className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" />返回首页
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center py-12">
              <Lock className="w-16 h-16 text-purple-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">私密投票</h2>
              <p className="text-gray-600 mb-6">这是一个私密投票,只有创建者可以查看统计结果</p>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-purple-800">
                  <strong>提示:</strong> 如果您想查看结果,请联系投票创建者
                </p>
              </div>
              <button onClick={() => router.push(`/vote/${vote.id}`)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                参与投票
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {!user && (
            <button onClick={() => router.push("/")} className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors">
              <Home className="w-5 h-5 mr-2" />返回首页
            </button>
          )}
          {user && (
            <button onClick={() => router.push("/")} className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors">
              <ArrowLeft className="w-5 h-5 mr-2" />返回首页
            </button>
          )}

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{vote.title}</h1>
                {vote.description && <p className="text-gray-600 text-lg">{vote.description}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowShareModal(true)} className="p-3 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors" title="分享投票链接">
                  <Share2 className="w-5 h-5" />
                </button>
                <button onClick={handleExport} className="p-3 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors" title="导出数据">
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex gap-4 mb-6 text-sm flex-wrap">
              <div className="flex items-center text-gray-600">
                <Users className="w-4 h-4 mr-1" />{totalVotes} 人已投票
              </div>
              <div className="flex items-center text-gray-600">
                <span className="mr-1">{vote.type === "single" ? "单选" : "多选"}</span>
              </div>
              {vote.visibility === 'private' && (
                <div className="flex items-center text-purple-600">
                  <Lock className="w-4 h-4 mr-1" />私密
                </div>
              )}
              {vote.endTime && (
                <div className={`flex items-center ${expired ? "text-red-600" : "text-gray-600"}`}>
                  <Clock className="w-4 h-4 mr-1" />
                  {expired ? "已截止" : `截止: ${new Date(vote.endTime).toLocaleString("zh-CN")}`}
                </div>
              )}
            </div>

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">投票结果</h2>
              <div className="space-y-3">
                {vote.options.map((option) => {
                  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                  return (
                    <div key={option.id}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-gray-700">{option.text}</span>
                        <span className="text-sm text-gray-600">
                          {option.votes} 票 ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {totalVotes > 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">统计图表</h2>
              <Charts vote={vote} />
            </div>
          )}

          {totalVotes === 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <p className="text-gray-500">暂无投票数据</p>
            </div>
          )}
        </div>
      </div>

      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} voteId={vote.id} voteTitle={vote.title} />
    </>
  );
}