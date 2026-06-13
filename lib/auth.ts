import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { User } from './types';

// 注册用户
export async function registerUser(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    // 使用邮箱格式注册 (Firebase 要求邮箱格式)
    const email = `${username}@voting.app`;
    
    // 创建 Firebase 用户
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // 更新用户显示名称
    await updateProfile(firebaseUser, {
      displayName: username,
    });

    // 在 Firestore 中保存用户数据
    const userData: User = {
      id: firebaseUser.uid,
      username,
      password: '', // Firebase Auth 已管理密码,不需要存储
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', firebaseUser.uid), userData);

    return { success: true, user: userData };
  } catch (error: any) {
    console.error('注册失败:', error);

    let errorMessage = '注册失败';
    if (error.code === 'auth/email-already-in-use') {
      errorMessage = '用户名已存在';
    } else if (error.code === 'auth/weak-password') {
      errorMessage = '密码太弱,请使用至少6位密码';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = '用户名格式无效';
    }

    return { success: false, error: errorMessage };
  }
}

// 登录
export async function loginUser(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    // 使用邮箱格式登录
    const email = `${username}@voting.app`;
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    // 从 Firestore 获取用户数据
    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
    
    let userData: User;
    if (userDoc.exists()) {
      userData = userDoc.data() as User;
    } else {
      // 如果 Firestore 中没有数据,创建一个
      userData = {
        id: firebaseUser.uid,
        username: firebaseUser.displayName || username,
        password: '',
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', firebaseUser.uid), userData);
    }

    return { success: true, user: userData };
  } catch (error: any) {
    console.error('登录失败:', error);

    let errorMessage = '登录失败';
    if (error.code === 'auth/user-not-found') {
      errorMessage = '用户不存在';
    } else if (error.code === 'auth/wrong-password') {
      errorMessage = '密码错误';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = '用户名格式无效';
    }

    return { success: false, error: errorMessage };
  }
}

// 登出
export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('登出失败:', error);
  }
}

// 获取当前用户 (从 Firebase Auth)
export function getCurrentUser(): User | null {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) return null;

  return {
    id: firebaseUser.uid,
    username: firebaseUser.displayName || '',
    password: '',
    createdAt: '',
  };
}

// 检查是否已登录
export function isAuthenticated(): boolean {
  return auth.currentUser !== null;
}

// 监听认证状态变化
export function onAuthStateChange(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
    if (firebaseUser) {
      // 从 Firestore 获取完整用户数据
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        callback(userDoc.data() as User);
      } else {
        // 如果没有用户数据,返回基本信息
        callback({
          id: firebaseUser.uid,
          username: firebaseUser.displayName || '',
          password: '',
          createdAt: '',
        });
      }
    } else {
      callback(null);
    }
  });
}
