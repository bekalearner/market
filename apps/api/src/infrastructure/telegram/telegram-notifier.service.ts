import { Injectable, Inject, Logger } from '@nestjs/common';
import { STORE_SETTINGS_REPOSITORY } from '../../domain/content/repositories/store-settings.repository';
import type { IStoreSettingsRepository } from '../../domain/content/repositories/store-settings.repository';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function money(n: number): string {
  return n.toLocaleString('ru-RU');
}

@Injectable()
export class TelegramNotifierService {
  private readonly logger = new Logger(TelegramNotifierService.name);
  private readonly botToken: string;

  constructor(
    @Inject(STORE_SETTINGS_REPOSITORY) private readonly settingsRepo: IStoreSettingsRepository,
  ) {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN || '';
  }

  private async getChatId(): Promise<string | null> {
    try {
      const settings = await this.settingsRepo.get();
      return settings.telegramChatId;
    } catch {
      this.logger.error('Failed to get telegramChatId from settings');
      return null;
    }
  }

  async sendOrderNotification(order: {
    id: string;
    orderNumber: string;
    firstName: string;
    lastName?: string | null;
    phone: string;
    email?: string | null;
    items: { name: string; quantity: number; total: number }[];
    deliveryMethodName?: string | null;
    deliveryCost: number;
    paymentMethodName?: string | null;
    promoCode?: string | null;
    discount: number;
    subtotal: number;
    total: number;
    comment?: string | null;
  }): Promise<void> {
    if (!this.botToken) {
      this.logger.warn('TELEGRAM_BOT_TOKEN not configured, skipping notification');
      return;
    }

    const chatId = await this.getChatId();
    if (!chatId) {
      this.logger.warn('Telegram bot not activated (no chatId), skipping notification');
      return;
    }

    const lines: string[] = [];

    lines.push(`🛒 <b>Новый заказ #${esc(order.orderNumber)}</b>`);
    lines.push('');
    lines.push(`👤 ${esc(order.firstName)}${order.lastName ? ' ' + esc(order.lastName) : ''}`);
    lines.push(`📱 ${esc(order.phone)}`);

    lines.push('');
    lines.push('📦 Товары:');
    order.items.forEach((item) => {
      lines.push(`  • ${esc(item.name)} × ${item.quantity} — ${money(item.total)} сом`);
    });

    lines.push('');
    lines.push(`Подитог: ${money(order.subtotal)} сом`);

    if (order.promoCode && order.discount > 0) {
      lines.push(`🏷 Промокод: <b>${esc(order.promoCode)}</b> −${money(order.discount)} сом`);
    }

    if (order.deliveryMethodName) {
      lines.push(`🚚 ${esc(order.deliveryMethodName)}: ${order.deliveryCost > 0 ? money(order.deliveryCost) + ' сом' : 'бесплатно'}`);
    }

    if (order.paymentMethodName) {
      lines.push(`💳 ${esc(order.paymentMethodName)}`);
    }

    lines.push('');
    lines.push(`<b>💰 Итого: ${money(order.total)} сом</b>`);

    if (order.comment) {
      lines.push(`💬 ${esc(order.comment)}`);
    }

    const adminUrl = process.env.ADMIN_URL || 'http://localhost:3001';
    const text = lines.join('\n');

    try {
      const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          link_preview_options: { is_disabled: true },
          reply_markup: {
            inline_keyboard: [[{ text: '📋 Открыть в админке', url: `${adminUrl}/orders/${order.id}` }]],
          },
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        this.logger.error(`Telegram API error: ${res.status} ${body}`);
      }
    } catch (error) {
      this.logger.error('Failed to send Telegram notification', error);
    }
  }
}
