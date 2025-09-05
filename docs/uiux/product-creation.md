# 商品预售创建页面 - 移动端

## 页面布局

```
[< 返回]    创建商品预售    [草稿]

🛍️ 选择商品类型
┌────┬────┬────┐
│👕  │👕  │🧥 │
│T恤 │卫衣 │外套│
│¥35起│¥68起│¥128起│
└────┴────┴────┘

🎨 上传你的设计
┌─────────────────┐
│       📷        │
│   点击上传设计图  │
│ JPG、PNG、AI、PSD│
└─────────────────┘

💰 定价设置
生产成本: ¥45/件
建议售价: ¥89-¥129

┌─────────────────┐
│ 预售价格: ¥___  │
└─────────────────┘

📊 预售目标
┌─────────────────┐
│ 最低数量: ___件  │
└─────────────────┘

[预览项目] [发布预售]
```

## 交互逻辑

```javascript
const productState = {
  selectedType: null,
  design: null,
  price: 0,
  target: 0,
};

function selectProduct(type) {
  productState.selectedType = type;
  updatePricing(type.baseCost);
}

function uploadDesign(file) {
  uploadFile(file).then((url) => {
    productState.design = url;
    generatePreview();
  });
}
```
