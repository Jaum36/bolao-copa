import { CircleCheckBig } from "lucide-react";
import { ToastContentProps } from "react-toastify";
import ToastLayout from "./ToastLayout";

type Props = Partial<ToastContentProps> & {
  title?: string;
  description?: string;
};

function SuccessToast({ title, description }: Props) {
  return (
    <ToastLayout className="bg-green-50 border-green-200 dark:bg-green-900/40 dark:border-green-800/50">
      <div className="text-green-800 dark:text-green-300 flex items-start sm:items-center">
        <CircleCheckBig className="mr-3 min-w-fit mt-0.5 sm:mt-0" size={22} />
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

export default SuccessToast;
