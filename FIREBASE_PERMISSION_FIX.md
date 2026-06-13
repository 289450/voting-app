# 🔥 Firestore 权限配置指南

## 当前问题

错误: `Missing or insufficient permissions`

原因: Firestore 安全规则拒绝了操作请求

---

## ✅ 解决方案:使用测试模式规则

### 步骤 1: 打开 Firebase Console

访问链接:
```
https://console.firebase.google.com/project/yang-87727/firestore/rules
```

### 步骤 2: 配置测试模式规则

**完全删除现有规则**,然后粘贴以下规则:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{voteId} {
      // 测试模式:允许所有读写操作
      allow read, write: if true;
    }
    
    match /users/{userId} {
      // 测试模式:允许所有读写操作
      allow read, write: if true;
    }
  }
}
```

⚠️ **重要提示**: 
- 这是测试规则,适合开发和测试
- **不适合生产环境!**
- 生产环境必须使用更严格的规则

### 步骤 3: 发布规则

1. 点击编辑器下方的 **"发布"** 按钮
2. 确认发布
3. 等待 **1-2 分钟** 让规则生效

---

## 🔐 生产环境规则(部署时使用)

如果准备部署到生产环境,使用以下更安全的规则:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{voteId} {
      // 任何人都可以读取投票数据
      allow read: if true;
      
      // 已登录用户可以创建投票
      allow create: if request.auth != null;
      
      // 只有创建者可以更新或删除投票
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

---

## 🔥 Firebase Authentication 配置

### 步骤 1: 启用认证

访问链接:
```
https://console.firebase.google.com/project/yang-87727/authentication
```

### 步骤 2: 配置登录方式

1. 点击 **"Authentication"**
2. 点击 **"Sign-in method"** 标签
3. 找到 **"电子邮件/密码"**
4. 切换开关为 **"已启用"**
5. 点击 **"保存"**

---

## ❓ 常见问题

### Q: 为什么会出现权限错误?

**原因**: 
- Firestore 安全规则限制了某些操作
- 用户未通过 Firebase Auth 认证
- 规则未正确配置

**解决方案**: 使用测试模式规则允许所有操作

### Q: 测试模式规则安全吗?

**回答**: 
- ✅ 适合开发和测试环境
- ❌ **不适合生产环境**
- 生产环境必须使用严格的规则

### Q: 如何确认规则已生效?

**方法**:
1. 在 Firebase Console 查看规则是否更新
2. 查看"发布时间"是否最新
3. 等待至少 1 分钟后再测试

---

## 📋 完整配置步骤

### ✅ 1. 配置 Firestore 规则
- [ ] 打开 Firebase Console
- [ ] 粘贴测试模式规则
- [ ] 点击"发布"
- [ ] 等待 1-2 分钟

### ✅ 2. 启用 Firebase Authentication
- [ ] 打开 Authentication 页面
- [ ] 启用"电子邮件/密码"登录
- [ ] 点击"保存"

### ✅ 3. 测试应用
- [ ] 刷新浏览器 (`Ctrl + Shift + R`)
- [ ] 注册新账户
- [ ] 登录账户
- [ ] 创建投票
- [ ] 参与投票
- [ ] 查看结果

---

## 🎯 执行步骤总结

1. **打开 Firebase Console** → Firestore 规则页面
2. **粘贴测试模式规则** → 点击"发布"
3. **等待 1-2 分钟** → 让规则生效
4. **刷新浏览器** → 测试应用功能

---

完成以上配置后,应用应该可以完全正常工作了! 🎉

如果还有问题,请查看浏览器控制台的详细错误信息。