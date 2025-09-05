# 创作者管理仪表板 - 移动端

## 页面布局

```
👤 Hi, 张小创  🔔 [3]
📊 创作者工作台

┌─────────────────────┐
│ 📈 本月数据概览      │
│ 💰 总收入: ¥2,847   │
│ 📊 项目数: 3        │
│ 👥 新增粉丝: +127   │
└─────────────────────┘

⚡ 快速操作
┌────┬────┬────┬────┐
│🛍️  │🎪  │📊  │💰 │
│新商品│活动│数据│收益│
└────┴────┴────┴────┘

📋 我的项目
┌─────────────────────┐
│ 🛍️ 星空猫咪卫衣预售  │
│ ████████░░ 78%      │
│ [查看详情] [推广]     │
└─────────────────────┘
```

## 交互逻辑

```javascript
const dashboardState = {
  overview: { revenue: 0, projects: 0 },
  projects: [],
  notifications: [],
};

function quickAction(type) {
  switch (type) {
    case 'new_product':
      navigate('/creator/products/new');
      break;
    case 'analytics':
      navigate('/creator/analytics');
      break;
  }
}
```
