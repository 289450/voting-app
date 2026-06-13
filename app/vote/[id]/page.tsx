"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Vote } from "@/lib/types";
import { getVote, addVoteRecord, isVoteExpired } from "@/lib/storage";
import { CheckCircle2, Circle, ArrowLeft, Clock, Users, AlertCircle, Lock, Share2, Home, Loader2 } from "lucide-react";
import ShareModal from "@/components/ShareModal";

function hasVoted(vote: Vote, userId: string): boolean {
  return vote.votes.some(v => v.userId === userId);
}

export default function VotePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [vote, setVote] = useState<Vote | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [voterName, setVoterName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [tempVoterId, setTempVoterId] = useState("");

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    setLoading(true);
    
    // 获取投票数据
    const voteId = params.id as string;
    const voteData = await getVote(voteId);
    
    if (voteData) {
      setVote(voteData);
    }
    
    // 获取或生成临时投票者ID
    let tempId = "";
    if (typeof window !== 'undefined') {
      const storedId = localStorage.getItem('temp_voter_id');
      if (storedId) {
        tempId = storedId;
      } else {
        tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('temp_voter_id', tempId);
      }
    }
    setTempVoterId(tempId);
    
    setLoading(false);
  };

  const handleOptionSelect = (optionId: string) => {
    if (!vote || isVoteExpired(vote)) return;

    if (vote.type === "single") {
      setSelectedOptions([optionId]);
    } else {
      setSelectedOptions((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      );
    }
  };

  const handleSubmit = async () => {
    if (!vote || selectedOptions.length === 0) return;
    if (!vote.isAnonymous && !voterName.trim()) {
      alert("请输入您的姓名");
      return;
    }

    const userId = user?.id || tempVoterId;
    
    if (hasVoted(vote, userId)) {
      alert("您已经投过票了");
      router.push(`/results/${vote.id}`);
      return;
    }

    const success = await addVoteRecord(vote.id, {
      userId,
      voterName: vote.isAnonymous ? undefined : voterName.trim(),
      optionIds: selectedOptions,
    });

    if (success) {
      setSubmitted(true);
      setTimeout(() => {
        router.push(`/results/${vote.id}`);
      }, 1500);
    } else {
      alert("投票失败,请重试");
    }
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
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">投票不存在</h2>
          <p className="text-gray-600 mb-6">该投票可能已被删除或链接无效</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const expired = isVoteExpired(vote);
  const userId = user?.id || tempVoterId;
  const alreadyVoted = hasVoted(vote, userId);

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center max-w-md">
          <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">投票成功!</h2>
          <p className="text-gray-600 mb-6">感谢您的参与!</p>
          <button
            onClick={() => router.push(`/results/${vote!.id}`)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            查看投票结果
          </button>
        </div>
      </div>
    );
  }

  if (alreadyVoted || expired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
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

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{vote.title}</h1>
              {vote.description && <p className="text-gray-600 text-lg">{vote.description}</p>}
            </div>

            <div className={`p-4 rounded-lg mb-6 ${expired ? 'bg-red-50 border-l-4 border-red-400' : 'bg-blue-50 border-l-4 border-blue-400'}`}>
              <div className="flex items-center">
                <AlertCircle className={`w-5 h-5 mr-2 ${expired ? 'text-red-600' : 'text-blue-600'}`} />
                <span className={expired ? 'text-red-800' : 'text-blue-800'}>
                  {expired ? '此投票已截止' : '您已经参与过此投票'}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => router.push(`/results/${vote.id}`)} className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
                查看投票结果
              </button>
              <button onClick={() => setShowShareModal(true)} className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium flex items-center gap-2">
                <Share2 className="w-5 h-5" />分享
              </button>
            </div>
          </div>
        </div>

        <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} voteId={vote.id} voteTitle={vote.title} />
      </div>
    );
  }

  const totalVotes = vote.votes.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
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

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{vote.title}</h1>
              {vote.description && <p className="text-gray-600 text-lg">{vote.description}</p>}
            </div>
            <button onClick={() => setShowShareModal(true)} className="ml-4 p-3 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors" title="分享投票">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          <div className="flex gap-4 mb-6 text-sm flex-wrap">
            <div className="flex items-center text-gray-600">
              <Users className="w-4 h-4 mr-1" />{totalVotes} 人已投票
            </div>
            <div className="flex items-center text-gray-600">
              <span>{vote.type === "single" ? "单选" : "多选"}</span>
            </div>
            {vote.visibility === 'private' && (
              <div className="flex items-center text-purple-600">
                <Lock className="w-4 h-4 mr-1" />私密投票
              </div>
            )}
            {vote.endTime && (
              <div className={`flex items-center ${expired ? "text-red-600" : "text-gray-600"}`}>
                <Clock className="w-4 h-4 mr-1" />
                {expired ? "已截止" : `截止: ${new Date(vote.endTime).toLocaleString("zh-CN")}`}
              </div>
            )}
          </div>

          {!vote.isAnonymous && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                您的姓名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
                placeholder="请输入您的姓名"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {vote.type === "single" ? "请选择一个选项" : "请选择选项(可多选)"}
            </label>
            <div className="space-y-3">
              {vote.options.map((option) => {
                const isSelected = selectedOptions.includes(option.id);
                return (
                  <button
                    key={option.id}
                    onClick={() => handleOptionSelect(option.id)}
                    className={`w-full flex items-center p-4 rounded-xl border-2 transition-all ${
                      isSelected ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {isSelected ? (
                      <CheckCircle2 className="w-6 h-6 text-blue-600 mr-3" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-400 mr-3" />
                    )}
                    <span className="text-left flex-1">{option.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={selectedOptions.length === 0}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
              selectedOptions.length === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
            }`}
          >
            提交投票
          </button>

          <button
            onClick={() => router.push(`/results/${vote.id}`)}
            className="w-full mt-4 py-3 text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            查看当前结果 →
          </button>
        </div>
      </div>

      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} voteId={vote.id} voteTitle={vote.title} />
    </div>
  );
}