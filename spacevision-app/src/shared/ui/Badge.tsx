import { Badge as ShadcnBadge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const GRADE_STYLES: Record<string, string> = {
  A: 'bg-green-100 text-green-800 border-green-200',
  B: 'bg-blue-100 text-blue-800 border-blue-200',
  C: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  D: 'bg-orange-100 text-orange-800 border-orange-200',
  F: 'bg-red-100 text-red-800 border-red-200',
};

interface BadgeProps {
  grade: string;
}

export default function Badge({ grade }: BadgeProps) {
  return (
    <ShadcnBadge
      variant="outline"
      className={cn('font-bold', GRADE_STYLES[grade])}
    >
      {grade}
    </ShadcnBadge>
  );
}
