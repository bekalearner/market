import { config } from 'dotenv';
import { resolve } from 'path';
// In dev: loads from monorepo root .env; in Docker: env vars come from env_file
config({ path: resolve(__dirname, '../../../.env') });
config({ path: resolve(process.cwd(), '.env') });

import { Bot, InlineKeyboard, Context, session, SessionFlavor } from 'grammy';
import axios from 'axios';

const token = process.env.TELEGRAM_BOT_TOKEN || '';
const apiUrl = process.env.API_URL || 'http://localhost:4000';
const apiKey = process.env.API_INTERNAL_KEY || 'internal-secret-key';
const adminUrl = process.env.ADMIN_URL || 'http://localhost:3001';

interface SessionData {
  awaitingLogin?: boolean;
  awaitingPassword?: boolean;
  username?: string;
}

type BotContext = Context & SessionFlavor<SessionData>;

const bot = new Bot<BotContext>(token);

bot.use(session({ initial: (): SessionData => ({}) }));

const api = axios.create({
  baseURL: `${apiUrl}/api/internal/bot`,
  headers: { 'X-Internal-Key': apiKey },
});

function esc(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// --- Auth middleware: check if this chat is activated ---

async function getActiveChatId(): Promise<string | null> {
  try {
    const { data } = await api.get('/chat-id');
    return (data.data?.chatId ?? data.chatId) || null;
  } catch {
    return null;
  }
}

// --- Commands ---

bot.command('start', async (ctx) => {
  const activeChatId = await getActiveChatId();
  const isActivated = activeChatId && String(ctx.chat?.id) === activeChatId;

  if (isActivated) {
    await ctx.reply(
      '🏠 <b>Market Bot</b> ✅\n\n' +
      'Бот активирован. Доступные команды:\n\n' +
      '/new — Новые заказы\n' +
      '/counts — Сводка по статусам\n' +
      '/logout — Отключить уведомления',
      { parse_mode: 'HTML' },
    );
  } else {
    await ctx.reply(
      '🏠 <b>Market Bot</b>\n\n' +
      'Для активации бота авторизуйтесь как администратор.\n\n' +
      '/login — Войти в систему',
      { parse_mode: 'HTML' },
    );
  }
});

bot.command('login', async (ctx) => {
  const activeChatId = await getActiveChatId();
  if (activeChatId && String(ctx.chat?.id) === activeChatId) {
    await ctx.reply('✅ Бот уже активирован для этого чата.');
    return;
  }

  ctx.session.awaitingLogin = true;
  ctx.session.awaitingPassword = false;
  ctx.session.username = undefined;
  await ctx.reply('👤 Введите логин администратора:');
});

bot.command('logout', async (ctx) => {
  const activeChatId = await getActiveChatId();
  if (!activeChatId || String(ctx.chat?.id) !== activeChatId) {
    await ctx.reply('❌ Бот не активирован для этого чата.');
    return;
  }

  try {
    await api.post('/deactivate');
    await ctx.reply('🔓 Бот деактивирован. Уведомления о заказах отключены.\n\n/login — чтобы активировать снова.');
  } catch {
    await ctx.reply('❌ Ошибка при деактивации');
  }
});

bot.command('counts', async (ctx) => {
  const activeChatId = await getActiveChatId();
  if (!activeChatId || String(ctx.chat?.id) !== activeChatId) {
    await ctx.reply('🔒 Бот не активирован. Используйте /login');
    return;
  }

  try {
    const { data } = await api.get('/orders/counts');
    const counts = data.data || data;
    let text = '📊 <b>Заказы по статусам</b>\n\n';
    text += `🆕 Новые: <b>${counts.NEW || 0}</b>\n`;
    text += `⏳ В обработке: <b>${counts.PROCESSING || 0}</b>\n`;
    text += `✅ Завершённые: <b>${counts.COMPLETED || 0}</b>\n`;
    text += `❌ Отменённые: <b>${counts.CANCELLED || 0}</b>\n`;
    text += `\n📦 Всего: <b>${counts.total || 0}</b>`;

    await ctx.reply(text, {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().url('📋 Открыть в админке', `${adminUrl}/orders`),
    });
  } catch (e: unknown) {
    const err = e as { response?: { data?: unknown }; message?: string };
    console.error('Bot /counts error:', err?.response?.data || err.message);
    await ctx.reply('❌ Ошибка получения данных');
  }
});

bot.command('new', async (ctx) => {
  const activeChatId = await getActiveChatId();
  if (!activeChatId || String(ctx.chat?.id) !== activeChatId) {
    await ctx.reply('🔒 Бот не активирован. Используйте /login');
    return;
  }

  try {
    const { data } = await api.get('/orders', { params: { status: 'NEW', limit: 10 } });
    const orders = data.data || [];

    if (!orders.length) {
      await ctx.reply('🆕 Новые заказы\n\nЗаказов нет');
      return;
    }

    let text = `🆕 <b>Новые заказы</b> (${orders.length})\n\n`;
    orders.slice(0, 10).forEach((o: { orderNumber: string; firstName: string; lastName: string; phone: string; total?: number }, i: number) => {
      text += `${i + 1}. <b>#${esc(o.orderNumber)}</b>\n`;
      text += `   👤 ${esc(o.firstName)} ${esc(o.lastName)} · 📱 ${esc(o.phone)}\n`;
      text += `   💰 ${o.total?.toLocaleString('ru-RU')} сом\n\n`;
    });

    await ctx.reply(text, {
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      reply_markup: new InlineKeyboard().url('📋 Открыть в админке', `${adminUrl}/orders`),
    });
  } catch (e: unknown) {
    const err = e as { response?: { data?: unknown }; message?: string };
    console.error('Bot /new error:', err?.response?.data || err.message);
    await ctx.reply('❌ Ошибка получения заказов');
  }
});

// --- Text handler for login flow ---

bot.on('message:text', async (ctx) => {
  const s = ctx.session;

  // Step 1: waiting for username
  if (s.awaitingLogin) {
    s.username = ctx.message.text.trim();
    s.awaitingLogin = false;
    s.awaitingPassword = true;
    await ctx.reply('🔑 Введите пароль:');
    return;
  }

  // Step 2: waiting for password
  if (s.awaitingPassword && s.username) {
    const password = ctx.message.text.trim();
    const username = s.username;
    const chatId = String(ctx.chat.id);

    // Reset session
    s.awaitingPassword = false;
    s.username = undefined;

    // Try to delete the password message for security
    try {
      await ctx.api.deleteMessage(ctx.chat.id, ctx.message.message_id);
    } catch {
      // may fail if bot lacks delete permission
    }

    try {
      const { data } = await api.post('/auth', { username, password, chatId });
      const result = data.data || data;
      await ctx.reply(
        `✅ Бот активирован!\n\n` +
        `Добро пожаловать, <b>${esc(result.displayName || username)}</b>.\n` +
        `Уведомления о новых заказах будут приходить в этот чат.\n\n` +
        '/start — список команд',
        { parse_mode: 'HTML' },
      );
    } catch (e: unknown) {
      const err = e as { response?: { status?: number; data?: { message?: string } } };
      const msg = err.response?.data?.message || 'Неверные учётные данные';
      await ctx.reply(`❌ ${msg}\n\n/login — попробовать снова`);
    }
    return;
  }
});

bot.start();
console.log('Market Telegram bot started');
