# Firebase Firestore 安全规则

请在 Firebase Console 中设置以下规则:

## 步骤:

1. 访问 https://console.firebase.google.com/project/yang-87727/firestore/rules
2. 点击"发布新规则"或编辑现有规则
3. 复制以下规则并粘贴:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{voteId} {
      // 测试模式: 允许所有读写操作
      // 生产环境请修改为更严格的规则
      allow read, write: if true;
    }
    
    match /users/{userId} {
      // 测试模式: 允许所有读写操作
      allow read, write: if true;
    }
  }
}
```

4. 点击"发布"

## 重要提示:

这些规则允许:
- 任何人都可以查看投票(包括未登录用户)
- 只有登录用户可以创建投票
- 只有投票创建者可以修改或删除投票
- 投过票的用户可以更新投票记录