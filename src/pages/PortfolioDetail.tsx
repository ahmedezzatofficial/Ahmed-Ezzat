import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { X, ArrowLeft, ArrowRight, ChevronRight, MessageSquare } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Project } from '../types';
import { PROJECTS as DEFAULT_PROJECTS } from '../constants';
import { db, collection, onSnapshot, query, handleFirestoreError, OperationType } from '../firebase';

const PortfolioDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to find in default projects first
    const defaultProject = DEFAULT_PROJECTS.find(p => p.id === id);
    if (defaultProject) {
      setProject(defaultProject);
      setLoading(false);
    }

    // Then check Firestore for updates or new projects
    const q = query(collection(db, 'projects'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const found = snapshot.docs.find(doc => doc.id === id);
      if (found) {
        setProject({ id: found.id, ...found.data() } as Project);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'projects');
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

  if (!project) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center text-white p-6">
        <h1 className="text-4xl font-serif italic mb-4">{t('Project Not Found', 'المشروع غير موجود')}</h1>
        <Link to="/" className="text-gold hover:underline">{t('Back to Home', 'العودة للرئيسية')}</Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-white overflow-y-auto pt-24"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-24">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 mb-12 transition-colors uppercase tracking-widest text-xs font-bold"
        >
          {language === 'en' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
          {language === 'en' ? 'Back' : 'العودة'}
        </button>

        <div className="mb-16">
          <span className="text-gold font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            {language === 'en' ? project.category : project.categoryAr}
          </span>
          <h1 className="text-5xl md:text-7xl font-serif italic mb-8 text-navy">
            {language === 'en' ? project.title : project.titleAr}
          </h1>
          <img 
            src={project.image} 
            alt={language === 'en' ? project.title : project.titleAr} 
            className="w-full aspect-[16/9] object-cover rounded-3xl mb-16 shadow-2xl"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-12 mb-24">
          <div className="md:col-span-2 space-y-12">
            <section>
              <h2 className="text-2xl font-bold mb-4 uppercase tracking-tighter text-navy">
                {language === 'en' ? 'The Challenge' : 'التحدي'}
              </h2>
              <p className="text-zinc-600 leading-relaxed text-lg">
                {language === 'en' ? project.challenge : project.challengeAr}
              </p>
            </section>
            <section>
              <h2 className="text-2xl font-bold mb-4 uppercase tracking-tighter text-navy">
                {language === 'en' ? 'The Solution' : 'الحل'}
              </h2>
              <p className="text-zinc-600 leading-relaxed text-lg">
                {language === 'en' ? project.solution : project.solutionAr}
              </p>
            </section>
          </div>
          <div className="space-y-12">
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 mb-4">
                {language === 'en' ? 'Color Palette' : 'لوحة الألوان'}
              </h3>
              <div className="flex gap-3">
                {project.colors.map(color => (
                  <div 
                    key={color} 
                    className="w-10 h-10 rounded-full border border-zinc-100 shadow-sm"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </section>
            <section>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 mb-4">
                {language === 'en' ? 'Typography' : 'الخطوط المستخدمة'}
              </h3>
              <div className="space-y-2">
                {project.fonts.map(font => (
                  <p key={font} className="text-lg font-medium text-navy">{font}</p>
                ))}
              </div>
            </section>
            
            <div className="pt-8">
              <a 
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  const contactSection = document.getElementById('contact');
                  if (contactSection) {
                    navigate('/');
                    setTimeout(() => {
                      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  } else {
                    navigate('/#contact');
                  }
                }}
                className="w-full bg-gold text-navy py-4 px-6 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-navy hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare size={18} />
                {t('Request Similar Project', 'طلب مشروع مماثل')}
              </a>
            </div>
          </div>
        </div>

        <div className="space-y-12 mb-24">
          <h2 className="text-3xl font-serif italic mb-8 text-navy text-center">
            {language === 'en' ? 'Project Gallery' : 'معرض صور المشروع'}
          </h2>
          {project.gallery.map((img, i) => (
            <motion.img 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              src={img} 
              alt={`${project.title} gallery ${i}`} 
              className="w-full rounded-2xl shadow-lg"
              referrerPolicy="no-referrer"
            />
          ))}
        </div>

        <div className="border-t border-zinc-100 pt-12 flex flex-col items-center gap-8">
          <h3 className="text-2xl font-serif italic text-navy">
            {language === 'en' ? 'Ready to start your project?' : 'هل أنت مستعد لبدء مشروعك؟'}
          </h3>
          <Link 
            to="/#contact"
            className="bg-navy text-white px-12 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-gold hover:text-navy transition-all"
          >
            {t('Get in Touch', 'تواصل معي الآن')}
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PortfolioDetail;
