import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, MessageSquare, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Service } from '../types';
import { SERVICES as DEFAULT_SERVICES } from '../constants';
import { db, collection, onSnapshot, query, handleFirestoreError, OperationType } from '../firebase';

const ServiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { language, t, currency } = useLanguage();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to find in default services first
    const defaultService = DEFAULT_SERVICES.find(s => s.id === id);
    if (defaultService) {
      setService(defaultService);
      setLoading(false);
    }

    // Then check Firestore for updates or new services
    const q = query(collection(db, 'services'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const found = snapshot.docs.find(doc => doc.id === id);
      if (found) {
        setService({ id: found.id, ...found.data() } as Service);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'services');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center text-white p-6">
        <h1 className="text-4xl font-serif italic mb-4">{t('Service Not Found', 'الخدمة غير موجودة')}</h1>
        <Link to="/" className="text-gold hover:underline">{t('Back to Home', 'العودة للرئيسية')}</Link>
      </div>
    );
  }

  // Placeholder examples/models
  const examples = [
    { id: 1, image: `https://picsum.photos/seed/${id}-1/800/600`, title: t('Example 1', 'نموذج 1') },
    { id: 2, image: `https://picsum.photos/seed/${id}-2/800/600`, title: t('Example 2', 'نموذج 2') },
    { id: 3, image: `https://picsum.photos/seed/${id}-3/800/600`, title: t('Example 3', 'نموذج 3') },
    { id: 4, image: `https://picsum.photos/seed/${id}-4/800/600`, title: t('Example 4', 'نموذج 4') },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-navy overflow-y-auto pt-24 text-white"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-24">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-500 hover:text-gold mb-12 transition-colors uppercase tracking-widest text-xs font-bold"
        >
          {language === 'en' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
          {language === 'en' ? 'Back' : 'العودة'}
        </button>

        <div className="grid md:grid-cols-2 gap-16 items-start mb-24">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
              {t('Service Details', 'تفاصيل الخدمة')}
            </span>
            <h1 className="text-5xl md:text-7xl font-serif italic mb-8 text-white">
              {language === 'en' ? service.title : service.titleAr}
            </h1>
            <p className="text-zinc-400 text-xl leading-relaxed mb-8">
              {language === 'en' ? service.description : service.descriptionAr}
            </p>
            
            <div className="flex items-center gap-4 mb-12">
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">{t('Starting from', 'يبدأ من')}</p>
                <p className="text-3xl font-bold text-gold">
                  {currency === 'USD' 
                    ? `$${service.priceUsd || '0'}` 
                    : `${service.priceEgp || '0'} EGP`}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold uppercase tracking-tighter text-white mb-4">
                {t('What you get', 'ما ستحصل عليه')}
              </h3>
              {[
                t('Professional Design', 'تصميم احترافي'),
                t('High Resolution Files', 'ملفات عالية الجودة'),
                t('Commercial Use Rights', 'حقوق الاستخدام التجاري'),
                t('Multiple Revisions', 'تعديلات متعددة')
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-zinc-400">
                  <CheckCircle2 className="text-gold" size={18} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl"
          >
            <h3 className="text-2xl font-serif italic text-white mb-6 text-center">
              {t('Request this service', 'اطلب هذه الخدمة')}
            </h3>
            <p className="text-zinc-400 text-center mb-8">
              {t('Fill out the form below or contact me via WhatsApp to start your project.', 'املأ النموذج أدناه أو تواصل معي عبر واتساب لبدء مشروعك.')}
            </p>
            
            <div className="space-y-4">
              <a 
                href={`https://wa.me/201021608797?text=${encodeURIComponent(t(`Hi Ahmed, I'm interested in your ${service.title} service.`, `مرحباً أحمد، أنا مهتم بخدمة ${service.titleAr} الخاصة بك.`))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gold text-navy py-4 px-6 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare size={18} />
                {t('Order via WhatsApp', 'اطلب عبر واتساب')}
              </a>
              <Link 
                to="/#contact"
                className="w-full border border-white/10 text-white py-4 px-6 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white/5 transition-all flex items-center justify-center"
              >
                {t('Send Message', 'إرسال رسالة')}
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="space-y-12">
          <h2 className="text-3xl md:text-4xl font-serif italic mb-12 text-white text-center">
            {t('Service Models & Examples', 'نماذج وأمثلة للخدمة')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {examples.map((example, i) => (
              <motion.div 
                key={example.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
              >
                <img 
                  src={example.image} 
                  alt={example.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 grayscale group-hover:grayscale-0"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                  <p className="text-white font-bold uppercase tracking-widest text-sm">{example.title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-24 text-center">
          <Link 
            to="/"
            className="text-zinc-500 hover:text-gold transition-colors uppercase tracking-widest text-xs font-bold"
          >
            {t('Back to all services', 'العودة لجميع الخدمات')}
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ServiceDetail;
