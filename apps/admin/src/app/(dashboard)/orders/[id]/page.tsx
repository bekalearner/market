'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useRole } from '@/shared/lib/use-role'
import { useOrderGetOneQuery, useOrderUpdateItems, orderKeys } from '@/entities/order'
import OrderStatusChange from '@/features/order-status-change'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/shadcn/table'
import { Badge } from '@/shared/ui/shadcn/badge'
import { Button } from '@/shared/ui/shadcn/button'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/shared/ui/shadcn/alert-dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/shadcn/tooltip'

import { statusLabels } from '@/entities/order/columns'

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: order, isLoading } = useOrderGetOneQuery(id)
  const updateItems = useOrderUpdateItems()
  const { isEditor } = useRole()

  if (isLoading) return <Skeleton className="h-64 w-full" />
  if (!order) return <div className="text-muted-foreground p-6">Заказ не найден</div>

  const canEdit = isEditor && (order.status === 'NEW' || order.status === 'PROCESSING')
  const ss = statusLabels[order.status] ?? { label: order.status, className: 'bg-gray-500 text-white border-0' }

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: orderKeys.getOne(id) })
    queryClient.invalidateQueries({ queryKey: orderKeys.key() })
    queryClient.invalidateQueries({ queryKey: ['order-counts'] })
  }

  const handleQuantity = (orderItemId: string, quantity: number) => {
    if (quantity < 1) return
    updateItems.mutate(
      { id, items: [{ orderItemId, quantity }] },
      { onSuccess: () => { handleRefresh(); toast.success('Количество обновлено') } },
    )
  }

  const handleRemoveItem = (orderItemId: string) => {
    updateItems.mutate(
      { id, items: [{ orderItemId, remove: true }] },
      { onSuccess: () => { handleRefresh(); toast.success('Позиция удалена') } },
    )
  }

  return (
    <div>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={() => router.push('/orders')}>Назад</Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm font-medium truncate">{order.orderNumber}</span>
            <Badge className={`${ss.className} border-0 text-[10px] sm:text-xs font-medium px-2 py-0.5 shrink-0`}>{ss.label}</Badge>
          </div>
          <div className="shrink-0">
            {canEdit && <OrderStatusChange order={order} onSuccess={handleRefresh} />}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Client */}
          <Card>
            <CardHeader><CardTitle>Клиент</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">Имя:</span> {order.firstName}</div>
                <div><span className="text-muted-foreground">Телефон:</span> {order.phone}</div>
                <div><span className="text-muted-foreground">Дата:</span> {new Date(order.createdAt).toLocaleString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Позиции</CardTitle>
              {!canEdit && <span className="text-xs text-muted-foreground">Только просмотр</span>}
            </CardHeader>
            {/* Mobile: cards */}
            <div className="md:hidden p-3 space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.name}</p>
                      {item.variantName && <p className="text-xs text-muted-foreground">{item.variantName}</p>}
                    </div>
                    {canEdit && order.items.length > 1 && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>Удалить &laquo;{item.name}&raquo;?</AlertDialogTitle><AlertDialogDescription>Позиция будет удалена из заказа.</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter><AlertDialogCancel>Отмена</AlertDialogCancel><AlertDialogAction onClick={() => handleRemoveItem(item.id)}>Удалить</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{item.price.toLocaleString('ru-RU')} сом × </span>
                    {canEdit ? (
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7" disabled={item.quantity <= 1 || updateItems.isPending} onClick={() => handleQuantity(item.id, item.quantity - 1)}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-7 w-7" disabled={updateItems.isPending} onClick={() => handleQuantity(item.id, item.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                    ) : (
                      <span className="text-sm">{item.quantity} шт.</span>
                    )}
                    <span className="text-sm font-semibold">{item.total.toLocaleString('ru-RU')} сом</span>
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop: table */}
            <Table className="hidden md:table">
              <TableHeader>
                <TableRow>
                  <TableHead>Товар</TableHead>
                  <TableHead>Цена</TableHead>
                  <TableHead>Кол-во</TableHead>
                  <TableHead>Сумма</TableHead>
                  {canEdit && <TableHead className="w-10" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.name}</div>
                      {item.variantName && <div className="text-xs text-muted-foreground">{item.variantName}</div>}
                    </TableCell>
                    <TableCell className="text-sm">{item.price.toLocaleString('ru-RU')} сом</TableCell>
                    <TableCell>
                      {canEdit ? (
                        <div className="flex items-center gap-1">
                          <Button variant="outline" size="icon" className="h-7 w-7" disabled={item.quantity <= 1 || updateItems.isPending} onClick={() => handleQuantity(item.id, item.quantity - 1)}><Minus className="h-3 w-3" /></Button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <Button variant="outline" size="icon" className="h-7 w-7" disabled={updateItems.isPending} onClick={() => handleQuantity(item.id, item.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                        </div>
                      ) : (
                        <span className="text-sm">{item.quantity}</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium text-sm">{item.total.toLocaleString('ru-RU')} сом</TableCell>
                    {canEdit && (
                      <TableCell>
                        <AlertDialog>
                          <Tooltip>
                            <AlertDialogTrigger asChild><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" disabled={order.items.length <= 1}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button></TooltipTrigger></AlertDialogTrigger>
                            <TooltipContent>{order.items.length <= 1 ? 'Нельзя удалить последний товар' : 'Удалить'}</TooltipContent>
                          </Tooltip>
                          <AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Удалить &laquo;{item.name}&raquo;?</AlertDialogTitle><AlertDialogDescription>Позиция будет удалена из заказа.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Отмена</AlertDialogCancel><AlertDialogAction onClick={() => handleRemoveItem(item.id)}>Удалить</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Totals */}
          <Card>
            <CardHeader><CardTitle>Итого</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Подитог</span><span>{order.subtotal.toLocaleString('ru-RU')} сом</span></div>
              {order.discount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Скидка</span><span className="text-emerald-600">-{order.discount.toLocaleString('ru-RU')} сом</span></div>}
              {order.promoCode && <div className="flex justify-between"><span className="text-muted-foreground">Промокод</span><span className="font-mono text-xs">{order.promoCode}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Доставка</span><span>{order.deliveryCost > 0 ? `${order.deliveryCost.toLocaleString('ru-RU')} сом` : 'Бесплатно'}</span></div>
              <div className="flex justify-between border-t pt-2 font-semibold text-base"><span>Итого</span><span>{order.total.toLocaleString('ru-RU')} сом</span></div>
            </CardContent>
          </Card>

          {/* Delivery/Payment */}
          <Card>
            <CardHeader><CardTitle>Доставка и оплата</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-2">
              {order.deliveryMethodName && <div><span className="text-muted-foreground">Доставка:</span> {order.deliveryMethodName}</div>}
              {order.deliveryAddress && <div><span className="text-muted-foreground">Адрес:</span> {order.deliveryAddress}</div>}
              {order.paymentMethodName && <div><span className="text-muted-foreground">Оплата:</span> {order.paymentMethodName}</div>}
              {order.comment && <div><span className="text-muted-foreground">Комментарий:</span> {order.comment}</div>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
