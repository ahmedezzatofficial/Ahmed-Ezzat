/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link,
  useLocation,
  useParams,
  useNavigate
} from 'react-router-dom';
import Dashboard from './components/Dashboard';
import PortfolioDetail from './pages/PortfolioDetail';
import ServiceDetail from './pages/ServiceDetail';
import { 
  db, 
  collection, 
  doc,
  onSnapshot, 
  query, 
  orderBy, 
  handleFirestoreError, 
  OperationType,
  addDoc,
  serverTimestamp
} from './firebase';
import { 
  Menu, 
  X, 
  ArrowRight, 
  Instagram, 
  Twitter, 
  Linkedin, 
  Facebook,
  Dribbble, 
  Mail, 
  Palette, 
  PenTool, 
  Share2, 
  Printer,
  ChevronRight,
  ArrowLeft,
  Lock,
  AlertCircle,
  RefreshCcw,
  CheckCircle2,
  MessageSquare,
  Loader2 as LoaderIcon
} from 'lucide-react';
import { Project, Service, Testimonial, Partner, HeroContent, AboutContent, SiteSettings } from './types';
import { PROJECTS as DEFAULT_PROJECTS, SERVICES as DEFAULT_SERVICES } from './constants';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Globe, DollarSign, Briefcase, ChevronLeft } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { cn } from './lib/utils';

// --- Error Boundary ---
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong.";
      try {
        const parsed = JSON.parse(this.state.error.message);
        errorMessage = parsed.error || errorMessage;
      } catch (e) {
        errorMessage = this.state.error.message || errorMessage;
      }

      return (
        <div className="min-h-screen bg-navy flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl">
            <AlertCircle className="text-red-500 mx-auto mb-4" size={48} />
            <h2 className="text-2xl font-bold text-white mb-2">Application Error</h2>
            <p className="text-zinc-400 mb-6">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 bg-gold text-navy px-6 py-3 rounded-full font-bold mx-auto hover:bg-white transition-all"
            >
              <RefreshCcw size={18} /> Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Components ---

const socialIcons = [
  { Icon: Facebook, label: 'Facebook' },
  { Icon: Instagram, label: 'Instagram' },
  { Icon: MessageSquare, label: 'WhatsApp' },
  { Icon: Linkedin, label: 'LinkedIn' },
  { Icon: Twitter, label: 'Twitter' },
  { Icon: Share2, label: 'TikTok' },
  { Icon: Globe, label: 'YouTube' },
  { Icon: Palette, label: 'Behance' },
];

const Navbar = ({ links, settings }: { links: any[], settings: SiteSettings | null }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const { language, setLanguage, currency, setCurrency, t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      setShowBackToTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAdmin) return null;

  const navLinks = [
    { name: t('Home', 'الرئيسية'), href: '/#home' },
    { name: t('Portfolio', 'أعمالي'), href: '/#portfolio' },
    { name: t('About', 'عني'), href: '/#about' },
    { name: t('Services', 'خدماتي'), href: '/#services' },
    { name: t('Contact', 'اتصل بي'), href: '/#contact' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 w-full z-50 transition-all duration-300 px-6 py-4 md:px-12",
      isScrolled ? "bg-navy/80 backdrop-blur-md border-b border-white/5 py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          {settings?.logo ? (
            <img src={settings.logo} alt={settings.siteName} className="h-8 md:h-10 object-contain" />
          ) : (
            <span className="text-xl font-bold tracking-tighter uppercase">
              {settings?.siteName || 'Ahmed Ezzat'}<span className="text-gold">.</span>
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href}
              className="text-sm font-medium text-zinc-400 hover:text-gold transition-colors uppercase tracking-widest"
            >
              {link.name}
            </a>
          ))}
          
          <div className="flex items-center gap-4 border-l border-white/10 pl-8">
            {socialIcons.slice(0, 4).map(({ Icon, label }, i) => {
              const link = links.find(l => l.label.toLowerCase() === label.toLowerCase());
              if (!link || !link.value) return null;
              return (
                <a 
                  key={i} 
                  href={link.value} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-zinc-400 hover:text-gold transition-colors"
                  title={label}
                >
                  <Icon size={16} />
                </a>
              );
            })}
            <button 
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-gold transition-all ml-4"
            >
              <Globe size={14} />
              {language === 'en' ? 'العربية' : 'English'}
            </button>
            <button 
              onClick={() => setCurrency(currency === 'USD' ? 'EGP' : 'USD')}
              className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-gold transition-all"
            >
              <DollarSign size={14} />
              {currency}
            </button>
            <a 
              href="#contact" 
              className="bg-gold text-navy px-6 py-2 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
            >
              {t('Hire Me', 'وظفني')}
            </a>
          </div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden text-zinc-400"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-[60] bg-gold text-navy p-4 rounded-full shadow-2xl hover:bg-white transition-all"
          >
            <ChevronRight size={24} className="-rotate-90" />
          </motion.button>
        )}
      </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={cn(
                "absolute top-full left-0 w-full bg-navy border-b border-white/5 p-6 flex flex-col space-y-4 md:hidden",
                language === 'ar' ? "text-right" : "text-left"
              )}
            >
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-lg font-medium text-white hover:text-gold transition-colors"
                >
                  {link.name}
                </a>
              ))}
              <div className={cn("flex items-center gap-6 pt-4 border-t border-white/10", language === 'ar' ? "flex-row-reverse" : "flex-row")}>
                <button 
                  onClick={() => {
                    setLanguage(language === 'en' ? 'ar' : 'en');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-gold transition-all"
                >
                  <Globe size={16} />
                  {language === 'en' ? 'العربية' : 'English'}
                </button>
                <button 
                  onClick={() => {
                    setCurrency(currency === 'USD' ? 'EGP' : 'USD');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-gold transition-all"
                >
                  <DollarSign size={16} />
                  {currency}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
    </nav>
  );
};

const Hero = ({ links, content, settings }: { links: any[], content: HeroContent | null, settings: SiteSettings | null }) => {
  const { language, t } = useLanguage();
  const whatsappLink = settings?.whatsapp || links.find(l => l.label.toLowerCase() === 'whatsapp')?.value || '201021608797';
  
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gold/10 rounded-full blur-[120px] opacity-50 -z-10" />
      <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gold/5 rounded-full blur-[120px] opacity-30 -z-10" />
      
      <div className={cn(
        "max-w-7xl mx-auto px-6 md:px-12 w-full grid md:grid-cols-2 gap-12 items-center",
        language === 'ar' ? "md:rtl" : ""
      )}>
        <motion.div
          initial={{ opacity: 0, x: language === 'ar' ? 50 : -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={language === 'ar' ? 'text-right' : ''}
        >
          <span className="inline-block text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 px-3 py-1 bg-gold/10 rounded-full">
            {language === 'en' ? (content?.badge || t('Available for freelance', 'متاح للعمل الحر')) : (content?.badgeAr || t('Available for freelance', 'متاح للعمل الحر'))}
          </span>
          <h1 className="text-6xl md:text-8xl font-serif italic leading-[0.9] mb-6 text-white whitespace-pre-line">
            {language === 'en' ? (
              content?.title ? content.title : <>Creativity <br /> <span className="text-gold">NEVER ENDS</span></>
            ) : (
              content?.titleAr ? content.titleAr : <>الإبداع <br /> <span className="text-gold">لا ينتهي أبداً</span></>
            )}
          </h1>
          <p className="text-xl md:text-2xl text-zinc-400 max-w-md mb-8 font-light leading-relaxed">
            {language === 'en' 
              ? (content?.subtitle || "Let's create designs that don't just look good but speak to your audience!")
              : (content?.subtitleAr || "لنصنع تصاميم لا تبدو جيدة فحسب، بل تتحدث إلى جمهورك!")}
          </p>
          <div className={cn("flex flex-wrap gap-4", language === 'ar' ? 'justify-start md:justify-start' : '')}>
            <a 
              href="#portfolio" 
              className="group flex items-center gap-2 bg-gold text-navy px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-white transition-all shadow-lg shadow-gold/20"
            >
              {t('View Works', 'عرض الأعمال')} 
              {language === 'en' ? <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" /> : <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />}
            </a>
            <a 
              href={`https://wa.me/${whatsappLink.replace(/\s+/g, '')}`} 
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-gold/30 px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:border-gold transition-all text-gold bg-gold/5"
            >
              {t('WhatsApp', 'واتساب')}
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: language === 'ar' ? -2 : 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="relative aspect-square md:aspect-[4/5] bg-zinc-100 rounded-3xl overflow-hidden group shadow-2xl"
        >
          <img 
            src={content?.image || "https://picsum.photos/seed/designer/800/1000"} 
            alt="Ahmed Ezzat" 
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-105 group-hover:scale-100"
            referrerPolicy="no-referrer"
          />
          <div className="absolute bottom-8 left-8 right-8 p-6 bg-navy/40 backdrop-blur-xl border border-white/10 rounded-2xl">
            <p className="text-white text-sm font-medium italic">
              {language === 'en' 
                ? (content?.quote ? `"${content.quote}"` : '"Creativity is intelligence having fun."') 
                : (content?.quoteAr ? `"${content.quoteAr}"` : '"الإبداع هو ذكاء يستمتع بوقته."')}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Portfolio = ({ projects }: { projects: Project[] }) => {
  const { language } = useLanguage();
  const [filter, setFilter] = useState('All');
  
  useEffect(() => {
    setFilter('All');
  }, [language]);
  
  const categories = ['All', ...new Set(projects.map(p => language === 'en' ? p.category : p.categoryAr))];

  const filteredProjects = filter === 'All' 
    ? projects 
    : projects.filter(p => (language === 'en' ? p.category : p.categoryAr) === filter);

  return (
    <section id="portfolio" className="py-24 bg-navy/50">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className={language === 'ar' ? 'text-right' : ''}>
            <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-2 block">
              {language === 'en' ? 'Selected Works' : 'أعمال مختارة'}
            </span>
            <h2 className="text-4xl md:text-5xl font-serif italic text-white">
              {language === 'en' ? 'Portfolio' : 'معرض الأعمال'}
            </h2>
          </div>
          <div className={`flex gap-4 overflow-x-auto no-scrollbar pb-2 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
            {categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setFilter(cat)}
                className={`whitespace-nowrap px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest border transition-all ${
                  filter === cat 
                    ? 'bg-gold text-navy border-gold' 
                    : 'border-white/10 text-zinc-400 hover:text-gold hover:border-gold'
                }`}
              >
                {cat === 'All' ? (language === 'en' ? 'All' : 'الكل') : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="group cursor-pointer"
            >
              <Link to={`/portfolio/${project.id}`}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl mb-6">
                  <img 
                    src={project.image} 
                    alt={language === 'en' ? project.title : project.titleAr} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white text-zinc-900 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest">
                      {language === 'en' ? 'View Case Study' : 'عرض دراسة الحالة'}
                    </span>
                  </div>
                </div>
                <div className={`flex justify-between items-start ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <div className={language === 'ar' ? 'text-right' : ''}>
                    <h3 className="text-xl font-bold mb-1 text-white">
                      {language === 'en' ? project.title : project.titleAr}
                    </h3>
                    <p className="text-zinc-500 text-sm uppercase tracking-widest font-medium">
                      {language === 'en' ? project.category : project.categoryAr}
                    </p>
                  </div>
                  <ChevronRight className={`text-zinc-600 group-hover:text-gold transition-colors ${language === 'ar' ? 'rotate-180' : ''}`} />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};


const About = ({ links, content }: { links: any[], content: AboutContent | null }) => {
  const { language } = useLanguage();
  const socialLinks = links.filter(l => ['instagram', 'facebook', 'linkedin', 'behance'].includes(l.label.toLowerCase()));
  
  return (
    <section id="about" className="py-24">
      <div className={`max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-2 gap-16 items-center ${language === 'ar' ? 'md:rtl' : ''}`}>
        <div className="relative">
          <div className="aspect-[4/5] bg-zinc-100 rounded-3xl overflow-hidden">
            <img 
              src={content?.image || "https://picsum.photos/seed/about/800/1000"} 
              alt="Ahmed Ezzat working" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className={`absolute -bottom-8 bg-zinc-900 text-white p-8 rounded-2xl hidden md:block ${language === 'ar' ? '-left-8' : '-right-8'}`}>
            <p className="text-4xl font-bold mb-1">{content?.experienceYears || '08'}+</p>
            <p className="text-xs uppercase tracking-widest font-medium text-zinc-400">
              {language === 'en' ? 'Years Experience' : 'سنوات من الخبرة'}
            </p>
          </div>
        </div>
        <div className={language === 'ar' ? 'text-right' : ''}>
          <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            {language === 'en' ? 'About Me' : 'من أنا'}
          </span>
          <h2 className="text-4xl md:text-5xl font-serif italic mb-8 text-white">
            {language === 'en' ? (content?.title || 'Crafting Visual Stories That Matter') : (content?.titleAr || 'صناعة قصص بصرية تترك أثراً')}
          </h2>
          <p className="text-zinc-400 leading-relaxed mb-8 text-lg whitespace-pre-line">
            {language === 'en' 
              ? (content?.description || "I'm Ahmed Ezzat, a passionate graphic designer based in Egypt. With over 8 years of experience, I specialize in creating meaningful brand identities that help businesses connect with their audience on a deeper level.")
              : (content?.descriptionAr || "أنا أحمد عزت، مصمم جرافيك شغوف مقيم في مصر. مع أكثر من 8 سنوات من الخبرة، أتخصص في إنشاء هويات تجارية ذات مغزى تساعد الشركات على التواصل مع جمهورها على مستوى أعمق.")}
          </p>
          
          <div className={`flex gap-4 mb-12 ${language === 'ar' ? 'justify-end' : ''}`}>
            {socialLinks.map((link, idx) => {
              const Icon = link.label.toLowerCase() === 'instagram' ? Instagram :
                           link.label.toLowerCase() === 'facebook' ? Facebook :
                           link.label.toLowerCase() === 'linkedin' ? Linkedin :
                           link.label.toLowerCase() === 'behance' ? Palette : Share2;
              return (
                <a 
                  key={idx} 
                  href={link.value} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-navy transition-all text-zinc-400"
                >
                  <Icon size={18} />
                </a>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-8 mb-12">
            <div>
              <h4 className="font-bold mb-2 uppercase tracking-tighter text-white">
                {language === 'en' ? 'Skills' : 'المهارات'}
              </h4>
              <ul className="text-zinc-500 text-sm space-y-1">
                <li>{language === 'en' ? 'Brand Strategy' : 'استراتيجية العلامة التجارية'}</li>
                <li>{language === 'en' ? 'Visual Identity' : 'الهوية البصرية'}</li>
                <li>{language === 'en' ? 'Typography' : 'فن الخط'}</li>
                <li>{language === 'en' ? 'Packaging' : 'التغليف'}</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-2 uppercase tracking-tighter text-white">
                {language === 'en' ? 'Tools' : 'الأدوات'}
              </h4>
              <ul className="text-zinc-500 text-sm space-y-1">
                <li>Adobe Illustrator</li>
                <li>Adobe Photoshop</li>
                <li>Adobe InDesign</li>
                <li>Figma</li>
              </ul>
            </div>
          </div>
          <a 
            href="#contact" 
            className="inline-flex items-center gap-2 font-bold uppercase tracking-widest text-xs border-b-2 border-gold pb-1 text-gold hover:text-white hover:border-white transition-all"
          >
            {language === 'en' ? 'Download CV' : 'تحميل السيرة الذاتية'} 
            {language === 'en' ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </a>
        </div>
      </div>
    </section>
  );
};

const Services = ({ services }: { services: any[] }) => {
  const { language, currency } = useLanguage();
  const getIcon = (name: string) => {
    switch(name) {
      case 'PenTool': return <PenTool size={32} />;
      case 'Palette': return <Palette size={32} />;
      case 'Share2': return <Share2 size={32} />;
      case 'Printer': return <Printer size={32} />;
      case 'Briefcase': return <Briefcase size={32} />;
      case 'Globe': return <Globe size={32} />;
      default: return <Palette size={32} />;
    }
  };

  return (
    <section id="services" className="py-24 bg-zinc-900 text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16">
          <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            {language === 'en' ? 'What I Do' : 'ماذا أقدم'}
          </span>
          <h2 className="text-4xl md:text-5xl font-serif italic text-white">
            {language === 'en' ? 'Services' : 'الخدمات'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, idx) => (
            <motion.div
              key={service.id || `service-${idx}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="p-8 border border-white/10 rounded-2xl hover:bg-white/5 transition-all group relative overflow-hidden"
            >
              <Link to={`/service/${service.id}`}>
                {service.image && (
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500">
                    <img src={service.image} alt={language === 'en' ? service.title : service.titleAr} className="w-full h-full object-cover" />
                  </div>
                )}
                  <div className={`relative z-10 ${language === 'ar' ? 'text-right' : ''}`}>
                    <div className={`text-gold mb-6 group-hover:scale-110 transition-transform duration-300 flex ${language === 'ar' ? 'justify-end' : ''}`}>
                      {getIcon(service.icon)}
                    </div>
                    <h3 className="text-xl font-bold mb-4 text-white group-hover:text-gold transition-colors">
                      {language === 'en' ? service.title : service.titleAr}
                    </h3>
                    <p className="text-zinc-400 text-sm leading-relaxed mb-6 line-clamp-3">
                      {language === 'en' ? service.description : service.descriptionAr}
                    </p>
                    <div className="flex items-center justify-between pt-6 border-t border-white/10">
                      <span className="text-gold font-bold text-lg">
                        {currency === 'USD' 
                          ? `$${service.priceUsd || '0'}` 
                          : `${service.priceEgp || '0'} EGP`}
                      </span>
                      <span className="text-white/40 group-hover:text-gold transition-colors">
                        {language === 'en' ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
                      </span>
                    </div>
                  </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Testimonials = ({ testimonials }: { testimonials: any[] }) => {
  const { language } = useLanguage();
  
  return (
    <section className="py-24 bg-navy/30">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16">
          <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            {language === 'en' ? 'Client Love' : 'آراء العملاء'}
          </span>
          <h2 className="text-4xl md:text-5xl font-serif italic text-white">
            {language === 'en' ? 'Testimonials' : 'قالوا عني'}
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {testimonials.map((t, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-10 rounded-3xl group hover:border-gold/50 transition-all duration-500"
            >
              <p className={`text-zinc-400 italic mb-8 text-lg leading-relaxed ${language === 'ar' ? 'text-right' : ''}`}>
                "{language === 'en' ? t.content : t.contentAr}"
              </p>
              <div className={`flex items-center gap-4 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                <img 
                  src={t.avatar} 
                  alt={language === 'en' ? t.name : t.nameAr} 
                  className="w-12 h-12 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className={language === 'ar' ? 'text-right' : ''}>
                  <h4 className="font-bold text-sm text-white">
                    {language === 'en' ? t.name : t.nameAr}
                  </h4>
                  <p className="text-zinc-500 text-xs uppercase tracking-widest">
                    {language === 'en' ? t.role : t.roleAr}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Partners = ({ partners }: { partners: any[] }) => {
  const { language } = useLanguage();
  
  return (
    <section className="py-24 bg-navy relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16">
          <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            {language === 'en' ? 'Trusted By' : 'شركاء النجاح'}
          </span>
          <h2 className="text-3xl font-serif italic text-white">
            {language === 'en' ? 'Brands I\'ve Worked With' : 'علامات تجارية عملت معها'}
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
          {partners.map((partner, idx) => (
            <motion.div
              key={partner.id || `partner-${idx}`}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="glass-card h-24 flex items-center justify-center p-6 rounded-2xl group hover:border-gold/50 transition-all duration-500"
            >
              <img 
                src={partner.logo} 
                alt={partner.name} 
                className="max-h-full max-w-full opacity-30 group-hover:opacity-100 transition-all duration-500 grayscale group-hover:grayscale-0"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Contact = ({ links }: { links: any[] }) => {
  const { language, t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const email = links.find(l => l.label.toLowerCase() === 'email')?.value || 'ahmed.ezzat.once@gmail.com';
  const whatsapp = links.find(l => l.label.toLowerCase() === 'whatsapp')?.value || '+2 010 2160 8797';
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      message: formData.get('message'),
      createdAt: serverTimestamp(),
      status: 'unread'
    };

    try {
      await addDoc(collection(db, 'messages'), data);
      setIsSuccess(true);
      toast.success(t('Message sent successfully!', 'تم إرسال الرسالة بنجاح!'));
      form.reset();
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'messages');
      toast.error(t('Failed to send message. Please try again.', 'فشل إرسال الرسالة. يرجى المحاولة مرة أخرى.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24">
      <div className={`max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-2 gap-16 ${language === 'ar' ? 'md:rtl' : ''}`}>
        <div className={language === 'ar' ? 'text-right' : ''}>
          <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            {t('Get In Touch', 'تواصل معي')}
          </span>
          <h2 className="text-4xl md:text-5xl font-serif italic mb-8 text-white">
            {language === 'en' ? (
              <>Let's Create Something <br /> Amazing Together</>
            ) : (
              <>لنصنع شيئاً <br /> مذهلاً معاً</>
            )}
          </h2>
          <p className="text-zinc-400 mb-12 leading-relaxed">
            {language === 'en' 
              ? "Have a project in mind? Or just want to say hi? Feel free to reach out. I'm always open to new opportunities and creative collaborations."
              : "هل لديك مشروع في بالك؟ أو تريد فقط إلقاء التحية؟ لا تتردد في التواصل. أنا دائماً منفتح على الفرص الجديدة والتعاون الإبداعي."}
          </p>
          
          <div className="space-y-6">
            <a href={`mailto:${email}`} className={`flex items-center gap-4 group ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-gold group-hover:text-navy transition-colors">
                <Mail size={20} />
              </div>
              <div className={language === 'ar' ? 'text-right' : ''}>
                <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">{t('Email Me', 'راسلني بالبريد')}</p>
                <p className="font-bold text-white">{email}</p>
              </div>
            </a>
            <a href={`https://wa.me/${whatsapp.replace(/\s+/g, '')}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-4 group ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-gold group-hover:text-navy transition-colors">
                <Share2 size={20} />
              </div>
              <div className={language === 'ar' ? 'text-right' : ''}>
                <p className="text-xs uppercase tracking-widest text-zinc-500 font-bold">{t('WhatsApp', 'واتساب')}</p>
                <p className="font-bold text-white">{whatsapp}</p>
              </div>
            </a>
            <div className={`flex flex-wrap gap-4 pt-6 ${language === 'ar' ? 'justify-end' : ''}`}>
              {socialIcons.map(({ Icon, label }, i) => {
                const link = links.find(l => l.label.toLowerCase() === label.toLowerCase());
                if (!link || !link.value) return null;
                return (
                  <a 
                    key={i} 
                    href={link.value} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-navy transition-all text-zinc-400"
                    title={label}
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-navy/50 p-8 md:p-12 rounded-3xl border border-white/5 relative overflow-hidden">
          <AnimatePresence>
            {isSuccess && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 bg-navy/90 backdrop-blur-md z-10 flex flex-col items-center justify-center text-center p-8"
              >
                <CheckCircle2 className="text-gold mb-4" size={64} />
                <h3 className="text-2xl font-serif italic text-white mb-2">{t('Thank You!', 'شكراً لك!')}</h3>
                <p className="text-zinc-400">{t('Your message has been received. I will get back to you soon.', 'تم استلام رسالتك. سأرد عليك في أقرب وقت ممكن.')}</p>
                <button 
                  type="button"
                  onClick={() => setIsSuccess(false)}
                  className="mt-8 text-gold font-bold uppercase tracking-widest text-xs border-b border-gold pb-1"
                >
                  {t('Send another message', 'إرسال رسالة أخرى')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-2 gap-6">
            <div className={`space-y-2 ${language === 'ar' ? 'text-right' : ''}`}>
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">{t('Name', 'الاسم')}</label>
              <input name="name" type="text" required className={`w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white ${language === 'ar' ? 'text-right' : ''}`} placeholder={t('John Doe', 'جون دو')} />
            </div>
            <div className={`space-y-2 ${language === 'ar' ? 'text-right' : ''}`}>
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">{t('Email', 'البريد الإلكتروني')}</label>
              <input name="email" type="email" required className={`w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white ${language === 'ar' ? 'text-right' : ''}`} placeholder="john@example.com" />
            </div>
          </div>
          <div className={`space-y-2 ${language === 'ar' ? 'text-right' : ''}`}>
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">{t('Subject', 'الموضوع')}</label>
            <input name="subject" type="text" required className={`w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white ${language === 'ar' ? 'text-right' : ''}`} placeholder={t('Project Inquiry', 'استفسار عن مشروع')} />
          </div>
          <div className={`space-y-2 ${language === 'ar' ? 'text-right' : ''}`}>
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">{t('Message', 'الرسالة')}</label>
            <textarea name="message" required rows={4} className={`w-full bg-navy/30 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-gold transition-colors resize-none text-white ${language === 'ar' ? 'text-right' : ''}`} placeholder={t('Tell me about your project...', 'أخبرني عن مشروعك...')}></textarea>
          </div>
          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gold text-navy py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <LoaderIcon className="animate-spin" size={18} /> : t('Send Message', 'إرسال الرسالة')}
          </button>
        </form>
      </div>
    </section>
  );
};

const Footer = ({ links }: { links: any[] }) => {
  const { language, t } = useLanguage();
  
  return (
    <footer className="py-12 border-t border-white/5 bg-navy">
      <div className={`max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 ${language === 'ar' ? 'md:rtl' : ''}`}>
        <p className="text-zinc-400 text-sm">
          © {new Date().getFullYear()} Ahmed Ezzat. {t('All rights reserved.', 'جميع الحقوق محفوظة.')}
        </p>
        <div className="flex gap-6 items-center">
          <div className="flex gap-4 items-center border-r border-white/10 pr-6 mr-6">
            {socialIcons.map(({ Icon, label }, i) => {
              const link = links.find(l => l.label.toLowerCase() === label.toLowerCase());
              if (!link || !link.value) return null;
              return (
                <a 
                  key={i} 
                  href={link.value} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-zinc-500 hover:text-gold transition-colors"
                  title={label}
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
          <a href="#" className="text-zinc-400 hover:text-gold text-xs font-bold uppercase tracking-widest transition-colors">
            {t('Privacy Policy', 'سياسة الخصوصية')}
          </a>
          <a href="#" className="text-zinc-400 hover:text-gold text-xs font-bold uppercase tracking-widest transition-colors">
            {t('Terms of Service', 'شروط الخدمة')}
          </a>
          <Link to="/admin" className="text-zinc-600 hover:text-gold transition-colors">
            <Lock size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
};

// --- Main App ---

const MainSite = ({ settings }: { settings: SiteSettings | null }) => {
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [services, setServices] = useState<any[]>(DEFAULT_SERVICES);
  const [links, setLinks] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [heroContent, setHeroContent] = useState<HeroContent | null>(null);
  const [aboutContent, setAboutContent] = useState<AboutContent | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'projects');
    });

    const sq = query(collection(db, 'services'), orderBy('order', 'asc'));
    const sunsubscribe = onSnapshot(sq, (snapshot) => {
      if (!snapshot.empty) {
        setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'services');
    });

    const lq = query(collection(db, 'socialLinks'), orderBy('order', 'asc'));
    const lunsubscribe = onSnapshot(lq, (snapshot) => {
      if (!snapshot.empty) {
        setLinks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'socialLinks');
    });

    const tq = query(collection(db, 'testimonials'), orderBy('order', 'asc'));
    const tunsubscribe = onSnapshot(tq, (snapshot) => {
      if (!snapshot.empty) {
        setTestimonials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'testimonials');
    });

    const pq = query(collection(db, 'partners'), orderBy('order', 'asc'));
    const punsubscribe = onSnapshot(pq, (snapshot) => {
      if (!snapshot.empty) {
        setPartners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'partners');
    });

    const hunsubscribe = onSnapshot(doc(db, 'content', 'hero'), (doc) => {
      if (doc.exists()) setHeroContent(doc.data() as HeroContent);
    });

    const aunsubscribe = onSnapshot(doc(db, 'content', 'about'), (doc) => {
      if (doc.exists()) setAboutContent(doc.data() as AboutContent);
    });

    return () => {
      unsubscribe();
      sunsubscribe();
      lunsubscribe();
      tunsubscribe();
      punsubscribe();
      hunsubscribe();
      aunsubscribe();
    };
  }, []);

  return (
    <div className="relative">
      <Hero links={links} content={heroContent} settings={settings} />
      <Portfolio projects={projects} />
      <About links={links} content={aboutContent} />
      <Services services={services} />
      <Partners partners={partners} />
      <Testimonials testimonials={testimonials} />
      <Contact links={links} />
      <Footer links={links} />
    </div>
  );
};

export default function App() {
  const [links, setLinks] = useState<any[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    const lq = query(collection(db, 'socialLinks'), orderBy('order', 'asc'));
    const lunsubscribe = onSnapshot(lq, (snapshot) => {
      setLinks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'socialLinks');
    });

    const sunsubscribe = onSnapshot(doc(db, 'settings', 'global'), (doc) => {
      if (doc.exists()) setSettings(doc.data() as SiteSettings);
    });

    return () => {
      lunsubscribe();
      sunsubscribe();
    };
  }, []);

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <Router>
          <Toaster position="top-center" />
          <Navbar links={links} settings={settings} />
          <Routes>
            <Route path="/" element={<MainSite settings={settings} />} />
            <Route path="/portfolio/:id" element={<PortfolioDetail />} />
            <Route path="/service/:id" element={<ServiceDetail />} />
            <Route path="/admin" element={<Dashboard />} />
          </Routes>
        </Router>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
