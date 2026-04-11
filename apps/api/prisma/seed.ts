import 'dotenv/config';
import { PrismaClient, BannerType, OrderStatus, DiscountType, ProductLabel } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function slugify(str: string): string {
  const map: Record<string, string> = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'j',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' };
  return str.toLowerCase().split('').map(c => map[c] || c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// ── Logging helpers ──────────────────────────────────────────────
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  magenta: '\x1b[35m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
  white: '\x1b[97m',
  bgGreen: '\x1b[42m',
  bgCyan: '\x1b[46m',
};

function header(text: string) {
  console.log();
  console.log(`${c.cyan}${c.bold}  ${'─'.repeat(50)}${c.reset}`);
  console.log(`${c.cyan}${c.bold}  ${text}${c.reset}`);
  console.log(`${c.cyan}${c.bold}  ${'─'.repeat(50)}${c.reset}`);
}

function step(icon: string, label: string, detail?: string) {
  const d = detail ? `${c.dim} ${detail}${c.reset}` : '';
  console.log(`${c.green}  ${icon} ${c.white}${label}${c.reset}${d}`);
}

function done(label: string, count: number) {
  console.log(`${c.green}  ✓ ${c.white}${label} ${c.dim}(${count})${c.reset}`);
}

// ── Main ─────────────────────────────────────────────────────────
async function main() {
  const t0 = Date.now();

  header('HomeMart Database Seed');
  step('▸', 'Starting seed...');

  // ── Clean ────────────────────────────────────────────────────
  step('▸', 'Cleaning existing data...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productAttribute.deleteMany();
  await prisma.product.deleteMany();
  await prisma.categoryAttributeGroup.deleteMany();
  await prisma.attributeGroup.deleteMany();
  await prisma.category.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.faq.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.deliveryMethod.deleteMany();
  await prisma.paymentMethod.deleteMany();
  done('Database cleaned', 0);

  // ── 1. Users ─────────────────────────────────────────────────
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {},
    create: { username: adminUsername, passwordHash: await bcrypt.hash(adminPassword, 10), displayName: 'Администратор', role: 'SUPERADMIN', isActive: true, mustChangePass: false },
  });
  await prisma.user.upsert({ where: { username: 'editor' }, update: {}, create: { username: 'editor', passwordHash: await bcrypt.hash('editor123', 10), displayName: 'Редактор Айгуль', role: 'EDITOR', isActive: true, mustChangePass: true } });
  await prisma.user.upsert({ where: { username: 'seller' }, update: {}, create: { username: 'seller', passwordHash: await bcrypt.hash('seller123', 10), displayName: 'Продавец Бакыт', role: 'SELLER', isActive: true, mustChangePass: true } });
  done('Users', 3);

  // ── 2. Store Settings ────────────────────────────────────────
  await prisma.storeSettings.upsert({
    where: { id: 'main' }, update: {},
    create: {
      id: 'main', storeName: 'HomeMart', tagline: 'Всё для уюта вашего дома',
      phone: '+996 555 123 456', whatsapp: '+996 555 123 456', telegram: '@homemart_kg',
      email: 'info@homemart.kg', address: 'г. Бишкек, ул. Токтогула, 42',
      workingHours: 'Пн-Сб: 09:00 - 20:00, Вс: 10:00 - 18:00', instagram: '@homemart.kg',
      mapLat: 42.8746, mapLng: 74.5934, primaryColor: 'orange', faviconUrl: null,
      seoTitle: 'HomeMart — интернет-магазин товаров для дома в Бишкеке',
      seoDescription: 'Косметика, бытовая химия, посуда, техника, текстиль — доставка по Бишкеку и всему Кыргызстану.',
      aboutContent: {
        description: 'HomeMart — крупнейший онлайн-магазин товаров для дома в Кыргызстане.\nМы работаем напрямую с производителями и предлагаем только проверенные бренды по доступным ценам. Наш ассортимент: от косметики и бытовой химии до посуды, текстиля и бытовой техники.',
        features: [
          { icon: 'Shield', title: 'Гарантия качества', text: 'Работаем с официальными дистрибьюторами — все товары сертифицированы' },
          { icon: 'Truck', title: 'Быстрая доставка', text: 'По Бишкеку — за 1 день, по КР — от 2 до 5 дней' },
          { icon: 'RotateCcw', title: 'Лёгкий возврат', text: 'Возврат или обмен в течение 14 дней без лишних вопросов' },
          { icon: 'MessageCircle', title: 'Поддержка 24/7', text: 'Ответим в WhatsApp или Telegram за 5 минут в любое время' },
        ],
        stats: [
          { value: '2500+', label: 'товаров в каталоге' },
          { value: '12 000+', label: 'довольных клиентов' },
          { value: '3 года', label: 'на рынке' },
          { value: '4.9', label: 'средний рейтинг' },
        ],
      },
    },
  });
  done('Store settings', 1);

  // ── 3. Delivery Methods ──────────────────────────────────────
  const dmData = [
    { name: 'Самовывоз', description: 'ул. Токтогула, 42 (пн-сб 09:00-20:00)', price: 0, freeFrom: null, sortOrder: 0 },
    { name: 'Курьер по Бишкеку', description: 'Доставка в течение 1-2 рабочих дней', price: 200, freeFrom: 3000, sortOrder: 1 },
    { name: 'Экспресс по Бишкеку', description: 'Доставка в день заказа до 20:00', price: 350, freeFrom: 5000, sortOrder: 2 },
    { name: 'Доставка по КР', description: 'Ош, Жалал-Абад, Каракол и др. — 3-7 рабочих дней', price: 300, freeFrom: null, sortOrder: 3 },
  ];
  for (const dm of dmData) await prisma.deliveryMethod.create({ data: dm });
  done('Delivery methods', dmData.length);

  // ── 4. Payment Methods ───────────────────────────────────────
  const pmData = [
    { name: 'Наличными при получении', description: 'Оплата курьеру или в пункте самовывоза', sortOrder: 0 },
    { name: 'Mbank', description: 'Перевод на Mbank по номеру телефона', sortOrder: 1 },
    { name: 'О!Деньги', description: 'Моментальная оплата через О!Деньги', sortOrder: 2 },
    { name: 'Элсом', description: 'Оплата через кошелёк Элсом', sortOrder: 3 },
    { name: 'Банковский перевод', description: 'Безналичный расчёт для юридических лиц', sortOrder: 4 },
  ];
  for (const pm of pmData) await prisma.paymentMethod.create({ data: pm });
  done('Payment methods', pmData.length);

  // ── 5. FAQ ───────────────────────────────────────────────────
  const faqData = [
    { question: 'Сколько стоит доставка?', answer: 'Курьером по Бишкеку — 200 сом (бесплатно от 3 000 сом). Экспресс — 350 сом (бесплатно от 5 000 сом). По Кыргызстану — 300 сом.', sortOrder: 0 },
    { question: 'Как отследить заказ?', answer: 'После оформления заказа мы свяжемся с вами по телефону или WhatsApp. Вы получите номер заказа, по которому можете узнать статус у нашего менеджера.', sortOrder: 1 },
    { question: 'Можно ли вернуть товар?', answer: 'Да, вы можете вернуть или обменять товар в течение 14 дней с момента получения. Товар должен быть в оригинальной упаковке и не использован.', sortOrder: 2 },
    { question: 'Доставляете за пределы Бишкека?', answer: 'Да, мы доставляем по всему Кыргызстану: Ош, Жалал-Абад, Каракол, Нарын и другие города. Срок — 3-7 рабочих дней.', sortOrder: 3 },
    { question: 'Как оплатить заказ?', answer: 'Мы принимаем наличные при получении, Mbank, О!Деньги, Элсом и банковский перевод. Выберите удобный способ при оформлении.', sortOrder: 4 },
    { question: 'Есть ли гарантия на технику?', answer: 'Да, на всю бытовую технику распространяется гарантия производителя от 6 до 24 месяцев. Гарантийный талон вложен в упаковку.', sortOrder: 5 },
    { question: 'Можно ли заказать товар, которого нет в наличии?', answer: 'Да, напишите нам в WhatsApp или Telegram — мы уточним сроки поставки и сообщим, когда товар появится.', sortOrder: 6 },
    { question: 'Есть ли скидки при оптовом заказе?', answer: 'Да, для оптовых покупателей и юридических лиц действуют специальные условия. Свяжитесь с нами для расчёта.', sortOrder: 7 },
    { question: 'Как использовать промокод?', answer: 'Введите промокод в специальное поле при оформлении заказа. Скидка применится автоматически, если промокод действителен.', sortOrder: 8 },
    { question: 'Работаете ли вы в выходные?', answer: 'Да, в воскресенье мы работаем с 10:00 до 18:00. Онлайн-заказы принимаются круглосуточно.', sortOrder: 9 },
  ];
  for (const faq of faqData) await prisma.faq.create({ data: faq });
  done('FAQ', faqData.length);

  // ── 6. Categories ────────────────────────────────────────────
  const cats: Record<string, string> = {};

  const rootCats = [
    { name: 'Косметика и уход', slug: 'kosmetika-i-uhod', icon: 'Sparkles', description: 'Средства для красоты и ежедневного ухода', sortOrder: 0 },
    { name: 'Бытовая химия', slug: 'bytovaya-himiya', icon: 'SprayCan', description: 'Чистящие и моющие средства для дома', sortOrder: 1 },
    { name: 'Для кухни', slug: 'dlya-kuhni', icon: 'UtensilsCrossed', description: 'Всё для приготовления и хранения еды', sortOrder: 2 },
    { name: 'Для ванной', slug: 'dlya-vannoj', icon: 'Bath', description: 'Аксессуары и средства для ванной комнаты', sortOrder: 3 },
    { name: 'Для дома', slug: 'dlya-doma', icon: 'Home', description: 'Полезные мелочи и организация пространства', sortOrder: 4 },
    { name: 'Техника', slug: 'bytovaya-tehnika', icon: 'Tv', description: 'Бытовая техника для дома и кухни', sortOrder: 5 },
    { name: 'Текстиль', slug: 'tekstil-i-postelnoe', icon: 'BedDouble', description: 'Постельное бельё, полотенца, пледы', sortOrder: 6 },
    { name: 'Посуда', slug: 'posuda', icon: 'CookingPot', description: 'Столовая и кухонная посуда', sortOrder: 7 },
    { name: 'Ароматы для дома', slug: 'aromaty-i-svechi', icon: 'Flame', description: 'Свечи, диффузоры, ароматизаторы', sortOrder: 8 },
    { name: 'Подарки', slug: 'podarochnye-nabory', icon: 'Gift', description: 'Подарочные наборы на любой повод', sortOrder: 9 },
    { name: 'Детские товары', slug: 'detskie-tovary', icon: 'Baby', description: 'Для малышей и их родителей', sortOrder: 10 },
    { name: 'Хозтовары', slug: 'hoztovary', icon: 'Brush', description: 'Инструменты и принадлежности для уборки', sortOrder: 11 },
  ];
  for (const rc of rootCats) {
    const r = await prisma.category.create({ data: rc });
    cats[rc.slug] = r.id;
  }

  const subCats = [
    { name: 'Уход за лицом', slug: 'uhod-za-litsom', parentId: cats['kosmetika-i-uhod'], icon: 'Heart', sortOrder: 0 },
    { name: 'Уход за телом', slug: 'uhod-za-telom', parentId: cats['kosmetika-i-uhod'], icon: 'Droplets', sortOrder: 1 },
    { name: 'Уход за волосами', slug: 'uhod-za-volosami', parentId: cats['kosmetika-i-uhod'], icon: 'Scissors', sortOrder: 2 },
    { name: 'Декоративная косметика', slug: 'dekorativnaya-kosmetika', parentId: cats['kosmetika-i-uhod'], icon: 'Palette', sortOrder: 3 },
    { name: 'Парфюмерия', slug: 'parfyumeriya', parentId: cats['kosmetika-i-uhod'], icon: 'Wind', sortOrder: 4 },
    { name: 'Стиральные средства', slug: 'stiralnye-sredstva', parentId: cats['bytovaya-himiya'], icon: 'Shirt', sortOrder: 0 },
    { name: 'Средства для уборки', slug: 'sredstva-dlya-uborki', parentId: cats['bytovaya-himiya'], icon: 'Sparkle', sortOrder: 1 },
    { name: 'Для посудомоечной машины', slug: 'dlya-posudomoechnoj', parentId: cats['bytovaya-himiya'], icon: 'GlassWater', sortOrder: 2 },
    { name: 'Кастрюли и сковороды', slug: 'kastryuli-i-skovorody', parentId: cats['dlya-kuhni'], icon: 'CookingPot', sortOrder: 0 },
    { name: 'Ножи и разделочные доски', slug: 'nozhi-i-doski', parentId: cats['dlya-kuhni'], icon: 'Sword', sortOrder: 1 },
    { name: 'Хранение продуктов', slug: 'hranenie-produktov', parentId: cats['dlya-kuhni'], icon: 'Package', sortOrder: 2 },
    { name: 'Чайники и кофеварки', slug: 'chajniki-i-kofevarki', parentId: cats['bytovaya-tehnika'], icon: 'Coffee', sortOrder: 0 },
    { name: 'Пылесосы', slug: 'pylesosy', parentId: cats['bytovaya-tehnika'], icon: 'Wind', sortOrder: 1 },
    { name: 'Мелкая кухонная техника', slug: 'melkaya-kuhonnaya-tehnika', parentId: cats['bytovaya-tehnika'], icon: 'Zap', sortOrder: 2 },
    { name: 'Постельное бельё', slug: 'postelnoe-belyо', parentId: cats['tekstil-i-postelnoe'], icon: 'BedDouble', sortOrder: 0 },
    { name: 'Полотенца', slug: 'polotentsa', parentId: cats['tekstil-i-postelnoe'], icon: 'Layers', sortOrder: 1 },
    { name: 'Пледы и одеяла', slug: 'pledy-i-odeyala', parentId: cats['tekstil-i-postelnoe'], icon: 'CloudSnow', sortOrder: 2 },
  ];
  for (const sc of subCats) {
    const r = await prisma.category.create({ data: sc });
    cats[sc.slug] = r.id;
  }
  done('Categories', rootCats.length + subCats.length);

  // ── 7. Attribute Groups ──────────────────────────────────────
  const attrBrand = await prisma.attributeGroup.create({
    data: { name: 'Бренд', slug: 'brand', type: 'SELECT', filterable: true, values: ["L'Oreal", 'Nivea', 'Bioderma', 'The Ordinary', 'CeraVe', 'Garnier', 'Dove', 'Samsung', 'LG', 'Xiaomi', 'Philips', 'Tefal', 'Bosch', 'IKEA', 'Zara Home', 'H&M Home', 'Frosch', 'Persil', 'Fairy', 'Vileda'] },
  });
  const attrSkinType = await prisma.attributeGroup.create({
    data: { name: 'Тип кожи', slug: 'skin-type', type: 'SELECT', filterable: true, values: ['Сухая', 'Жирная', 'Комбинированная', 'Нормальная', 'Чувствительная'] },
  });
  const attrVolume = await prisma.attributeGroup.create({
    data: { name: 'Объём', slug: 'volume', type: 'SELECT', filterable: true, unit: 'мл', values: ['30', '50', '100', '150', '200', '250', '400', '500', '1000'] },
  });
  const attrColor = await prisma.attributeGroup.create({
    data: { name: 'Цвет', slug: 'color', type: 'SELECT', filterable: true, values: ['Белый', 'Чёрный', 'Серый', 'Бежевый', 'Синий', 'Красный', 'Зелёный', 'Розовый'] },
  });
  const attrMaterial = await prisma.attributeGroup.create({
    data: { name: 'Материал', slug: 'material', type: 'SELECT', filterable: true, values: ['Хлопок', 'Нержавеющая сталь', 'Керамика', 'Пластик', 'Стекло', 'Дерево', 'Микрофибра', 'Бамбук'] },
  });
  const attrWeight = await prisma.attributeGroup.create({
    data: { name: 'Вес', slug: 'weight', type: 'SELECT', filterable: true, unit: 'кг', values: ['0.5', '1', '1.5', '2', '3', '5'] },
  });
  const attrPower = await prisma.attributeGroup.create({
    data: { name: 'Мощность', slug: 'power', type: 'SELECT', filterable: true, unit: 'Вт', values: ['600', '800', '1000', '1200', '1500', '1800', '2000', '2200'] },
  });
  done('Attribute groups', 7);

  // ── 8. Category ↔ Attribute Group links ──────────────────────
  const catAttrLinks = [
    { categoryId: cats['uhod-za-litsom'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['uhod-za-litsom'], attributeGroupId: attrSkinType.id, sortOrder: 1 },
    { categoryId: cats['uhod-za-litsom'], attributeGroupId: attrVolume.id, sortOrder: 2 },
    { categoryId: cats['uhod-za-telom'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['uhod-za-telom'], attributeGroupId: attrVolume.id, sortOrder: 1 },
    { categoryId: cats['uhod-za-volosami'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['uhod-za-volosami'], attributeGroupId: attrVolume.id, sortOrder: 1 },
    { categoryId: cats['dekorativnaya-kosmetika'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['dekorativnaya-kosmetika'], attributeGroupId: attrColor.id, sortOrder: 1 },
    { categoryId: cats['parfyumeriya'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['parfyumeriya'], attributeGroupId: attrVolume.id, sortOrder: 1 },
    { categoryId: cats['stiralnye-sredstva'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['stiralnye-sredstva'], attributeGroupId: attrWeight.id, sortOrder: 1 },
    { categoryId: cats['sredstva-dlya-uborki'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['kastryuli-i-skovorody'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['kastryuli-i-skovorody'], attributeGroupId: attrMaterial.id, sortOrder: 1 },
    { categoryId: cats['nozhi-i-doski'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['nozhi-i-doski'], attributeGroupId: attrMaterial.id, sortOrder: 1 },
    { categoryId: cats['chajniki-i-kofevarki'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['chajniki-i-kofevarki'], attributeGroupId: attrPower.id, sortOrder: 1 },
    { categoryId: cats['pylesosy'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['pylesosy'], attributeGroupId: attrPower.id, sortOrder: 1 },
    { categoryId: cats['melkaya-kuhonnaya-tehnika'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['melkaya-kuhonnaya-tehnika'], attributeGroupId: attrPower.id, sortOrder: 1 },
    { categoryId: cats['postelnoe-belyо'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['postelnoe-belyо'], attributeGroupId: attrColor.id, sortOrder: 1 },
    { categoryId: cats['postelnoe-belyо'], attributeGroupId: attrMaterial.id, sortOrder: 2 },
    { categoryId: cats['polotentsa'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['polotentsa'], attributeGroupId: attrColor.id, sortOrder: 1 },
    { categoryId: cats['polotentsa'], attributeGroupId: attrMaterial.id, sortOrder: 2 },
    { categoryId: cats['pledy-i-odeyala'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['pledy-i-odeyala'], attributeGroupId: attrColor.id, sortOrder: 1 },
    { categoryId: cats['pledy-i-odeyala'], attributeGroupId: attrMaterial.id, sortOrder: 2 },
    { categoryId: cats['bytovaya-tehnika'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['dlya-kuhni'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['tekstil-i-postelnoe'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['tekstil-i-postelnoe'], attributeGroupId: attrColor.id, sortOrder: 1 },
    { categoryId: cats['posuda'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['posuda'], attributeGroupId: attrMaterial.id, sortOrder: 1 },
    { categoryId: cats['dlya-doma'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['dlya-doma'], attributeGroupId: attrColor.id, sortOrder: 1 },
    { categoryId: cats['hoztovary'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['dlya-vannoj'], attributeGroupId: attrBrand.id, sortOrder: 0 },
    { categoryId: cats['dlya-vannoj'], attributeGroupId: attrColor.id, sortOrder: 1 },
  ];
  await prisma.categoryAttributeGroup.createMany({ data: catAttrLinks });
  done('Category ↔ Attribute links', catAttrLinks.length);

  // ── 9. Products ──────────────────────────────────────────────
  type ProdSeed = {
    name: string; cat: string; desc?: string; brand?: string; price: number; oldPrice?: number;
    labels?: ProductLabel[]; skinType?: string; volume?: string; color?: string; material?: string;
    power?: string; weight?: string; inStock?: boolean;
  };

  const prods: ProdSeed[] = [
    // Уход за лицом
    { name: 'Увлажняющий крем для лица Revitalift', cat: 'uhod-za-litsom', brand: "L'Oreal", price: 890, oldPrice: 1200, labels: [ProductLabel.HIT], skinType: 'Нормальная', volume: '50', desc: 'Дневной крем с гиалуроновой кислотой. Глубокое увлажнение на 24 часа.' },
    { name: 'Сыворотка с витамином С 10%', cat: 'uhod-za-litsom', brand: 'The Ordinary', price: 1350, oldPrice: 1800, labels: [ProductLabel.HIT], skinType: 'Комбинированная', volume: '30', desc: 'Осветляющая сыворотка с чистым витамином С для сияния кожи.' },
    { name: 'Глиняная маска Sebium', cat: 'uhod-za-litsom', brand: 'Bioderma', price: 450, oldPrice: 590, skinType: 'Жирная', volume: '100', desc: 'Очищающая маска с белой глиной для жирной и проблемной кожи.' },
    { name: 'Увлажняющий тоник Hydrating', cat: 'uhod-za-litsom', brand: 'CeraVe', price: 520, oldPrice: 690, skinType: 'Сухая', volume: '200', desc: 'Тоник с керамидами и гиалуроновой кислотой для восстановления барьера кожи.' },
    { name: 'Пилинг-скатка AHA 30%', cat: 'uhod-za-litsom', brand: 'The Ordinary', price: 390, oldPrice: 550, volume: '30', desc: 'Кислотный пилинг для обновления кожи. Использовать 1-2 раза в неделю.' },
    { name: 'Ночной крем Age Perfect', cat: 'uhod-za-litsom', brand: "L'Oreal", price: 1100, oldPrice: 1450, skinType: 'Нормальная', volume: '50', desc: 'Питательный ночной крем с маслом розы для зрелой кожи.' },
    { name: 'Гидрогелевые патчи для глаз 60шт', cat: 'uhod-za-litsom', brand: 'Bioderma', price: 680, oldPrice: 850, desc: 'Охлаждающие патчи с коллагеном и экстрактом зелёного чая.' },
    { name: 'Мицеллярная вода Sensibio', cat: 'uhod-za-litsom', brand: 'Bioderma', price: 670, labels: [ProductLabel.NEW], volume: '400', desc: 'Мягкое очищение для чувствительной кожи. Без парабенов и спирта.' },
    { name: 'Крем-гель Hydra Genius', cat: 'uhod-za-litsom', brand: "L'Oreal", price: 780, labels: [ProductLabel.NEW], skinType: 'Комбинированная', volume: '50', desc: 'Лёгкая гелевая текстура с соком алоэ. Матирует и увлажняет.' },
    { name: 'Солнцезащитный крем SPF50', cat: 'uhod-za-litsom', brand: 'CeraVe', price: 950, labels: [ProductLabel.NEW], volume: '50', desc: 'Лёгкий солнцезащитный крем с церамидами. Не оставляет белых следов.' },
    { name: 'Очищающий гель Effaclar', cat: 'uhod-za-litsom', brand: 'Bioderma', price: 720, skinType: 'Жирная', volume: '200', desc: 'Гель для умывания для жирной и проблемной кожи с салициловой кислотой.' },

    // Уход за телом
    { name: 'Увлажняющий лосьон для тела', cat: 'uhod-za-telom', brand: 'Nivea', price: 480, oldPrice: 620, volume: '400', desc: 'Питательный лосьон с маслом ши для сухой кожи тела.' },
    { name: 'Крем для рук Repair & Care', cat: 'uhod-za-telom', brand: 'Nivea', price: 230, volume: '100', desc: 'Восстанавливающий крем для очень сухой и потрескавшейся кожи рук.' },
    { name: 'Скраб для тела «Абрикос»', cat: 'uhod-za-telom', brand: 'Garnier', price: 350, oldPrice: 480, volume: '200', desc: 'Отшелушивающий скраб с абрикосовыми косточками для гладкой кожи.' },
    { name: 'Гель для душа Нежность хлопка', cat: 'uhod-za-telom', brand: 'Dove', price: 320, volume: '250', desc: 'Мягкий гель для душа с увлажняющим кремом. Для чувствительной кожи.' },

    // Уход за волосами
    { name: 'Шампунь Elseve Полное Восстановление', cat: 'uhod-za-volosami', brand: "L'Oreal", price: 560, oldPrice: 750, labels: [ProductLabel.HIT], volume: '400', desc: 'Восстанавливающий шампунь для повреждённых волос. С керамидами и про-кератином.' },
    { name: 'Бальзам-ополаскиватель Elseve', cat: 'uhod-za-volosami', brand: "L'Oreal", price: 490, volume: '400', desc: 'Кондиционер для повреждённых волос. Восстанавливает до кончиков.' },
    { name: 'Маска для волос Fructis SOS', cat: 'uhod-za-volosami', brand: 'Garnier', price: 420, oldPrice: 560, volume: '200', desc: 'Экспресс-маска 1 минута для секущихся кончиков.' },
    { name: 'Масло для волос Extraordinary Oil', cat: 'uhod-za-volosami', brand: "L'Oreal", price: 750, labels: [ProductLabel.NEW], volume: '100', desc: 'Сухое масло для блеска и питания. Не утяжеляет волосы.' },

    // Бытовая химия — стиральные средства
    { name: 'Гель для стирки Expert', cat: 'stiralnye-sredstva', brand: 'Persil', price: 680, oldPrice: 850, labels: [ProductLabel.HIT], weight: '2', desc: 'Концентрированный гель для белого белья. 40 стирок.' },
    { name: 'Капсулы для стирки 3-в-1', cat: 'stiralnye-sredstva', brand: 'Persil', price: 890, labels: [ProductLabel.NEW], desc: 'Капсулы с тройной формулой: стирка + кондиционер + защита цвета. 30 шт.' },
    { name: 'Экологичный гель для стирки', cat: 'stiralnye-sredstva', brand: 'Frosch', price: 520, desc: 'Биоразлагаемый гель с ромашкой. Для цветного и белого белья.' },

    // Бытовая химия — средства для уборки
    { name: 'Средство для мытья посуды Platinum', cat: 'sredstva-dlya-uborki', brand: 'Fairy', price: 320, oldPrice: 450, labels: [ProductLabel.HIT], desc: 'Концентрированная формула. 1 капля растворяет жир.' },
    { name: 'Универсальный спрей для кухни', cat: 'sredstva-dlya-uborki', brand: 'Frosch', price: 350, desc: 'Экологичное средство с содой. Удаляет жир и нагар без усилий.' },
    { name: 'Средство для мытья стёкол', cat: 'sredstva-dlya-uborki', brand: 'Frosch', price: 280, oldPrice: 380, labels: [ProductLabel.SALE], desc: 'Не оставляет разводов. С ароматом лимона.' },
    { name: 'Чистящий крем для ванной', cat: 'sredstva-dlya-uborki', brand: 'Frosch', price: 310, desc: 'Мягкий абразив для раковин, ванн и кафеля. Без хлора.' },

    // Кастрюли и сковороды
    { name: 'Сковорода Ingenio 28см', cat: 'kastryuli-i-skovorody', brand: 'Tefal', price: 1890, oldPrice: 2500, labels: [ProductLabel.SALE], material: 'Нержавеющая сталь', desc: 'Съёмная ручка. Антипригарное покрытие Titanium. Для всех типов плит.' },
    { name: 'Набор кастрюль Expertise 6 предметов', cat: 'kastryuli-i-skovorody', brand: 'Tefal', price: 4990, oldPrice: 6500, labels: [ProductLabel.HIT], material: 'Нержавеющая сталь', desc: '3 кастрюли с крышками: 1.5л, 2.5л, 4л. Толстое дно для равномерного нагрева.' },
    { name: 'Вок с антипригарным покрытием 30см', cat: 'kastryuli-i-skovorody', brand: 'Tefal', price: 2100, labels: [ProductLabel.NEW], material: 'Нержавеющая сталь', desc: 'Глубокий вок для стир-фрай. Titanium Pro покрытие.' },

    // Ножи и разделочные доски
    { name: 'Набор ножей Ice Force 5 предметов', cat: 'nozhi-i-doski', brand: 'Tefal', price: 3450, oldPrice: 4500, labels: [ProductLabel.HIT], material: 'Нержавеющая сталь', desc: 'Шеф-нож, хлебный, универсальный, для овощей, для очистки. Немецкая сталь.' },
    { name: 'Разделочная доска бамбуковая XL', cat: 'nozhi-i-doski', brand: 'IKEA', price: 890, material: 'Бамбук', desc: 'Размер 45×30 см. С желобком для сока. Натуральный бамбук.' },

    // Хранение продуктов
    { name: 'Набор контейнеров MasterSeal 5шт', cat: 'hranenie-produktov', brand: 'Tefal', price: 1250, oldPrice: 1650, labels: [ProductLabel.SALE], material: 'Пластик', desc: 'Герметичные контейнеры 0.25л-1.2л. Подходят для микроволновки и заморозки.' },
    { name: 'Стеклянные контейнеры 3шт', cat: 'hranenie-produktov', brand: 'IKEA', price: 950, labels: [ProductLabel.NEW], material: 'Стекло', desc: 'Боросиликатное стекло. Крышки из бамбука. 0.4л, 0.7л, 1л.' },

    // Техника — чайники и кофеварки
    { name: 'Электрочайник Safe Tea 1.7л', cat: 'chajniki-i-kofevarki', brand: 'Tefal', price: 2100, oldPrice: 2800, labels: [ProductLabel.HIT], power: '2200', desc: 'Нержавеющая сталь. Автоотключение. Индикатор уровня воды.' },
    { name: 'Кофеварка капельная Mini 0.6л', cat: 'chajniki-i-kofevarki', brand: 'Philips', price: 3200, labels: [ProductLabel.NEW], power: '1000', desc: 'Компактная кофеварка на 4-6 чашек. Противокапельная система.' },
    { name: 'Электрочайник Mi Smart 1.5л', cat: 'chajniki-i-kofevarki', brand: 'Xiaomi', price: 1800, power: '1800', desc: 'Стеклянный чайник с подсветкой. Поддержание температуры. Управление через приложение.' },

    // Техника — пылесосы
    { name: 'Робот-пылесос Mi Robot Vacuum', cat: 'pylesosy', brand: 'Xiaomi', price: 15900, labels: [ProductLabel.NEW], power: '2000', desc: 'Лазерная навигация. Влажная и сухая уборка. Автоматическая зарядка.' },
    { name: 'Вертикальный пылесос PowerPro', cat: 'pylesosy', brand: 'Philips', price: 8900, oldPrice: 11500, labels: [ProductLabel.SALE], power: '1800', desc: 'Беспроводной. 45 минут работы. Насадка для мебели и щелей.' },
    { name: 'Пылесос с контейнером 2000Вт', cat: 'pylesosy', brand: 'Samsung', price: 5400, oldPrice: 7200, labels: [ProductLabel.HIT], power: '2000', desc: 'Циклонный фильтр. Регулировка мощности. Радиус действия 10м.' },

    // Техника — мелкая кухонная
    { name: 'Блендер погружной PowerBlade', cat: 'melkaya-kuhonnaya-tehnika', brand: 'Philips', price: 3200, oldPrice: 4100, labels: [ProductLabel.SALE], power: '800', desc: '4 насадки: блендер, венчик, измельчитель, стакан 0.6л.' },
    { name: 'Мультиварка Multicook 5л', cat: 'melkaya-kuhonnaya-tehnika', brand: 'Tefal', price: 6500, labels: [ProductLabel.NEW], power: '1200', desc: '45 программ. Отложенный старт до 24ч. Антипригарная чаша.' },
    { name: 'Миксер ручной MixOne 500Вт', cat: 'melkaya-kuhonnaya-tehnika', brand: 'Bosch', price: 2800, power: '600', desc: '5 скоростей + турборежим. 2 пары насадок: венчики и крюки для теста.' },

    // Текстиль — постельное бельё
    { name: 'Комплект постельного белья «Лаванда»', cat: 'postelnoe-belyо', brand: 'Zara Home', price: 2850, oldPrice: 3700, labels: [ProductLabel.SALE], color: 'Бежевый', material: 'Хлопок', desc: '100% хлопок, 200 TC. Двуспальный: простыня, пододеяльник, 2 наволочки.' },
    { name: 'Постельное бельё «Скандинавия»', cat: 'postelnoe-belyо', brand: 'H&M Home', price: 2350, oldPrice: 3100, labels: [ProductLabel.HIT], color: 'Серый', material: 'Хлопок', desc: 'Стильный минимализм. Перкаль 100% хлопок. Евро размер.' },
    { name: 'Детский комплект «Звёзды»', cat: 'postelnoe-belyо', brand: 'IKEA', price: 1450, color: 'Белый', material: 'Хлопок', desc: '100% хлопок для малышей. Простыня на резинке + пододеяльник + наволочка.' },

    // Текстиль — полотенца
    { name: 'Набор полотенец Premium 3шт', cat: 'polotentsa', brand: 'Zara Home', price: 1650, oldPrice: 2100, labels: [ProductLabel.HIT], color: 'Белый', material: 'Хлопок', desc: '100% турецкий хлопок 500 г/м². Банное, для рук, для лица.' },
    { name: 'Полотенце банное вафельное', cat: 'polotentsa', brand: 'H&M Home', price: 590, color: 'Бежевый', material: 'Хлопок', desc: 'Вафельное переплетение. 70×140 см. Быстро сохнет.' },
    { name: 'Полотенце кухонное 3шт', cat: 'polotentsa', brand: 'IKEA', price: 390, color: 'Серый', material: 'Хлопок', desc: 'Набор кухонных полотенец 50×70 см. Серые с белыми полосками.' },

    // Текстиль — пледы
    { name: 'Плед из микрофибры «Уют»', cat: 'pledy-i-odeyala', brand: 'Zara Home', price: 1950, oldPrice: 2600, labels: [ProductLabel.SALE], color: 'Бежевый', material: 'Микрофибра', desc: 'Мягкий плед 150×200 см. Идеален для вечеров на диване.' },
    { name: 'Одеяло всесезонное 200×220', cat: 'pledy-i-odeyala', brand: 'IKEA', price: 2400, color: 'Белый', desc: 'Лёгкое одеяло с наполнителем из микроволокна. Подходит для всех сезонов.' },

    // Посуда
    { name: 'Сервиз столовый 18 предметов', cat: 'posuda', brand: 'IKEA', price: 3200, oldPrice: 4200, labels: [ProductLabel.SALE], material: 'Керамика', desc: '6 тарелок плоских, 6 глубоких, 6 десертных. Белая глянцевая керамика.' },
    { name: 'Набор кружек 4шт 350мл', cat: 'posuda', brand: 'IKEA', price: 890, material: 'Керамика', desc: 'Матовые кружки: белая, серая, чёрная, бежевая. Подходят для микроволновки.' },
    { name: 'Набор стаканов Latte 2шт', cat: 'posuda', brand: 'Bosch', price: 1200, labels: [ProductLabel.NEW], material: 'Стекло', desc: 'Двойные стенки 350мл. Не обжигает руки. Для латте и капучино.' },
    { name: 'Термокружка Travel Mug 0.5л', cat: 'posuda', brand: 'Tefal', price: 1250, labels: [ProductLabel.NEW], material: 'Нержавеющая сталь', desc: 'Сохраняет тепло 5 часов, холод 10 часов. Герметичная крышка 360°.' },

    // Ароматы для дома
    { name: 'Аромадиффузор «Лаванда Прованса»', cat: 'aromaty-i-svechi', price: 1100, oldPrice: 1400, labels: [ProductLabel.HIT], desc: 'Тростниковый диффузор 100мл. Аромат лаванды и бергамота. До 8 недель.' },
    { name: 'Свеча соевая «Ваниль и сандал»', cat: 'aromaty-i-svechi', price: 650, oldPrice: 850, labels: [ProductLabel.SALE], desc: 'Натуральный соевый воск. Время горения 40 часов. В стеклянной банке.' },
    { name: 'Набор ароматических свечей 3шт', cat: 'aromaty-i-svechi', price: 950, labels: [ProductLabel.NEW], desc: 'Жасмин, роза, лотос. В подарочной упаковке. Идеально для подарка.' },
    { name: 'Аромаспрей для дома «Свежий хлопок»', cat: 'aromaty-i-svechi', price: 480, desc: 'Спрей 200мл для дома и текстиля. Свежий ненавязчивый аромат.' },

    // Подарки
    { name: 'Подарочный набор «Уход Люкс»', cat: 'podarochnye-nabory', brand: "L'Oreal", price: 2800, oldPrice: 3500, labels: [ProductLabel.HIT], desc: 'Крем для лица + сыворотка + маска в подарочной коробке.' },
    { name: 'Набор «Спа дома»', cat: 'podarochnye-nabory', brand: 'Dove', price: 1800, labels: [ProductLabel.NEW], desc: 'Гель для душа + скраб + лосьон для тела + мочалка в косметичке.' },
    { name: 'Подарочный набор «Для него»', cat: 'podarochnye-nabory', brand: 'Nivea', price: 1500, oldPrice: 1900, desc: 'Гель для душа + дезодорант + крем для лица в стильной коробке.' },
    { name: 'Набор «Чайная церемония»', cat: 'podarochnye-nabory', price: 2200, labels: [ProductLabel.NEW], desc: 'Чайник керамический + 2 чашки + бамбуковая подставка. В подарочной упаковке.' },

    // Детские товары
    { name: 'Набор для купания малыша', cat: 'detskie-tovary', price: 850, labels: [ProductLabel.NEW], desc: 'Мягкая губка + шампунь без слёз + пенка для ванны. 0+ месяцев.' },
    { name: 'Детский крем под подгузник', cat: 'detskie-tovary', brand: 'Nivea', price: 350, desc: 'Защитный крем с оксидом цинка и пантенолом. 100мл.' },
    { name: 'Детский шампунь «Без слёз» 300мл', cat: 'detskie-tovary', brand: 'Dove', price: 420, desc: 'Гипоаллергенная формула для нежных волос. Без красителей и парабенов.' },
    { name: 'Набор для кормления 5 предметов', cat: 'detskie-tovary', price: 1200, labels: [ProductLabel.HIT], desc: 'Тарелка на присоске + ложка + вилка + поильник + нагрудник. Силикон.' },

    // Для ванной
    { name: 'Органайзер для ванной 3 яруса', cat: 'dlya-vannoj', brand: 'IKEA', price: 890, labels: [ProductLabel.NEW], color: 'Белый', desc: 'Угловая полка на присосках. Не требует сверления. Нержавеющая сталь.' },
    { name: 'Дозатор для мыла керамический', cat: 'dlya-vannoj', brand: 'Zara Home', price: 650, color: 'Бежевый', desc: 'Элегантный дозатор из матовой керамики. Объём 300мл.' },
    { name: 'Набор аксессуаров для ванной 4шт', cat: 'dlya-vannoj', brand: 'IKEA', price: 1450, oldPrice: 1900, labels: [ProductLabel.SALE], color: 'Серый', desc: 'Дозатор + стакан + мыльница + ёршик. Керамика, серый матовый.' },
    { name: 'Коврик для ванной из микрофибры', cat: 'dlya-vannoj', brand: 'H&M Home', price: 590, color: 'Белый', desc: 'Мягкий коврик 50×80 см. Быстро впитывает и сохнет. Нескользящая основа.' },

    // Для дома
    { name: 'Набор контейнеров для хранения 5шт', cat: 'dlya-doma', brand: 'IKEA', price: 750, oldPrice: 990, labels: [ProductLabel.SALE], color: 'Белый', desc: 'Прозрачные контейнеры с крышками. Идеально для шкафов и полок.' },
    { name: 'Вешалки бархатные 10шт', cat: 'dlya-doma', brand: 'IKEA', price: 490, color: 'Серый', desc: 'Нескользящее покрытие. Тонкие, экономят место в шкафу.' },
    { name: 'Корзина для белья складная', cat: 'dlya-doma', brand: 'IKEA', price: 850, color: 'Бежевый', desc: 'Бамбуковый каркас с тканевым мешком. 63 литра. Складывается плоско.' },
    { name: 'Фоторамка деревянная 21×30', cat: 'dlya-doma', brand: 'IKEA', price: 350, color: 'Белый', desc: 'Рамка из сосны. Можно ставить и вешать. Со стеклом.' },

    // Хозтовары
    { name: 'Швабра с отжимом и ведром', cat: 'hoztovary', brand: 'Vileda', price: 2450, oldPrice: 3200, labels: [ProductLabel.HIT], desc: 'Система EasyWring. Микрофибра. Педальный отжим. Ведро 8 литров.' },
    { name: 'Набор тряпок из микрофибры 8шт', cat: 'hoztovary', brand: 'Vileda', price: 550, desc: '4 универсальных + 2 для стёкол + 2 для пола. Стирать до 60°C.' },
    { name: 'Щётка для пола с длинной ручкой', cat: 'hoztovary', brand: 'Vileda', price: 890, labels: [ProductLabel.NEW], desc: 'Жёсткая щетина для веранды и гаража. Ручка 120 см.' },
    { name: 'Перчатки хозяйственные 3 пары', cat: 'hoztovary', brand: 'Vileda', price: 350, desc: 'Латексные перчатки размер M. Внутреннее хлопковое напыление.' },
  ];

  let prodCount = 0;
  for (const p of prods) {
    const attrs: { attributeGroupId: string; name: string; value: string; sortOrder: number }[] = [];
    let order = 0;
    if (p.brand) attrs.push({ attributeGroupId: attrBrand.id, name: 'Бренд', value: p.brand, sortOrder: order++ });
    if (p.skinType) attrs.push({ attributeGroupId: attrSkinType.id, name: 'Тип кожи', value: p.skinType, sortOrder: order++ });
    if (p.volume) attrs.push({ attributeGroupId: attrVolume.id, name: 'Объём', value: p.volume, sortOrder: order++ });
    if (p.color) attrs.push({ attributeGroupId: attrColor.id, name: 'Цвет', value: p.color, sortOrder: order++ });
    if (p.material) attrs.push({ attributeGroupId: attrMaterial.id, name: 'Материал', value: p.material, sortOrder: order++ });
    if (p.power) attrs.push({ attributeGroupId: attrPower.id, name: 'Мощность', value: p.power, sortOrder: order++ });
    if (p.weight) attrs.push({ attributeGroupId: attrWeight.id, name: 'Вес', value: p.weight, sortOrder: order++ });

    await prisma.product.create({
      data: {
        name: p.name, slug: slugify(p.name),
        categoryId: cats[p.cat],
        description: p.desc || null,
        price: p.price, oldPrice: p.oldPrice || null, labels: p.labels || [],
        inStock: p.inStock !== false, isActive: true,
        images: { create: [{ url: '/no-image.svg', alt: p.name, sortOrder: 0, isPrimary: true }] },
        ...(attrs.length > 0 ? { attributes: { create: attrs } } : {}),
      },
    });
    prodCount++;
  }
  done('Products', prodCount);

  // ── 10. Banners ──────────────────────────────────────────────
  const bannerData = [
    { title: 'Скидки до 40% на технику', subtitle: 'Пылесосы, чайники, блендеры — успейте купить', imageUrl: '/no-image.svg', type: BannerType.HERO, sortOrder: 0, linkUrl: '/catalog/bytovaya-tehnika', buttonText: 'Смотреть каталог' },
    { title: 'Новая коллекция текстиля', subtitle: 'Zara Home и H&M Home — уют в каждой детали', imageUrl: '/no-image.svg', type: BannerType.HERO, sortOrder: 1, linkUrl: '/catalog/tekstil-i-postelnoe', buttonText: 'Выбрать' },
    { title: 'Косметика от лучших брендов', subtitle: "L'Oreal, Bioderma, CeraVe, The Ordinary", imageUrl: '/no-image.svg', type: BannerType.HERO, sortOrder: 2, linkUrl: '/catalog/kosmetika-i-uhod', buttonText: 'В каталог' },
    { title: 'Идеи для подарков', subtitle: 'Подарочные наборы от 1 500 сом', imageUrl: '/no-image.svg', type: BannerType.HERO, sortOrder: 3, linkUrl: '/catalog/podarochnye-nabory', buttonText: 'Подобрать' },
    { title: 'Бесплатная доставка от 3 000 сом', imageUrl: '/no-image.svg', type: BannerType.PROMO, sortOrder: 0, linkUrl: '/delivery' },
    { title: 'Экспресс-доставка в день заказа', imageUrl: '/no-image.svg', type: BannerType.PROMO, sortOrder: 1, linkUrl: '/delivery' },
    { title: 'Промокод SPRING10 — скидка 10%', imageUrl: '/no-image.svg', type: BannerType.PROMO, sortOrder: 2, linkUrl: '/catalog' },
  ];
  for (const b of bannerData) await prisma.banner.create({ data: b });
  done('Banners', bannerData.length);

  // ── 11. Promo Codes ──────────────────────────────────────────
  const now = new Date();
  const in1m = new Date(now); in1m.setMonth(in1m.getMonth() + 1);
  const in2m = new Date(now); in2m.setMonth(in2m.getMonth() + 2);
  const in3m = new Date(now); in3m.setMonth(in3m.getMonth() + 3);

  const promoData = [
    { code: 'SPRING10', discountType: DiscountType.PERCENTAGE, discountValue: 10, startsAt: now, expiresAt: in1m, usageLimit: 100 },
    { code: 'WELCOME500', discountType: DiscountType.FIXED, discountValue: 500, minOrderAmount: 2000, startsAt: now, expiresAt: in3m, usageLimit: 200 },
    { code: 'MARKET20', discountType: DiscountType.PERCENTAGE, discountValue: 20, maxDiscount: 2000, startsAt: now, expiresAt: in1m, usageLimit: 30 },
    { code: 'TECHSALE', discountType: DiscountType.PERCENTAGE, discountValue: 15, maxDiscount: 3000, startsAt: now, expiresAt: in2m, usageLimit: 50 },
    { code: 'FREESHIP', discountType: DiscountType.FIXED, discountValue: 350, minOrderAmount: 1000, startsAt: now, expiresAt: in1m, usageLimit: 100 },
    { code: 'BEAUTY30', discountType: DiscountType.PERCENTAGE, discountValue: 30, maxDiscount: 1500, startsAt: now, expiresAt: in2m, usageLimit: 40 },
  ];
  for (const pc of promoData) await prisma.promoCode.create({ data: pc });
  done('Promo codes', promoData.length);

  // ── 12. Orders ───────────────────────────────────────────────
  const allProducts = await prisma.product.findMany({ take: 20 });
  const allDM = await prisma.deliveryMethod.findMany();
  const allPM = await prisma.paymentMethod.findMany();

  const customers = [
    { firstName: 'Айбек', lastName: 'Асанов', phone: '+996555111111', deliveryAddress: 'ул. Боконбаева, 15, кв. 8' },
    { firstName: 'Гулнара', lastName: 'Токтоева', phone: '+996555222222', deliveryAddress: 'мкр. Асанбай, д. 42' },
    { firstName: 'Руслан', lastName: 'Мамбетов', phone: '+996555333333', deliveryAddress: 'ул. Жибек Жолу, 123' },
    { firstName: 'Аида', lastName: 'Жумабекова', phone: '+996555444444', deliveryAddress: 'ул. Московская, 78, кв. 12' },
    { firstName: 'Тимур', lastName: 'Исаев', phone: '+996555555555', deliveryAddress: 'ул. Токтогула, 55, оф. 3' },
    { firstName: 'Нурайым', lastName: 'Сатарова', phone: '+996555666666', deliveryAddress: 'мкр. Джал, д. 19, кв. 5' },
    { firstName: 'Данияр', lastName: 'Кадыров', phone: '+996555777777', deliveryAddress: 'ул. Ахунбаева, 200' },
    { firstName: 'Жазгуль', lastName: 'Омурбекова', phone: '+996555888888', deliveryAddress: 'ул. Тыныстанова, 31' },
    { firstName: 'Бакыт', lastName: 'Тологонов', phone: '+996555999999', deliveryAddress: 'ул. Киевская, 90, кв. 23' },
    { firstName: 'Айжамал', lastName: 'Нурланова', phone: '+996555101010', deliveryAddress: 'мкр. Тунгуч, д. 7, кв. 14' },
    { firstName: 'Эрлан', lastName: 'Бекмуратов', phone: '+996555121212', deliveryAddress: null },
    { firstName: 'Салтанат', lastName: 'Айтбаева', phone: '+996555131313', deliveryAddress: 'ул. Логвиненко, 45' },
    { firstName: 'Адилет', lastName: 'Сыдыков', phone: '+996555141414', deliveryAddress: 'ул. Орозбекова, 18, кв. 6' },
    { firstName: 'Миргуль', lastName: 'Карабекова', phone: '+996555151515', deliveryAddress: 'мкр. Восток-5, д. 28' },
    { firstName: 'Чынгыз', lastName: 'Абдрахманов', phone: '+996555161616', deliveryAddress: 'ул. Панфилова, 57, кв. 9' },
  ];

  const orderStatuses: OrderStatus[] = [
    OrderStatus.NEW, OrderStatus.NEW, OrderStatus.NEW,
    OrderStatus.PROCESSING, OrderStatus.PROCESSING, OrderStatus.PROCESSING,
    OrderStatus.COMPLETED, OrderStatus.COMPLETED, OrderStatus.COMPLETED, OrderStatus.COMPLETED,
    OrderStatus.COMPLETED, OrderStatus.COMPLETED,
    OrderStatus.CANCELLED, OrderStatus.CANCELLED,
    OrderStatus.NEW,
  ];

  const comments = [
    'Позвоните за час до доставки',
    'Оставить у двери',
    null,
    'Домофон не работает, звоните',
    null,
    'Доставить после 18:00',
    null,
    'Подъезд 2, этаж 4',
    null,
    'Прошу упаковать как подарок',
    null,
    null,
    'Передумал, прошу отменить',
    null,
    'Не звоните, только WhatsApp',
  ];

  let orderCount = 0;
  for (let i = 0; i < 15; i++) {
    const itemCount = 1 + (i % 4);
    const items: { productId: string; name: string; price: number; quantity: number; total: number }[] = [];
    let subtotal = 0;

    for (let j = 0; j < itemCount; j++) {
      const prod = allProducts[(i * 3 + j) % allProducts.length];
      const price = Number(prod.price);
      const qty = 1 + (j % 3);
      items.push({ productId: prod.id, name: prod.name, price, quantity: qty, total: price * qty });
      subtotal += price * qty;
    }

    const dmIdx = i % allDM.length;
    const dc = subtotal >= 3000 && allDM[dmIdx].freeFrom ? 0 : Number(allDM[dmIdx].price);
    const discount = i === 6 ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal - discount + dc;

    const d = new Date();
    d.setDate(d.getDate() - (14 - i));
    d.setHours(8 + (i * 2) % 12, (i * 17) % 60, 0, 0);

    const ds = d.toISOString().slice(0, 10).replace(/-/g, '');

    const cust = customers[i];
    await prisma.order.create({
      data: {
        orderNumber: `ORD-${ds}-${String(i + 1).padStart(3, '0')}`,
        status: orderStatuses[i],
        firstName: cust.firstName,
        lastName: cust.lastName,
        phone: cust.phone,
        deliveryMethodId: allDM[dmIdx].id,
        paymentMethodId: allPM[i % allPM.length].id,
        deliveryAddress: cust.deliveryAddress,
        deliveryCost: dc,
        discount,
        subtotal,
        total,
        comment: comments[i],
        promoCode: i === 6 ? 'SPRING10' : null,
        createdAt: d,
        items: { create: items },
      },
    });
    orderCount++;
  }
  done('Orders', orderCount);

  // ── Summary ──────────────────────────────────────────────────
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

  console.log();
  console.log(`${c.green}${c.bold}  ✔ Seed completed in ${elapsed}s${c.reset}`);
  console.log();
  console.log(`${c.dim}  ┌─────────────────────────────────────────┐${c.reset}`);
  console.log(`${c.dim}  │${c.reset}  ${c.bold}Credentials${c.reset}                              ${c.dim}│${c.reset}`);
  console.log(`${c.dim}  ├─────────────────────────────────────────┤${c.reset}`);
  console.log(`${c.dim}  │${c.reset}  Admin   ${c.cyan}admin${c.reset} / ${c.cyan}admin123${c.reset}               ${c.dim}│${c.reset}`);
  console.log(`${c.dim}  │${c.reset}  Editor  ${c.cyan}editor${c.reset} / ${c.cyan}editor123${c.reset}             ${c.dim}│${c.reset}`);
  console.log(`${c.dim}  │${c.reset}  Viewer  ${c.cyan}viewer${c.reset} / ${c.cyan}viewer123${c.reset}             ${c.dim}│${c.reset}`);
  console.log(`${c.dim}  └─────────────────────────────────────────┘${c.reset}`);
  console.log();
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
