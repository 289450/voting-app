import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import { Vote, VoteOption, VoteRecord, CreateVoteForm } from './types';

// 生成唯一ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// 创建新投票
export async function createVote(formData: CreateVoteForm, creatorId: string): Promise<Vote> {
  const options: VoteOption[] = formData.options.map((text) => ({
    id: generateId(),
    text,
    votes: 0,
  }));

  const voteData = {
    title: formData.title,
    description: formData.description,
    type: formData.type,
    isAnonymous: formData.isAnonymous,
    visibility: formData.visibility || 'public',
    createdAt: new Date().toISOString(),
    endTime: formData.endTime ? formData.endTime.toISOString() : null,
    creatorId,
    options,
    votes: [],
  };

  // 添加到 Firestore
  const docRef = await addDoc(collection(db, 'votes'), voteData);
  
  return {
    id: docRef.id,
    ...voteData,
  };
}

// 获取所有投票 (仅用于管理员)
export async function getAllVotes(): Promise<Vote[]> {
  const querySnapshot = await getDocs(collection(db, 'votes'));
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  } as Vote));
}

// 获取单个投票
export async function getVote(id: string): Promise<Vote | null> {
  const docRef = doc(db, 'votes', id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as Vote;
  }
  
  return null;
}

// 获取单个投票 (别名,保持同步版本用于兼容)
export function getVoteById(id: string): Promise<Vote | null> {
  return getVote(id);
}

// 获取用户创建的投票
export async function getVotesByCreator(creatorId: string): Promise<Vote[]> {
  try {
    const q = query(
      collection(db, 'votes'), 
      where('creatorId', '==', creatorId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Vote));
  } catch (error) {
    console.error('获取投票列表失败:', error);
    // 如果索引尚未创建,使用简单查询并在客户端排序
    try {
      const simpleQuery = query(
        collection(db, 'votes'),
        where('creatorId', '==', creatorId)
      );
      const querySnapshot = await getDocs(simpleQuery);
      const votes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as Vote));
      
      // 在客户端按创建时间排序
      return votes.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (fallbackError) {
      console.error('备用查询也失败:', fallbackError);
      return [];
    }
  }
}

// 提交投票
export async function submitVote(
  voteId: string,
  optionIds: string[],
  userId?: string,
  voterName?: string
): Promise<boolean> {
  const voteRef = doc(db, 'votes', voteId);
  const voteSnap = await getDoc(voteRef);
  
  if (!voteSnap.exists()) return false;
  
  const voteData = voteSnap.data() as Vote;
  
  // 检查是否过期
  if (voteData.endTime && new Date(voteData.endTime) < new Date()) {
    return false;
  }

  // 检查用户是否已经投过票
  if (userId && voteData.votes.some((v: VoteRecord) => v.userId === userId)) {
    return false;
  }

  // 创建投票记录
  const record: any = {
    id: generateId(),
    optionIds,
    timestamp: new Date().toISOString(),
  };

  // 只有在非匿名时才记录投票者姓名
  if (!voteData.isAnonymous && voterName) {
    record.voterName = voterName;
  }

  // 如果有用户ID,记录用户ID
  if (userId) {
    record.userId = userId;
  }

  // 更新选项票数
  const updatedOptions = voteData.options.map(option => {
    if (optionIds.includes(option.id)) {
      return { ...option, votes: option.votes + 1 };
    }
    return option;
  });

  // 更新 Firestore
  await updateDoc(voteRef, {
    options: updatedOptions,
    votes: [...voteData.votes, record],
  });

  return true;
}

// 添加投票记录
export function addVoteRecord(
  voteId: string,
  data: { userId?: string; voterName?: string; optionIds: string[] }
): Promise<boolean> {
  return submitVote(voteId, data.optionIds, data.userId, data.voterName);
}

// 删除投票
export async function deleteVote(voteId: string): Promise<boolean> {
  const voteRef = doc(db, 'votes', voteId);
  const voteSnap = await getDoc(voteRef);
  
  if (!voteSnap.exists()) return false;
  
  await deleteDoc(voteRef);
  return true;
}

// 检查投票是否过期
export function isVoteExpired(vote: Vote): boolean {
  if (!vote.endTime) return false;
  return new Date(vote.endTime) < new Date();
}

// 获取投票统计信息
export function getVoteStats(vote: Vote) {
  const totalVotes = vote.votes.length;
  const totalOptionVotes = vote.options.reduce((sum, opt) => sum + opt.votes, 0);
  
  return {
    totalVotes,
    totalOptionVotes,
    isExpired: isVoteExpired(vote),
    participationRate: totalOptionVotes > 0 ? (totalVotes / totalOptionVotes * 100).toFixed(1) : '0',
  };
}

// 检查是否可以查看结果
export function canViewResults(vote: Vote, userId: string): boolean {
  // 创建者始终可以查看
  if (vote.creatorId === userId) return true;
  
  // 公开投票：已投票的用户可以查看
  if (vote.visibility === 'public') {
    return vote.votes.some(v => v.userId === userId);
  }
  
  // 私密投票：只有创建者可以查看
  return false;
}