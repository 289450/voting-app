# 在线投票系统

一个现代化的在线投票应用,支持创建投票、收集意见并生成统计图表。

## 功能特性

- 用户注册和登录
- 创建投票(支持单选/多选、匿名/实名、公开/私密)
- 分享投票链接给其他人
- 无需登录即可参与投票
- 实时统计和图表展示(饼图、柱状图、折线图)
- 二维码分享功能
- 导出数据(CSV格式)

## Firebase 配置

本应用使用 Firebase 作为后端数据库,请按照以下步骤配置:

### 1. 创建 Firebase 项目

1. 访问 [Firebase Console](https://console.firebase.google.com/)
2. 点击"添加项目"或"创建项目"
3. 输入项目名称,选择地区,完成创建

### 2. 启用 Firestore 数据库

1. 在 Firebase Console 中,选择你的项目
2. 点击左侧菜单中的"Firestore Database"
3. 点击"创建数据库"
4. 选择"测试模式"(开发阶段)或"生产模式"
5. 选择地区,点击"启用"

### 3. 配置 Firestore 规则

在 Firestore 的"规则"标签页中,添加以下规则:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{voteId} {
      // 任何人都可以读取投票数据
      allow read: if true;
      
      // 只有认证用户可以创建投票
      allow create: if request.auth != null;
      
      // 只有创建者可以更新或删除投票
      allow update, delete: if resource.data.creatorId == request.auth.uid;
    }
  }
}
```

### 4. 获取 Firebase 配置信息

1. 点击项目设置(齿轮图标) -> "项目设置"
2. 在"常规"标签页下,找到"您的应用"
3. 点击 Web 应用图标(`</>`)添加 Web 应用
4. 输入应用名称,点击"注册应用"
5. 复制配置信息:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```

### 5. 创建环境变量文件

在项目根目录创建 `.env.local` 文件:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=你的API密钥
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=你的项目.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=你的项目ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=你的项目.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=你的发送者ID
NEXT_PUBLIC_FIREBASE_APP_ID=你的应用ID
```

### 6. 启用身份验证(必须)

**重要**: 本应用使用 Firebase Authentication,必须正确配置才能使用!

1. 在 Firebase Console 中,点击 "Authentication"
2. 点击 "开始"
3. 在 "Sign-in method" 标签页中:
   - **启用 "电子邮件/密码"** (必须!)
   - 点击"电子邮件/密码"
   - 切换开关为"已启用"
   - 点击"保存"

### 7. 配置 Firestore 安全规则(必须)

访问: https://console.firebase.google.com/project/yang-87727/firestore/rules

复制并粘贴以下规则:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /votes/{voteId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null 
        && request.auth.uid == resource.data.creatorId;
    }
    
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create, update: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

点击"发布"保存。

### 8. 测试应用

完成以上配置后:

1. 刷新浏览器页面
2. 注册新账户(用户名至少3字符,密码至少6字符)
3. 登录账户
4. 创建投票

### 7. 创建 Firestore 索引(可选但推荐)

为了提高查询性能,建议创建以下索引:

**方式一:自动创建(推荐)**

应用首次运行时,如果查询需要索引但尚未创建,Firebase 会自动提供创建链接。你只需要:

1. 打开浏览器开发者工具(F12)
2. 查看控制台中的错误消息
3. 点击错误消息中提供的链接(如:`https://console.firebase.google.com/v1/r/project/...`)
4. 在 Firebase Console 中点击"创建索引"
5. 等待索引构建完成(通常需要几分钟)

**方式二:手动配置**

如果你使用 Firebase CLI,可以部署 `firestore.indexes.json` 文件:

```bash
firebase deploy --only firestore:indexes
```

索引配置文件内容:

```json
{
  "indexes": [
    {
      "collectionGroup": "votes",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "creatorId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "createdAt",
          "order": "DESCENDING"
        }
      ]
    }
  ]
}
```

**注意:** 如果索引未创建,应用仍可正常运行,但会使用备用查询方案(在客户端排序),性能可能略有下降。

## 安装和运行

```bash
# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

访问 http://localhost:3000

## 使用说明

### 创建投票

1. 注册并登录账户
2. 点击"创建投票"
3. 填写投票标题、描述
4. 选择投票类型(单选/多选)
5. 设置投票选项
6. 选择可见性(公开/私密)
7. 提交创建

### 分享投票

1. 创建成功后,点击分享按钮
2. 扫描二维码或复制链接
3. 发送给其他人

### 参与投票

- 打开投票链接即可参与投票
- 无需登录
- 每人只能投一次票

### 查看结果

- 公开投票:投过票的用户可以查看
- 私密投票:只有创建者可以查看

## 技术栈

- **前端**: Next.js 14, React 19, TypeScript
- **UI**: Tailwind CSS
- **图表**: Recharts
- **二维码**: qrcode.react
- **数据库**: Firebase Firestore
- **认证**: Firebase Auth

## 目录结构

```
voting-app/
├── app/               # Next.js App Router 页面
├── components/        # React 组件
├── lib/               # 工具函数和配置
│   ├── firebase.ts   # Firebase 配置
│   ├── storage.ts    # 数据操作
│   ├── types.ts      # TypeScript 类型
│   └── auth.ts       # 认证逻辑
│   └── utils.ts      # 工具函数
├── contexts/         # React Context
└── public/           # 静态资源
```

## 许可证

MIT