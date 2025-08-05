'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreatorApplicationForm } from "@fan-creator/ui";

export default function CreatorApplyPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      console.log('Creator application submitted:', data);
      // TODO: Implement API call to submit application
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Redirect to success page or show success message
      alert('申请已提交！我们将在3-5个工作日内审核您的申请。');
      router.push('/');
    } catch (error) {
      console.error('Failed to submit application:', error);
      alert('提交失败，请重试。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">申请成为创作者</h1>
        <p className="text-muted-foreground">
          填写以下信息申请成为平台创作者，我们将在3-5个工作日内审核您的申请。
        </p>
      </div>

      <CreatorApplicationForm 
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={isLoading}
        initialData={{}}
        className=""
      />
    </div>
  );
}