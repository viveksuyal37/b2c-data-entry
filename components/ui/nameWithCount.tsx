import { Div } from '@/components/ui/div';

interface Props {
  data?: Record<string, any>[] | string[];
  sliceCount?: number;
  keyName?: string;
}

export const FirstNamesWithChip = ({
  data,
  sliceCount = 2,
  keyName,
}: Props) => {
  if (!data || data.length === 0) return <span className="cursor-text">-</span>;

  const names = data
    .slice(0, sliceCount)
    .map(item => {
      if (typeof item === 'string') return item;
      if (keyName && item[keyName]) return item[keyName];
      return '';
    })
    .filter(Boolean);

  const remainingCount = data.length - sliceCount;

  return (
    <Div className="font flex items-center gap-1">
      <span>{names.join(', ')}</span>
      {remainingCount > 0 && (
        <span className="rounded-full bg-gray-200 px-2 py-0.5 text-sm text-gray-800">
          +{remainingCount}
        </span>
      )}
    </Div>
  );
};
