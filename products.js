/**
 * متجر إليجانس للأزياء الرجالية الفاخرة - Products Module (الأردن - د.أ)
 * يحتوي على بيانات المنتجات الكاملة مع المقاسات والألوان والصور
 */

const STORE_PRODUCTS = [
  {
    id: 1,
    name: 'بدلة توكسيدو ملكية سوداء فاخرة',
    slug: 'royal-black-tuxedo-suit',
    category_slug: 'suits',
    category_name: 'بدلات رسمية',
    description: 'بدلة توكسيدو مصممة خصيصاً للمناسبات والاحتفالات الكبرى، مصنوعة من صوف الميرينو الفاخر بياقة ساتان إيطالي وتفصيل Slim-Fit فائق الدقة.',
    details: 'المادة: 95% صوف ميرينو ممتاز، 5% حرير ناعم | الياقة: ساتان لميع كلاسيكي | القصة: Slim Fit إيطالي | الغسيل: تنظيف جاف فقط.',
    price: 240.00,
    original_price: 295.00,
    stock_quantity: 14,
    sizes: ['48 (S)', '50 (M)', '52 (L)', '54 (XL)', '56 (XXL)'],
    colors: [
      { name: 'أسود ملكي', hex: '#0f172a' },
      { name: 'فحمي داكن', hex: '#334155' },
      { name: 'كحلي ليلي', hex: '#1e3a8a' }
    ],
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: true,
    is_new: false,
    rating: 4.9,
    reviews_count: 38
  },
  {
    id: 2,
    name: 'بدلة كلاسيكية زرقاء كحلية من الصوف الخالص',
    slug: 'navy-blue-classic-wool-suit',
    category_slug: 'suits',
    category_name: 'بدلات رسمية',
    description: 'بدلة عمل رسمية بلون كحلي داكن ملكي، تجمع بين الراحة طوال ساعات العمل والأناقة الخالدة لاجتماعات العمل والمناسبات الرسمية.',
    details: 'المادة: 100% صوف نقي خفيف ومريح للتنفس | بطانة حريرية داخلية مقاومة للعرق | أزرار قرن طبيعي.',
    price: 185.00,
    original_price: 225.00,
    stock_quantity: 20,
    sizes: ['48 (S)', '50 (M)', '52 (L)', '54 (XL)'],
    colors: [
      { name: 'كحلي ملكي', hex: '#1e3a8a' },
      { name: 'أسود كلاسيكي', hex: '#0f172a' },
      { name: 'رمادي أردوازي', hex: '#475569' }
    ],
    images: [
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: true,
    is_new: false,
    rating: 4.8,
    reviews_count: 24
  },
  {
    id: 3,
    name: 'بدلة رمادية عصرية بنقشة مربعات ناعمة',
    slug: 'grey-plaid-tailored-suit',
    category_slug: 'suits',
    category_name: 'بدلات رسمية',
    description: 'تصميم أوروبي عصري بنقشة مربعات دقيقة ومميزة تمنحك طابعاً عصرياً راقياً في الفعاليات واللقاءات الرفيعة.',
    details: 'صوف مخلوط خفيف الوزن | قصّة مريحة Modern Fit | جيوب مزدوجة مائلة مع لمسات داخلية فاخرة.',
    price: 195.00,
    original_price: 240.00,
    stock_quantity: 9,
    sizes: ['50 (M)', '52 (L)', '54 (XL)'],
    colors: [
      { name: 'رمادي فاتح', hex: '#64748b' },
      { name: 'فحمي', hex: '#334155' }
    ],
    images: [
      'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: false,
    is_bestseller: false,
    is_new: true,
    rating: 4.7,
    reviews_count: 15
  },
  {
    id: 4,
    name: 'بليزر كحلي رسمي بقصة إيطالية عصرية',
    slug: 'navy-italian-blazer',
    category_slug: 'suits',
    category_name: 'بدلات رسمية',
    description: 'بليزر أنيق يسهل تنسيقه مع القمصان والبناطيل لإطلالات العمل والمناسبات شبه الرسمية بأعلى معايير الخياطة.',
    details: 'نسيج صوف وكشمير ناعم | بطانة جزئية لمرونة الحركة | جيب صدر مائل للمنديل.',
    price: 135.00,
    original_price: 165.00,
    stock_quantity: 18,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'كحلي داكن', hex: '#1e293b' },
      { name: 'بني إسبريسو', hex: '#5c4033' },
      { name: 'أسود', hex: '#0f172a' }
    ],
    images: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: false,
    is_new: true,
    rating: 4.8,
    reviews_count: 19
  },
  {
    id: 5,
    name: 'قميص أبيض ناصع من القطن المصري الفاخر',
    slug: 'egyptian-cotton-white-shirt',
    category_slug: 'shirts',
    category_name: 'قمصان فاخرة',
    description: 'قميص أبيض كلاسيكي مصنوع من أجود خيوط القطن المصري طويل التيلة، بملمس حريري ناعم ومقاومة فائقة للتجعد طوال اليوم.',
    details: 'خامة 100% قطن جيزة مصري | تقنية مقاومة التجعد Non-Iron | ياقة فرنسية كلاسيكية متناسقة مع ربطة العنق.',
    price: 42.00,
    original_price: 55.00,
    stock_quantity: 35,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'أبيض ناصع', hex: '#ffffff' },
      { name: 'عاجي دافئ', hex: '#f5f5dc' },
      { name: 'سماوي فاتح', hex: '#bae6fd' }
    ],
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: true,
    is_new: false,
    rating: 4.9,
    reviews_count: 72
  },
  {
    id: 6,
    name: 'قميص أكسفورد أزرق سماوي كاجوال وأنيق',
    slug: 'oxford-sky-blue-shirt',
    category_slug: 'shirts',
    category_name: 'قمصان فاخرة',
    description: 'قميص أكسفورد المنسوج بعناية، مثالي لأيام العمل أو الخروجات المسائية مع ياقة بأزرار Button-Down وقصة مريحة.',
    details: 'نسيج أكسفورد متين وفاخر | أزرار لؤلؤية طبيعية | قصّة عصرية Regular Fit.',
    price: 38.00,
    original_price: 48.00,
    stock_quantity: 28,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'أزرق سماوي', hex: '#93c5fd' },
      { name: 'أبيض', hex: '#ffffff' },
      { name: 'رمادي جليدي', hex: '#cbd5e1' }
    ],
    images: [
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: false,
    is_new: false,
    rating: 4.8,
    reviews_count: 41
  },
  {
    id: 7,
    name: 'قميص كتان بيج صيفي راقٍ',
    slug: 'beige-linen-summer-shirt',
    category_slug: 'shirts',
    category_name: 'قمصان فاخرة',
    description: 'خامة كتان طبيعي خفيفة ومسامية تمنحك انتعاشاً وأناقة هادئة في الأجواء الدافئة والإطلالات النهارية.',
    details: '100% كتان أوروبي فاخر | ملمس ناعم مغسول مسبقاً | ياقة مريحة.',
    price: 45.00,
    original_price: 58.00,
    stock_quantity: 22,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'بيج رملي', hex: '#d6c5b3' },
      { name: 'أبيض لؤلؤي', hex: '#f8fafc' },
      { name: 'زيتوني', hex: '#6b705c' }
    ],
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: false,
    is_bestseller: false,
    is_new: true,
    rating: 4.7,
    reviews_count: 29
  },
  {
    id: 8,
    name: 'قميص أسود سادة بقصة Slim Fit',
    slug: 'black-slim-fit-shirt',
    category_slug: 'shirts',
    category_name: 'قمصان فاخرة',
    description: 'إطلالة مسائية أنيقة مع قصة محددة مريحة وخامة قطن مطاطي فاخر تحافظ على ثبات اللون الأسود العميق.',
    details: '97% قطن ممشط، 3% إيلاستين للمرونة | أزرار مخفية جزئياً | قصة Slim Fit.',
    price: 40.00,
    original_price: 52.00,
    stock_quantity: 30,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'أسود فاحم', hex: '#0f172a' },
      { name: 'كحلي غامق', hex: '#1e3a8a' }
    ],
    images: [
      'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: false,
    is_bestseller: true,
    is_new: false,
    rating: 4.8,
    reviews_count: 53
  },
  {
    id: 9,
    name: 'بنطال تشينو كلاسيكي بقصة عصرية',
    slug: 'classic-chino-pants',
    category_slug: 'pants',
    category_name: 'بناطيل رجالية',
    description: 'بنطال تشينو مريح وعملي بقصة عصرية متوازنة، يناسب الإطلالات المكتبية والكاجوال الراقية.',
    details: 'قطن تويل مرن عالي الكثافة | خياطة معززة | جيوب جانبية وخلفية بأزرار.',
    price: 44.00,
    original_price: 56.00,
    stock_quantity: 40,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'كحلي', hex: '#1e3a8a' },
      { name: 'بيج كاكي', hex: '#c2b280' },
      { name: 'أسود', hex: '#0f172a' }
    ],
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: true,
    is_new: false,
    rating: 4.8,
    reviews_count: 47
  },
  {
    id: 10,
    name: 'بنطال قماشي رمادي رسمي بخطوط كلاسيكية',
    slug: 'formal-grey-wool-trousers',
    category_slug: 'pants',
    category_name: 'بناطيل رجالية',
    description: 'بنطال رسمي مناسب للبدلات والبليزرات، يتميز بخصر جانبي قابل للتعديل وقماش مقاوم للتجعد.',
    details: 'صوف مخلوط فاخر | بطانة ركبة حريرية | حزام خصر جانبي مدمج.',
    price: 52.00,
    original_price: 68.00,
    stock_quantity: 25,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'رمادي متوسط', hex: '#64748b' },
      { name: 'فحمي', hex: '#334155' },
      { name: 'أسود', hex: '#0f172a' }
    ],
    images: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: false,
    is_bestseller: false,
    is_new: true,
    rating: 4.7,
    reviews_count: 18
  },
  {
    id: 11,
    name: 'ساعة كلاسيكية رجالية بسوار جلد طبيعي',
    slug: 'classic-leather-watch',
    category_slug: 'accessories',
    category_name: 'إكسسوارات',
    description: 'ساعة رجالية أنيقة بحركة كوارتز سويسرية دقيقة وزجاج ياقوتي مقاوم للخدش، تضيف لمسة رقي استثنائية.',
    details: 'هيكل ستانلس ستيل 316L | سوار جلد طبيعي فاخر | مقاومة للماء حتى 50 متر.',
    price: 150.00,
    original_price: 190.00,
    stock_quantity: 12,
    sizes: ['40mm', '42mm', '44mm'],
    colors: [
      { name: 'أسود / فضي', hex: '#0f172a' },
      { name: 'بني / ذهبي', hex: '#92400e' }
    ],
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: true,
    is_bestseller: true,
    is_new: false,
    rating: 4.9,
    reviews_count: 64
  },
  {
    id: 12,
    name: 'ساعة كرونوغراف فضية فاخرة من الستيل',
    slug: 'silver-chronograph-watch',
    category_slug: 'accessories',
    category_name: 'إكسسوارات',
    description: 'تصميم معدني متين وكرونوغراف متعدد الوظائف يجمع بين الأداء الدقيق والفخامة العصرية.',
    details: 'سوار ستانلس ستيل مصقول | مؤشر تاريخ وثواني مستقل | علبة هدايا فاخرة.',
    price: 175.00,
    original_price: 220.00,
    stock_quantity: 10,
    sizes: ['40mm', '42mm', '44mm'],
    colors: [
      { name: 'فضي معدني', hex: '#94a3b8' },
      { name: 'أسود معدني', hex: '#1e293b' },
      { name: 'ذهبي برونزي', hex: '#b45309' }
    ],
    images: [
      'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80'
    ],
    is_featured: false,
    is_bestseller: false,
    is_new: true,
    rating: 4.8,
    reviews_count: 31
  }
];

window.STORE_PRODUCTS = STORE_PRODUCTS;
window.initialFallbackProducts = STORE_PRODUCTS;
