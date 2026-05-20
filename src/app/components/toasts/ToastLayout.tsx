import type { ReactNode } from "react";

type IToastLayoutProps = {
  children: ReactNode;
  className?: string;
};

function ToastLayout({ children, className }: IToastLayoutProps) {
  return (
    <div
      className={`w-full text-sm p-4 rounded-lg shadow-md border ${className}`}
    >
      {children}
    </div>
  );
}

export default ToastLayout;
