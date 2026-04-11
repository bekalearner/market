'use client';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { deliveryApi, paymentApi, faqApi } from '@/shared/api/queries';
import type { DeliveryMethod } from '@/entities/delivery';
import type { PaymentMethod } from '@/entities/payment';
import type { Faq } from '@market/shared-types';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs';
import { Truck, MapPin, Globe, Banknote, Smartphone, ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export default function DeliveryView() {
  const { data: deliveryMethods } = useQuery({ queryKey: ['delivery'], queryFn: deliveryApi.getList });
  const { data: paymentMethods } = useQuery({ queryKey: ['payment'], queryFn: paymentApi.getList });
  const { data: faqs = [] } = useQuery({ queryKey: ['faq'], queryFn: faqApi.getList });
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const icons = [Truck, MapPin, Globe];

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Доставка и оплата' }]} />
      <h1 className="text-2xl font-bold mb-6">Доставка и оплата</h1>

      <h2 className="text-lg font-bold mb-4">Способы доставки</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {(deliveryMethods || []).map((m: DeliveryMethod, i: number) => {
          const Icon = icons[i] || Truck;
          return (
            <div key={m.id} className="rounded-xl border border-border bg-surface p-5">
              <Icon className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-bold">{m.name}</h3>
              <p className="text-sm text-secondary mt-1">{m.price > 0 ? `${m.price} сом` : 'Бесплатно'}{m.freeFrom ? `, бесплатно от ${m.freeFrom} сом` : ''}</p>
              {m.description && <p className="text-sm text-secondary">{m.description}</p>}
            </div>
          );
        })}
      </div>

      <h2 className="text-lg font-bold mb-4">Способы оплаты</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {(paymentMethods || []).map((m: PaymentMethod, i: number) => (
          <div key={m.id} className="rounded-xl border border-border bg-surface p-5">
            {i === 0 ? <Banknote className="h-8 w-8 text-primary mb-3" /> : <Smartphone className="h-8 w-8 text-primary mb-3" />}
            <h3 className="font-bold">{m.name}</h3>
            {m.description && <p className="text-sm text-secondary mt-1">{m.description}</p>}
          </div>
        ))}
      </div>

      <h2 className="text-lg font-bold mb-4">Часто задаваемые вопросы</h2>
      <div className="space-y-2">
        {faqs.map((faq: Faq, i: number) => (
          <div key={faq.id || i} className="border border-border rounded-lg bg-surface overflow-hidden">
            <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-4 text-left">
              <span className="font-medium text-sm">{faq.question}</span>
              <ChevronDown className={cn('h-4 w-4 text-secondary transition-transform', openFaq === i && 'rotate-180')} />
            </button>
            {openFaq === i && <div className="px-4 pb-4 text-sm text-secondary">{faq.answer}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
