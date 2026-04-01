import { Project, Service, Testimonial, Partner } from './types';

export const PROJECTS: Project[] = [
  {
    id: 'nexus-identity',
    title: 'Nexus Brand Identity',
    titleAr: 'هوية نكسس التجارية',
    category: 'Brand Identity',
    categoryAr: 'هوية تجارية',
    image: 'https://picsum.photos/seed/nexus/1200/800',
    description: 'A comprehensive brand identity for a tech startup focusing on connectivity and networking.',
    descriptionAr: 'هوية تجارية شاملة لشركة ناشئة في مجال التكنولوجيا تركز على الاتصال والشبكات.',
    challenge: 'The client needed a visual language that felt both futuristic and approachable, standing out in a crowded tech market.',
    challengeAr: 'احتاج العميل إلى لغة بصرية تبدو مستقبلية وسهلة الوصول في نفس الوقت، وتبرز في سوق التكنولوجيا المزدحم.',
    solution: 'We developed a minimalist logo based on interconnected nodes, paired with a vibrant electric blue and deep slate palette.',
    solutionAr: 'قمنا بتطوير شعار بسيط يعتمد على العقد المترابطة، مقترنًا بلوحة ألوان زرقاء كهربائية نابضة بالحياة وأردواز عميق.',
    colors: ['#3B82F6', '#1E293B', '#F8FAFC'],
    fonts: ['Inter Bold', 'Inter Regular'],
    gallery: [
      'https://picsum.photos/seed/nexus1/800/600',
      'https://picsum.photos/seed/nexus2/800/600',
      'https://picsum.photos/seed/nexus3/800/600'
    ]
  },
  {
    id: 'vivid-social',
    title: 'Vivid Social Campaign',
    titleAr: 'حملة فيفيد الاجتماعية',
    category: 'Social Media',
    categoryAr: 'وسائل التواصل الاجتماعي',
    image: 'https://picsum.photos/seed/vivid/1200/800',
    description: 'A series of high-impact social media assets for a lifestyle fashion brand.',
    descriptionAr: 'سلسلة من أصول وسائل التواصل الاجتماعي عالية التأثير لعلامة تجارية للأزياء العصرية.',
    challenge: 'Creating a cohesive look across multiple platforms while maintaining high engagement and brand recognition.',
    challengeAr: 'خلق مظهر متماسك عبر منصات متعددة مع الحفاظ على التفاعل العالي والاعتراف بالعلامة التجارية.',
    solution: 'A bold, typography-driven approach using high-contrast imagery and dynamic layouts.',
    solutionAr: 'نهج جريء يعتمد على الطباعة باستخدام صور عالية التباين وتخطيطات ديناميكية.',
    colors: ['#FF6B00', '#000000', '#FFFFFF'],
    fonts: ['Space Grotesk', 'Inter'],
    gallery: [
      'https://picsum.photos/seed/vivid1/800/600',
      'https://picsum.photos/seed/vivid2/800/600'
    ]
  },
  {
    id: 'eco-print',
    title: 'EcoPrint Packaging',
    titleAr: 'تغليف إيكو برينت',
    category: 'Prints',
    categoryAr: 'مطبوعات',
    image: 'https://picsum.photos/seed/eco/1200/800',
    description: 'Sustainable packaging design for an organic skincare line.',
    descriptionAr: 'تصميم تغليف مستدام لخط العناية بالبشرة العضوي.',
    challenge: 'Designing packaging that communicates eco-friendliness without sacrificing premium feel.',
    challengeAr: 'تصميم عبوات تنقل الصداقة للبيئة دون التضحية بالشعور المتميز.',
    solution: 'Using recycled textures, earth tones, and minimalist illustrations to create an organic yet luxury aesthetic.',
    solutionAr: 'استخدام الأنسجة المعاد تدويرها، وألوان الأرض، والرسوم التوضيحية البسيطة لخلق جمالية عضوية وفاخرة.',
    colors: ['#5A5A40', '#F5F5F0', '#D2B48C'],
    fonts: ['Libre Baskerville', 'Montserrat'],
    gallery: [
      'https://picsum.photos/seed/eco1/800/600',
      'https://picsum.photos/seed/eco2/800/600'
    ]
  },
  {
    id: 'stellar-logo',
    title: 'Stellar Logo Design',
    titleAr: 'تصميم شعار ستيلر',
    category: 'Logo Design',
    categoryAr: 'تصميم شعار',
    image: 'https://picsum.photos/seed/stellar/1200/800',
    description: 'A minimalist logo design for a modern aerospace consultancy.',
    descriptionAr: 'تصميم شعار بسيط لاستشارات الطيران الحديثة.',
    challenge: 'Capturing the essence of space and precision in a simple, scalable mark.',
    challengeAr: 'التقاط جوهر الفضاء والدقة في علامة بسيطة وقابلة للتطوير.',
    solution: 'A geometric monogram that incorporates a subtle star element within the negative space.',
    solutionAr: 'مونوغرام هندسي يتضمن عنصر نجمة خفي داخل المساحة السلبية.',
    colors: ['#0F172A', '#E2E8F0', '#FFD700'],
    fonts: ['Outfit', 'Inter'],
    gallery: [
      'https://picsum.photos/seed/stellar1/800/600',
      'https://picsum.photos/seed/stellar2/800/600'
    ]
  }
];

export const SERVICES: Service[] = [
  {
    id: 'service-logo',
    title: 'Logo Design',
    titleAr: 'تصميم الشعار',
    description: 'Creating unique and memorable marks that represent your brand essence.',
    descriptionAr: 'إنشاء علامات فريدة ولا تنسى تمثل جوهر علامتك التجارية.',
    icon: 'PenTool'
  },
  {
    id: 'service-brand',
    title: 'Brand Identity',
    titleAr: 'الهوية التجارية',
    description: 'Comprehensive visual systems including color palettes, typography, and guidelines.',
    descriptionAr: 'أنظمة بصرية شاملة تشمل لوحات الألوان والطباعة والإرشادات.',
    icon: 'Palette'
  },
  {
    id: 'service-social',
    title: 'Social Media',
    titleAr: 'وسائل التواصل الاجتماعي',
    description: 'Engaging content and templates designed to boost your online presence.',
    descriptionAr: 'محتوى وقوالب جذابة مصممة لتعزيز تواجدك عبر الإنترنت.',
    icon: 'Share2'
  },
  {
    id: 'service-print',
    title: 'Print Design',
    titleAr: 'تصميم المطبوعات',
    description: 'High-quality designs for business cards, brochures, and packaging.',
    descriptionAr: 'تصاميم عالية الجودة لبطاقات العمل والكتيبات والتغليف.',
    icon: 'Printer'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'testimonial-1',
    name: 'Sarah Johnson',
    nameAr: 'سارة جونسون',
    role: 'CEO, Nexus Tech',
    roleAr: 'الرئيس التنفيذي، نكسس تيك',
    content: 'Ahmed transformed our brand. His attention to detail and creative vision are unmatched.',
    contentAr: 'أحمد حول علامتنا التجارية. اهتمامه بالتفاصيل ورؤيته الإبداعية لا مثيل لها.',
    avatar: 'https://i.pravatar.cc/150?u=sarah'
  },
  {
    id: 'testimonial-2',
    name: 'Michael Chen',
    nameAr: 'مايكل تشين',
    role: 'Marketing Director, Vivid',
    roleAr: 'مدير التسويق، فيفيد',
    content: 'The social media campaign Ahmed designed exceeded all our engagement targets.',
    contentAr: 'حملة وسائل التواصل الاجتماعي التي صممها أحمد تجاوزت جميع أهداف التفاعل لدينا.',
    avatar: 'https://i.pravatar.cc/150?u=michael'
  }
];

export const PARTNERS: Partner[] = [
  { id: 'partner-1', name: 'Nexus Tech', nameAr: 'نكسس تيك', logo: 'https://picsum.photos/seed/p1/200/100' },
  { id: 'partner-2', name: 'Vivid Fashion', nameAr: 'فيفيد للأزياء', logo: 'https://picsum.photos/seed/p2/200/100' },
  { id: 'partner-3', name: 'EcoPrint', nameAr: 'إيكو برينت', logo: 'https://picsum.photos/seed/p3/200/100' },
  { id: 'partner-4', name: 'Stellar Aero', nameAr: 'ستيلر إيرو', logo: 'https://picsum.photos/seed/p4/200/100' },
];
