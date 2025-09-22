import { notFound } from 'next/navigation';

import UiGalleryContent from './UiGalleryContent';

const isGalleryEnabled =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_ENABLE_UI_GALLERY === 'true';

export const metadata = {
  title: 'UI 组件展示',
  description: '移动端优先基础组件演示与检视页面',
};

export default function UiGalleryPage() {
  if (!isGalleryEnabled) {
    notFound();
  }

  return <UiGalleryContent />;
}
