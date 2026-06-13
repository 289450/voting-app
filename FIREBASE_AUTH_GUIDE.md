# Firebase 配置指南

## 🔥 集成 Firebase Authentication

本应用已完全集成 Firebase Authentication,提供安全可靠的用户认证系统。

---

## 📋 配置步骤

### 1. 启用 Firebase Authentication

1. 访问 [Firebase Console](https://console.firebase.google.com/)
2. 选择你的项目 (`yang-87727`)
3. 点击左侧菜单 "Authentication"
4. 点击 "开始" 或 "Sign-in method" 标签
5. **启用"电子邮件/密码"登录方式**:
   - 点击"电子邮件/密码"
   - 切换开关为"已启用"
   - 点击"保存"

### 2. 配置 Firestore 安全规则

访问: https://console.firebase.google.com/project/yang-87727/firestore/rules

复制并粘贴以下规则:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{voteId} {
      // 所有人可以读取投票数据
      allow read: if true;
      
      // 只有已认证用户可以创建投票
      allow create: if request.auth != null;
      
      // 只有创建者可以更新或删除自己的投票
      allow update, delete: if request.auth != null 
        && request.auth.uid == resource.data.creatorId;
    }
    
    match /users/{userId} {
      // 用户只能读取自己的数据
      allow read: if request.auth != null && request.auth.uid == userId;
      
      // 用户只能创建和更新自己的数据
      allow create, update: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

点击"发布"保存规则。

### 3. 验证配置

完成以上配置后,刷新应用页面并测试:

1. **注册新用户**
   - 用户名至少3个字符
   - 密码至少6个字符

2. **登录账户**
   - 使用注册的用户名和密码

3. **创建投票**
   - 应该可以正常创建

---

## 🔐 认证机制说明

### 用户名转换
- Firebase Auth 需要邮箱格式
- 用户名自动转换为: `{username}@voting.app`
- 例如: `alice` → `alice@voting.app`

### 数据存储
- 用户数据存储在 Firestore `users` 集合
- 用户 ID 使用 Firebase Auth UID
- 密码由 Firebase Auth 安全管理

### 安全特性
- ✅ Firebase 管理密码加密和验证
- ✅ 安全的会话管理
- ✅ 防止常见攻击(SQL注入、XSS等)
- ✅ 严格的 Firestore 安全规则

---

## 🐛 常见问题

### 问题1: 注册失败 - "用户名已存在"
**原因**: 用户名已被注册  
**解决**: 尝试其他用户名

### 问题2: 登录失败 - "用户不存在"
**原因**: 用户名未注册  
**解决**: 先注册账户

### 问题3: 创建投票失败 - "权限不足"
**原因**: Firestore 规则未正确配置  
**解决**: 按上述步骤2配置规则

### 问题4: 页面显示"加载中..."
**原因**: Firebase Auth 初始化中  
**解决**: 等待几秒,或刷新页面

---

## 📚 相关文档

- [Firebase Authentication 文档](https://firebase.google.com/docs/auth)
- [Firestore 安全规则](https://firebase.google.com/docs/rules)
- [Firebase Console](https://console.firebase.google.com/)
