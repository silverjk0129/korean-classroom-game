import { lazy, Suspense } from 'react';
import App from './App.tsx';

// 교사용 화면(/teacher)은 필요할 때만 불러옴. 학생용 게임은 그대로 시작.
const TeacherScreen = lazy(() => import('./teacher/TeacherScreen.tsx'));
const isTeacherPage = /^\/teacher(\/|$)/.test(window.location.pathname);

export default function Root() {
  if (!isTeacherPage) return <App />;
  return (
    <Suspense fallback={null}>
      <TeacherScreen />
    </Suspense>
  );
}
