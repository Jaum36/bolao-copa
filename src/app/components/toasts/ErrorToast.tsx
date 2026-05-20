import { CircleX } from "lucide-react";
import { ToastContentProps } from "react-toastify";
import ToastLayout from "./ToastLayout";

type Props = Partial<ToastContentProps> & {
  title?: string;
  description?: string | React.ReactNode;
};

function ErrorToast({ title, description }: Props) {
  return (
    <ToastLayout className="bg-red-50 border-red-200 dark:bg-red-900/40 dark:border-red-800/50">
      <div className="text-red-800 dark:text-red-300 flex items-start sm:items-center">
        <CircleX className="mr-3 min-w-fit mt-0.5 sm:mt-0" size={22} />
        <div>
          {title && <h2 className="font-semibold text-base">{title}</h2>}
          {description && (
            <p className="mt-1 text-sm opacity-90">{description}</p>
          )}
        </div>
      </div>
    </ToastLayout>
  );
}

export default ErrorToast;
