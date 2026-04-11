'use client';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { CircleCheckBig, Clock, Package, CheckCircle2 } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { formatPrice } from '@market/shared-utils';
import { orderService } from '@/entities/order';
import { cn } from '@/shared/lib/cn';
import { settingsApi } from '@/shared/api/queries';
import { Logo } from '@/shared/ui/Logo';

const STATUS_MAP: Record<string, { label: string; icon: typeof Clock }> = {
  NEW: { label: 'Принят', icon: Clock },
  PROCESSING: { label: 'В обработке', icon: Package },
  COMPLETED: { label: 'Выполнен', icon: CheckCircle2 },
  CANCELLED: { label: 'Отменён', icon: Clock },
};

const STEPS = ['NEW', 'PROCESSING', 'COMPLETED'];

export default function OrderSuccessView() {
  const params = useSearchParams();
  const orderNumber = params.get('orderNumber') || '';
  const total = Number(params.get('total')) || 0;
  const phone = params.get('phone') || '';
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });

  const { data: statusData } = useQuery({
    queryKey: ['order-status', orderNumber],
    queryFn: () => orderService.checkStatus(orderNumber, phone),
    enabled: !!orderNumber && !!phone,
    refetchInterval: 30000,
  });

  const currentStatus = statusData?.status || 'NEW';
  const currentStepIndex = STEPS.indexOf(currentStatus);
  const isCancelled = currentStatus === 'CANCELLED';

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center px-4">
      <div className="mb-10">
        <Logo logoUrl={settings?.logoUrl} storeName={settings?.storeName} />
      </div>

      <div className="max-w-md w-full text-center bg-surface rounded-2xl p-8 shadow-sm border border-[#E5E5E5]">
        <div className="flex justify-center mb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
            <CircleCheckBig className="h-10 w-10 text-[#22C55E]" strokeWidth={1.5} />
          </div>
        </div>

        <h1 className="text-xl font-bold mb-1">Заказ оформлен!</h1>
        <p className="text-[#666] text-sm mb-6">
          #{orderNumber}{total > 0 && <> &middot; {formatPrice(total)}</>}
        </p>

        {!isCancelled && (
          <div className="flex items-center justify-center mb-8">
            {STEPS.map((step, i) => {
              const done = i <= currentStepIndex;
              const info = STATUS_MAP[step];
              const Icon = info.icon;
              return (
                <div key={step} className="flex items-center">
                  {i > 0 && <div className={cn('w-12 h-0.5 mx-1', done ? 'bg-green-400' : 'bg-gray-200')} />}
                  <div className="flex flex-col items-center gap-1">
                    <div className={cn('flex h-8 w-8 items-center justify-center rounded-full', done ? 'bg-green-50 text-green-500' : 'bg-gray-100 text-gray-400')}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className={cn('text-[11px]', done ? 'text-green-600 font-medium' : 'text-gray-400')}>{info.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isCancelled && (
          <div className="rounded-lg bg-red-50 text-red-600 text-sm p-3 mb-6">Заказ отменён</div>
        )}

        <p className="text-[#666] text-sm mb-8">Мы свяжемся с вами для подтверждения</p>

        <Link href="/">
          <Button className="px-8">На главную</Button>
        </Link>
      </div>

      <p className="text-xs text-[#999] mt-6">Сохраните ссылку для отслеживания заказа</p>
    </div>
  );
}
