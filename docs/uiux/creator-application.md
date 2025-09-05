# 创作者入驻申请页面 - 移动端

## 页面布局

```
[< 返回]    创作者申请    [进度 1/4]

📱 创作者入驻申请
⭐ 开启你的创作变现之路

第一步：基本信息
┌─────────────────────┐
│ 真实姓名 *           │
│ [输入框]             │
└─────────────────────┘

┌─────────────────────┐
│ 手机号码 *           │
│ [输入框] [验证码]     │
└─────────────────────┘

[下一步]
```

## 交互逻辑

```javascript
const applicationState = {
  currentStep: 1,
  formData: {
    basicInfo: { name: '', phone: '' },
    portfolio: [],
    agreements: false,
  },
};

function nextStep() {
  if (validateCurrentStep()) {
    setCurrentStep(currentStep + 1);
  }
}
```
