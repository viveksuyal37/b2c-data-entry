import homeLeadLoading from '@/assets/logo.png';
import Image from 'next/image';
import { Div } from './div';

const Loader2 = ({ className }: { className?: string }) => {
  return (
    <Div
      className={`flex h-full w-full items-center justify-center ${className}`}
    >
      {/* <Div className="size-10 animate-spin rounded-full border-4 border-white border-t-green-100" /> */}
      <Image src={homeLeadLoading} alt="loading" />
    </Div>
  );
};

export default Loader2;
